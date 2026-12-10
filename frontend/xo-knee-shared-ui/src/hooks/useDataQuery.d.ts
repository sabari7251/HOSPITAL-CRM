/**
 * useDataQuery Hook
 *
 * Generic data fetching hook with caching, stale time, and fallback support
 * Handles loading states, errors, and data transformations
 */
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
export declare function useDataQuery<T>(queryKey: string[], queryFn: () => Promise<T>, options?: UseDataQueryOptions<T>): UseDataQueryResult<T>;
//# sourceMappingURL=useDataQuery.d.ts.map