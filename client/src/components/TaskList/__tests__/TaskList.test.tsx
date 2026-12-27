import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TaskList from '../TaskList';
import type { Task } from '../../../types/Task';

const sampleTasks: Task[] = [
  {
    id: 1,
    title: 'Write Unit Tests',
    description: 'Cover service and controller',
    status: 'IN_PROGRESS',
    dueDate: '2026-12-31',
  },
];

describe('TaskList', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders tasks in a table on desktop', () => {
    render(
      <MemoryRouter>
        <TaskList
          tasks={sampleTasks}
          onDeleted={vi.fn()}
          onUpdated={vi.fn()}
          onError={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('table', { name: /tasks table/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Description' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Due Date' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument();
    expect(screen.getByText('Write Unit Tests')).toBeInTheDocument();
    expect(screen.getByText('Cover service and controller')).toBeInTheDocument();
  });

  it('renders empty state when tasks array is empty', () => {
    render(
      <MemoryRouter>
        <TaskList
          tasks={[]}
          onDeleted={vi.fn()}
          onUpdated={vi.fn()}
          onError={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('No tasks found')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /\+ add new task/i }),
    ).toHaveAttribute('href', '/tasks/new');
  });

  it('renders task cards on mobile viewport', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(max-width: 767px)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    }));

    render(
      <MemoryRouter>
        <TaskList
          tasks={sampleTasks}
          onDeleted={vi.fn()}
          onUpdated={vi.fn()}
          onError={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveClass('task-card-in-progress');
    expect(screen.getByText('Write Unit Tests')).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
