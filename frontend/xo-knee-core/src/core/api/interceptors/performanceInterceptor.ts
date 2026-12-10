/**
 * Performance Interceptor for API Client
 * Tracks API response times and sends metrics to PerformanceMonitor
 * 
 * @module interceptors/performanceInterceptor
 */

import type { ApiInterceptor } from '../types';

/**
 * Performance tracking state (stored on request config)
 */
interface PerformanceState {
  startTime: number;
  endpoint: string;
}

/**
 * Create a performance interceptor for API client
 * 
 * This interceptor:
 * 1. Records start time on outgoing requests
 * 2. Calculates duration on response/error
 * 3. Sends metrics to PerformanceMonitor service
 * 
 * Usage:
 * ```typescript
 * import { createPerformanceInterceptor } from '@xo-knee/api-client';
 * 
 * const client = new ApiClient(config);
 * client.addInterceptor(createPerformanceInterceptor());
 * ```
 */
export function createPerformanceInterceptor(): ApiInterceptor {
  return {
    /**
     * Request interceptor: Record start time
     */
    request: async (config) => {
      const perfState: PerformanceState = {
        startTime: performance.now(),
        endpoint: config.url,
      };

      // Store performance state on config for later retrieval
      (config as any).__perfState = perfState;

      return config;
    },

    /**
     * Response interceptor: Calculate duration and record metric
     */
    response: async (response) => {
      const perfState: PerformanceState | undefined = (response.config as any)?.__perfState;

      if (perfState) {
        const duration = performance.now() - perfState.startTime;
        recordPerformanceMetric(perfState.endpoint, duration, response.status);
      }

      return response;
    },

    /**
     * Error interceptor: Record failed request timing
     */
    error: async (error) => {
      const perfState: PerformanceState | undefined = (error.config as any)?.__perfState;

      if (perfState) {
        const duration = performance.now() - perfState.startTime;
        const status = error.response?.status || 0;
        recordPerformanceMetric(perfState.endpoint, duration, status);
      }

      return error;
    },
  };
}

/**
 * Record API performance metric
 * Dynamically imports PerformanceMonitor to avoid circular dependencies
 */
async function recordPerformanceMetric(
  endpoint: string,
  duration: number,
  status: number
): Promise<void> {
  try {
    // Dynamically import to avoid circular dependencies
    const { performanceMonitor } = await import('@xo-knee/core');

    // Extract base endpoint (remove query params and IDs for grouping)
    const baseEndpoint = normalizeEndpoint(endpoint);

    performanceMonitor.recordAPIResponseTime(baseEndpoint, duration, status);

    // Log slow requests (> 2 seconds)
    if (duration > 2000) {
      console.warn(
        `Slow API request: ${baseEndpoint} took ${duration.toFixed(0)}ms (${status})`
      );
    }
  } catch (error) {
    // Silently fail if PerformanceMonitor not available
    console.debug('Performance monitoring not available for API request:', endpoint);
  }
}

/**
 * Normalize endpoint URL for metrics grouping
 * Converts specific URLs to generic patterns
 * 
 * Examples:
 * - /api/v1/patients/123 → /api/v1/patients/:id
 * - /api/v1/patients/123/appointments → /api/v1/patients/:id/appointments
 * - /api/v1/appointments?page=1&limit=10 → /api/v1/appointments
 */
function normalizeEndpoint(endpoint: string): string {
  try {
    // Parse URL
    const url = new URL(endpoint, 'http://localhost');

    // Remove query params
    let path = url.pathname;

    // Replace UUIDs and numeric IDs with :id
    path = path.replace(/\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '/:id');
    path = path.replace(/\/\d+\//g, '/:id/');
    path = path.replace(/\/\d+$/g, '/:id');

    return path;
  } catch (error) {
    // If URL parsing fails, return original endpoint
    return endpoint.split('?')[0];
  }
}

/**
 * Performance metrics for specific endpoints
 * Useful for tracking per-endpoint performance
 */
export interface EndpointMetrics {
  endpoint: string;
  count: number;
  totalDuration: number;
  averageDuration: number;
  minDuration: number;
  maxDuration: number;
  errorCount: number;
  successCount: number;
}

/**
 * Collect performance metrics per endpoint
 * Useful for analytics and optimization
 */
export function collectEndpointMetrics(): Map<string, EndpointMetrics> {
  const metrics = new Map<string, EndpointMetrics>();

  // This would need to be connected to PerformanceMonitor data
  // Placeholder implementation for now
  return metrics;
}

export default createPerformanceInterceptor;
