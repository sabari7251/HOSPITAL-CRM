/**
 * Seed Query Data
 *
 * Central repository for mock/fallback data used throughout the query system.
 * These are query defaults when APIs are unavailable or during offline mode.
 *
 * Structure:
 * 1. Data definitions (seedModuleCategories, seedUserProfile, etc.)
 * 2. Helper functions to query this data (getAllSeedModules, getSeedModulesByCategory, etc.)
 */
import type { ModuleCategory, NavigationModule, TenantAdminNavItem } from '../types/navigation.types';
import type { ModuleStats, UserProfile } from '../types/common.types';
/**
 * Type alias for seed module data
 */
export type ModuleDataItem = NavigationModule;
/**
 * Type alias for seed module category
 */
export type SeedModuleCategory = ModuleCategory;
/**
 * MODULE CATEGORIES WITH NESTED MODULES (Knee Clinic OS — 18 modules)
 * Two reference categories: Clinical and Non-Clinical.
 */
export declare const seedModuleCategories: ModuleCategory[];
/**
 * USER PROFILE SEED DATA
 * Default user for offline/initial state
 */
export declare const seedUserProfile: UserProfile;
/**
 * MODULE STATISTICS SEED DATA
 * Analytics and aggregate data
 */
export declare const seedModuleStats: ModuleStats;
/**
 * Get all modules from seed data (flattened from nested categories)
 * @returns Flat array of all modules
 */
export declare function getAllSeedModules(): NavigationModule[];
/**
 * Get modules by category ID (single category lookup)
 * @param categoryId Category identifier
 * @returns Modules in that category, or empty array if not found
 */
export declare function getSeedModulesByCategory(categoryId: string): NavigationModule[];
/**
 * Find single module by ID (efficient lookup)
 * @param moduleId Module identifier
 * @returns Module if found, undefined otherwise
 */
export declare function findSeedModuleById(moduleId: string): NavigationModule | undefined;
/**
 * Find category by ID
 * @param categoryId Category identifier
 * @returns Category if found, undefined otherwise
 */
export declare function findSeedCategoryById(categoryId: string): ModuleCategory | undefined;
/**
 * Get all categories (useful for navigation)
 * @returns All categories
 */
export declare function getAllSeedCategories(): ModuleCategory[];
/**
 * Get user profile (fallback default)
 * @returns Default user profile
 */
export declare function getDefaultUserProfile(): UserProfile;
/**
 * Get module statistics (fallback default)
 * @returns Module statistics
 */
export declare function getDefaultModuleStats(): ModuleStats;
/**
 * TENANT ADMIN SIDEBAR NAVIGATION
 * Custom navigation options for tenant admin role
 * Uses dynamic imports to avoid circular dependencies
 */
export declare const seedTenantAdminNavItems: TenantAdminNavItem[];
/**
 * Get tenant admin navigation items
 * @returns Array of navigation items for tenant admin sidebar
 */
export declare function getTenantAdminNavItems(): TenantAdminNavItem[];
/**
 * Convert tenant admin nav items to ModuleCategory format for HealthcareSidebar
 * @param items - Tenant admin navigation items
 * @returns ModuleCategory array compatible with HealthcareSidebar
 */
export declare function convertTenantAdminNavToCategories(items: TenantAdminNavItem[]): ModuleCategory[];
export default seedModuleCategories;
//# sourceMappingURL=seedQuery.d.ts.map