import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Task, TaskStatus } from '../../types/Task';
import { getAllTasks } from '../../services/taskService';
import { parseApiError } from '../../services/api';
import TaskList from '../TaskList/TaskList';
import './Dashboard.css';

type FilterValue = 'ALL' | TaskStatus;

interface LocationState {
  successMessage?: string;
}

function Dashboard() {
  const location = useLocation();
  const initialState = (location.state as LocationState | null) ?? null;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    initialState?.successMessage ?? null,
  );
  const [filter, setFilter] = useState<FilterValue>('ALL');

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getAllTasks();
      setTasks(data);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const state = location.state as LocationState | null;
    if (state?.successMessage) {
      setSuccessMessage(state.successMessage);
    }
  }, [location.state]);

  const counts = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        acc.total += 1;
        if (task.status === 'TODO') acc.todo += 1;
        if (task.status === 'IN_PROGRESS') acc.inProgress += 1;
        if (task.status === 'COMPLETED') acc.completed += 1;
        return acc;
      },
      { total: 0, todo: 0, inProgress: 0, completed: 0 },
    );
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (filter === 'ALL') return tasks;
    return tasks.filter((task) => task.status === filter);
  }, [tasks, filter]);

  const handleTaskDeleted = (deletedId: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== deletedId));
    setErrorMessage(null);
    setSuccessMessage('Task deleted successfully.');
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    );
    setErrorMessage(null);
    setSuccessMessage('Task status updated.');
  };

  const handleActionError = (message: string) => {
    setSuccessMessage(null);
    setErrorMessage(message);
  };

  return (
    <section aria-label="Task Dashboard">
      <div className="dashboard-top">
        <div>
          <h1 className="dashboard-title">Task Dashboard</h1>
          <p className="dashboard-subtitle">
            Create, track, update, and organize your tasks in one place.
          </p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          + Add New Task
        </Link>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          <span>{successMessage}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSuccessMessage(null)}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <span>{errorMessage}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchTasks}
          >
            Retry
          </button>
        </div>
      )}

      <div className="stats-grid" aria-label="Task statistics">
        <div className="stat-card stat-card-total">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value" data-testid="stat-total">
            {counts.total}
          </div>
        </div>
        <div className="stat-card stat-card-todo">
          <div className="stat-label">To Do</div>
          <div className="stat-value" data-testid="stat-todo">
            {counts.todo}
          </div>
        </div>
        <div className="stat-card stat-card-in-progress">
          <div className="stat-label">In Progress</div>
          <div className="stat-value" data-testid="stat-in-progress">
            {counts.inProgress}
          </div>
        </div>
        <div className="stat-card stat-card-completed">
          <div className="stat-label">Completed</div>
          <div className="stat-value" data-testid="stat-completed">
            {counts.completed}
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter by status">
          {(
            [
              { value: 'ALL', label: `All (${counts.total})` },
              { value: 'TODO', label: `To Do (${counts.todo})` },
              { value: 'IN_PROGRESS', label: `In Progress (${counts.inProgress})` },
              { value: 'COMPLETED', label: `Completed (${counts.completed})` },
            ] as { value: FilterValue; label: string }[]
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              className={`filter-pill${filter === item.value ? ' active' : ''}`}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={fetchTasks}
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {isLoading ? (
        <div className="loading-state" role="status">
          Loading tasks...
        </div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onDeleted={handleTaskDeleted}
          onUpdated={handleTaskUpdated}
          onError={handleActionError}
          emptyMessage={
            filter === 'ALL'
              ? 'No tasks yet. Create your first task to get started.'
              : 'No tasks match the selected status filter.'
          }
        />
      )}
    </section>
  );
}

export default Dashboard;
