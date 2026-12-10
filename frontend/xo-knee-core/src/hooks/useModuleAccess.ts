/**
 * useModuleAccess
 *
 * Exposes the current user's granted module ids, derived from the authenticated
 * user's role assignments (each active role row carries a module_id when the
 * role is scoped to a module). Used to gate module navigation.
 *
 * Access model (Phase A):
 * - A user has access to a module if they hold an active role row whose
 *   module_id equals that module id.
 * - This applies to every role, including SUPER_ADMIN — a super admin only
 *   opens modules explicitly granted to them (matches the product decision).
 */

import { useMemo } from 'react';
import { useAuth } from '@xo-knee/host-config';

export interface ModuleAccess {
  /** Module ids explicitly granted via role rows (empty for a pure super admin). */
  grantedModuleIds: Set<string>;
  /** Whether the user can open a given module (super admin => always true). */
  hasModuleAccess: (moduleId: string) => boolean;
  /** The user's primary (most privileged) role type. */
  role: string | undefined;
  /** True if the user is a super admin (access to all modules in the org). */
  isSuperAdmin: boolean;
}

export function useModuleAccess(): ModuleAccess {
  const { user } = useAuth();

  return useMemo(() => {
    const u = user as any;
    const roles: Array<{ role_type?: string; module_id?: string }> = u?.roles || [];

    const roleTypes = roles.map((r) => r?.role_type).filter(Boolean) as string[];
    const isSuperAdmin = roleTypes.includes('SUPER_ADMIN') || u?.role === 'SUPER_ADMIN';

    const grantedModuleIds = new Set<string>();
    roles.forEach((r) => {
      if (r && r.module_id) grantedModuleIds.add(r.module_id);
    });

    // Primary (most privileged) role for UI decisions.
    const role = roleTypes.includes('SUPER_ADMIN')
      ? 'SUPER_ADMIN'
      : roleTypes.includes('MODULE_ADMIN')
      ? 'MODULE_ADMIN'
      : roleTypes.includes('MODULE_USER')
      ? 'MODULE_USER'
      : roleTypes[0] || u?.role;

    return {
      grantedModuleIds,
      role,
      isSuperAdmin,
      // Super admin has access to every module in their organization.
      hasModuleAccess: (moduleId: string) => isSuperAdmin || grantedModuleIds.has(moduleId),
    };
  }, [user]);
}

export default useModuleAccess;
