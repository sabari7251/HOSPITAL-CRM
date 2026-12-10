/**
 * React Query Configuration & Tuning
 * 
 * Optimizes caching, stale times, garbage collection, and mutations
 * for healthcare-specific use cases.
 * 
 * Key concerns:
 * - Patient data: Relatively stable (cache 5 min)
 * - Appointments: Frequently updated (cache 5 min, aggressive refetch)
 * - Scheduling: Real-time (cache 1-5 min, manual refetch)
 * - Medical records: Immutable once created (cache 1 hour)
 * - Audit logs: Immutable (cache 1 hour)
 * 
 * Per-query retry logic:
 * - Read queries: Retry 3x with exponential backoff (1s, 2s, 4s)
 * - Write mutations: No automatic retry (client-side confirmation required)
 * - Network errors: Retry immediately on reconnect
 * - Server errors (5xx): Retry with backoff
 * - Client errors (4xx): Don't retry (except 408, 429)
 */

import {
  QueryClient,
  DefaultOptions,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import { getConfigValue } from './EnvConfig';

/**
 * Healthcare-specific retry strategy
 */
export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  backoffMultiplier: number;
  maxDelayMs: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 1000,      // 1 second
  backoffMultiplier: 2,      // Double each retry
  maxDelayMs: 30000,         // Cap at 30 seconds
};

/**
 * Calculate retry delay with exponential backoff
 */
export function calculateRetryDelay(
  attemptIndex: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number {
  const delay =
    config.initialDelayMs * Math.pow(config.backoffMultiplier, attemptIndex);
  return Math.min(delay, config.maxDelayMs);
}

/**
 * Determine if error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const err = error as any;

  // Network errors are retryable
  if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
    return true;
  }

  // Check HTTP status code
  const status = err.status;
  if (!status) return false;

  // Retryable status codes
  const retryableStatuses = [408, 429, 500, 502, 503, 504];
  return retryableStatuses.includes(status);
}

/**
 * Retry delay function for React Query
 */
export function retryDelay(
  attemptIndex: number,
  error: unknown,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number {
  if (!isRetryableError(error)) {
    return 0; // Don't retry
  }

  return calculateRetryDelay(attemptIndex, config);
}

/**
 * Retry logic for queries
 */
export function shouldRetryQuery(
  failureCount: number,
  error: unknown
): boolean {
  if (failureCount > DEFAULT_RETRY_CONFIG.maxRetries) {
    return false;
  }

  return isRetryableError(error);
}

/**
 * Retry logic for mutations (no automatic retry)
 */
export function shouldRetryMutation(
  failureCount: number,
  error: unknown
): boolean {
  // Mutations require explicit user action, so no automatic retry
  return false;
}

/**
 * Query-specific stale times (milliseconds)
 */
export const STALE_TIMES = {
  // Real-time data (frequent updates)
  SCHEDULING: 1 * 60 * 1000,        // 1 minute
  AVAILABILITY: 2 * 60 * 1000,      // 2 minutes
  LIVE_TRACKING: 5 * 60 * 1000,     // 5 minutes

  // Frequently updated data
  APPOINTMENTS: 5 * 60 * 1000,      // 5 minutes
  PATIENTS_LIST: 5 * 60 * 1000,     // 5 minutes
  STAFF_STATUS: 5 * 60 * 1000,      // 5 minutes

  // Moderately stable data
  DEPARTMENTS: 15 * 60 * 1000,      // 15 minutes
  NETWORKS: 30 * 60 * 1000,         // 30 minutes
  USER_PROFILE: 30 * 60 * 1000,     // 30 minutes
  CONFIGURATION: 60 * 60 * 1000,    // 1 hour

  // Immutable data (cache indefinitely until invalidated)
  MEDICAL_RECORDS: 60 * 60 * 1000,  // 1 hour
  AUDIT_LOGS: 60 * 60 * 1000,       // 1 hour
  IMAGING_STUDIES: 60 * 60 * 1000,  // 1 hour

  // Never stale (infinite cache)
  STATIC: Infinity,
};

/**
 * Garbage collection times (when to remove from cache)
 * Typically 2-3x the stale time
 */
export const GC_TIMES = {
  SCHEDULING: STALE_TIMES.SCHEDULING * 3,
  AVAILABILITY: STALE_TIMES.AVAILABILITY * 3,
  LIVE_TRACKING: STALE_TIMES.LIVE_TRACKING * 2,
  APPOINTMENTS: STALE_TIMES.APPOINTMENTS * 2,
  PATIENTS_LIST: STALE_TIMES.PATIENTS_LIST * 2,
  STAFF_STATUS: STALE_TIMES.STAFF_STATUS * 2,
  DEPARTMENTS: STALE_TIMES.DEPARTMENTS * 2,
  NETWORKS: STALE_TIMES.NETWORKS * 2,
  USER_PROFILE: STALE_TIMES.USER_PROFILE * 2,
  CONFIGURATION: STALE_TIMES.CONFIGURATION * 2,
  MEDICAL_RECORDS: STALE_TIMES.MEDICAL_RECORDS * 2,
  AUDIT_LOGS: STALE_TIMES.AUDIT_LOGS * 2,
  IMAGING_STUDIES: STALE_TIMES.IMAGING_STUDIES * 2,
};

/**
 * Default options for all queries
 */
export const DEFAULT_QUERY_OPTIONS: DefaultOptions['queries'] = {
  // Cache behavior
  staleTime: STALE_TIMES.APPOINTMENTS,
  gcTime: GC_TIMES.APPOINTMENTS,

  // Retry strategy
  retry: shouldRetryQuery,
  // react-query v5: retryDelay receives (attemptIndex, error).
  retryDelay: (attemptIndex: number, error: unknown) =>
    retryDelay(attemptIndex, error, DEFAULT_RETRY_CONFIG),

  // Request behavior (v5 dropped the 'stale' literal — `true` = refetch when stale)
  refetchOnMount: true,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
  refetchInterval: false,
  refetchIntervalInBackground: false,

  // Performance
  throwOnError: false,
  // notifyOnChangeProps: 'tracked' is the default behavior in v5 — omitted.
};

/**
 * Default options for all mutations
 */
export const DEFAULT_MUTATION_OPTIONS: DefaultOptions['mutations'] = {
  // No automatic retry for mutations
  retry: shouldRetryMutation,

  // Network behavior
  throwOnError: false,
};

/**
 * Create optimized QueryClient for healthcare app
 *
 * Usage:
 * ```
 * const queryClient = createHealthcareQueryClient();
 * ```
 */
export function createHealthcareQueryClient(
  overrides?: Partial<DefaultOptions>
): QueryClient {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        ...DEFAULT_QUERY_OPTIONS,
        ...overrides?.queries,
      },
      mutations: {
        ...DEFAULT_MUTATION_OPTIONS,
        ...overrides?.mutations,
      },
    },
  });

  // Observe query lifecycle for logging/monitoring
  if ((typeof window !== 'undefined' && (window as any).__DEBUG__) || 
      process.env.NODE_ENV === 'development') {
    const observer = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === 'observerOptionsUpdated') {
        console.debug('[QueryClient] Observer options updated:', event);
      }
    });
  }

  return queryClient;
}

/**
 * Query-specific configuration helpers
 */

/**
 * Get stale time for a query domain
 */
export function getStaleTime(domain: keyof typeof STALE_TIMES): number {
  return STALE_TIMES[domain] || STALE_TIMES.APPOINTMENTS;
}

/**
 * Get GC time for a query domain
 */
export function getGcTime(domain: keyof typeof GC_TIMES): number {
  return GC_TIMES[domain] || GC_TIMES.APPOINTMENTS;
}

/**
 * Create query options for a specific domain
 */
export function createQueryOptions<TData = unknown, TError = unknown>(
  domain: keyof typeof STALE_TIMES,
  overrides?: Partial<UseQueryOptions<TData, TError>>
): UseQueryOptions<TData, TError> {
  return {
    ...(DEFAULT_QUERY_OPTIONS as object),
    staleTime: getStaleTime(domain),
    // GC_TIMES lacks the 'STATIC' key that STALE_TIMES has; getGcTime falls back
    // to APPOINTMENTS for any missing domain, so the cast is safe.
    gcTime: getGcTime(domain as keyof typeof GC_TIMES),
    ...overrides,
  } as UseQueryOptions<TData, TError>;
}

/**
 * Create mutation options with error handling
 */
export function createMutationOptions<
  TData = unknown,
  TError = unknown,
  TVariables = unknown,
  TContext = unknown
>(
  overrides?: Partial<
    UseMutationOptions<TData, TError, TVariables, TContext>
  >
): UseMutationOptions<TData, TError, TVariables, TContext> {
  return {
    ...(DEFAULT_MUTATION_OPTIONS as object),
    ...overrides,
  } as UseMutationOptions<TData, TError, TVariables, TContext>;
}

/**
 * Request deduplication across tabs/windows
 */
export function setupBroadcastChannelSync(queryClient: QueryClient): void {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
    return; // Not supported in this environment
  }

  try {
    const channel = new BroadcastChannel('react-query-sync');

    channel.addEventListener('message', (event) => {
      if (event.data.type === 'INVALIDATE') {
        queryClient.invalidateQueries({ queryKey: event.data.queryKey });
      } else if (event.data.type === 'SET_QUERY_DATA') {
        queryClient.setQueryData(event.data.queryKey, event.data.data);
      }
    });

    // Cleanup on unload
    window.addEventListener('beforeunload', () => {
      channel.close();
    });
  } catch (e) {
    console.warn('[QueryClient] BroadcastChannel sync failed:', e);
  }
}

/**
 * Setup offline detection
 */
export function setupOfflineDetection(queryClient: QueryClient): void {
  if (typeof window === 'undefined') return;

  const handleOnline = () => {
    // Refetch queries when coming online (v5 QueryTypeFilter has no 'stale';
    // 'active' refetches currently-observed queries, which are the ones that matter).
    queryClient.refetchQueries({ type: 'active' });
    console.debug('[QueryClient] Online - refetching active queries');
  };

  const handleOffline = () => {
    console.debug('[QueryClient] Offline - mutations will queue locally');
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Cleanup
  window.addEventListener('beforeunload', () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  });
}

/**
 * Setup persisted queries (cache to localStorage)
 */
export function setupQueryPersistence(
  queryClient: QueryClient,
  storageKey = 'react-query-cache'
): void {
  if (typeof window === 'undefined') return;

  // Load from localStorage on init
  try {
    const cached = localStorage.getItem(storageKey);
    if (cached) {
      const { state } = JSON.parse(cached);
      queryClient.setQueryData(['_persisted'], state);
      console.debug('[QueryClient] Loaded persisted cache');
    }
  } catch (e) {
    console.warn('[QueryClient] Failed to load persisted cache:', e);
  }

  // Save to localStorage on change
  const unsubscribe = queryClient.getQueryCache().subscribe(() => {
    try {
      const state = queryClient.getQueryCache();
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          state,
          timestamp: Date.now(),
        })
      );
    } catch (e) {
      console.warn('[QueryClient] Failed to persist cache:', e);
    }
  });

  // Cleanup
  window.addEventListener('beforeunload', () => {
    unsubscribe();
  });
}

/**
 * Query prefetching utilities
 */

/**
 * Prefetch list queries for better UX
 */
export function prefetchListQueries(
  queryClient: QueryClient,
  domain: keyof typeof STALE_TIMES,
  queryKey: any[],
  queryFn: () => Promise<any>
): void {
  queryClient.prefetchQuery({
    queryKey,
    queryFn,
    staleTime: getStaleTime(domain),
  });
}

/**
 * Prefetch detail queries
 */
export function prefetchDetailQuery(
  queryClient: QueryClient,
  queryKey: any[],
  queryFn: () => Promise<any>
): void {
  queryClient.prefetchQuery({
    queryKey,
    queryFn,
    staleTime: getStaleTime('USER_PROFILE'), // Use moderate cache for details
  });
}

/**
 * Clear all cached data
 */
export function clearAllCache(queryClient: QueryClient): void {
  queryClient.clear();
  console.debug('[QueryClient] All cache cleared');
}

/**
 * Export the retry config (the other config objects are already exported inline
 * via `export const`, so they must NOT be re-exported here).
 */
export { DEFAULT_RETRY_CONFIG };
