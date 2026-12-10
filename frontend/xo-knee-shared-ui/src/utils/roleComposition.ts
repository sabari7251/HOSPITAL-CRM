/**
 * Role Composition and Permission Management Utilities
 * 
 * Functions for composing roles, checking permissions, and managing role hierarchies
 */

import type {
  RoleType,
  UserRole,
  ComposableRole,
  Organization,
  ModulePermissions,
  ModulePermission,
  UserWithRole,
} from '../types/role.types';
import {
  ROLE_HIERARCHY,
  ROLE_MANAGEMENT,
  DEFAULT_PERMISSIONS,
  RoleType as RoleTypeEnum,
} from '../types/role.types';

/**
 * Compose a role with full hierarchy and permissions
 */
export function composeRole(
  role: UserRole,
  organization: Organization
): ComposableRole {
  const roleType = role.role;
  const hierarchy = ROLE_HIERARCHY[roleType] || [roleType];
  const canManage = ROLE_MANAGEMENT[roleType] || [];

  // Build module permissions
  const permissions: ModulePermissions = {};

  if (role.moduleId) {
    permissions[role.moduleId] = role.permissions || DEFAULT_PERMISSIONS[roleType];
  } else if (roleType === RoleTypeEnum.SUPER_ADMIN || roleType === RoleTypeEnum.TENANT_ADMIN) {
    // Super admin and tenant admin have permissions across all modules (will be restricted at runtime)
    permissions['*'] = DEFAULT_PERMISSIONS[roleType];
  }

  return {
    type: roleType,
    organization,
    moduleId: role.moduleId,
    permissions,
    hierarchy,
    canManage,
  };
}

/**
 * Check if user has a specific permission for a module
 */
export function hasModulePermission(
  composedRole: ComposableRole,
  moduleId: string,
  permission: ModulePermission
): boolean {
  const modulePermissions = composedRole.permissions[moduleId] || composedRole.permissions['*'];

  if (!modulePermissions) {
    return false;
  }

  return modulePermissions.includes(permission);
}

/**
 * Check if user has all specified permissions for a module
 */
export function hasAllModulePermissions(
  composedRole: ComposableRole,
  moduleId: string,
  permissions: ModulePermission[]
): boolean {
  return permissions.every((perm) => hasModulePermission(composedRole, moduleId, perm));
}

/**
 * Check if user has any of the specified permissions for a module
 */
export function hasAnyModulePermission(
  composedRole: ComposableRole,
  moduleId: string,
  permissions: ModulePermission[]
): boolean {
  return permissions.some((perm) => hasModulePermission(composedRole, moduleId, perm));
}

/**
 * Check if user can manage a specific role type
 */
export function canManageRole(
  composedRole: ComposableRole,
  targetRole: RoleType
): boolean {
  return composedRole.canManage?.includes(targetRole) || false;
}

/**
 * Check if user can manage another user
 */
export function canManageUser(
  composedRole: ComposableRole,
  targetUser: UserWithRole
): boolean {
  // Users can manage others only if:
  // 1. Both are in the same organization
  // 2. Current user can manage the target user's role
  // 3. Current user's role is higher in hierarchy
  if (composedRole.organization.id !== targetUser.organization.id) {
    return false;
  }

  return canManageRole(composedRole, targetUser.role.role);
}

/**
 * Get all modules accessible to a user
 */
export function getAccessibleModules(composedRole: ComposableRole): string[] {
  const modules = Object.keys(composedRole.permissions).filter((m) => m !== '*');
  return modules;
}

/**
 * Get all permissions for a specific module
 */
export function getModulePermissions(
  composedRole: ComposableRole,
  moduleId: string
): ModulePermission[] {
  return composedRole.permissions[moduleId] || composedRole.permissions['*'] || [];
}

/**
 * Add permission to a role for a module
 */
export function addModulePermission(
  composedRole: ComposableRole,
  moduleId: string,
  permission: ModulePermission
): ComposableRole {
  const existingPermissions = composedRole.permissions[moduleId] || [];

  if (existingPermissions.includes(permission)) {
    return composedRole;
  }

  return {
    ...composedRole,
    permissions: {
      ...composedRole.permissions,
      [moduleId]: [...existingPermissions, permission],
    },
  };
}

/**
 * Remove permission from a role for a module
 */
export function removeModulePermission(
  composedRole: ComposableRole,
  moduleId: string,
  permission: ModulePermission
): ComposableRole {
  const existingPermissions = composedRole.permissions[moduleId] || [];
  const filtered = existingPermissions.filter((p) => p !== permission);

  return {
    ...composedRole,
    permissions: {
      ...composedRole.permissions,
      [moduleId]: filtered,
    },
  };
}

/**
 * Check if a role is at least as high as another role in hierarchy
 */
export function isRoleAtLeast(
  composedRole: ComposableRole,
  requiredRole: RoleType
): boolean {
  return composedRole.hierarchy.includes(requiredRole);
}

/**
 * Get role display name
 */
export function getRoleDisplayName(role: RoleType): string {
  const names: Record<RoleType, string> = {
    [RoleTypeEnum.TENANT_ADMIN]: 'Tenant Admin',
    [RoleTypeEnum.SUPER_ADMIN]: 'Super Admin',
    [RoleTypeEnum.MODULE_ADMIN]: 'Module Admin',
    [RoleTypeEnum.MODULE_USER]: 'Module User',
  };
  return names[role] || 'Unknown Role';
}

/**
 * Get permission display name
 */
export function getPermissionDisplayName(permission: ModulePermission): string {
  const names: Record<ModulePermission, string> = {
    read: 'Read',
    write: 'Write (Create & Update)',
    delete: 'Delete',
    approve: 'Approve',
    export: 'Export',
  };
  return names[permission] || permission;
}

/**
 * Create a new composed role with updated permissions
 */
export function updateRolePermissions(
  composedRole: ComposableRole,
  newPermissions: ModulePermissions
): ComposableRole {
  return {
    ...composedRole,
    permissions: newPermissions,
  };
}

/**
 * Check if a user is a tenant admin
 */
export function isTenantAdmin(composedRole: ComposableRole): boolean {
  return composedRole.type === RoleTypeEnum.TENANT_ADMIN;
}

/**
 * Check if a user is a super admin
 */
export function isSuperAdmin(composedRole: ComposableRole): boolean {
  return composedRole.type === RoleTypeEnum.SUPER_ADMIN;
}

/**
 * Check if a user is a module admin
 */
export function isModuleAdmin(composedRole: ComposableRole): boolean {
  return composedRole.type === RoleTypeEnum.MODULE_ADMIN;
}

/**
 * Check if a user is a module user
 */
export function isModuleUser(composedRole: ComposableRole): boolean {
  return composedRole.type === RoleTypeEnum.MODULE_USER;
}
