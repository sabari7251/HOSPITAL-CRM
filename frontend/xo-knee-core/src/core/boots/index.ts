/**
 * Boot Components
 * 
 * Exports all boot infrastructure components for healthcare ERP:
 * - Bootstrap: Initial setup with contexts
 * - Sentinel: Route orchestration with role-based filtering
 * - Routable: React Router integration with dynamic rendering
 * - Host: MFE host component (TASK 5)
 */

export { Bootstrap } from './Bootstrap';

export {
  Sentinel,
  filterRoutes,
  groupRoutesByLayout,
  userHasRole,
  userHasPermission,
  isAccessibleInContext,
  RouteErrorBoundary,
} from './Sentinel';

export {
  Routable,
  findRoute,
  findRoutesByPattern,
  getRoutesByLevel,
  generateBreadcrumbs,
  routeConfigToRouteElement,
  useRouteState,
  useRouteNavigation,
  useCurrentRoute,
  RouteStateContext,
  LoadingFallback,
  NotFound,
  ErrorFallback,
} from './Routable';

// Per-route Suspense boundaries (Task 15) live in RoutableSuspense.
// RouteErrorBoundary is re-exported from Sentinel above, so the class here is
// aliased to avoid a duplicate-identifier clash.
export {
  RouteWithSuspense,
  RouteErrorBoundary as SuspenseRouteErrorBoundary,
  DelayedLoadingComponent,
  useRouteSuspense,
  lazyRouteComponent,
  prefetchRoute,
  prefetchRoutes,
  getRouteSuspenseMetrics,
  recordRouteStarted,
  recordRouteCompleted,
  recordRouteError,
  logRouteSuspensePerformance,
  SUSPENSE_PRESETS,
  type RouteSuspenseConfig,
  type RouteSuspenseMetrics,
} from './RoutableSuspense';
