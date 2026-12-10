/**
 * Route Registry Hook
 *
 * React Query hook that generates the sidebar navigation items from the route
 * registry (single source of truth in src/config/routes).
 *
 * Only `useSidebarItems` is consumed at runtime (by DynamicHealthcareSidebar).
 * The route registry itself (config/routes) stays the source of truth for
 * navigation; this hook is the bridge that feeds the fixed sidebar.
 */

import { useQuery } from '@tanstack/react-query';
import { getSidebarItems as getRegistrySidebarItems } from '../config/routes';

/**
 * Get sidebar items for a given context (e.g. 'tenant-admin', 'super-admin').
 * Used by DynamicHealthcareSidebar to build navigation from route metadata.
 */
export function useSidebarItems(context?: string) {
  return useQuery({
    queryKey: ['sidebar-items', context],
    queryFn: () => getRegistrySidebarItems(context),
    staleTime: Infinity, // Never stale - routes don't change at runtime
    gcTime: Infinity,    // Keep in cache indefinitely
  });
}
