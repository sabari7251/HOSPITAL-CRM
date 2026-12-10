/**
 * useModuleStats Hook
 *
 * Fetches module statistics and analytics
 * Falls back to seed data if API is unavailable
 */
import type { ModuleStats } from '../types/common.types';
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
export declare function useModuleStats(): ModuleStats;
//# sourceMappingURL=useModuleStats.d.ts.map