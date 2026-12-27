import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TaskCard from '../TaskCard';
import * as taskService from '../../../services/taskService';
import type { Task } from '../../../types/Task';

vi.mock('../../../services/taskService');

describe('TaskCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders status styling, task details, edit link, and confirms delete', async () => {
    const task: Task = {
      id: 10,
      title: 'Deploy Backend',
      description: 'Configure Docker image',
      status: 'COMPLETED',
      dueDate: '2027-01-05',
    };
    const onDeleted = vi.fn();
    vi.mocked(taskService.deleteTask).mockResolvedValue();

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <TaskCard task={task} onDeleted={onDeleted} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('article')).toHaveClass('task-card-completed');
    expect(screen.getByText('Deploy Backend')).toBeInTheDocument();
    expect(screen.getByText('Configure Docker image')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute(
      'href',
      '/tasks/edit/10',
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(taskService.deleteTask).toHaveBeenCalledWith(10);
      expect(onDeleted).toHaveBeenCalledWith(10);
    });
  });

  it('updates task status via taskService.updateTask', async () => {
    const task: Task = {
      id: 11,
      title: 'Review PR',
      description: 'Check tests',
      status: 'TODO',
      dueDate: null,
    };
    const updatedTask: Task = { ...task, status: 'IN_PROGRESS' };
    const onUpdated = vi.fn();
    vi.mocked(taskService.updateTask).mockResolvedValue(updatedTask);

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <TaskCard task={task} onDeleted={vi.fn()} onUpdated={onUpdated} />
      </MemoryRouter>,
    );

    await user.selectOptions(
      screen.getByLabelText('Status for Review PR'),
      'IN_PROGRESS',
    );

    await waitFor(() => {
      expect(taskService.updateTask).toHaveBeenCalledWith(11, {
        title: 'Review PR',
        description: 'Check tests',
        status: 'IN_PROGRESS',
        dueDate: null,
      });
      expect(onUpdated).toHaveBeenCalledWith(updatedTask);
    });
  });
});
