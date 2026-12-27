import type { TaskStatus } from '../types/Task';

export const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const getStatusLabel = (status: TaskStatus): string => {
  switch (status) {
    case 'TODO':
      return 'To Do';
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'COMPLETED':
      return 'Completed';
  }
};

export const getStatusBadgeClass = (status: TaskStatus): string => {
  switch (status) {
    case 'TODO':
      return 'status-badge status-todo';
    case 'IN_PROGRESS':
      return 'status-badge status-in-progress';
    case 'COMPLETED':
      return 'status-badge status-completed';
  }
};

export const getStatusCardClass = (status: TaskStatus): string => {
  switch (status) {
    case 'TODO':
      return 'task-card task-card-todo';
    case 'IN_PROGRESS':
      return 'task-card task-card-in-progress';
    case 'COMPLETED':
      return 'task-card task-card-completed';
  }
};

export const formatDueDate = (dueDate: string | null): string => {
  if (!dueDate) {
    return 'No due date';
  }
  const [year, month, day] = dueDate.split('-').map(Number);
  if (!year || !month || !day) {
    return dueDate;
  }
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
