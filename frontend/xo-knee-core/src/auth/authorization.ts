/**
 * Authorization Engine (RBAC / ABAC / Capabilities)
 */

import { sessionManager } from './session';

export class AuthorizationService {
  public can(action: string, resource?: string): boolean {
    const session = sessionManager.getSession();
    if (!session.isAuthenticated || !session.user) return false;

    const userPermissions = session.user.permissions || [];
    const targetPermission = resource ? `${resource}.${action}` : action;

    // Super admin wildcard check
    if (userPermissions.includes('*') || userPermissions.includes('ALL')) return true;

    return (
      userPermissions.includes(targetPermission) ||
      userPermissions.includes(action) ||
      userPermissions.includes(`${action}.*`)
    );
  }

  public hasRole(role: string): boolean {
    const session = sessionManager.getSession();
    if (!session.isAuthenticated || !session.user) return false;
    return (session.user.roles || []).includes(role);
  }

  public hasAnyRole(roles: string[]): boolean {
    return roles.some((role) => this.hasRole(role));
  }

  public hasAllPermissions(permissions: string[]): boolean {
    return permissions.every((p) => this.can(p));
  }
}

export const authorization = new AuthorizationService();
