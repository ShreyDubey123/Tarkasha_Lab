import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Task, TaskStatus } from '../../types/Task';
import { deleteTask, updateTask } from '../../services/taskService';
import { parseApiError } from '../../services/api';
import {
  formatDueDate,
  getStatusBadgeClass,
  getStatusCardClass,
  getStatusLabel,
  STATUS_OPTIONS,
} from '../../utils/taskUtils';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import './TaskCard.css';

interface TaskCardProps {
  task: Task;
  onDeleted: (taskId: number) => void;
  onUpdated?: (task: Task) => void;
  onError?: (message: string) => void;
}

function TaskCard({ task, onDeleted, onUpdated, onError }: TaskCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await deleteTask(task.id);
      setConfirmOpen(false);
      onDeleted(task.id);
    } catch (error) {
      setConfirmOpen(false);
      onError?.(parseApiError(error).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (nextStatus === task.status) {
      return;
    }
    setIsUpdatingStatus(true);
    try {
      const updated = await updateTask(task.id, {
        title: task.title,
        description: task.description ?? '',
        status: nextStatus,
        dueDate: task.dueDate,
      });
      onUpdated?.(updated);
    } catch (error) {
      onError?.(parseApiError(error).message);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <article className={getStatusCardClass(task.status)}>
      <div className="task-card-header">
        <h3 className="task-card-title">{task.title}</h3>
        <span className={getStatusBadgeClass(task.status)}>
          {getStatusLabel(task.status)}
        </span>
      </div>

      <p className="task-card-description">
        {task.description || 'No description provided.'}
      </p>

      <div className="task-card-meta">
        <span>Due: {formatDueDate(task.dueDate)}</span>
        <label className="task-card-status-control">
          <span className="sr-only">Change status for {task.title}</span>
          <select
            className="status-select"
            aria-label={`Status for ${task.title}`}
            value={task.status}
            disabled={isUpdatingStatus}
            onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="task-card-actions">
        <Link
          to={`/tasks/edit/${task.id}`}
          className="btn btn-secondary btn-sm"
        >
          Edit
        </Link>
        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          onClick={() => setConfirmOpen(true)}
        >
          Delete
        </button>
      </div>

      {confirmOpen && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
          isLoading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </article>
  );
}

export default TaskCard;
