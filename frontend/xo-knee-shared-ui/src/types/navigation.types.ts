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
  code: string; // e.g., "HIS", "OPD", "PACS" - for API integration
  label: string;
  icon: LucideIcon;
  iconName?: string; // String name of the icon for dashboard conversion
  route?: string;
  description?: string;
  color?: string; // Optional color for module card
  version?: string;
}

/**
 * Category grouping modules together
 * E.g., "Clinical & Patient Care", "Finance & Administration"
 */
export interface ModuleCategory {
  id: string;
  code: string; // e.g., "CLINICAL", "FINANCE" - for API integration
  label: string; // "Clinical & Patient Care", "Finance & Administration", etc.
  icon?: LucideIcon; // Optional category icon
  iconName?: string; // String name of the icon for dashboard conversion
  description?: string;
  modules: NavigationModule[];
  color?: string; // Category primary color
  order?: number; // For sorting categories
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
export function flattenNavigation(
  categories: ModuleCategory[]
): SidebarItem[] {
  const flattened: SidebarItem[] = [];

  categories.forEach((category) => {
    // Add category itself (optional)
    if (category.icon) {
      flattened.push({
        id: category.id,
        label: category.label,
        icon: category.icon,
        categoryId: category.id,
        categoryLabel: category.label,
        level: 'category',
      });
    }

    // Add all modules in category
    category.modules.forEach((module) => {
      flattened.push({
        id: module.id,
        label: module.label,
        icon: module.icon,
        route: module.route,
        categoryId: category.id,
        categoryLabel: category.label,
        level: 'module',
      });
    });
  });

  return flattened;
}

/**
 * Find navigation item by route
 */
export function findItemByRoute(
  categories: ModuleCategory[],
  route: string
): SidebarItem | undefined {
  const flattened = flattenNavigation(categories);
  return flattened.find((item) => item.route === route);
}

/**
 * Find category by ID
 */
export function findCategoryById(
  categories: ModuleCategory[],
  categoryId: string
): ModuleCategory | undefined {
  return categories.find((cat) => cat.id === categoryId);
}

/**
 * Find module by ID
 */
export function findModuleById(
  categories: ModuleCategory[],
  moduleId: string
): NavigationModule | undefined {
  for (const category of categories) {
    const module = category.modules.find((m) => m.id === moduleId);
    if (module) return module;
  }
  return undefined;
}

/**
 * Get all modules across all categories
 */
export function getAllModules(categories: ModuleCategory[]): NavigationModule[] {
  return categories.flatMap((cat) => cat.modules);
}

/**
 * Get all modules in a specific category
 */
export function getModulesByCategory(
  categories: ModuleCategory[],
  categoryId: string
): NavigationModule[] {
  const category = findCategoryById(categories, categoryId);
  return category?.modules ?? [];
}
