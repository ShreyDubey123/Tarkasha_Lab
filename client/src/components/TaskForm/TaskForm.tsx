import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { TaskRequest, TaskStatus } from '../../types/Task';
import { createTask, getTaskById, updateTask } from '../../services/taskService';
import { parseApiError } from '../../services/api';
import { STATUS_OPTIONS } from '../../utils/taskUtils';
import './TaskForm.css';

interface FormErrors {
  title?: string;
  description?: string;
  status?: string;
  dueDate?: string;
}

const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 1000;

function TaskForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [dueDate, setDueDate] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isLoadingTask, setIsLoadingTask] = useState<boolean>(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);

  useEffect(() => {
    if (!id) {
      setIsLoadingTask(false);
      setLoadFailed(false);
      return;
    }

    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setGeneralError('Invalid task ID.');
      setLoadFailed(true);
      setIsLoadingTask(false);
      return;
    }

    let isMounted = true;
    const loadTask = async () => {
      setIsLoadingTask(true);
      setGeneralError(null);
      setLoadFailed(false);
      try {
        const task = await getTaskById(numericId);
        if (!isMounted) return;
        setTitle(task.title);
        setDescription(task.description ?? '');
        setStatus(task.status);
        setDueDate(task.dueDate ?? '');
      } catch (error) {
        if (!isMounted) return;
        setGeneralError(parseApiError(error).message);
        setLoadFailed(true);
      } finally {
        if (isMounted) setIsLoadingTask(false);
      }
    };

    loadTask();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const validate = (): FormErrors => {
    const errors: FormErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      errors.title = 'Title is required and cannot be blank.';
    } else if (title.length > MAX_TITLE_LENGTH) {
      errors.title = `Title must not exceed ${MAX_TITLE_LENGTH} characters.`;
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      errors.description = `Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters.`;
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGeneralError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const payload: TaskRequest = {
      title: title.trim(),
      description,
      status,
      dueDate: dueDate ? dueDate : null,
    };

    try {
      if (isEditMode && id) {
        await updateTask(Number(id), payload);
        navigate('/', {
          state: { successMessage: 'Task updated successfully.' },
        });
      } else {
        await createTask(payload);
        navigate('/', {
          state: { successMessage: 'Task created successfully.' },
        });
      }
    } catch (error) {
      const apiError = parseApiError(error);
      if (apiError.fieldErrors) {
        setFieldErrors({
          title: apiError.fieldErrors.title,
          description: apiError.fieldErrors.description,
          status: apiError.fieldErrors.status,
          dueDate: apiError.fieldErrors.dueDate,
        });
      }
      setGeneralError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingTask) {
    return (
      <div className="task-form-container">
        <div className="loading-state" role="status">
          Loading task details...
        </div>
      </div>
    );
  }

  return (
    <section className="task-form-container">
      <div className="task-form-card">
        <div className="task-form-header">
          <h1 className="task-form-title">
            {isEditMode ? 'Edit Task' : 'Create New Task'}
          </h1>
          <p className="task-form-subtitle">
            {isEditMode
              ? 'Update the task details below and save your changes.'
              : 'Fill in the details below to add a new task.'}
          </p>
        </div>

        {generalError && (
          <div className="alert alert-error" role="alert">
            <span>{generalError}</span>
          </div>
        )}

        {loadFailed ? (
          <div className="form-actions">
            <Link to="/" className="btn btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="task-title" className="form-label">
                  Title<span className="required-mark">*</span>
                </label>
                <span className="char-counter">
                  {title.length}/{MAX_TITLE_LENGTH}
                </span>
              </div>
              <input
                id="task-title"
                name="title"
                type="text"
                className={`form-control${fieldErrors.title ? ' has-error' : ''}`}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (fieldErrors.title) {
                    setFieldErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                placeholder="Enter task title"
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={fieldErrors.title ? 'title-error' : undefined}
              />
              {fieldErrors.title && (
                <p id="title-error" className="field-error" role="alert">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="task-description" className="form-label">
                  Description
                </label>
                <span className="char-counter">
                  {description.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
              <textarea
                id="task-description"
                name="description"
                className={`form-control form-textarea${
                  fieldErrors.description ? ' has-error' : ''
                }`}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      description: undefined,
                    }));
                  }
                }}
                placeholder="Optional task details"
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description ? 'description-error' : undefined
                }
              />
              {fieldErrors.description && (
                <p id="description-error" className="field-error" role="alert">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="task-status" className="form-label">
                  Status
                </label>
                <select
                  id="task-status"
                  name="status"
                  className={`form-control${
                    fieldErrors.status ? ' has-error' : ''
                  }`}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.status && (
                  <p className="field-error" role="alert">
                    {fieldErrors.status}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="task-due-date" className="form-label">
                  Due Date
                </label>
                <input
                  id="task-due-date"
                  name="dueDate"
                  type="date"
                  className={`form-control${
                    fieldErrors.dueDate ? ' has-error' : ''
                  }`}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                {fieldErrors.dueDate && (
                  <p className="field-error" role="alert">
                    {fieldErrors.dueDate}
                  </p>
                )}
              </div>
            </div>

            <div className="form-actions">
              <Link to="/" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isEditMode
                    ? 'Updating...'
                    : 'Creating...'
                  : isEditMode
                    ? 'Update Task'
                    : 'Create Task'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default TaskForm;
