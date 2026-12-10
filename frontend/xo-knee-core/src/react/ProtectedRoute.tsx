/**
 * ProtectedRoute Component
 * 
 * Headless Security Guard Component
 * Wraps routes that require specific roles or permissions.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@xo-knee/host-config';
import { orgCodeFromPathname, buildDefaultRoute, getUserOrgCode } from '../utils/routes';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: string[];
  fallbackRoute?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  fallbackRoute,
}) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && user) {
    const userRole = user.role;
    const hasRole = allowedRoles.includes(userRole);

    if (!hasRole) {
      if (fallbackRoute) {
        const orgCode = orgCodeFromPathname(location.pathname) || getUserOrgCode(user) || '';
        const resolvedFallback = fallbackRoute.replace(':orgCode', orgCode);
        return <Navigate to={resolvedFallback} replace />;
      }
      return <Navigate to={buildDefaultRoute(user)} replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
