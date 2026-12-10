/**
 * useDataQuery Hook
 *
 * Generic data fetching hook with caching, stale time, and fallback support
 * Handles loading states, errors, and data transformations
 */
import { useCallback, useEffect, useRef, useState } from 'react';
// Global cache for query results
const queryCache = new Map();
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
export function useDataQuery(queryKey, queryFn, options = {}) {
    const { enabled = true, staleTime = 5 * 60 * 1000, // 5 minutes default
    suspense = false, structuralSharing = true, notifyOnChangeProps = ['data'], fallbackData, retry = 1, retryDelay = 1000, } = options;
    const cacheKey = queryKey.join('_');
    const [state, setState] = useState({
        data: fallbackData,
        isLoading: true,
        error: null,
        status: 'idle',
    });
    const retryCountRef = useRef(0);
    const suspensePromiseRef = useRef(null);
    const fetchData = useCallback(async () => {
        if (!enabled)
            return;
        // Check cache first
        const cached = queryCache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < staleTime) {
            setState((prev) => ({
                ...prev,
                data: structuralSharing ? { ...cached.data } : cached.data,
                isLoading: false,
                status: 'success',
            }));
            return;
        }
        setState((prev) => ({ ...prev, isLoading: true, status: 'loading' }));
        try {
            const result = await queryFn();
            const dataToSet = structuralSharing && result ? { ...result } : result;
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
        }
        catch (err) {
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
        data: state.data,
        isLoading: state.isLoading,
        error: state.error,
        isError: state.status === 'error',
        isSuccess: state.status === 'success',
        refetch: fetchData,
        status: state.status,
    };
}
//# sourceMappingURL=useDataQuery.js.map