import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import api, { API_BASE_URL, ApiError, parseApiError } from '../api';
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateTask,
} from '../taskService';
import type { Task, TaskRequest } from '../../types/Task';

const defaultAdapter = api.defaults.adapter;

const makeMockConfig = (
  overrides?: Partial<InternalAxiosRequestConfig>,
): InternalAxiosRequestConfig => ({
  headers: new AxiosHeaders(),
  url: '/tasks',
  method: 'get',
  ...overrides,
});

const makeAxiosError = (
  status?: number,
  data?: unknown,
  message = 'Request failed',
): AxiosError => {
  const config = makeMockConfig();
  if (status === undefined) {
    return new AxiosError(message, 'ERR_NETWORK', config);
  }
  return new AxiosError(message, 'ERR_BAD_REQUEST', config, undefined, {
    status,
    statusText: 'Error',
    headers: {},
    config,
    data,
  });
};

describe('api configuration', () => {
  it('uses http://localhost:8080/api as the default baseURL', () => {
    expect(API_BASE_URL).toBe('http://localhost:8080/api');
    expect(api.defaults.baseURL).toBe('http://localhost:8080/api');
  });
});

describe('taskService', () => {
  afterEach(() => {
    api.defaults.adapter = defaultAdapter;
    vi.restoreAllMocks();
  });

  const sampleTask: Task = {
    id: 1,
    title: 'Build frontend',
    description: 'Configure Axios and TypeScript types',
    status: 'IN_PROGRESS',
    dueDate: '2026-12-31',
  };

  it('getAllTasks sends GET /tasks and returns Task[]', async () => {
    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: [sampleTask],
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    const tasks = await getAllTasks();

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].method).toBe('get');
    expect(adapter.mock.calls[0][0].url).toBe('/tasks');
    expect(tasks).toEqual([sampleTask]);
  });

  it('getTaskById sends GET /tasks/:id and returns Task', async () => {
    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: sampleTask,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    const task = await getTaskById(1);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].method).toBe('get');
    expect(adapter.mock.calls[0][0].url).toBe('/tasks/1');
    expect(task).toEqual(sampleTask);
  });

  it('createTask sends POST /tasks with TaskRequest body and returns created Task', async () => {
    const payload: TaskRequest = {
      title: 'Write tests',
      description: 'Add Vitest coverage',
      status: 'TODO',
      dueDate: '2027-01-10',
    };
    const created: Task = { id: 2, ...payload };

    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: created,
      status: 201,
      statusText: 'Created',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    const result = await createTask(payload);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].method).toBe('post');
    expect(adapter.mock.calls[0][0].url).toBe('/tasks');
    expect(JSON.parse(adapter.mock.calls[0][0].data as string)).toEqual(payload);
    expect(result).toEqual(created);
  });

  it('updateTask sends PUT /tasks/:id with TaskRequest body and returns updated Task', async () => {
    const payload: TaskRequest = {
      title: 'Updated title',
      description: 'Updated description',
      status: 'COMPLETED',
      dueDate: null,
    };
    const updated: Task = { id: 1, ...payload };

    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: updated,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    const result = await updateTask(1, payload);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].method).toBe('put');
    expect(adapter.mock.calls[0][0].url).toBe('/tasks/1');
    expect(JSON.parse(adapter.mock.calls[0][0].data as string)).toEqual(payload);
    expect(result).toEqual(updated);
  });

  it('deleteTask sends DELETE /tasks/:id', async () => {
    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: '',
      status: 204,
      statusText: 'No Content',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    await expect(deleteTask(1)).resolves.toBeUndefined();

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].method).toBe('delete');
    expect(adapter.mock.calls[0][0].url).toBe('/tasks/1');
  });

  it('propagates HTTP 400 validation errors with fieldErrors via interceptor', async () => {
    const payload: TaskRequest = {
      title: '   ',
      description: '',
      status: 'TODO',
      dueDate: null,
    };
    api.defaults.adapter = vi.fn(async () => {
      throw makeAxiosError(400, {
        status: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        fieldErrors: {
          title: 'Title is required and cannot be blank',
        },
      });
    });

    await expect(createTask(payload)).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Validation failed',
      fieldErrors: {
        title: 'Title is required and cannot be blank',
      },
      isNetworkError: false,
    });
  });

  it('propagates HTTP 404 task not found message via interceptor', async () => {
    api.defaults.adapter = vi.fn(async () => {
      throw makeAxiosError(404, {
        status: 404,
        error: 'Not Found',
        message: 'Task not found with id: 99',
      });
    });

    await expect(getTaskById(99)).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Task not found with id: 99',
      isNetworkError: false,
    });
  });

  it('propagates HTTP 500 server error message via interceptor', async () => {
    api.defaults.adapter = vi.fn(async () => {
      throw makeAxiosError(500, {
        status: 500,
        error: 'Internal Server Error',
        message: 'Unexpected database failure',
      });
    });

    await expect(getAllTasks()).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message: 'Unexpected database failure',
      isNetworkError: false,
    });
  });

  it('propagates network error when backend is unavailable', async () => {
    api.defaults.adapter = vi.fn(async () => {
      throw makeAxiosError(undefined, undefined, 'Network Error');
    });

    await expect(getAllTasks()).rejects.toMatchObject({
      name: 'ApiError',
      isNetworkError: true,
      message: expect.stringContaining('Unable to reach the server'),
    });
  });
});

describe('parseApiError', () => {
  it('returns existing ApiError instance unchanged', () => {
    const existing = new ApiError('Custom error', { status: 409 });
    expect(parseApiError(existing)).toBe(existing);
  });

  it('uses fallback message when HTTP 500 response has no message body', () => {
    const err = makeAxiosError(500, {});
    const parsed = parseApiError(err);
    expect(parsed.status).toBe(500);
    expect(parsed.message).toBe('Server error occurred. Please try again later.');
  });

  it('handles non-Axios Error instances cleanly', () => {
    const parsed = parseApiError(new Error('Boom'));
    expect(parsed).toBeInstanceOf(ApiError);
    expect(parsed.message).toBe('Boom');
  });

  it('verifies axios.isAxiosError works with generated errors', () => {
    const err = makeAxiosError(404, { message: 'Missing' });
    expect(axios.isAxiosError(err)).toBe(true);
    expect(parseApiError(err).message).toBe('Missing');
  });
});
