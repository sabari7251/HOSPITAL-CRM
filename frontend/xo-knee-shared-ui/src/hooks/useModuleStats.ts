/**
 * useModuleStats Hook
 * 
 * Fetches module statistics and analytics
 * Falls back to seed data if API is unavailable
 */

import type { ModuleStats } from '../types/common.types';
import { useFetcher } from './useFetcher';
import { useDataQuery } from './useDataQuery';
import { seedModuleStats } from '../data/seedQuery';

/**
 * Fetches module statistics including counts and user permissions
 * 
 * @returns Module statistics object
 * 
 * @example
 * ```tsx
 * function Dashboard() {
 *   const stats = useModuleStats();
 *   return (
 *     <div>
 *       <p>Total Modules: {stats.totalModules}</p>
 *       <p>Active Categories: {stats.activeCategories}</p>
 *     </div>
 *   );
 * }
 * ```
 */
export function useModuleStats(): ModuleStats {
  const fetcher = useFetcher({ service: 'healthcare_erp' });

  const { data = seedModuleStats } = useDataQuery(
    ['moduleStats'],
    () => fetcher.json<ModuleStats>('./api/modules/stats/'),
    {
      enabled: true,
      staleTime: 10 * 60 * 1000, // 10 minutes
      suspense: true,
      structuralSharing: true,
      notifyOnChangeProps: ['data'],
      fallbackData: seedModuleStats,
      retry: 1,
      retryDelay: 1000,
    },
  );

  return data;
}
