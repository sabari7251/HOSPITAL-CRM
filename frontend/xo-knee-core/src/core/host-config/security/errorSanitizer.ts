/**
 * Error Message Sanitizer
 * Removes/masks sensitive PII from error messages before displaying to user
 *
 * COMPLIANCE:
 * - HIPAA 164.312(a)(2) - Access controls, audit controls
 * - GDPR Article 32 - Prevent information disclosure
 * - PCI DSS 6.5.6 - Prevent information leakage
 */

import { maskText, maskObject, detectSensitiveData } from './maskingUtils';

export interface ErrorSanitizationConfig {
  maskPii: boolean; // Mask PII in error messages
  genericMessage: boolean; // Show generic message instead of real error
  logOriginal: boolean; // Log original error for debugging (to secure log)
  allowedFields?: string[]; // Fields allowed in error message
}

const DEFAULT_CONFIG: ErrorSanitizationConfig = {
  maskPii: true,
  genericMessage: process.env.NODE_ENV === 'production',
  logOriginal: true,
  allowedFields: ['message', 'code', 'status', 'statusCode'],
};

let currentConfig = { ...DEFAULT_CONFIG };

// Secure error log for debugging (not sent to client)
const secureErrorLog: Array<{ timestamp: string; error: any; sanitized: any }> = [];

/**
 * Sanitize error for display to user
 * @param error - Error object or message
 * @param config - Configuration options
 * @returns Sanitized error message safe to display
 */
export function sanitizeError(
  error: any,
  config?: Partial<ErrorSanitizationConfig>
): string {
  const finalConfig = { ...currentConfig, ...config };

  if (!error) {
    return 'An error occurred. Please try again.';
  }

  // Log original error for debugging
  if (finalConfig.logOriginal) {
    logSecureError(error);
  }

  const errorMessage = getErrorMessage(error);

  // Check for sensitive data
  if (finalConfig.maskPii) {
    const sensitiveData = detectSensitiveData(errorMessage);
    if (sensitiveData.length > 0) {
      // Contains sensitive data, sanitize it
      return sanitizeErrorMessage(errorMessage, finalConfig);
    }
  }

  // For production, show generic message
  if (finalConfig.genericMessage) {
    return getGenericErrorMessage(error);
  }

  return errorMessage;
}

/**
 * Sanitize error object for display
 * @param error - Error object
 * @param config - Configuration options
 * @returns Sanitized error object
 */
export function sanitizeErrorObject(
  error: any,
  config?: Partial<ErrorSanitizationConfig>
): Record<string, any> {
  const finalConfig = { ...currentConfig, ...config };

  if (!error || typeof error !== 'object') {
    return { message: 'An error occurred' };
  }

  const sanitized: Record<string, any> = {};

  for (const [key, value] of Object.entries(error)) {
    // Only include allowed fields
    if (finalConfig.allowedFields?.includes(key)) {
      sanitized[key] = value;
      continue;
    }

    // Skip sensitive fields
    if (isSensitiveField(key)) {
      continue;
    }

    // Sanitize string values
    if (typeof value === 'string') {
      if (finalConfig.maskPii) {
        sanitized[key] = maskText(value);
      } else {
        sanitized[key] = value;
      }
    } else if (typeof value === 'object' && value !== null) {
      // Recursively sanitize nested objects
      sanitized[key] = sanitizeErrorObject(value, finalConfig);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Sanitize HTTP error response
 * @param status - HTTP status code
 * @param response - Response body
 * @returns Sanitized error message
 */
export function sanitizeHttpError(status: number, response: any): string {
  const config = currentConfig;

  // Log original error
  if (config.logOriginal) {
    logSecureError({ status, response });
  }

  // For production, show generic message
  if (config.genericMessage) {
    return getGenericHttpErrorMessage(status);
  }

  if (!response) {
    return `HTTP Error ${status}`;
  }

  const message = response.message || response.error || String(response);

  if (config.maskPii) {
    return maskText(message);
  }

  return message;
}

/**
 * Get generic error message based on error code
 */
function getGenericErrorMessage(error: any): string {
  const code = error?.code || error?.statusCode || 'UNKNOWN_ERROR';

  const genericMessages: Record<string, string> = {
    UNAUTHORIZED: 'Authentication failed. Please log in again.',
    FORBIDDEN: 'You do not have permission to access this resource.',
    NOT_FOUND: 'The requested resource was not found.',
    CONFLICT: 'A conflict occurred. Please try again.',
    INVALID_REQUEST: 'Invalid request. Please check your input.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    NETWORK_ERROR: 'Network connection error. Please try again.',
    TIMEOUT_ERROR: 'Request timeout. Please try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    UNKNOWN_ERROR: 'An error occurred. Please try again.',
  };

  return genericMessages[String(code).toUpperCase()] || 'An error occurred. Please try again.';
}

/**
 * Get generic HTTP error message
 */
function getGenericHttpErrorMessage(status: number): string {
  const messages: Record<number, string> = {
    400: 'Invalid request. Please check your input.',
    401: 'Authentication failed. Please log in again.',
    403: 'You do not have permission to access this resource.',
    404: 'The requested resource was not found.',
    409: 'A conflict occurred. Please try again.',
    429: 'Too many requests. Please wait and try again.',
    500: 'Server error. Please try again later.',
    502: 'Bad gateway. Please try again later.',
    503: 'Service unavailable. Please try again later.',
  };

  return messages[status] || 'An error occurred. Please try again.';
}

/**
 * Sanitize error message by masking sensitive data
 */
function sanitizeErrorMessage(message: string, config: ErrorSanitizationConfig): string {
  if (!message) return '';

  let sanitized = maskText(message);

  // Remove paths/file names
  sanitized = sanitized.replace(/\/[a-zA-Z0-9_./-]+/g, '[path]');

  // Remove URLs
  sanitized = sanitized.replace(/https?:\/\/[^\s]+/g, '[url]');

  // Remove SQL queries
  sanitized = sanitized.replace(/SELECT|INSERT|UPDATE|DELETE|FROM|WHERE/gi, '[sql]');

  // Remove stack traces
  sanitized = sanitized.split('\n')[0]; // Only first line

  return sanitized || 'An error occurred';
}

/**
 * Check if a field is sensitive
 */
function isSensitiveField(fieldName: string): boolean {
  const sensitiveFields = [
    'password',
    'token',
    'secret',
    'apiKey',
    'authToken',
    'refreshToken',
    'accessToken',
    'credential',
    'privateKey',
  ];

  return sensitiveFields.some((field) =>
    fieldName.toLowerCase().includes(field.toLowerCase())
  );
}

/**
 * Get error message from various error types
 */
function getErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (error?.message) {
    return String(error.message);
  }

  if (error?.error) {
    return String(error.error);
  }

  return String(error) || 'Unknown error';
}

/**
 * Log error securely for debugging (not sent to client)
 */
function logSecureError(error: any): void {
  try {
    secureErrorLog.push({
      timestamp: new Date().toISOString(),
      error,
      sanitized: sanitizeErrorObject(error),
    });

    // Keep only last 100 errors in memory
    if (secureErrorLog.length > 100) {
      secureErrorLog.shift();
    }
  } catch (e) {
    // Silently fail
  }
}

/**
 * Get secure error log (for debugging only, should be restricted to admin)
 * WARNING: Contains sensitive data
 */
export function getSecureErrorLog(): Array<{ timestamp: string; error: any; sanitized: any }> {
  console.warn('[SECURITY] Accessing secure error log. This should only be by authorized admins.');
  return [...secureErrorLog];
}

/**
 * Clear secure error log
 */
export function clearSecureErrorLog(): void {
  secureErrorLog.length = 0;
}

/**
 * Initialize error sanitization
 * @param config - Configuration options
 */
export function initErrorSanitization(config?: Partial<ErrorSanitizationConfig>): void {
  currentConfig = { ...DEFAULT_CONFIG, ...config };
}

/**
 * Update error sanitization config
 */
export function updateErrorSanitizationConfig(config: Partial<ErrorSanitizationConfig>): void {
  currentConfig = { ...currentConfig, ...config };
}

/**
 * Get current error sanitization config
 */
export function getErrorSanitizationConfig(): ErrorSanitizationConfig {
  return { ...currentConfig };
}

/**
 * Wrapper for async functions with automatic error sanitization
 */
export async function withErrorSanitization<T>(
  fn: () => Promise<T>,
  config?: Partial<ErrorSanitizationConfig>
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    const sanitized = sanitizeError(error, config);
    throw new Error(sanitized);
  }
}

/**
 * Wrapper for sync functions with automatic error sanitization
 */
export function withErrorSanitizationSync<T>(
  fn: () => T,
  config?: Partial<ErrorSanitizationConfig>
): T {
  try {
    return fn();
  } catch (error) {
    const sanitized = sanitizeError(error, config);
    throw new Error(sanitized);
  }
}

export default {
  sanitizeError,
  sanitizeErrorObject,
  sanitizeHttpError,
  initErrorSanitization,
  updateErrorSanitizationConfig,
  getErrorSanitizationConfig,
  getSecureErrorLog,
  clearSecureErrorLog,
  withErrorSanitization,
  withErrorSanitizationSync,
};
