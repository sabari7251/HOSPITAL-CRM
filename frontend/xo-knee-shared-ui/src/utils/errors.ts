/**
 * Error Handling Utility Functions
 */

/**
 * Custom Error class for application errors
 */
export class AppError extends Error {
  constructor(
    public message: string,
    public code: string = 'UNKNOWN_ERROR',
    public statusCode: number = 500,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }

  toJSON() {
    return {
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
    };
  }
}

/**
 * Error class for validation errors
 */
export class ValidationError extends AppError {
  constructor(
    public message: string,
    public errors: Record<string, string[]> = {}
  ) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Error class for network/API errors
 */
export class NetworkError extends AppError {
  constructor(
    public message: string,
    public statusCode: number = 0,
    public originalError?: Error
  ) {
    super(message, 'NETWORK_ERROR', statusCode, originalError);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

/**
 * Error class for authentication errors
 */
export class AuthError extends AppError {
  constructor(public message: string, public originalError?: Error) {
    super(message, 'AUTH_ERROR', 401, originalError);
    this.name = 'AuthError';
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

/**
 * Error class for authorization errors
 */
export class PermissionError extends AppError {
  constructor(public message: string, public originalError?: Error) {
    super(message, 'PERMISSION_ERROR', 403, originalError);
    this.name = 'PermissionError';
    Object.setPrototypeOf(this, PermissionError.prototype);
  }
}

/**
 * Error class for not found errors
 */
export class NotFoundError extends AppError {
  constructor(public message: string, public originalError?: Error) {
    super(message, 'NOT_FOUND', 404, originalError);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Parse error from various sources and return standardized AppError
 * @example
 * handleError(new Error('Something went wrong')) => AppError
 * handleError('Failed to save') => AppError
 * handleError({ message: 'API Error', statusCode: 500 }) => AppError
 */
export const parseError = (error: unknown): AppError => {
  // If already an AppError, return it
  if (error instanceof AppError) {
    return error;
  }

  // If it's a standard Error
  if (error instanceof Error) {
    return new AppError(error.message, 'UNKNOWN_ERROR', 500, error);
  }

  // If it's a Response (fetch error)
  if (error && typeof error === 'object' && 'status' in error && 'statusText' in error) {
    const response = error as Response;
    return new NetworkError(response.statusText, response.status);
  }

  // If it's a plain object with error info
  if (error && typeof error === 'object') {
    const obj = error as Record<string, any>;
    return new AppError(
      obj.message || 'Unknown error',
      obj.code || 'UNKNOWN_ERROR',
      obj.statusCode || 500
    );
  }

  // If it's a string
  if (typeof error === 'string') {
    return new AppError(error, 'UNKNOWN_ERROR', 500);
  }

  // Fallback
  return new AppError('An unknown error occurred', 'UNKNOWN_ERROR', 500);
};

/**
 * Get user-friendly error message
 * @example
 * getErrorMessage(error) => 'Something went wrong. Please try again.'
 */
export const getErrorMessage = (error: unknown): string => {
  const appError = parseError(error);

  // Map error codes to user-friendly messages
  const errorMessages: Record<string, string> = {
    VALIDATION_ERROR: 'Please check your input and try again',
    NETWORK_ERROR: 'Network connection failed. Please check your internet and try again',
    AUTH_ERROR: 'Please log in and try again',
    PERMISSION_ERROR: 'You do not have permission to perform this action',
    NOT_FOUND: 'The requested resource was not found',
    UNKNOWN_ERROR: 'Something went wrong. Please try again',
  };

  return errorMessages[appError.code] || appError.message;
};

/**
 * Check if error is recoverable (user can retry)
 * @example
 * isRecoverableError(networkError) => true
 * isRecoverableError(authError) => false
 */
export const isRecoverableError = (error: unknown): boolean => {
  const appError = parseError(error);

  // These errors are NOT recoverable (user must do something different)
  const nonRecoverableCodes = ['AUTH_ERROR', 'PERMISSION_ERROR', 'VALIDATION_ERROR'];

  return !nonRecoverableCodes.includes(appError.code);
};

/**
 * Log error to console (in development)
 * @example
 * logError(error) => Logs error to console
 */
export const logError = (error: unknown, context?: string): void => {
  const appError = parseError(error);

  if (process.env.NODE_ENV === 'development') {
    console.error(
      `[Error${context ? ` - ${context}` : ''}]`,
      {
        message: appError.message,
        code: appError.code,
        statusCode: appError.statusCode,
        originalError: appError.originalError,
      }
    );
  }

  // In production, you might send to error tracking service
  // sendToErrorTracker(appError);
};

/**
 * Retry async operation with exponential backoff
 * @example
 * retryAsync(() => fetch('/api/data'), 3, 1000)
 */
export const retryAsync = async <T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  initialDelayMs: number = 1000
): Promise<T> => {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxAttempts) {
        const delayMs = initialDelayMs * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError || new Error('Max retry attempts exceeded');
};

/**
 * Create error handler for React Query mutations
 * @example
 * mutation.mutate(data, {
 *   onError: createMutationErrorHandler(notification),
 * })
 */
export const createMutationErrorHandler = (
  onError?: (error: AppError) => void
) => {
  return (error: unknown) => {
    const appError = parseError(error);
    logError(appError, 'Mutation');

    if (onError) {
      onError(appError);
    }
  };
};

/**
 * Create error handler for React Query queries
 * @example
 * useQuery({
 *   queryKey: ['data'],
 *   queryFn: async () => { ... },
 *   onError: createQueryErrorHandler(),
 * })
 */
export const createQueryErrorHandler = (
  onError?: (error: AppError) => void
) => {
  return (error: unknown) => {
    const appError = parseError(error);
    logError(appError, 'Query');

    if (onError) {
      onError(appError);
    }
  };
};

/**
 * Handle API response errors
 * @example
 * handleApiResponse(response) => throws NetworkError if not ok
 */
export const handleApiResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    try {
      const data = await response.json();
      throw new NetworkError(
        data.message || response.statusText,
        response.status
      );
    } catch (err) {
      throw new NetworkError(response.statusText, response.status);
    }
  }

  return response.json();
};

/**
 * Validate API response has expected fields
 * @example
 * validateApiData(data, ['id', 'name']) => throws ValidationError if missing
 */
export const validateApiData = <T>(
  data: unknown,
  requiredFields: string[]
): data is T => {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Response is not an object');
  }

  const obj = data as Record<string, any>;

  for (const field of requiredFields) {
    if (!(field in obj)) {
      throw new ValidationError(`Missing required field: ${field}`);
    }
  }

  return true;
};

/**
 * Create safe async handler (catches and logs errors)
 * @example
 * const handleClick = safeAsync(async () => {
 *   await saveData();
 *   notification.success('Saved!');
 * }, (error) => notification.error(getErrorMessage(error)))
 */
export const safeAsync = <T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  onError?: (error: AppError) => void
) => {
  return async (...args: T): Promise<R | void> => {
    try {
      return await fn(...args);
    } catch (error) {
      const appError = parseError(error);
      logError(appError);

      if (onError) {
        onError(appError);
      }
    }
  };
};

/**
 * Type guard to check if error is AppError
 * @example
 * if (isAppError(error)) { ... }
 */
export const isAppError = (error: unknown): error is AppError => {
  return error instanceof AppError;
};

/**
 * Type guard to check if error is ValidationError
 * @example
 * if (isValidationError(error)) { ... }
 */
export const isValidationError = (error: unknown): error is ValidationError => {
  return error instanceof ValidationError;
};

/**
 * Type guard to check if error is NetworkError
 * @example
 * if (isNetworkError(error)) { ... }
 */
export const isNetworkError = (error: unknown): error is NetworkError => {
  return error instanceof NetworkError;
};

/**
 * Type guard to check if error is AuthError
 * @example
 * if (isAuthError(error)) { ... }
 */
export const isAuthError = (error: unknown): error is AuthError => {
  return error instanceof AuthError;
};

/**
 * Type guard to check if error is PermissionError
 * @example
 * if (isPermissionError(error)) { ... }
 */
export const isPermissionError = (error: unknown): error is PermissionError => {
  return error instanceof PermissionError;
};
