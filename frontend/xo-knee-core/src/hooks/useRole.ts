/**
 * useRole Hook
 * 
 * Custom hook for role and permission checking in components
 */

import { useContext, useMemo } from 'react';
import { RoleContext } from '../contexts/RoleContext';
import type {
  RoleType,
  ComposableRole,
  ModulePermission,
  UserWithRole,
} from '@xo-knee/shared/types/role.types';
import {
  hasModulePermission,
  hasAllModulePermissions,
  hasAnyModulePermission,
  canManageRole,
  canManageUser,
  getAccessibleModules,
  getModulePermissions,
  isTenantAdmin,
  isSuperAdmin,
  isModuleAdmin,
  isModuleUser,
  getRoleDisplayName,
  getPermissionDisplayName,
} from '@xo-knee/shared/utils/roleComposition';

/**
 * useRole Hook
 * 
 * Provides role and permission checking utilities
 * 
 * @returns Object with role utilities and current user information
 * 
 * @example
 * const { user, role, hasPermission, canManage } = useRole();
 * if (role.hasPermission('his', 'write')) {
 *   // User can write to HIS module
 * }
 */
export function useRole() {
  const context = useContext(RoleContext);

  if (!context) {
    throw new Error('useRole must be used within RoleProvider');
  }

  const { user, composedRole, loading } = context;

  const utilities = useMemo(
    () => ({
      // Current user and role info
      user,
      composedRole,
      loading,

      // Role type checkers
      isTenantAdmin: () => isTenantAdmin(composedRole),
      isSuperAdmin: () => isSuperAdmin(composedRole),
      isModuleAdmin: () => isModuleAdmin(composedRole),
      isModuleUser: () => isModuleUser(composedRole),

      // Permission checkers
      hasPermission: (moduleId: string, permission: ModulePermission): boolean =>
        hasModulePermission(composedRole, moduleId, permission),

      hasAllPermissions: (moduleId: string, permissions: ModulePermission[]): boolean =>
        hasAllModulePermissions(composedRole, moduleId, permissions),

      hasAnyPermission: (moduleId: string, permissions: ModulePermission[]): boolean =>
        hasAnyModulePermission(composedRole, moduleId, permissions),

      // Module access checkers
      getAccessibleModules: (): string[] => getAccessibleModules(composedRole),

      getModulePermissions: (moduleId: string): ModulePermission[] =>
        getModulePermissions(composedRole, moduleId),

      // Management checkers
      canManageRole: (targetRole: RoleType): boolean => canManageRole(composedRole, targetRole),

      canManageUser: (targetUser: UserWithRole): boolean =>
        canManageUser(composedRole, targetUser),

      // Display utilities
      getRoleDisplayName: (): string => getRoleDisplayName(composedRole.type),

      getPermissionDisplayName: (permission: ModulePermission): string =>
        getPermissionDisplayName(permission),
    }),
    [user, composedRole, loading]
  );

  return utilities;
}

/**
 * useRoleGuard Hook
 * 
 * Provides conditional rendering based on role and permissions
 * 
 * @param moduleId - Module ID to check permissions for
 * @param requiredPermissions - Permission(s) required to render
 * @param requireAll - If true, user must have all permissions. If false, any permission is sufficient
 * 
 * @returns Boolean indicating if user has required permissions
 * 
 * @example
 * const hasAccess = useRoleGuard('his', ['write', 'approve'], true);
 * if (hasAccess) {
 *   return <WriteForm />;
 * }
 */
export function useRoleGuard(
  moduleId: string,
  requiredPermissions: ModulePermission | ModulePermission[],
  requireAll: boolean = false
): boolean {
  const { hasPermission, hasAllPermissions, hasAnyPermission } = useRole();

  const permissions = Array.isArray(requiredPermissions)
    ? requiredPermissions
    : [requiredPermissions];

  if (requireAll) {
    return hasAllPermissions(moduleId, permissions);
  }

  if (permissions.length === 1) {
    return hasPermission(moduleId, permissions[0]);
  }

  return hasAnyPermission(moduleId, permissions);
}

/**
 * useCanManage Hook
 * 
 * Check if current user can manage a target role or user
 * 
 * @param target - Either a RoleType or UserWithRole to check management for
 * 
 * @returns Boolean indicating if user can manage the target
 * 
 * @example
 * const canManage = useCanManage(RoleType.MODULE_ADMIN);
 * const canManageJohn = useCanManage(johnUser);
 */
export function useCanManage(target: RoleType | UserWithRole): boolean {
  const { canManageRole: canManageRoleUtil, canManageUser: canManageUserUtil } = useRole();

  if (typeof target === 'string') {
    return canManageRoleUtil(target);
  }

  return canManageUserUtil(target);
}

/**
 * useModuleAccess Hook
 * 
 * Get all modules accessible to current user
 * 
 * @returns Array of accessible module IDs
 * 
 * @example
 * const modules = useModuleAccess();
 * modules.forEach(moduleId => {
 *   console.log(`User can access: ${moduleId}`);
 * });
 */
export function useModuleAccess(): string[] {
  const { getAccessibleModules } = useRole();
  return getAccessibleModules();
}

/**
 * useRoleDisplay Hook
 * 
 * Get display names for current role and permissions
 * 
 * @returns Object with display utilities
 * 
 * @example
 * const { roleName, getPermissionName } = useRoleDisplay();
 * console.log(`You are: ${roleName}`); // "You are: Super Admin"
 * console.log(getPermissionName('write')); // "Write (Create & Update)"
 */
export function useRoleDisplay() {
  const { getRoleDisplayName, getPermissionDisplayName } = useRole();

  return useMemo(
    () => ({
      roleName: getRoleDisplayName(),
      getPermissionName: (permission: ModulePermission): string =>
        getPermissionDisplayName(permission),
    }),
    [getRoleDisplayName, getPermissionDisplayName]
  );
}
