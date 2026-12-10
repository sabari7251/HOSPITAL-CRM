/**
 * useFetcher Hook
 *
 * Provides HTTP client for service-specific API calls
 * Handles authentication, error handling, and response parsing
 */
export interface FetcherOptions {
    /** Service name for routing/auth */
    service?: string;
    /** Base URL for API calls */
    baseUrl?: string;
    /** Custom headers */
    headers?: Record<string, string>;
}
export interface Fetcher {
    /** Fetch JSON response */
    json: <T = unknown>(url: string, options?: RequestInit) => Promise<T>;
    /** Fetch text response */
    text: (url: string, options?: RequestInit) => Promise<string>;
    /** Fetch blob response */
    blob: (url: string, options?: RequestInit) => Promise<Blob>;
    /** POST JSON */
    post: <T = unknown>(url: string, data: unknown, options?: RequestInit) => Promise<T>;
    /** PUT JSON */
    put: <T = unknown>(url: string, data: unknown, options?: RequestInit) => Promise<T>;
    /** PATCH JSON */
    patch: <T = unknown>(url: string, data: unknown, options?: RequestInit) => Promise<T>;
    /** DELETE */
    delete: <T = unknown>(url: string, options?: RequestInit) => Promise<T>;
}
/**
 * Creates a fetcher instance for a specific service
 *
 * @param options - Fetcher configuration
 * @returns Fetcher object with helper methods
 *
 * @example
 * ```tsx
 * const fetcher = useFetcher({ service: 'launchpad_admin' });
 * const data = await fetcher.json<Module[]>('./api/modules/');
 * ```
 */
export declare function useFetcher(options?: FetcherOptions): Fetcher;
//# sourceMappingURL=useFetcher.d.ts.map