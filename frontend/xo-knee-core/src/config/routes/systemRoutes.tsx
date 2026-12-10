/**
 * System Routes Configuration
 * 
 * Routes for authentication, errors, and system pages
 * Note: /admin routes are handled by App.tsx main routes, not here
 */

import type { RouteConfig } from '../../types/route.types';
import { Navigate } from 'react-router-dom';

/**
 * Get system routes
 */
export async function getSystemRoutes(): Promise<RouteConfig[]> {
  return [
    // Root redirect - default to /clients
    // Admin users will be redirected by App.tsx getDefaultRoute()
    {
      index: true,
      code: 'ROOT',
      name: 'Root',
      context: 'system',
      Component: () => <Navigate to="/clients" replace />,
      showInSidebar: false,
      breadcrumbHidden: true,
    },

    // Catch-all 404 - only catch non-admin, non-auth routes
    {
      path: '*',
      code: '404',
      name: 'Not Found',
      context: 'system',
      Component: () => <Navigate to="/clients" replace />,
      showInSidebar: false,
      breadcrumbHidden: true,
      layout: 'blank',
    },
  ];
}
