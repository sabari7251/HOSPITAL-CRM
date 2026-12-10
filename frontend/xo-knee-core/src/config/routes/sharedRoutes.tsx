/**
 * Shared Routes Configuration
 * 
 * Routes shared across tenant-admin and super-admin contexts
 * These routes are at the /XO-Knees level (not under /clients or /admin)
 */

import type { RouteConfig } from '../../types/route.types';

/**
 * Get shared routes (accessible from both admin and tenant-admin)
 */
export async function getSharedRoutes(): Promise<RouteConfig[]> {
  return [];
}
