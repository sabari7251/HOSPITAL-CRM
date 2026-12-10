/**
 * @xo-knee/api-client
 * 
 * Production-grade HTTP client for Healthcare ERP
 * 
 * Features:
 * - Service routing (his, opd, pacs, lims, etc.)
 * - Request/response interceptors
 * - Automatic retry with exponential backoff
 * - Request timeout handling
 * - Auth token management
 * - Response caching
 * - Request monitoring and stats
 * - Healthcare-specific endpoints (patients, appointments, medical records, etc.)
 * - Performance tracking with interceptors
 * 
 * Usage:
 * ```typescript
 * import { createApiClient, createPerformanceInterceptor } from '@xo-knee/api-client';
 * 
 * const client = createApiClient({
 *   defaultTimeout: 30000,
 *   defaultMaxRetries: 3,
 *   services: {
 *     his: { name: 'his', baseUrl: 'https://his-api.example.com' },
 *     opd: { name: 'opd', baseUrl: 'https://opd-api.example.com' },
 *   },
 * });
 * 
 * // Add performance tracking
 * client.addInterceptor(createPerformanceInterceptor());
 * 
 * // Simple GET request
 * const response = await client.get('/patients');
 * 
 * // With retry options
 * const response = await client.post('/appointments', data, {
 *   maxRetries: 5,
 *   timeout: 60000,
 * });
 * ```
 */

// Type exports
export type {
  HttpMethod,
  ResponseStatus,
  ApiRequestOptions,
  ApiResponse,
  ApiInterceptor,
  ServiceConfig,
  ApiClientConfig,
  RequestStats,
} from './types';

// Error export
export { ApiError } from './types';

// Client exports
export { ApiClient, createApiClient, getApiClient } from './ApiClient';

export {
  HealthcareApiClient,
  createHealthcareApiClient,
} from './HealthcareApiClient';

// Interceptors exports (Phase 4 - Performance Monitoring)
export { createPerformanceInterceptor, collectEndpointMetrics } from './interceptors';
export type { EndpointMetrics } from './interceptors';

// Default export
export { ApiClient as default } from './ApiClient';
