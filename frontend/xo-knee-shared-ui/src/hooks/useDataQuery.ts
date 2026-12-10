/**
 * useDataQuery Hook
 * 
 * Generic data fetching hook with caching, stale time, and fallback support
 * Handles loading states, errors, and data transformations
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseDataQueryOptions<T> {
  /** Enable/disable the query */
  enabled?: boolean;
  /** Time in ms before data is considered stale */
  staleTime?: number;
  /** Throw error to suspense boundary */
  suspense?: boolean;
  /** Preserve object structure when caching */
  structuralSharing?: boolean;
  /** Which props trigger refetch notifications */
  notifyOnChangeProps?: Array<'data' | 'error' | 'status'>;
  /** Fallback data when query fails */
  fallbackData?: T;
  /** Retry failed requests N times */
  retry?: number;
  /** Delay between retries in ms */
  retryDelay?: number;
}

export interface UseDataQueryResult<T> {
  data: T;
  isLoading: boolean;
  error: Error | null;
  isError: boolean;
  isSuccess: boolean;
  refetch: () => Promise<void>;
  status: 'idle' | 'loading' | 'success' | 'error';
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

// Global cache for query results
const queryCache = new Map<string, CacheEntry<unknown>>();

/**
 * Generic hook for fetching data with caching and fallback support
 * 
 * @param queryKey - Unique identifier for the query (often ["module-name"] pattern)
 * @param queryFn - Async function that fetches the data
 * @param options - Configuration options
 * @returns Query result with data, loading state, and error handling
 * 
 * @example
 * ```tsx
 * const { data: modules } = useDataQuery(
 *   ["modules"],
 *   () => fetcher.json<Module[]>('./api/modules/'),
 *   { staleTime: Infinity, suspense: true, fallbackData: seedModules }
 * )
 * ```
 */
export function useDataQuery<T>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  options: UseDataQueryOptions<T> = {},
): UseDataQueryResult<T> {
  const {
    enabled = true,
    staleTime = 5 * 60 * 1000, // 5 minutes default
    suspense = false,
    structuralSharing = true,
    notifyOnChangeProps = ['data'],
    fallbackData,
    retry = 1,
    retryDelay = 1000,
  } = options;

  const cacheKey = queryKey.join('_');
  const [state, setState] = useState<{
    data: T | undefined;
    isLoading: boolean;
    error: Error | null;
    status: 'idle' | 'loading' | 'success' | 'error';
  }>({
    data: fallbackData,
    isLoading: true,
    error: null,
    status: 'idle',
  });

  const retryCountRef = useRef(0);
  const suspensePromiseRef = useRef<Promise<T> | null>(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;

    // Check cache first
    const cached = queryCache.get(cacheKey) as CacheEntry<T> | undefined;
    if (cached && Date.now() - cached.timestamp < staleTime) {
      setState((prev) => ({
        ...prev,
        data: structuralSharing ? { ...cached.data as object } as T : cached.data,
        isLoading: false,
        status: 'success',
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, status: 'loading' }));

    try {
      const result = await queryFn();
      const dataToSet = structuralSharing && result ? { ...result as object } as T : result;

      // Cache the result
      queryCache.set(cacheKey, {
        data: result,
        timestamp: Date.now(),
      });

      setState({
        data: dataToSet,
        isLoading: false,
        error: null,
        status: 'success',
      });

      retryCountRef.current = 0;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));

      // Retry logic
      if (retryCountRef.current < retry) {
        retryCountRef.current += 1;
        setTimeout(() => {
          fetchData();
        }, retryDelay);
        return;
      }

      // If we have fallback data, use it
      if (fallbackData !== undefined) {
        setState({
          data: fallbackData,
          isLoading: false,
          error: null,
          status: 'success',
        });
        return;
      }

      if (suspense) {
        suspensePromiseRef.current = Promise.reject(error);
        throw error;
      }

      setState({
        data: undefined,
        isLoading: false,
        error,
        status: 'error',
      });
    }
  }, [queryKey, queryFn, enabled, staleTime, structuralSharing, fallbackData, retry, retryDelay, cacheKey]);

  // Initial fetch
  useEffect(() => {
    if (enabled) {
      if (suspense && suspensePromiseRef.current) {
        throw suspensePromiseRef.current;
      }
      fetchData();
    }
  }, [enabled, fetchData]);

  return {
    data: state.data as T,
    isLoading: state.isLoading,
    error: state.error,
    isError: state.status === 'error',
    isSuccess: state.status === 'success',
    refetch: fetchData,
    status: state.status,
  };
}
