/**
 * Navigation Type Definitions
 *
 * Scalable TypeScript types for the Healthcare ERP sidebar navigation
 * allowing for dynamic category management
 */
import type { LucideIcon } from 'lucide-react';
/**
 * Tenant Admin Sidebar Item
 * Simple navigation items for tenant admin (Home, Settings, etc.)
 */
export interface TenantAdminNavItem {
    id: string;
    label: string;
    icon: LucideIcon;
    iconName?: string;
    route?: string;
}
/**
 * Individual module/item in a category
 */
export interface NavigationModule {
    id: string;
    code: string;
    label: string;
    icon: LucideIcon;
    iconName?: string;
    route?: string;
    description?: string;
    color?: string;
    version?: string;
}
/**
 * Category grouping modules together
 * E.g., "Clinical & Patient Care", "Finance & Administration"
 */
export interface ModuleCategory {
    id: string;
    code: string;
    label: string;
    icon?: LucideIcon;
    iconName?: string;
    description?: string;
    modules: NavigationModule[];
    color?: string;
    order?: number;
}
/**
 * Complete navigation structure
 * Array of categories that dynamically generate the sidebar
 */
export type NavigationStructure = ModuleCategory[];
/**
 * Sidebar item (flattened for easier lookup)
 */
export interface SidebarItem {
    id: string;
    label: string;
    icon: LucideIcon;
    route?: string;
    categoryId: string;
    categoryLabel: string;
    level: 'category' | 'module';
}
/**
 * Helper to flatten navigation for route lookups
 */
export declare function flattenNavigation(categories: ModuleCategory[]): SidebarItem[];
/**
 * Find navigation item by route
 */
export declare function findItemByRoute(categories: ModuleCategory[], route: string): SidebarItem | undefined;
/**
 * Find category by ID
 */
export declare function findCategoryById(categories: ModuleCategory[], categoryId: string): ModuleCategory | undefined;
/**
 * Find module by ID
 */
export declare function findModuleById(categories: ModuleCategory[], moduleId: string): NavigationModule | undefined;
/**
 * Get all modules across all categories
 */
export declare function getAllModules(categories: ModuleCategory[]): NavigationModule[];
/**
 * Get all modules in a specific category
 */
export declare function getModulesByCategory(categories: ModuleCategory[], categoryId: string): NavigationModule[];
//# sourceMappingURL=navigation.types.d.ts.map