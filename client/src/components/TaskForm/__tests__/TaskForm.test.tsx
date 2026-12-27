import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import * as taskService from '../../../services/taskService';
import { ApiError } from '../../../services/api';
import type { Task } from '../../../types/Task';

vi.mock('../../../services/taskService');

describe('TaskForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows client-side validation error when title is blank', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <App />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/title/i), '   ');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(
      await screen.findByText('Title is required and cannot be blank.'),
    ).toBeInTheDocument();
    expect(taskService.createTask).not.toHaveBeenCalled();
  });

  it('shows client-side validation errors for exceeding max lengths', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: 'a'.repeat(101) },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'd'.repeat(1001) },
    });
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(
      await screen.findByText('Title must not exceed 100 characters.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Description must not exceed 1000 characters.'),
    ).toBeInTheDocument();
    expect(taskService.createTask).not.toHaveBeenCalled();
  });

  it('displays backend validation errors returned by ApiError', async () => {
    vi.mocked(taskService.createTask).mockRejectedValue(
      new ApiError('Validation failed', {
        status: 400,
        fieldErrors: {
          title: 'Title is required and cannot be blank',
        },
      }),
    );

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <App />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/title/i), 'Valid Client Title');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(
      await screen.findByText('Title is required and cannot be blank'),
    ).toBeInTheDocument();
    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });

  it('creates a task successfully and navigates back to Dashboard', async () => {
    const createdTask: Task = {
      id: 42,
      title: 'New Frontend Task',
      description: 'Verify create flow',
      status: 'IN_PROGRESS',
      dueDate: '2027-01-20',
    };
    vi.mocked(taskService.createTask).mockResolvedValue(createdTask);
    vi.mocked(taskService.getAllTasks).mockResolvedValue([createdTask]);

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <App />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/title/i), 'New Frontend Task');
    await user.type(
      screen.getByLabelText(/description/i),
      'Verify create flow',
    );
    await user.selectOptions(screen.getByLabelText(/status/i), 'IN_PROGRESS');
    await user.type(screen.getByLabelText(/due date/i), '2027-01-20');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(taskService.createTask).toHaveBeenCalledWith({
        title: 'New Frontend Task',
        description: 'Verify create flow',
        status: 'IN_PROGRESS',
        dueDate: '2027-01-20',
      });
    });

    expect(await screen.findByText('Task Dashboard')).toBeInTheDocument();
    expect(await screen.findByText('New Frontend Task')).toBeInTheDocument();
    expect(screen.getByText('Task created successfully.')).toBeInTheDocument();
  });

  it('loads existing task in edit mode and updates it', async () => {
    const existingTask: Task = {
      id: 7,
      title: 'Original Title',
      description: 'Original Description',
      status: 'TODO',
      dueDate: '2026-12-30',
    };
    const updatedTask: Task = {
      ...existingTask,
      title: 'Edited Title',
      status: 'COMPLETED',
    };

    vi.mocked(taskService.getTaskById).mockResolvedValue(existingTask);
    vi.mocked(taskService.updateTask).mockResolvedValue(updatedTask);
    vi.mocked(taskService.getAllTasks).mockResolvedValue([updatedTask]);

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/tasks/edit/7']}>
        <App />
      </MemoryRouter>,
    );

    const titleInput = await screen.findByLabelText(/title/i);
    expect(titleInput).toHaveValue('Original Title');

    await user.clear(titleInput);
    await user.type(titleInput, 'Edited Title');
    await user.selectOptions(screen.getByLabelText(/status/i), 'COMPLETED');
    await user.click(screen.getByRole('button', { name: /update task/i }));

    await waitFor(() => {
      expect(taskService.updateTask).toHaveBeenCalledWith(7, {
        title: 'Edited Title',
        description: 'Original Description',
        status: 'COMPLETED',
        dueDate: '2026-12-30',
      });
    });

    expect(await screen.findByText('Task Dashboard')).toBeInTheDocument();
    expect(await screen.findByText('Edited Title')).toBeInTheDocument();
    expect(screen.getByText('Task updated successfully.')).toBeInTheDocument();
  });
});
