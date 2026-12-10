/**
 * Types for the fetcher/factory layer.
 *
 * This layer exists so that when real backends come online per-module,
 * only `makes/*` needs new entries — UI components and hooks never
 * change. See development-plan.md section 10 (API Layer).
 *
 *   UI -> Hooks -> Service (mock now / real later) -> Fetcher -> Backend
 */
export interface AppConfig {
    /** Base URL for API calls. Empty string = same-origin, proxied by dev server. */
    apiBaseUrl: string;
    /** Whether to use mock services instead of real network calls. */
    useMocks: boolean;
    /** Simulated network latency for mocks, in ms — keeps loading states honest. */
    mockLatencyMs: number;
    environment: 'development' | 'staging' | 'production';
}
export type FetchScope = string;
export interface FetcherError extends Error {
    status?: number;
    url?: string;
    body?: unknown;
}
export interface Fetcher {
    json<T>(path: string, init?: RequestInit): Promise<T>;
    raw(path: string, init?: RequestInit): Promise<Response>;
}
export type ToURL = (scope: FetchScope, path: string) => string;
export type ToHeaders = (scope: FetchScope, headers?: HeadersInit) => HeadersInit;
export type ToRequest = (scope: FetchScope, path: string, init?: RequestInit) => Request;
export type ToError = (response: Response, body: unknown) => FetcherError;
//# sourceMappingURL=types.d.ts.map