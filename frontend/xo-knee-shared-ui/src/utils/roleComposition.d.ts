/**
 * Role Composition and Permission Management Utilities
 *
 * Functions for composing roles, checking permissions, and managing role hierarchies
 */
import type { RoleType, UserRole, ComposableRole, Organization, ModulePermissions, ModulePermission, UserWithRole } from '../types/role.types';
/**
 * Compose a role with full hierarchy and permissions
 */
export declare function composeRole(role: UserRole, organization: Organization): ComposableRole;
/**
 * Check if user has a specific permission for a module
 */
export declare function hasModulePermission(composedRole: ComposableRole, moduleId: string, permission: ModulePermission): boolean;
/**
 * Check if user has all specified permissions for a module
 */
export declare function hasAllModulePermissions(composedRole: ComposableRole, moduleId: string, permissions: ModulePermission[]): boolean;
/**
 * Check if user has any of the specified permissions for a module
 */
export declare function hasAnyModulePermission(composedRole: ComposableRole, moduleId: string, permissions: ModulePermission[]): boolean;
/**
 * Check if user can manage a specific role type
 */
export declare function canManageRole(composedRole: ComposableRole, targetRole: RoleType): boolean;
/**
 * Check if user can manage another user
 */
export declare function canManageUser(composedRole: ComposableRole, targetUser: UserWithRole): boolean;
/**
 * Get all modules accessible to a user
 */
export declare function getAccessibleModules(composedRole: ComposableRole): string[];
/**
 * Get all permissions for a specific module
 */
export declare function getModulePermissions(composedRole: ComposableRole, moduleId: string): ModulePermission[];
/**
 * Add permission to a role for a module
 */
export declare function addModulePermission(composedRole: ComposableRole, moduleId: string, permission: ModulePermission): ComposableRole;
/**
 * Remove permission from a role for a module
 */
export declare function removeModulePermission(composedRole: ComposableRole, moduleId: string, permission: ModulePermission): ComposableRole;
/**
 * Check if a role is at least as high as another role in hierarchy
 */
export declare function isRoleAtLeast(composedRole: ComposableRole, requiredRole: RoleType): boolean;
/**
 * Get role display name
 */
export declare function getRoleDisplayName(role: RoleType): string;
/**
 * Get permission display name
 */
export declare function getPermissionDisplayName(permission: ModulePermission): string;
/**
 * Create a new composed role with updated permissions
 */
export declare function updateRolePermissions(composedRole: ComposableRole, newPermissions: ModulePermissions): ComposableRole;
/**
 * Check if a user is a tenant admin
 */
export declare function isTenantAdmin(composedRole: ComposableRole): boolean;
/**
 * Check if a user is a super admin
 */
export declare function isSuperAdmin(composedRole: ComposableRole): boolean;
/**
 * Check if a user is a module admin
 */
export declare function isModuleAdmin(composedRole: ComposableRole): boolean;
/**
 * Check if a user is a module user
 */
export declare function isModuleUser(composedRole: ComposableRole): boolean;
//# sourceMappingURL=roleComposition.d.ts.map