/**
 * Route Registry
 * 
 * Centralized management of all application routes
 * Aggregates routes from all modules and provides utilities for route queries
 */

import type { RouteConfig, RouteRegistry, SidebarItem } from '../../types/route.types';
import { getTenantAdminRoutes } from './tenantAdminRoutes';
import { getSuperAdminRoutes } from './superAdminRoutes';
import { getModuleAdminRoutes } from './moduleAdminRoutes';
import { getModuleUserRoutes } from './moduleUserRoutes';
import { getModuleRoutes } from './moduleRoutes';
import { getSystemRoutes } from './systemRoutes';
import { getSharedRoutes } from './sharedRoutes';

/**
 * Build complete route registry
 */
export async function buildRouteRegistry(): Promise<RouteRegistry> {
  const [
    tenantAdminRoutes,
    superAdminRoutes,
    moduleAdminRoutes,
    moduleUserRoutes,
    moduleRoutes,
    systemRoutes,
    sharedRoutes,
  ] = await Promise.all([
    getTenantAdminRoutes(),
    getSuperAdminRoutes(),
    getModuleAdminRoutes(),
    getModuleUserRoutes(),
    getModuleRoutes(),
    getSystemRoutes(),
    getSharedRoutes(),
  ]);

  return {
    tenantAdminRoutes,
    superAdminRoutes,
    moduleRoutes,
    systemRoutes,
    allRoutes: [
      ...systemRoutes,
      ...sharedRoutes,
      ...tenantAdminRoutes,
      ...superAdminRoutes,
      ...moduleAdminRoutes,
      ...moduleUserRoutes,
      ...moduleRoutes,
    ],
  };
}

/**
 * Get all routes flattened
 */
export async function getAllRoutes(): Promise<RouteConfig[]> {
  const registry = await buildRouteRegistry();
  return registry.allRoutes;
}

/**
 * Get sidebar items from routes
 */
export async function getSidebarItems(context?: string): Promise<SidebarItem[]> {
  const routes = await getAllRoutes();
  
  return routes
    .filter(route => {
      // No context = show nothing (shouldn't happen)
      if (!context) return false;
      
      // Show shared routes (settings) for authenticated users
      if (route.context === 'shared') return route.showInSidebar;
      
      // Show ONLY context-specific routes for this context
      // Don't show system routes, module routes, or other contexts
      return route.showInSidebar && route.context === context;
    })
    .sort((a, b) => (a.sidebarOrder || 999) - (b.sidebarOrder || 999))
    .map((route, index) => {
      // For index routes with empty path, use the parent route path
      // E.g., /clients route with index child should use /clients
      let routePath = route.path || '';
      if (route.index && !route.path) {
        // Index routes need to be represented with a full path for matching
        // This will be handled by parent route context
        routePath = '';
      }
      
      return {
        id: route.code || `route-${index}`,
        label: route.sidebarLabel || route.name || 'Route',
        icon: route.sidebarIcon,
        route: routePath,
        order: route.sidebarOrder || index,
        access: route.access,
      };
    });
}

/**
 * Find route by code
 */
export async function findRouteByCode(code: string): Promise<RouteConfig | undefined> {
  const routes = await getAllRoutes();
  return routes.find(route => route.code === code);
}

/**
 * Find route by path
 */
export async function findRouteByPath(path: string): Promise<RouteConfig | undefined> {
  const routes = await getAllRoutes();
  return routes.find(route => route.path === path);
}

/**
 * Find routes by context
 */
export async function findRoutesByContext(context: string): Promise<RouteConfig[]> {
  const routes = await getAllRoutes();
  return routes.filter(route => route.context === context);
}

/**
 * Find routes by tag
 */
export async function findRoutesByTag(tag: string): Promise<RouteConfig[]> {
  const routes = await getAllRoutes();
  return routes.filter(route => route.tags?.includes(tag));
}

/**
 * Find routes by access level
 */
export async function findRoutesByAccess(access: string): Promise<RouteConfig[]> {
  const routes = await getAllRoutes();
  return routes.filter(route => route.access === access);
}

/**
 * Get module route by module ID
 */
export async function getModuleRoute(moduleId: string): Promise<RouteConfig | undefined> {
  const routes = await getAllRoutes();
  return routes.find(route => route.moduleId === moduleId);
}

/**
 * Get breadcrumb trail for a path
 */
export async function getBreadcrumbTrail(pathname: string): Promise<Array<{label: string; path: string}>> {
  const routes = await getAllRoutes();
  const trail: Array<{label: string; path: string}> = [];
  
  // Split path and find matching routes
  const segments = pathname.split('/').filter(Boolean);
  let currentPath = '';
  
  for (const segment of segments) {
    currentPath += `/${segment}`;
    
    // Find route matching this path segment
    const route = routes.find(r => r.path === segment || r.path === currentPath);
    
    if (route && !route.breadcrumbHidden) {
      trail.push({
        label: route.breadcrumbLabel || route.name || segment,
        path: currentPath,
      });
    }
  }
  
  return trail;
}

/**
 * Check if route requires authentication
 */
export function requiresAuth(route: RouteConfig): boolean {
  return route.access !== 'public';
}

/**
 * Check if user has access to route
 */
export function hasAccess(route: RouteConfig, userAccess: string): boolean {
  if (!route.access || route.access === 'public') return true;
  return route.access === userAccess;
}

/**
 * Export for use in route config files
 */
export { getTenantAdminRoutes } from './tenantAdminRoutes';
export { getSuperAdminRoutes } from './superAdminRoutes';
export { getModuleRoutes } from './moduleRoutes';
export { getSystemRoutes } from './systemRoutes';
export { getSharedRoutes } from './sharedRoutes';
