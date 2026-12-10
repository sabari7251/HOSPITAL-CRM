/**
 * Role and Permission Type Definitions
 *
 * Hierarchical role system with composable permissions
 * - TENANT_ADMIN: First contact for company/healthcare client (onboarding)
 * - SUPER_ADMIN: First admin per tenant (manages module admins)
 * - MODULE_ADMIN: Admin for specific modules (manages module users)
 * - MODULE_USER: Regular user within a module
 */
/**
 * Module-level permissions (composable)
 */
export type ModulePermission = 'read' | 'write' | 'delete' | 'approve' | 'export';
/**
 * Permissions map for a module
 */
export interface ModulePermissions {
    [moduleId: string]: ModulePermission[];
}
/**
 * Role definition
 */
export declare enum RoleType {
    TENANT_ADMIN = "TENANT_ADMIN",
    SUPER_ADMIN = "SUPER_ADMIN",
    MODULE_ADMIN = "MODULE_ADMIN",
    MODULE_USER = "MODULE_USER"
}
/**
 * Organization/Tenant information
 */
export interface Organization {
    id: string;
    name: string;
    code: string;
    type: 'healthcare' | 'enterprise' | 'platform';
    status: 'active' | 'inactive' | 'onboarding';
    createdAt: string;
    metadata?: Record<string, unknown>;
}
/**
 * User role configuration
 */
export interface UserRole {
    role: RoleType;
    organizationId: string;
    moduleId?: string;
    permissions?: ModulePermission[];
}
/**
 * Composed role with hierarchy and permissions
 */
export interface ComposableRole {
    type: RoleType;
    organization: Organization;
    moduleId?: string;
    permissions: ModulePermissions;
    hierarchy: RoleType[];
    canManage?: RoleType[];
}
/**
 * User with role information
 */
export interface UserWithRole {
    id: string;
    name: string;
    email: string;
    organization: Organization;
    role: UserRole;
    composedRole: ComposableRole;
    status: 'active' | 'inactive' | 'pending';
    avatar?: string;
    lastLogin?: string;
    createdAt: string;
}
/**
 * Role hierarchy definitions
 */
export declare const ROLE_HIERARCHY: Record<RoleType, RoleType[]>;
/**
 * Role management capabilities
 */
export declare const ROLE_MANAGEMENT: Record<RoleType, RoleType[]>;
/**
 * Default permissions by role
 */
export declare const DEFAULT_PERMISSIONS: Record<RoleType, ModulePermission[]>;
/**
 * Dashboard component mapping by role
 */
export declare enum DashboardComponent {
    TENANT_ADMIN_DASHBOARD = "TenantAdminDashboard",
    SUPER_ADMIN_DASHBOARD = "SuperAdminDashboard",
    MODULE_ADMIN_DASHBOARD = "ModuleAdminDashboard",
    MODULE_USER_DASHBOARD = "ModuleUserDashboard"
}
/**
 * Role to dashboard mapping
 */
export declare const ROLE_DASHBOARD_MAP: Record<RoleType, DashboardComponent>;
//# sourceMappingURL=role.types.d.ts.map