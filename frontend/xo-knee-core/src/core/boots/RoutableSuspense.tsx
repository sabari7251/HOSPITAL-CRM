/**
 * Per-Route Suspense Boundaries
 * 
 * Wraps each route in its own Suspense boundary for:
 * - Route-level loading states (not app-level)
 * - Independent route loading (one slow route doesn't block others)
 * - Better perceived performance
 * - Graceful degradation if one route fails
 * 
 * Architecture:
 * Routes (React Router)
 *   ├─ Route 1
 *   │  └─ Suspense (with route-level loading)
 *   │     └─ LazyComponent
 *   ├─ Route 2
 *   │  └─ Suspense (with route-level loading)
 *   │     └─ LazyComponent
 *   └─ Route 3
 *      └─ Suspense (with route-level loading)
 *         └─ LazyComponent
 * 
 * Benefits:
 * - Faster Time-to-Interactive (less blocking)
 * - Better UX (show loading per route, not entire app)
 * - Enables code splitting per route
 * - Route errors don't crash app (error boundary per route)
 */

import React, { Suspense, useMemo, ReactNode } from 'react';
import { RouteConfig } from '../types';
import { LoadingFallback, NotFound } from './Routable';

/**
 * Per-route Suspense configuration
 */
export interface RouteSuspenseConfig {
  // Loading component shown while route loads
  loadingComponent?: React.ComponentType<{ route: RouteConfig }>;

  // Error fallback component
  errorComponent?: React.ComponentType<{ route: RouteConfig; error: Error }>;

  // Timeout after which to show loading indicator (ms)
  loadingDelayMs?: number;

  // Enable per-route code splitting
  enableCodeSplitting?: boolean;

  // Show loading UI immediately or wait for delay
  showLoadingImmediately?: boolean;
}

/**
 * Default per-route loading component
 */
function DefaultRouteLoadingComponent({ route }: { route: RouteConfig }): React.ReactElement {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px',
        padding: '2rem',
      }}
    >
      <div
        style={{
          animation: 'spin 1s linear infinite',
          fontSize: '2rem',
        }}
      >
        ⟳
      </div>
      <p style={{ marginTop: '1rem', color: '#666' }}>
        Loading {(route as any).label || route.name || route.path}...
      </p>
    </div>
  );
}

/**
 * Route wrapper with Suspense boundary
 * 
 * Wraps a route component with:
 * - Suspense boundary for async rendering
 * - Error boundary for error handling
 * - Route-specific loading UI
 */
export interface RouteWithSuspenseProps {
  route: RouteConfig;
  component: React.ReactNode;
  suspenseConfig?: RouteSuspenseConfig;
}

export function RouteWithSuspense({
  route,
  component,
  suspenseConfig = {},
}: RouteWithSuspenseProps): React.ReactElement {
  const {
    loadingComponent: LoadingComponent = DefaultRouteLoadingComponent,
    showLoadingImmediately = true,
  } = suspenseConfig;

  const fallback = useMemo(
    () => <LoadingComponent route={route} />,
    [route, LoadingComponent]
  );

  return (
    <Suspense fallback={fallback}>
      <RouteErrorBoundary route={route} fallback={<NotFound />}>
        {component}
      </RouteErrorBoundary>
    </Suspense>
  );
}

/**
 * Error boundary for individual routes
 * 
 * Catches errors in route components and shows error UI
 * without crashing the entire app
 */
interface RouteErrorBoundaryProps {
  route?: RouteConfig;
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('[RouteErrorBoundary]', error, errorInfo);
    if (this.props.route) {
      console.error(`Error in route: ${this.props.route.path}`);
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

/**
 * Delayed loading component
 * 
 * Shows loading UI after a delay (e.g., 200ms)
 * Avoids flashing loading UI for fast routes
 */
interface DelayedLoadingComponentProps {
  route: RouteConfig;
  delayMs?: number;
  loadingComponent?: React.ComponentType<{ route: RouteConfig }>;
}

export function DelayedLoadingComponent({
  route,
  delayMs = 200,
  loadingComponent: LoadingComponent = DefaultRouteLoadingComponent,
}: DelayedLoadingComponentProps): React.ReactElement | null {
  const [showLoading, setShowLoading] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setShowLoading(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  if (!showLoading) {
    return null;
  }

  return <LoadingComponent route={route} />;
}

/**
 * Hook for managing per-route Suspense state
 */
export function useRouteSuspense(route: RouteConfig) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  const resetState = React.useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  const setRouteError = React.useCallback((err: Error) => {
    setError(err);
    setIsLoading(false);
  }, []);

  return {
    isLoading,
    error,
    resetState,
    setRouteError,
  };
}

/**
 * Lazy route component wrapper
 * 
 * Automatically creates a lazy component with Suspense boundary
 * 
 * Usage:
 * ```
 * const LazyPatientList = lazyRouteComponent(
 *   () => import('./PatientList'),
 *   'PatientList'
 * );
 * ```
 */
export function lazyRouteComponent<T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  displayName: string,
  suspenseConfig?: RouteSuspenseConfig
): T {
  const Component = React.lazy(() =>
    importFn().catch((err) => {
      console.error(`Failed to load ${displayName}:`, err);
      throw err;
    })
  );

  (Component as any).displayName = `Lazy(${displayName})`;

  return Component as unknown as T;
}

/**
 * Prefetch route component
 * 
 * Start loading a route component before user navigates to it
 * Improves perceived performance
 */
export function prefetchRoute(
  importFn: () => Promise<{ default: React.ComponentType<any> }>
): void {
  if (typeof window === 'undefined') return;

  // Trigger import in next idle callback
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(() => {
      importFn().catch((err) => {
        console.warn('Failed to prefetch route:', err);
      });
    });
  } else {
    // Fallback: schedule after timeout
    setTimeout(() => {
      importFn().catch((err) => {
        console.warn('Failed to prefetch route:', err);
      });
    }, 1000);
  }
}

/**
 * Prefetch multiple routes
 */
export function prefetchRoutes(
  routes: RouteConfig[],
  importFn: (route: RouteConfig) => () => Promise<{ default: React.ComponentType<any> }>
): void {
  routes.forEach((route) => {
    try {
      prefetchRoute(importFn(route));
    } catch (err) {
      console.warn(`Failed to setup prefetch for route ${route.path}:`, err);
    }
  });
}

/**
 * Route suspense metrics
 * 
 * Track performance metrics for per-route loading
 */
export interface RouteSuspenseMetrics {
  routePath: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  error?: Error;
}

const routeMetricsMap = new Map<string, RouteSuspenseMetrics>();

export function getRouteSuspenseMetrics(): Map<string, RouteSuspenseMetrics> {
  return new Map(routeMetricsMap);
}

export function recordRouteStarted(path: string): void {
  routeMetricsMap.set(path, {
    routePath: path,
    startTime: performance.now(),
  });
}

export function recordRouteCompleted(path: string): void {
  const metrics = routeMetricsMap.get(path);
  if (metrics) {
    metrics.endTime = performance.now();
    metrics.duration = metrics.endTime - metrics.startTime;
  }
}

export function recordRouteError(path: string, error: Error): void {
  const metrics = routeMetricsMap.get(path);
  if (metrics) {
    metrics.error = error;
    metrics.endTime = performance.now();
    metrics.duration = metrics.endTime - metrics.startTime;
  }
}

/**
 * Log route performance
 */
export function logRouteSuspensePerformance(): void {
  console.group('[Route Performance]');
  for (const [path, metrics] of routeMetricsMap.entries()) {
    const status = metrics.error ? '❌ Error' : metrics.duration ? '✓ Complete' : '⏳ Loading';
    console.log(
      `${status} ${path}: ${metrics.duration ? `${metrics.duration.toFixed(0)}ms` : 'pending'}`
    );
  }
  console.groupEnd();
}

/**
 * Suspense configuration presets
 */
export const SUSPENSE_PRESETS = {
  // Fast routes: show loading after 500ms
  fast: {
    loadingDelayMs: 500,
    showLoadingImmediately: false,
  },

  // Normal routes: show loading immediately
  normal: {
    loadingDelayMs: 0,
    showLoadingImmediately: true,
  },

  // Slow routes: show loading immediately
  slow: {
    loadingDelayMs: 0,
    showLoadingImmediately: true,
  },
};

// RouteSuspenseConfig is already exported inline (export interface) above.
export { DefaultRouteLoadingComponent };
