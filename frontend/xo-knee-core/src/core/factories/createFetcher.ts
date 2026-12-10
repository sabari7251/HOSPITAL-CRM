/**
 * Fetcher Factory
 * Creates IFetcher instances for API communication
 */

import { IConfig, IFetchScope, IFetcher, IFetcherOptions } from '../types/index';

/**
 * Create a fetcher factory function
 * 
 * The factory returns a function that creates fetchers for different services.
 * Each fetcher knows how to route requests to the correct backend service.
 * 
 * @param config - Configuration object with endpoint URLs
 * @param toURL - Function to resolve URLs for a service
 * @param toHeaders - Function to add headers (auth, etc.)
 * @returns Factory function that creates fetchers
 */
export function createFetcher(
  config: IConfig,
  toURL: (scope: IFetchScope, url: string) => string,
  toHeaders: (scope: IFetchScope, headers: HeadersInit) => HeadersInit,
): (scope: IFetchScope) => IFetcher {
  return (scope: IFetchScope): IFetcher => ({
    /**
     * Get full endpoint URL for a path
     */
    endpoint: (url: string) => toURL(scope, url),

    /**
     * Fetch JSON data
     */
    json: async <T,>(url: string, options?: IFetcherOptions): Promise<T> => {
      const requestUrl = toURL(scope, url);
      const headers = toHeaders(scope, { 'Content-Type': 'application/json' });

      const response = await fetch(requestUrl, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\n` +
          `Service: ${scope.service}\n` +
          `URL: ${requestUrl}\n` +
          `${errorText}`,
        );
      }

      return response.json() as Promise<T>;
    },

    /**
     * Fetch text data
     */
    text: async (url: string, options?: IFetcherOptions): Promise<string> => {
      const requestUrl = toURL(scope, url);
      const headers = toHeaders(scope, {});

      const response = await fetch(requestUrl, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\n` +
          `Service: ${scope.service}\n` +
          `URL: ${requestUrl}`,
        );
      }

      return response.text();
    },

    /**
     * Fetch binary data
     */
    binary: async (url: string, options?: IFetcherOptions): Promise<Uint8Array> => {
      const requestUrl = toURL(scope, url);
      const headers = toHeaders(scope, {});

      const response = await fetch(requestUrl, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\n` +
          `Service: ${scope.service}\n` +
          `URL: ${requestUrl}`,
        );
      }

      const buffer = await response.arrayBuffer();
      return new Uint8Array(buffer);
    },
  });
}

/**
 * Create URL resolver for service endpoints
 * 
 * This function creates a toURL function that:
 * 1. Looks up the service endpoint URL from config
 * 2. Combines it with the requested path
 * 3. Returns the full URL
 * 
 * @param config - Configuration object with endpoints
 * @param prefix - Environment variable prefix (default: 'ENDPOINT')
 * @param suffix - Environment variable suffix (default: '')
 * @returns toURL function
 */
export function createToURL(
  config: IConfig,
  prefix = 'ENDPOINT',
  suffix = '',
): (scope: IFetchScope, url: string) => string {
  return (scope: IFetchScope, url: string) => {
    // Get base URL for this service from config.endpoints
    // Falls back to gateway URL if service not found
    const serviceKey = scope.service.toLowerCase();
    const baseUrl = config.endpoints[serviceKey] || config.gatewayUrl;

    // Ensure URL is absolute
    try {
      return new URL(url, baseUrl).href;
    } catch {
      // If URL parsing fails, return as-is
      return url;
    }
  };
}

/**
 * Create headers resolver
 * 
 * This function creates a toHeaders function that:
 * 1. Adds authentication headers if available
 * 2. Adds app metadata headers
 * 3. Preserves any existing headers
 * 
 * @param config - Configuration object
 * @param authToken - Optional auth token to include
 * @returns toHeaders function
 */
export function createToHeaders(
  config: IConfig,
  authToken: string | null = null,
): (scope: IFetchScope, headers: HeadersInit) => HeadersInit {
  return (scope: IFetchScope, headers: HeadersInit) => ({
    ...headers,
    // Add auth header if available
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
    // Add app metadata
    'X-App-Title': config.appTitle,
  });
}

/**
 * Create error handler
 * 
 * This function creates a handler for fetch errors that:
 * 1. Detects auth failures (401/403)
 * 2. Clears auth state and redirects to login
 * 3. Re-throws other errors
 * 
 * @param config - Configuration object
 * @param onUnAuthorized - Callback when 401/403 error occurs
 * @returns toError function
 */
export function createToError(
  config: IConfig,
  onUnAuthorized: () => void,
): (scope: IFetchScope, error: unknown) => Promise<Error> {
  return async (scope: IFetchScope, error: unknown): Promise<Error> => {
    // If it's a fetch Response object, check for auth errors
    if (error instanceof Response) {
      if (error.status === 401 || error.status === 403) {
        onUnAuthorized();
      }
    }

    // Return error as-is
    return error instanceof Error ? error : new Error(String(error));
  };
}
