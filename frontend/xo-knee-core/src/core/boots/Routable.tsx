import { LoadingState } from '@xo-knee/shared';
/**
 * Routable Component
 * 
 * React Router Integration with Dynamic Route Rendering
 * 
 * The Routable component is responsible for:
 * 1. Taking filtered routes from Sentinel
 * 2. Converting them to React Router routes
 * 3. Rendering routes with proper nesting
 * 4. Handling dynamic component loading
 * 5. Managing 404/not found pages
 * 6. Providing route state and utilities
 * 
 * Flow:
 * Sentinel (filtered routes)
 *   ↓
 * Routable receives routes array
 *   ├─ Convert to React Router format
 *   ├─ Create route tree
 *   ├─ Add 404 handler
 *   └─ Render with <Routes>
 *       ↓
 *       React Router renders matched routes
 */

import React, { useMemo, Suspense } from 'react';
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Outlet,
} from 'react-router-dom';
import { Box, CircularProgress, Typography, Alert } from '@mui/material';
import { RouteConfig } from '../types';

// ============================================================================
// ROUTE UTILITIES
// ============================================================================

/**
 * Find a route by path
 */
export function findRoute(
  routes: RouteConfig[],
  path: string
): RouteConfig | undefined {
  for (const route of routes) {
    if (route.path === path) {
      return route;
    }
    if (route.children) {
      const found = findRoute(route.children, path);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Find all routes matching a pattern (breadcrumbs, navigation, etc.)
 */
export function findRoutesByPattern(
  routes: RouteConfig[],
  pattern: RegExp | string
): RouteConfig[] {
  const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
  const results: RouteConfig[] = [];

  function traverse(routes: RouteConfig[]) {
    routes.forEach((route) => {
      if (route.path && regex.test(route.path)) {
        results.push(route);
      }
      if (route.children) {
        traverse(route.children);
      }
    });
  }

  traverse(routes);
  return results;
}

/**
 * Get all routes at a specific depth level
 */
export function getRoutesByLevel(
  routes: RouteConfig[],
  level: number
): RouteConfig[] {
  if (level === 0) {
    return routes;
  }

  const results: RouteConfig[] = [];

  function traverse(current: RouteConfig[], currentLevel: number) {
    if (currentLevel === level) {
      results.push(...current);
      return;
    }

    current.forEach((route) => {
      if (route.children) {
        traverse(route.children, currentLevel + 1);
      }
    });
  }

  traverse(routes, 0);
  return results;
}

/**
 * Generate breadcrumb trail for current location
 */
export function generateBreadcrumbs(
  routes: RouteConfig[],
  location: string
): RouteConfig[] {
  const breadcrumbs: RouteConfig[] = [];
  const pathSegments = location.split('/').filter(Boolean);

  let currentRoutes = routes;
  let currentPath = '';

  for (const segment of pathSegments) {
    currentPath += '/' + segment;

    // Find route matching this path segment
    let matchedRoute = currentRoutes.find((r) => {
      // Exact match
      if (r.path === currentPath) return true;
      // Partial match for nested routes
      if (r.path === '/' + segment) return true;
      return false;
    });

    if (matchedRoute) {
      breadcrumbs.push(matchedRoute);
      if (matchedRoute.children) {
        currentRoutes = matchedRoute.children;
      }
    }
  }

  return breadcrumbs;
}

// ============================================================================
// ROUTE CONVERTER
// ============================================================================

/**
 * Convert RouteConfig to React Router route format
 */
export function routeConfigToRouteElement(
  route: RouteConfig
): React.ReactElement {
  const Component = route.Component;

  // If route has children, render children layout
  if (route.children && route.children.length > 0) {
    return (
      <Route
        key={route.path}
        path={route.path}
        element={Component ? <Component /> : <Outlet />}
      >
        {route.children.map((child) => routeConfigToRouteElement(child))}
      </Route>
    );
  }

  // Leaf route
  if (Component) {
    return (
      <Route
        key={route.path}
        path={route.path}
        element={<Component />}
      />
    );
  }

  // No component, just layout
  return (
    <Route key={route.path} path={route.path} element={<Outlet />} />
  );
}

// ============================================================================
// ROUTE STATE CONTEXT
// ============================================================================

/**
 * Route state context for accessing current route info
 */
export const RouteStateContext = React.createContext<{
  currentRoute?: RouteConfig;
  breadcrumbs: RouteConfig[];
  navigate: (path: string) => void;
  location: string;
} | null>(null);

/**
 * Hook to access route state
 */
export function useRouteState() {
  const context = React.useContext(RouteStateContext);
  if (!context) {
    throw new Error('useRouteState must be used within Routable component');
  }
  return context;
}

// ============================================================================
// LOADING & ERROR FALLBACKS
// ============================================================================

/**
 * Loading fallback component
 */
export function LoadingFallback() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px',
        gap: 2,
      }}
    >
      <LoadingState variant="spinner" />
      <Typography>Loading...</Typography>
    </Box>
  );
}

/**
 * Not found component (404)
 */
export function NotFound() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        gap: 2,
        p: 3,
      }}
    >
      <Typography variant="h2">404</Typography>
      <Typography variant="h6">Page Not Found</Typography>
      <Typography variant="body2" color="textSecondary">
        The page you're looking for doesn't exist.
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <button onClick={() => navigate('/')}>Go Home</button>
        <button onClick={() => navigate(-1)}>Go Back</button>
      </Box>
    </Box>
  );
}

/**
 * Error fallback component
 */
export function ErrorFallback({ error }: { error?: Error }) {
  return (
    <Box sx={{ p: 3 }}>
      <Alert severity="error">
        <Typography variant="h6">Error Loading Route</Typography>
        <Typography variant="body2">
          {error?.message || 'An unexpected error occurred'}
        </Typography>
      </Alert>
    </Box>
  );
}

// ============================================================================
// ROUTABLE COMPONENT
// ============================================================================

/**
 * Routable Component
 * 
 * React Router integration for filtered routes
 * 
 * Props:
 * - routes: Filtered routes from Sentinel
 * - basename: Base path for routing (e.g., '/app' for sub-application)
 * - notFound: Custom 404 component
 * - loading: Custom loading component
 * - error: Custom error component
 * 
 * Features:
 * - Dynamic route rendering
 * - Nested route support
 * - 404 handling
 * - Route state context
 * - Suspense for code splitting
 * - Error boundaries
 */
export function Routable({
  routes,
  notFound: NotFoundComponent,
  loading: LoadingComponent,
}: {
  routes: RouteConfig[];
  notFound?: React.ComponentType;
  loading?: React.ComponentType;
}): React.ReactElement {
  const navigate = useNavigate();
  const location = useLocation();

  // Find current route
  const currentRoute = useMemo(() => {
    return findRoute(routes, location.pathname);
  }, [routes, location.pathname]);

  // Generate breadcrumbs
  const breadcrumbs = useMemo(() => {
    return generateBreadcrumbs(routes, location.pathname);
  }, [routes, location.pathname]);

  // Convert routes to React Router elements
  const routeElements = useMemo(() => {
    return routes.map((route) => routeConfigToRouteElement(route));
  }, [routes]);

  const DefaultLoadingComponent = LoadingComponent || LoadingFallback;
  const DefaultNotFoundComponent = NotFoundComponent || NotFound;

  // Route state value
  const routeState = useMemo(
    () => ({
      currentRoute,
      breadcrumbs,
      navigate,
      location: location.pathname,
    }),
    [currentRoute, breadcrumbs, navigate, location.pathname]
  );

  return (
    <RouteStateContext.Provider value={routeState}>
      <Suspense fallback={<DefaultLoadingComponent />}>
        <Routes>
          {/* Render all routes */}
          {routeElements}

          {/* 404 fallback */}
          <Route path="*" element={<DefaultNotFoundComponent />} />
        </Routes>
      </Suspense>
    </RouteStateContext.Provider>
  );
}

// ============================================================================
// ROUTE NAVIGATION HELPERS
// ============================================================================

/**
 * Hook to navigate to route and handle errors
 */
export function useRouteNavigation() {
  const navigate = useNavigate();

  return {
    goToRoute: (route: RouteConfig) => {
      if (route.path) {
        navigate(route.path);
      }
    },
    goToPath: (path: string) => {
      navigate(path);
    },
    goBack: () => {
      navigate(-1);
    },
    goHome: () => {
      navigate('/');
    },
  };
}

/**
 * Hook to get current route info
 */
export function useCurrentRoute() {
  const { currentRoute, breadcrumbs } = useRouteState();
  return {
    route: currentRoute,
    breadcrumbs,
    name: currentRoute?.name,
    path: currentRoute?.path,
  };
}

// ============================================================================
// EXPORTS (Already exported via function declarations above)
// ============================================================================
// All functions are exported in place where they are declared
