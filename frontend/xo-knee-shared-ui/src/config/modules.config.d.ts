/**
 * Module Configuration
 * Central registry of all ERP modules for the XO Knee Clinic OS.
 *
 * The canonical catalogue is 18 modules, grouped (for reference only) into
 * two categories: 'clinical' and 'non-clinical'. The UI lists them flat.
 */
import type { ModuleInfo, ModuleNavItem } from '../types';
/**
 * All ERP Modules Configuration (18 modules).
 */
export declare const MODULES_CONFIG: ModuleInfo[];
/**
 * Module-specific Navigation Configurations.
 * Kept minimal; modules fall back to the default nav until they define their own.
 */
export declare const MODULE_NAVIGATIONS: Record<string, ModuleNavItem[]>;
/**
 * Get module by ID
 */
export declare function getModule(moduleId: string): ModuleInfo | undefined;
/**
 * Get all enabled modules
 */
export declare function getEnabledModules(): ModuleInfo[];
/**
 * Get navigation items for a module
 */
export declare function getModuleNavigation(moduleId: string): ModuleNavItem[];
/**
 * Get module by path
 */
export declare function getModuleByPath(path: string): ModuleInfo | undefined;
//# sourceMappingURL=modules.config.d.ts.map