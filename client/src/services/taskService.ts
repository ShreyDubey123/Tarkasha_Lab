import api from './api';
import type { Task, TaskRequest } from '../types/Task';

const TASKS_ENDPOINT = '/tasks';

export const getAllTasks = async (): Promise<Task[]> => {
  const response = await api.get<Task[]>(TASKS_ENDPOINT);
  return response.data;
};

export const getTaskById = async (id: number): Promise<Task> => {
  const response = await api.get<Task>(`${TASKS_ENDPOINT}/${id}`);
  return response.data;
};

export const createTask = async (task: TaskRequest): Promise<Task> => {
  const response = await api.post<Task>(TASKS_ENDPOINT, task);
  return response.data;
};

export const updateTask = async (
  id: number,
  task: TaskRequest,
): Promise<Task> => {
  const response = await api.put<Task>(`${TASKS_ENDPOINT}/${id}`, task);
  return response.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`${TASKS_ENDPOINT}/${id}`);
};
