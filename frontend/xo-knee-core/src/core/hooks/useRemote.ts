/**
 * useRemote Hook
 * 
 * High-level hook for loading MFE remote modules with timeout, retry, and error handling.
 * 
 * This hook is part of TASK 5 in Phase 1 (useRemote hook for MFE loading).
 * 
 * Features:
 * - 10-second timeout per MFE load attempt
 * - Automatic retry with exponential backoff
 * - Type-safe remote loading with MFEScope
 * - Error states and retry callbacks
 * - Loading state management
 * 
 * Usage:
 * 
 *   import { useRemote } from '@xo-knee/core';
 * 
 *   function OPDModule() {
 *     const {
 *       module,
 *       loading,
 *       error,
 *       retry,
 *     } = useRemote('opd', {
 *       timeout: 10000,
 *       maxRetries: 3,
 *     });
 * 
 *     if (loading) return <Spinner />;
 *     if (error) return <ErrorUI error={error} onRetry={retry} />;
 * 
 *     const OPDComponent = module?.default || module?.OPD;
 *     return <OPDComponent />;
 *   }
 * 
 * Example with routes:
 * 
 *   function RouteLoader() {
 *     const { module, error } = useRemote('opd');
 * 
 *     if (error) {
 *       return <Alert>Failed to load OPD routes</Alert>;
 *     }
 * 
 *     const routes = module?.routes || [];
 *     return <Routable routes={routes} />;
 *   }
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import type { MFEScope } from '../../generated/types';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Options for useRemote hook
 */
export interface UseRemoteOptions {
  /** Timeout in milliseconds for module load (default: 10000) */
  timeout?: number;

  /** Maximum number of retry attempts (default: 2) */
  maxRetries?: number;

  /** Initial retry delay in milliseconds (default: 500) */
  retryDelayMs?: number;

  /** Module entry point to load (default: 'default') */
  entry?: string;

  /** Fallback module to use if load fails (optional) */
  fallback?: any;

  /** Called when module loads successfully */
  onSuccess?: (module: any) => void;

  /** Called when module load fails */
  onError?: (error: Error) => void;
}

/**
 * Return type for useRemote hook
 */
export interface UseRemoteResult {
  /** Loaded module (undefined while loading or if error) */
  module: any;

  /** True while module is loading */
  loading: boolean;

  /** Error if module failed to load */
  error: Error | null;

  /** Retry loading the module */
  retry: () => void;

  /** Number of retry attempts made */
  retries: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DEFAULT_TIMEOUT = 10000; // 10 seconds
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_RETRY_DELAY = 500; // ms

/**
 * Known remote entry points
 * Populated by Module Federation webpack config
 */
const REMOTE_ENTRIES: Record<string, string> = {};

/**
 * Cache of loaded modules to avoid duplicate loads
 */
const MODULE_CACHE = new Map<string, any>();

// ============================================================================
// UTILS
// ============================================================================

/**
 * Load a module from a remote entry point with timeout
 * 
 * @param scope - MFE scope identifier (e.g., 'opd', 'his')
 * @param entryPoint - Entry point to load (e.g., './routes', 'default')
 * @param timeoutMs - Timeout in milliseconds
 * @returns Loaded module or throws error
 */
async function loadRemoteModule(
  scope: string,
  entryPoint: string,
  timeoutMs: number
): Promise<any> {
  // Check cache first
  const cacheKey = `${scope}:${entryPoint}`;
  if (MODULE_CACHE.has(cacheKey)) {
    return MODULE_CACHE.get(cacheKey);
  }

  // Use Promise.race to implement timeout
  const loadPromise = (async () => {
    try {
      // Use dynamic import for module federation
      // Webpack Module Federation handles the actual remote loading
      const container = await (window as any).__webpack_share_scopes__.default;
      const factory = await container.get(entryPoint);
      return factory ? factory() : undefined;
    } catch {
      // Fallback: try direct import
      // This will work if Module Federation config is set up
      const module = await import(/* webpackIgnore: true */ `${scope}/${entryPoint}`);
      return module;
    }
  })();

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error(`Module load timeout: ${scope}/${entryPoint} (${timeoutMs}ms)`)),
      timeoutMs
    )
  );

  const module = await Promise.race([loadPromise, timeoutPromise]);

  // Cache the loaded module
  MODULE_CACHE.set(cacheKey, module);

  return module;
}

/**
 * Calculate exponential backoff delay
 * 
 * Formula: retryDelayMs * (2 ^ retryAttempt)
 * Examples:
 *   Attempt 0: 500ms
 *   Attempt 1: 1000ms
 *   Attempt 2: 2000ms
 */
function getBackoffDelay(retryCount: number, baseDelayMs: number): number {
  return baseDelayMs * Math.pow(2, retryCount);
}

// ============================================================================
// HOOK IMPLEMENTATION
// ============================================================================

/**
 * useRemote Hook
 * 
 * Loads an MFE remote module with automatic timeout and retry logic.
 * 
 * Features:
 * - 10-second timeout per attempt
 * - Exponential backoff retry strategy
 * - Module caching to avoid duplicate loads
 * - Error states and retry callbacks
 * - TypeScript-safe with MFEScope type
 * 
 * @param scope - MFE scope identifier (e.g., 'opd', 'his')
 * @param options - Loading options
 * @returns Module loading state and control functions
 * 
 * Example:
 *   const { module, loading, error, retry } = useRemote('opd');
 */
export function useRemote(
  scope: MFEScope | string,
  options: UseRemoteOptions = {}
): UseRemoteResult {
  const {
    timeout = DEFAULT_TIMEOUT,
    maxRetries = DEFAULT_MAX_RETRIES,
    retryDelayMs = DEFAULT_RETRY_DELAY,
    entry = 'default',
    fallback,
    onSuccess,
    onError,
  } = options;

  // State management
  const [module, setModule] = useState<any>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [retries, setRetries] = useState(0);

  // Track component mount to avoid state updates after unmount
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Perform the actual module load with retry logic
   */
  const performLoad = useCallback(
    async (attemptCount: number = 0) => {
      if (!isMountedRef.current) return;

      try {
        setLoading(true);
        setError(null);

        // Load the module with timeout
        const loadedModule = await loadRemoteModule(scope, entry, timeout);

        if (!isMountedRef.current) return;

        // Module loaded successfully
        setModule(loadedModule);
        setLoading(false);
        setError(null);
        onSuccess?.(loadedModule);
      } catch (err) {
        if (!isMountedRef.current) return;

        const loadError = err instanceof Error ? err : new Error(String(err));

        // Check if we should retry
        if (attemptCount < maxRetries) {
          const delay = getBackoffDelay(attemptCount, retryDelayMs);
          setRetries(attemptCount + 1);

          // Schedule retry
          const timeoutId = setTimeout(() => {
            if (isMountedRef.current) {
              performLoad(attemptCount + 1);
            }
          }, delay);

          return () => clearTimeout(timeoutId);
        } else {
          // Max retries exceeded
          setLoading(false);
          setError(loadError);
          setModule(fallback || undefined);
          onError?.(loadError);
        }
      }
    },
    [scope, entry, timeout, maxRetries, retryDelayMs, fallback, onSuccess, onError]
  );

  /**
   * Initial load on mount
   */
  useEffect(() => {
    isMountedRef.current = true;
    performLoad();

    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, [performLoad]);

  /**
   * Retry function for manual retry
   */
  const retry = useCallback(() => {
    setRetries(0);
    performLoad(0);
  }, [performLoad]);

  return {
    module,
    loading,
    error,
    retry,
    retries,
  };
}

/**
 * Clear the module cache
 * 
 * Useful for testing or forcing fresh loads.
 */
export function clearRemoteModuleCache(): void {
  MODULE_CACHE.clear();
}

/**
 * Clear specific module from cache
 */
export function clearRemoteModuleCacheEntry(scope: string, entry: string = 'default'): void {
  const cacheKey = `${scope}:${entry}`;
  MODULE_CACHE.delete(cacheKey);
}

/**
 * Get the module cache (for debugging)
 */
export function getRemoteModuleCache(): ReadonlyMap<string, any> {
  return new Map(MODULE_CACHE);
}
