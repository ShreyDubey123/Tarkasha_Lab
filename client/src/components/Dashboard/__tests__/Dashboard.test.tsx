import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Dashboard from '../Dashboard';
import * as taskService from '../../../services/taskService';
import { ApiError } from '../../../services/api';
import type { Task } from '../../../types/Task';

vi.mock('../../../services/taskService');

const mockTasks: Task[] = [
  {
    id: 1,
    title: 'Design API',
    description: 'Draft REST endpoints',
    status: 'TODO',
    dueDate: '2026-12-30',
  },
  {
    id: 2,
    title: 'Build Frontend',
    description: 'Implement React dashboard',
    status: 'IN_PROGRESS',
    dueDate: '2026-12-31',
  },
  {
    id: 3,
    title: 'Setup PostgreSQL',
    description: 'Create tasktracker database',
    status: 'COMPLETED',
    dueDate: '2026-12-27',
  },
];

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads and displays tasks with accurate status counts', async () => {
    vi.mocked(taskService.getAllTasks).mockResolvedValue(mockTasks);

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    );

    expect(screen.getByText(/loading tasks/i)).toBeInTheDocument();

    expect(await screen.findByText('Design API')).toBeInTheDocument();
    expect(screen.getByText('Build Frontend')).toBeInTheDocument();
    expect(screen.getByText('Setup PostgreSQL')).toBeInTheDocument();

    expect(screen.getByTestId('stat-total')).toHaveTextContent('3');
    expect(screen.getByTestId('stat-todo')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-in-progress')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
  });

  it('displays empty state when no tasks exist', async () => {
    vi.mocked(taskService.getAllTasks).mockResolvedValue([]);

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    );

    expect(await screen.findByText('No tasks found')).toBeInTheDocument();
    expect(
      screen.getByText(/no tasks yet\. create your first task/i),
    ).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('0');
  });

  it('shows error banner when loading tasks fails and allows retry', async () => {
    vi.mocked(taskService.getAllTasks)
      .mockRejectedValueOnce(
        new ApiError('Unable to reach the server.', { isNetworkError: true }),
      )
      .mockResolvedValueOnce(mockTasks);

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to reach the server.',
    );

    await user.click(screen.getByRole('button', { name: /retry/i }));

    expect(await screen.findByText('Design API')).toBeInTheDocument();
    expect(taskService.getAllTasks).toHaveBeenCalledTimes(2);
  });

  it('deletes a task only after confirmation and updates counts without reload', async () => {
    vi.mocked(taskService.getAllTasks).mockResolvedValue(mockTasks);
    vi.mocked(taskService.deleteTask).mockResolvedValue();

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    );

    const row = (await screen.findByText('Design API')).closest('tr');
    expect(row).not.toBeNull();

    await user.click(within(row!).getByRole('button', { name: /delete/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /cancel/i }));
    expect(taskService.deleteTask).not.toHaveBeenCalled();

    await user.click(within(row!).getByRole('button', { name: /delete/i }));
    const confirmDialog = screen.getByRole('dialog');
    await user.click(
      within(confirmDialog).getByRole('button', { name: /^delete$/i }),
    );

    await waitFor(() => {
      expect(taskService.deleteTask).toHaveBeenCalledWith(1);
    });
    await waitFor(() => {
      expect(screen.queryByText('Design API')).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('stat-total')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-todo')).toHaveTextContent('0');
  });
});
