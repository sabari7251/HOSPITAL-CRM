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
 * Role definition
 */
export var RoleType;
(function (RoleType) {
    RoleType["TENANT_ADMIN"] = "TENANT_ADMIN";
    RoleType["SUPER_ADMIN"] = "SUPER_ADMIN";
    RoleType["MODULE_ADMIN"] = "MODULE_ADMIN";
    RoleType["MODULE_USER"] = "MODULE_USER";
})(RoleType || (RoleType = {}));
/**
 * Role hierarchy definitions
 */
export const ROLE_HIERARCHY = {
    [RoleType.TENANT_ADMIN]: [RoleType.TENANT_ADMIN],
    [RoleType.SUPER_ADMIN]: [RoleType.SUPER_ADMIN, RoleType.TENANT_ADMIN],
    [RoleType.MODULE_ADMIN]: [RoleType.MODULE_ADMIN, RoleType.SUPER_ADMIN, RoleType.TENANT_ADMIN],
    [RoleType.MODULE_USER]: [RoleType.MODULE_USER],
};
/**
 * Role management capabilities
 */
export const ROLE_MANAGEMENT = {
    [RoleType.TENANT_ADMIN]: [RoleType.SUPER_ADMIN],
    [RoleType.SUPER_ADMIN]: [RoleType.MODULE_ADMIN],
    [RoleType.MODULE_ADMIN]: [RoleType.MODULE_USER],
    [RoleType.MODULE_USER]: [],
};
/**
 * Default permissions by role
 */
export const DEFAULT_PERMISSIONS = {
    [RoleType.TENANT_ADMIN]: ['read'], // Limited access for onboarding
    [RoleType.SUPER_ADMIN]: ['read', 'write', 'approve', 'export'],
    [RoleType.MODULE_ADMIN]: ['read', 'write', 'approve', 'export'],
    [RoleType.MODULE_USER]: ['read', 'write'], // Can be customized per user
};
/**
 * Dashboard component mapping by role
 */
export var DashboardComponent;
(function (DashboardComponent) {
    DashboardComponent["TENANT_ADMIN_DASHBOARD"] = "TenantAdminDashboard";
    DashboardComponent["SUPER_ADMIN_DASHBOARD"] = "SuperAdminDashboard";
    DashboardComponent["MODULE_ADMIN_DASHBOARD"] = "ModuleAdminDashboard";
    DashboardComponent["MODULE_USER_DASHBOARD"] = "ModuleUserDashboard";
})(DashboardComponent || (DashboardComponent = {}));
/**
 * Role to dashboard mapping
 */
export const ROLE_DASHBOARD_MAP = {
    [RoleType.TENANT_ADMIN]: DashboardComponent.TENANT_ADMIN_DASHBOARD,
    [RoleType.SUPER_ADMIN]: DashboardComponent.SUPER_ADMIN_DASHBOARD,
    [RoleType.MODULE_ADMIN]: DashboardComponent.MODULE_ADMIN_DASHBOARD,
    [RoleType.MODULE_USER]: DashboardComponent.MODULE_USER_DASHBOARD,
};
//# sourceMappingURL=role.types.js.map