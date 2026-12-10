/**
 * Module Type Definitions
 * Shared types for all MFE modules in the XO Labs ERP system
 */
/**
 * Module metadata - describes an ERP module/application
 */
export interface ModuleInfo {
    /** Unique module identifier (e.g., 'his', 'opd', 'billing') */
    id: string;
    /** Display name (e.g., 'Hospital Information System') */
    title: string;
    /** Short description */
    description: string;
    /** Module icon name - Lucide icon name as string (e.g., 'Activity', 'Users') */
    icon: string;
    /** Primary color for the module */
    color: string;
    /** Base URL/path for the module */
    basePath: string;
    /** Remote entry URL (for Module Federation) */
    remoteEntry?: string;
    /** Module federation scope name */
    scope?: string;
    /** Whether module is enabled/active */
    enabled: boolean;
    /** Module version */
    version?: string;
    /** Optional grouping category (e.g., 'clinical', 'non-clinical') */
    category?: string;
}
/**
 * Module registration/configuration
 */
export interface ModuleConfig {
    modules: ModuleInfo[];
    defaultModule?: string;
}
/**
 * Navigation structure for a specific module
 */
export interface ModuleNavigation {
    moduleId: string;
    items: ModuleNavItem[];
}
/**
 * Individual navigation item within a module
 */
export interface ModuleNavItem {
    /** Unique key within the module */
    key: string;
    /** Display label */
    label: string;
    /** Icon name - Lucide icon name as string (e.g., 'Users', 'Settings') */
    icon?: string;
    /** Relative path within the module (e.g., '/patients', '/appointments') */
    path?: string;
    /** Callback when clicked */
    onClick?: () => void;
    /** Child items for nested navigation */
    children?: ModuleNavItem[];
    /** Whether item is disabled */
    disabled?: boolean;
    /** Badge content (e.g., notification count) */
    badge?: {
        content: string | number;
        color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
    };
}
/**
 * Module context - shared data available to all modules
 */
export interface ModuleContext {
    /** Current logged-in user */
    user: {
        id: string;
        name: string;
        email: string;
        role: string;
        avatar?: string;
    };
    /** Theme mode */
    theme: 'light' | 'dark';
    /** Module-specific data storage */
    data?: Record<string, unknown>;
}
/**
 * Module action/command
 */
export interface ModuleAction {
    type: string;
    payload?: unknown;
}
/**
 * Module state snapshot
 */
export interface ModuleState {
    moduleId: string;
    loading: boolean;
    error?: string;
    data?: Record<string, unknown>;
}
//# sourceMappingURL=module.types.d.ts.map