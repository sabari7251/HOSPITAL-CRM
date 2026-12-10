/**
 * Error Handling Utility Functions
 */
/**
 * Custom Error class for application errors
 */
export declare class AppError extends Error {
    message: string;
    code: string;
    statusCode: number;
    originalError?: Error;
    constructor(message: string, code?: string, statusCode?: number, originalError?: Error);
    toJSON(): {
        message: string;
        code: string;
        statusCode: number;
    };
}
/**
 * Error class for validation errors
 */
export declare class ValidationError extends AppError {
    message: string;
    errors: Record<string, string[]>;
    constructor(message: string, errors?: Record<string, string[]>);
}
/**
 * Error class for network/API errors
 */
export declare class NetworkError extends AppError {
    message: string;
    statusCode: number;
    originalError?: Error;
    constructor(message: string, statusCode?: number, originalError?: Error);
}
/**
 * Error class for authentication errors
 */
export declare class AuthError extends AppError {
    message: string;
    originalError?: Error;
    constructor(message: string, originalError?: Error);
}
/**
 * Error class for authorization errors
 */
export declare class PermissionError extends AppError {
    message: string;
    originalError?: Error;
    constructor(message: string, originalError?: Error);
}
/**
 * Error class for not found errors
 */
export declare class NotFoundError extends AppError {
    message: string;
    originalError?: Error;
    constructor(message: string, originalError?: Error);
}
/**
 * Parse error from various sources and return standardized AppError
 * @example
 * handleError(new Error('Something went wrong')) => AppError
 * handleError('Failed to save') => AppError
 * handleError({ message: 'API Error', statusCode: 500 }) => AppError
 */
export declare const parseError: (error: unknown) => AppError;
/**
 * Get user-friendly error message
 * @example
 * getErrorMessage(error) => 'Something went wrong. Please try again.'
 */
export declare const getErrorMessage: (error: unknown) => string;
/**
 * Check if error is recoverable (user can retry)
 * @example
 * isRecoverableError(networkError) => true
 * isRecoverableError(authError) => false
 */
export declare const isRecoverableError: (error: unknown) => boolean;
/**
 * Log error to console (in development)
 * @example
 * logError(error) => Logs error to console
 */
export declare const logError: (error: unknown, context?: string) => void;
/**
 * Retry async operation with exponential backoff
 * @example
 * retryAsync(() => fetch('/api/data'), 3, 1000)
 */
export declare const retryAsync: <T>(fn: () => Promise<T>, maxAttempts?: number, initialDelayMs?: number) => Promise<T>;
/**
 * Create error handler for React Query mutations
 * @example
 * mutation.mutate(data, {
 *   onError: createMutationErrorHandler(notification),
 * })
 */
export declare const createMutationErrorHandler: (onError?: (error: AppError) => void) => (error: unknown) => void;
/**
 * Create error handler for React Query queries
 * @example
 * useQuery({
 *   queryKey: ['data'],
 *   queryFn: async () => { ... },
 *   onError: createQueryErrorHandler(),
 * })
 */
export declare const createQueryErrorHandler: (onError?: (error: AppError) => void) => (error: unknown) => void;
/**
 * Handle API response errors
 * @example
 * handleApiResponse(response) => throws NetworkError if not ok
 */
export declare const handleApiResponse: <T>(response: Response) => Promise<T>;
/**
 * Validate API response has expected fields
 * @example
 * validateApiData(data, ['id', 'name']) => throws ValidationError if missing
 */
export declare const validateApiData: <T>(data: unknown, requiredFields: string[]) => data is T;
/**
 * Create safe async handler (catches and logs errors)
 * @example
 * const handleClick = safeAsync(async () => {
 *   await saveData();
 *   notification.success('Saved!');
 * }, (error) => notification.error(getErrorMessage(error)))
 */
export declare const safeAsync: <T extends any[], R>(fn: (...args: T) => Promise<R>, onError?: (error: AppError) => void) => (...args: T) => Promise<R | void>;
/**
 * Type guard to check if error is AppError
 * @example
 * if (isAppError(error)) { ... }
 */
export declare const isAppError: (error: unknown) => error is AppError;
/**
 * Type guard to check if error is ValidationError
 * @example
 * if (isValidationError(error)) { ... }
 */
export declare const isValidationError: (error: unknown) => error is ValidationError;
/**
 * Type guard to check if error is NetworkError
 * @example
 * if (isNetworkError(error)) { ... }
 */
export declare const isNetworkError: (error: unknown) => error is NetworkError;
/**
 * Type guard to check if error is AuthError
 * @example
 * if (isAuthError(error)) { ... }
 */
export declare const isAuthError: (error: unknown) => error is AuthError;
/**
 * Type guard to check if error is PermissionError
 * @example
 * if (isPermissionError(error)) { ... }
 */
export declare const isPermissionError: (error: unknown) => error is PermissionError;
//# sourceMappingURL=errors.d.ts.map