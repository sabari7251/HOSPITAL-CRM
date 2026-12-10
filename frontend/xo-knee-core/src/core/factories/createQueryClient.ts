/**
 * Query Client Factory
 * Creates React Query client with healthcare-optimized settings
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * Create React Query client with healthcare-optimized settings
 * 
 * Settings:
 * - refetchOnWindowFocus: false (don't waste bandwidth on tab switches)
 * - refetchOnMount: false (don't refetch on component mount)
 * - refetchOnReconnect: true (do refetch when network comes back)
 * - retry: 3 (retry failed requests 3 times with backoff)
 * - staleTime: 5 seconds (data is fresh for 5 seconds)
 * - suspense: true (use React Suspense for loading states)
 * 
 * @returns QueryClient instance
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Don't auto-refetch on window focus (was aggressive, wasting bandwidth)
        // User switching to another tab then back shouldn't trigger refetch
        refetchOnWindowFocus: false,

        // Don't auto-refetch on mount (unless explicitly needed per query)
        // Prevents duplicate requests when components mount
        refetchOnMount: false,

        // Do refetch if network reconnects (user was offline)
        refetchOnReconnect: true,

        // Retry failed requests 3 times with exponential backoff
        // 1st retry after 300ms, 2nd after 600ms, 3rd after 900ms
        retry: 3,
        retryDelay: (attemptIndex: number) => attemptIndex * 300,

        // Data is fresh for 5 seconds
        // After 5 seconds, query is marked as stale but cached data is used
        // Next refetch will get fresh data
        staleTime: 1000 * 5,
        // NOTE: react-query v5 removed `suspense` from defaultOptions.queries —
        // opt into suspense per-call via useSuspenseQuery instead.
      },
      mutations: {
        // Retry mutations once on failure
        retry: 1,
      },
    },
  });
}
