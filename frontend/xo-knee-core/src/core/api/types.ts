/**
 * @xo-knee/api-client Type Definitions
 * 
 * Core types for HTTP client, interceptors, and error handling
 */

/**
 * HTTP method types
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

/**
 * Response status ranges
 */
export type ResponseStatus = 'success' | 'client_error' | 'server_error' | 'timeout' | 'network_error';

/**
 * Request options for API calls
 */
export interface ApiRequestOptions extends RequestInit {
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;

  /** Max retry attempts (default: 3) */
  maxRetries?: number;

  /** Initial retry delay in milliseconds (default: 1000) */
  retryDelayMs?: number;

  /** Whether to apply exponential backoff (default: true) */
  exponentialBackoff?: boolean;

  /** Specific HTTP status codes to retry (default: [408, 429, 500, 502, 503, 504]) */
  retryStatuses?: number[];

  /** Whether to ignore cache (default: false) */
  bypassCache?: boolean;

  /** Whether to handle errors (default: true) */
  handleError?: boolean;

  /** Custom error handler */
  onError?: (error: ApiError) => void;
}

/**
 * API Response structure
 */
export interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  timestamp: Date;
  duration: number; // milliseconds
}

/**
 * API Error structure
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly message: string,
    public readonly data?: any,
    public readonly originalError?: Error
  ) {
    super(message);
    this.name = 'ApiError';
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  /**
   * Check if error is client error (4xx)
   */
  isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /**
   * Check if error is server error (5xx)
   */
  isServerError(): boolean {
    return this.status >= 500 && this.status < 600;
  }

  /**
   * Check if error is auth error (401/403)
   */
  isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }

  /**
   * Check if error is rate limit (429)
   */
  isRateLimit(): boolean {
    return this.status === 429;
  }

  /**
   * Check if error is timeout (408)
   */
  isTimeout(): boolean {
    return this.status === 408;
  }

  /**
   * Get error status category
   */
  getStatusCategory(): ResponseStatus {
    if (this.status >= 400 && this.status < 500) return 'client_error';
    if (this.status >= 500) return 'server_error';
    if (this.status === 408) return 'timeout';
    return 'network_error';
  }
}

/**
 * Interceptor for request/response processing
 */
export interface ApiInterceptor {
  /**
   * Called before request is sent
   * Can modify request options or throw to cancel
   */
  onRequest?: (
    url: string,
    options: ApiRequestOptions
  ) => Promise<{ url: string; options: ApiRequestOptions } | void>;

  /**
   * Called after successful response
   * Can transform response data
   */
  onResponse?: <T = any>(response: ApiResponse<T>) => Promise<ApiResponse<T> | void>;

  /**
   * Called on request error
   * Can handle or rethrow error
   */
  onError?: (error: ApiError) => Promise<ApiError | void>;

  /**
   * Called after all retries exhausted
   */
  onRetryExhausted?: (error: ApiError, attempt: number) => Promise<void>;
}

/**
 * Service configuration
 */
export interface ServiceConfig {
  /** Service name (e.g., 'his', 'opd', 'pacs') */
  name: string;

  /** Base URL for this service */
  baseUrl: string;

  /** Default timeout for requests (ms) */
  timeout?: number;

  /** Default max retries */
  maxRetries?: number;

  /** Auth token for this service (if different from global) */
  authToken?: string;
}

/**
 * API Client configuration
 */
export interface ApiClientConfig {
  /** Default timeout for all requests (ms) */
  defaultTimeout?: number;

  /** Default max retries for all requests */
  defaultMaxRetries?: number;

  /** Global auth token */
  authToken?: string;

  /** Services configuration */
  services?: Record<string, ServiceConfig>;

  /** Global interceptors */
  interceptors?: ApiInterceptor[];

  /** Enable logging (default: false) */
  debug?: boolean;

  /** Custom fetch implementation (default: global fetch) */
  fetch?: typeof fetch;

  /** Cache configuration */
  cache?: {
    enabled?: boolean;
    ttl?: number; // milliseconds
  };
}

/**
 * Request stats for monitoring
 */
export interface RequestStats {
  method: HttpMethod;
  url: string;
  status: number;
  duration: number;
  retries: number;
  timestamp: Date;
  error?: string;
}
