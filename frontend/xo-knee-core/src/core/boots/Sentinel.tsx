/**
 * Sentinel Component
 * 
 * Route Orchestration with Role-Based Filtering
 * 
 * The Sentinel component is responsible for:
 * 1. Receiving all routes from all MFEs
 * 2. Filtering them based on user roles/permissions
 * 3. Applying healthcare-specific filtering (department, network)
 * 4. Organizing routes by layout type (Admin, Clinical, Ops)
 * 5. Applying error boundaries per route group
 * 6. Passing filtered routes to Routable for React Router rendering
 * 
 * Flow:
 * Sentinel receives routes array
 *   ├─ Filter by role
 *   ├─ Filter by permissions
 *   ├─ Filter by healthcare context (dept, network)
 *   ├─ Group by layout
 *   ├─ Apply error boundaries
 *   └─ Pass to Routable
 *       └─ Render React Router routes
 */

import React, { useMemo, ReactNode } from 'react';
import { Box, Alert, Typography } from '@mui/material';
import { useProfile, useRole, useNetwork, useDepartment } from '../contexts';
import { RouteConfig, SentinelProps } from '../types';

// ============================================================================
// ROUTE FILTERING UTILITIES
// ============================================================================

/**
 * Check if user has required role
 */
function userHasRole(userRoles: string[], requiredRoles?: string[]): boolean {
  if (!requiredRoles || requiredRoles.length === 0) {
    return true; // No role requirement
  }
  return requiredRoles.some((role) => userRoles.includes(role));
}

/**
 * Check if user has required permission
 */
function userHasPermission(
  userPermissions: string[],
  requiredPermissions?: string[]
): boolean {
  if (!requiredPermissions || requiredPermissions.length === 0) {
    return true; // No permission requirement
  }
  return requiredPermissions.some((perm) => userPermissions.includes(perm));
}

/**
 * Check if route is accessible in current healthcare context
 */
function isAccessibleInContext(
  route: RouteConfig,
  userDepartments: string[],
  userNetworks: string[],
  selectedDepartment: string | null,
  selectedNetwork: string | null
): boolean {
  // If route requires specific departments, user must have access
  if (route.departments && route.departments.length > 0) {
    const hasAccess = route.departments.some((dept) => userDepartments.includes(dept));
    if (!hasAccess) {
      return false; // User doesn't have access to any required departments
    }

    // If user has access but department is selected, route must be for selected dept
    if (selectedDepartment && !route.departments.includes(selectedDepartment)) {
      return false; // Route not available for selected department
    }
  }

  // Similar logic for networks if needed (future)
  if (route.networks && route.networks.length > 0) {
    const hasAccess = route.networks.some((net) => userNetworks.includes(net));
    if (!hasAccess) {
      return false;
    }

    if (selectedNetwork && !route.networks.includes(selectedNetwork)) {
      return false;
    }
  }

  return true;
}

/**
 * Filter routes based on user access
 */
export function filterRoutes(
  routes: RouteConfig[],
  userRoles: string[],
  userPermissions: string[],
  userDepartments: string[],
  userNetworks: string[],
  selectedDepartment: string | null,
  selectedNetwork: string | null
): RouteConfig[] {
  return routes.filter((route) => {
    // Check role requirement
    if (!userHasRole(userRoles, route.roles)) {
      return false;
    }

    // Check permission requirement
    if (!userHasPermission(userPermissions, route.permissions)) {
      return false;
    }

    // Check healthcare context requirements
    if (
      !isAccessibleInContext(
        route,
        userDepartments,
        userNetworks,
        selectedDepartment,
        selectedNetwork
      )
    ) {
      return false;
    }

    // If route has children, filter them recursively
    if (route.children && route.children.length > 0) {
      const filteredChildren = filterRoutes(
        route.children,
        userRoles,
        userPermissions,
        userDepartments,
        userNetworks,
        selectedDepartment,
        selectedNetwork
      );

      // If no children pass filter, hide parent
      if (filteredChildren.length === 0 && route.children.length > 0) {
        return false;
      }

      // Update route with filtered children
      route.children = filteredChildren;
    }

    return true;
  });
}

/**
 * Group routes by layout type
 */
export function groupRoutesByLayout(
  routes: RouteConfig[]
): Record<string, RouteConfig[]> {
  const grouped: Record<string, RouteConfig[]> = {
    admin: [],
    clinical: [],
    ops: [],
    root: [],
  };

  routes.forEach((route) => {
    const layout = route.belongs || 'root';
    if (!grouped[layout]) {
      grouped[layout] = [];
    }
    grouped[layout].push(route);
  });

  return grouped;
}

// ============================================================================
// ERROR BOUNDARY
// ============================================================================

/**
 * Error boundary for route group
 */
class RouteErrorBoundary extends React.Component<
  { children: ReactNode; fallback?: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Route error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">
              <Typography variant="h6">Something went wrong</Typography>
              <Typography variant="body2">{this.state.error?.message}</Typography>
            </Alert>
          </Box>
        )
      );
    }

    return this.props.children;
  }
}

// ============================================================================
// SENTINEL COMPONENT
// ============================================================================

/**
 * Sentinel Component
 * 
 * Route orchestration with role-based filtering
 * 
 * Props:
 * - routes: All routes from all MFEs
 * - auth: Optional auth fallback UI (shown if user not logged in)
 * - layout: Optional custom layout renderers per layout type
 * 
 * Flow:
 * 1. Get user info from singleton contexts
 * 2. Filter routes based on roles/permissions/healthcare context
 * 3. Group filtered routes by layout type
 * 4. Render layout with filtered routes
 * 5. Pass to Routable (next component in boot chain)
 */
export function Sentinel(props?: SentinelProps): React.ReactElement {
  const routes = props?.routes || [];
  const auth = props?.auth;
  const layout = props?.layout;

  // Get user context
  const { profile } = useProfile();
  const { roles, permissions } = useRole();
  const { department: selectedDepartment } = useDepartment();
  const { network: selectedNetwork } = useNetwork();

  // User departments/networks from profile
  const userDepartments = profile?.entitlements?.departments || [];
  const userNetworks = profile?.entitlements?.departments || []; // Using departments as networks for now

  // Filter routes based on user access
  const filteredRoutes = useMemo(() => {
    return filterRoutes(
      routes,
      roles,
      permissions,
      userDepartments,
      userNetworks,
      selectedDepartment,
      selectedNetwork
    );
  }, [routes, roles, permissions, userDepartments, userNetworks, selectedDepartment, selectedNetwork]);

  // Show auth UI if no routes available (likely not logged in)
  if (filteredRoutes.length === 0 && auth) {
    return <>{auth}</>;
  }

  // Show error if no routes
  if (filteredRoutes.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          <Typography variant="h6">No accessible routes</Typography>
          <Typography variant="body2">
            You don't have access to any sections of the application.
          </Typography>
        </Alert>
      </Box>
    );
  }

  // Render all routes wrapped in error boundaries
  return (
    <RouteErrorBoundary>
      {filteredRoutes.map((route, index) => {
        const layoutType = route.belongs || 'root';
        const layoutRenderer = layout && (layout as any)[layoutType];
        return (
          <RouteErrorBoundary key={`${route.path}-${index}`}>
            {layoutRenderer ? layoutRenderer(filteredRoutes) : null}
          </RouteErrorBoundary>
        );
      })}
    </RouteErrorBoundary>
  );
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  userHasRole,
  userHasPermission,
  isAccessibleInContext,
  RouteErrorBoundary,
};
