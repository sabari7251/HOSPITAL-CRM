/**
 * Standardized Platform Error Definitions
 */

export type ErrorCategory =
  | 'AUTH'
  | 'FORBIDDEN'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'SERVER'
  | 'MFE'
  | 'UNKNOWN';

export interface PlatformErrorPayload {
  code: string;
  category: ErrorCategory;
  message: string;
  status?: number;
  retryable: boolean;
  correlationId?: string;
  details?: unknown;
}

export class PlatformError extends Error {
  public readonly code: string;
  public readonly category: ErrorCategory;
  public readonly status?: number;
  public readonly retryable: boolean;
  public readonly correlationId?: string;
  public readonly details?: unknown;

  constructor(payload: PlatformErrorPayload) {
    super(payload.message);
    this.name = 'PlatformError';
    this.code = payload.code;
    this.category = payload.category;
    this.status = payload.status;
    this.retryable = payload.retryable;
    this.correlationId = payload.correlationId;
    this.details = payload.details;
  }

  public static fromHttp(status: number, message: string, details?: unknown): PlatformError {
    let category: ErrorCategory = 'UNKNOWN';
    let retryable = false;

    if (status === 401) {
      category = 'AUTH';
    } else if (status === 403) {
      category = 'FORBIDDEN';
    } else if (status === 404) {
      category = 'NOT_FOUND';
    } else if (status === 422 || status === 400) {
      category = 'VALIDATION';
    } else if (status === 408 || status === 504) {
      category = 'TIMEOUT';
      retryable = true;
    } else if (status >= 500) {
      category = 'SERVER';
      retryable = true;
    }

    return new PlatformError({
      code: `HTTP_${status}`,
      category,
      message: message || `HTTP Request failed with status ${status}`,
      status,
      retryable,
      details,
    });
  }
}
