/**
 * API Error Handler Utility
 * Centralized error handling for API calls
 */

export interface ApiError {
  status: number;
  message: string;
  details?: any;
}

/**
 * Parse API error response
 */
export const parseApiError = (error: any): ApiError => {
  // Handle network errors
  if (!error.response) {
    return {
      status: 0,
      message: error.message || 'Network error. Please check your connection.',
      details: error
    };
  }

  const { status, data } = error.response;

  // Handle common HTTP errors
  const errorMessages: Record<number, string> = {
    400: 'Bad request. Please check your input.',
    401: 'Unauthorized. Please log in again.',
    403: 'Forbidden. You do not have permission to access this resource.',
    404: 'Resource not found.',
    409: 'Conflict. The resource already exists or there is a conflict.',
    422: 'Validation error. Please check your input.',
    500: 'Internal server error. Please try again later.',
    502: 'Bad gateway. Please try again later.',
    503: 'Service unavailable. Please try again later.'
  };

  const message = data?.message || errorMessages[status] || `Error ${status}`;

  return {
    status,
    message,
    details: data
  };
};

/**
 * Get user-friendly error message
 */
export const getErrorMessage = (error: any): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.message) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
};

/**
 * Retry handler for failed API calls
 */
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> => {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as any;

      // Don't retry on client errors (4xx)
      if ((error as any).response?.status >= 400 && (error as any).response?.status < 500) {
        throw error;
      }

      // Wait before retrying
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
      }
    }
  }

  throw lastError;
};

/**
 * Validate API response
 */
export const validateApiResponse = (response: any, expectedFields: string[] = []): void => {
  if (!response) {
    throw new Error('Empty response from server');
  }

  for (const field of expectedFields) {
    if (!(field in response)) {
      throw new Error(`Missing required field in response: ${field}`);
    }
  }
};

/**
 * Format API error for display
 */
export const formatErrorForDisplay = (error: any): string => {
  const apiError = parseApiError(error);

  if (apiError.status === 0) {
    return 'Unable to connect to the server. Please check your internet connection.';
  }

  if (apiError.status >= 500) {
    return 'Server error. Our team has been notified. Please try again later.';
  }

  return apiError.message;
};

export default {
  parseApiError,
  getErrorMessage,
  withRetry,
  validateApiResponse,
  formatErrorForDisplay
};
