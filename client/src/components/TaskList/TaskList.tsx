import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Task, TaskStatus } from '../../types/Task';
import { deleteTask, updateTask } from '../../services/taskService';
import { parseApiError } from '../../services/api';
import { useIsMobile } from '../../hooks/useIsMobile';
import {
  formatDueDate,
  getStatusBadgeClass,
  getStatusLabel,
  STATUS_OPTIONS,
} from '../../utils/taskUtils';
import TaskCard from '../TaskCard/TaskCard';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import './TaskList.css';

interface TaskListProps {
  tasks: Task[];
  onDeleted: (taskId: number) => void;
  onUpdated: (task: Task) => void;
  onError: (message: string) => void;
  emptyMessage?: string;
}

function TaskList({
  tasks,
  onDeleted,
  onUpdated,
  onError,
  emptyMessage = 'No tasks yet. Create your first task to get started.',
}: TaskListProps) {
  const isMobile = useIsMobile();
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <h3>No tasks found</h3>
        <p>{emptyMessage}</p>
        <Link to="/tasks/new" className="btn btn-primary">
          + Add New Task
        </Link>
      </div>
    );
  }

  const handleConfirmDelete = async () => {
    if (!taskToDelete) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      const deletedId = taskToDelete.id;
      setTaskToDelete(null);
      onDeleted(deletedId);
    } catch (error) {
      setTaskToDelete(null);
      onError(parseApiError(error).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (task: Task, nextStatus: TaskStatus) => {
    if (nextStatus === task.status) {
      return;
    }
    setUpdatingTaskId(task.id);
    try {
      const updated = await updateTask(task.id, {
        title: task.title,
        description: task.description ?? '',
        status: nextStatus,
        dueDate: task.dueDate,
      });
      onUpdated(updated);
    } catch (error) {
      onError(parseApiError(error).message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  if (isMobile) {
    return (
      <div className="task-cards-grid">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onDeleted={onDeleted}
            onUpdated={onUpdated}
            onError={onError}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="task-table-wrapper">
        <table className="task-table" aria-label="Tasks table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td className="task-cell-title">{task.title}</td>
                <td className="task-cell-description">
                  {task.description || '—'}
                </td>
                <td className="task-cell-status">
                  <div className="task-status-cell-inner">
                    <span className={getStatusBadgeClass(task.status)}>
                      {getStatusLabel(task.status)}
                    </span>
                    <select
                      className="status-select"
                      aria-label={`Status for ${task.title}`}
                      value={task.status}
                      disabled={updatingTaskId === task.id}
                      onChange={(e) =>
                        handleStatusChange(task, e.target.value as TaskStatus)
                      }
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="task-cell-date">
                  {formatDueDate(task.dueDate)}
                </td>
                <td className="task-cell-actions">
                  <div className="task-actions-group">
                    <Link
                      to={`/tasks/edit/${task.id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setTaskToDelete(task)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {taskToDelete && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`}
          isLoading={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </>
  );
}

export default TaskList;
