/**
 * useModules Hook
 *
 * Fetches active modules from the healthcare ERP API
 * Falls back to seed data if API is unavailable
 * Filters modules based on user entitlements
 */
import type { NavigationModule, ModuleCategory } from '../types/navigation.types';
/**
 * Fetches and returns active modules with user entitlements applied
 *
 * @returns Array of modules filtered by user permissions
 *
 * @example
 * ```tsx
 * function ModuleGrid() {
 *   const modules = useModules();
 *   return modules.map(module => <ModuleCard key={module.id} module={module} />);
 * }
 * ```
 */
export declare function useModules(): NavigationModule[];
/**
 * Fetches and returns module categories with nested modules
 *
 * @returns Array of module categories
 *
 * @example
 * ```tsx
 * function Sidebar() {
 *   const categories = useModuleCategories();
 *   return categories.map(cat => (
 *     <CategorySection key={cat.id} category={cat} />
 *   ));
 * }
 * ```
 */
export declare function useModuleCategories(): ModuleCategory[];
/**
 * Finds a single module by ID
 *
 * @param moduleId - Module identifier
 * @returns Module or undefined if not found
 *
 * @example
 * ```tsx
 * function ModuleDetail({ moduleId }) {
 *   const module = useModuleById(moduleId);
 *   return <ModuleInfo module={module} />;
 * }
 * ```
 */
export declare function useModuleById(moduleId: string): NavigationModule | undefined;
/**
 * Gets modules by category ID
 *
 * @param categoryId - Category identifier
 * @returns Array of modules in the category
 *
 * @example
 * ```tsx
 * function CategoryModules({ categoryId }) {
 *   const modules = useModulesByCategory(categoryId);
 *   return modules.map(m => <ModuleCard key={m.id} module={m} />);
 * }
 * ```
 */
export declare function useModulesByCategory(categoryId: string): NavigationModule[];
//# sourceMappingURL=useModules.d.ts.map