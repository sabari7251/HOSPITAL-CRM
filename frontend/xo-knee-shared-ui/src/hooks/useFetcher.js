/**
 * useFetcher Hook
 *
 * Provides HTTP client for service-specific API calls
 * Handles authentication, error handling, and response parsing
 */
import { useCallback } from 'react';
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
export function useFetcher(options = {}) {
    const { baseUrl = '', headers: customHeaders = {} } = options;
    // Callers typically pass a NEW options object (and headers object) every
    // render, e.g. useFetcher({ baseUrl }). To keep the returned functions stable
    // (so they can be used safely in effect deps without looping), we key the
    // memoized callbacks on the header VALUES, not the object identity.
    const customHeadersKey = JSON.stringify(customHeaders);
    const buildUrl = useCallback((path) => {
        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }
        return `${baseUrl}${path}`;
    }, [baseUrl]);
    const buildHeaders = useCallback((contentType) => {
        const defaultHeaders = {
            ...JSON.parse(customHeadersKey),
        };
        if (contentType) {
            defaultHeaders['Content-Type'] = contentType;
        }
        // Auth transport is httpOnly cookies (XO_ACCESS). localStorage tokens are
        // the legacy pattern and are no longer used. The Bearer header is kept as
        // a fallback for service-to-service calls that may still use it.
        const token = localStorage.getItem('authToken');
        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }
        return defaultHeaders;
    }, [customHeadersKey]);
    const request = useCallback(async (url, options = {}) => {
        const fullUrl = buildUrl(url);
        const method = (options.method || 'GET').toUpperCase();
        // Extract any Content-Type already set by the caller.
        let contentTypeFromOptions;
        if (options.headers instanceof Headers) {
            contentTypeFromOptions = options.headers.get('Content-Type') || undefined;
        }
        else if (typeof options.headers === 'object' && options.headers !== null) {
            contentTypeFromOptions = options.headers['Content-Type'];
        }
        const headers = buildHeaders(contentTypeFromOptions);
        // CSRF double-submit: echo the readable XO_CSRF cookie back as a header on
        // state-changing methods so the backend CSRF filter accepts the request.
        const UNSAFE = new Set(['POST', 'PUT', 'DELETE', 'PATCH']);
        if (UNSAFE.has(method) && typeof document !== 'undefined') {
            const match = document.cookie.match(/(?:^|; )XO_CSRF=([^;]*)/);
            if (match)
                headers['X-CSRF-Token'] = decodeURIComponent(match[1]);
        }
        const response = await fetch(fullUrl, {
            ...options,
            headers,
            // Always include cookies so httpOnly auth cookies (XO_ACCESS, XO_REFRESH)
            // are sent automatically by the browser.
            credentials: 'include',
        });
        if (!response.ok) {
            const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
            throw error;
        }
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
            return (await response.json());
        }
        return (await response.text());
    }, [buildUrl, buildHeaders]);
    const fetcher = {
        json: async (url, opts) => request(url, { ...opts, method: opts?.method || 'GET' }),
        text: async (url, opts) => {
            const response = await fetch(buildUrl(url), {
                ...opts,
                method: opts?.method || 'GET',
                headers: buildHeaders(),
                credentials: 'include',
            });
            return response.text();
        },
        blob: async (url, opts) => {
            const response = await fetch(buildUrl(url), {
                ...opts,
                method: opts?.method || 'GET',
                headers: buildHeaders(),
                credentials: 'include',
            });
            return response.blob();
        },
        post: async (url, data, opts) => request(url, {
            ...opts,
            method: 'POST',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json', ...opts?.headers },
        }),
        put: async (url, data, opts) => request(url, {
            ...opts,
            method: 'PUT',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json', ...opts?.headers },
        }),
        patch: async (url, data, opts) => request(url, {
            ...opts,
            method: 'PATCH',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json', ...opts?.headers },
        }),
        delete: async (url, opts) => request(url, { ...opts, method: 'DELETE' }),
    };
    return fetcher;
}
//# sourceMappingURL=useFetcher.js.map