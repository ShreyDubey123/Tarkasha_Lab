import axios, { AxiosError } from 'axios';
import type { BackendErrorResponse } from '../types/Task';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export class ApiError extends Error {
  public readonly status?: number;
  public readonly fieldErrors?: Record<string, string>;
  public readonly isNetworkError: boolean;

  constructor(
    message: string,
    options?: {
      status?: number;
      fieldErrors?: Record<string, string>;
      isNetworkError?: boolean;
    },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options?.status;
    this.fieldErrors = options?.fieldErrors;
    this.isNetworkError = options?.isNetworkError ?? false;
  }
}

export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<BackendErrorResponse>;

    // Network error (backend down, CORS issue, DNS failure, or timeout)
    if (!axiosError.response) {
      return new ApiError(
        'Unable to reach the server. Please check that the backend is running on http://localhost:8080.',
        { isNetworkError: true },
      );
    }

    const { status, data } = axiosError.response;
    const backendMessage = data?.message;
    const fieldErrors = data?.fieldErrors;

    if (status === 400) {
      return new ApiError(
        backendMessage || 'Validation failed. Please check your input.',
        { status, fieldErrors },
      );
    }

    if (status === 404) {
      return new ApiError(backendMessage || 'Task not found.', { status });
    }

    if (status >= 500) {
      return new ApiError(
        backendMessage || 'Server error occurred. Please try again later.',
        { status },
      );
    }

    return new ApiError(
      backendMessage || axiosError.message || 'An unexpected error occurred.',
      { status, fieldErrors },
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  return new ApiError('An unexpected error occurred.');
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(parseApiError(error)),
);

export default api;
