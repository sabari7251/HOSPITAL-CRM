/**
 * Centralized org-aware route helpers — the SINGLE source of truth for how
 * URLs are constructed across the host app.
 *
 * All authenticated routes are namespaced under the organization code:
 *   /{orgCode}/modules            (super-admin home / modules dashboard)
 *   /{orgCode}/admin-manage       (admin management list)
 *   /{orgCode}/admin-manage/add
 *   /{orgCode}/admin-manage/:id
 *   /{orgCode}/admin-manage/:id/edit
 *   /{orgCode}/clients
 *   /{orgCode}/clients/add
 *   /{orgCode}/clients/:id
 *   /{orgCode}/clients/:id/edit
 *   /{orgCode}/settings
 *   /{orgCode}/profile
 *   /{orgCode}/account-settings
 *
 * Never hardcode "/XO-Knees/..." or "/:orgCode/..." literals in components.
 * Import these helpers instead so a single change propagates everywhere.
 */

export const LOGIN_ROUTE = '/login';

/** Minimal shape needed to decide routing. Works for AuthUser and UserWithRole. */
export interface RoutableUser {
  role?: string | { role?: string };
  roles?: Array<{ role_type?: string }>;
  organization_code?: string;
  organization?: string | { code?: string };
}

/**
 * Extract the primary role type string from any user-ish object.
 */
export function getUserRole(user: RoutableUser | null | undefined): string | undefined {
  if (!user) return undefined;
  if (user.roles && user.roles[0]?.role_type) return user.roles[0].role_type;
  if (typeof user.role === 'string') return user.role;
  if (user.role && typeof user.role === 'object') return user.role.role;
  return undefined;
}

/**
 * Extract the organization code from any user-ish object.
 * Supports both the flat auth user (organization_code) and the role-context
 * user (organization.code).
 */
export function getUserOrgCode(user: RoutableUser | null | undefined): string | undefined {
  if (!user) return undefined;
  if (user.organization_code) return user.organization_code;
  if (user.organization && typeof user.organization === 'object') {
    return user.organization.code;
  }
  return undefined;
}

// ---- Path builders (org-aware) --------------------------------------------

/** Super-admin home / modules dashboard (also the post-login landing for admins). */
export const modulesRoute = (orgCode: string) => `/${orgCode}/modules`;
/**
 * A specific module's landing route, org-scoped:
 *   /{orgCode}/xo-knee-<moduleId>   e.g. /MHG/xo-knee-crm
 * The moduleId is the shared MODULES_CONFIG id (crm, opd, his, ...).
 */
export const moduleRoute = (orgCode: string, moduleId: string) =>
  `/${orgCode}/xo-knee-${moduleId}`;
/** Extract the bare module id from a pathname like /MHG/xo-knee-crm[/...] -> "crm". */
export function moduleIdFromPathname(pathname: string): string {
  const seg = pathname.split('/').filter(Boolean).find((s) => s.startsWith('xo-knee-'));
  return seg ? seg.replace(/^xo-knee-/, '') : '';
}
/** Admin management list page. */
export const adminsRoute = (orgCode: string) => `/${orgCode}/admin-manage`;
export const addAdminRoute = (orgCode: string) => `/${orgCode}/admin-manage/add`;
export const viewAdminRoute = (orgCode: string, adminId: string) =>
  `/${orgCode}/admin-manage/${adminId}`;
export const editAdminRoute = (orgCode: string, adminId: string) =>
  `/${orgCode}/admin-manage/${adminId}/edit`;
/** Module access requests inbox (SUPER_ADMIN + MODULE_ADMIN). */
export const requestsRoute = (orgCode: string) => `/${orgCode}/requests`;
/** A single request's review/detail page (approve/reject). */
export const requestDetailRoute = (orgCode: string, requestId: string) =>
  `/${orgCode}/requests/${requestId}`;
/** Request-access form page. Optional ?module=<id> preselects the module. */
export const requestAccessRoute = (orgCode: string, moduleId?: string) =>
  `/${orgCode}/request-access${moduleId ? `?module=${encodeURIComponent(moduleId)}` : ''}`;
/** A requester's own module access requests. */
export const myRequestsRoute = (orgCode: string) => `/${orgCode}/my-requests`;
/** Module-user management (SUPER_ADMIN + MODULE_ADMIN). */
export const usersRoute = (orgCode: string) => `/${orgCode}/user-manage`;
export const addUserRoute = (orgCode: string) => `/${orgCode}/user-manage/add`;
export const editUserRoute = (orgCode: string, userId: string) =>
  `/${orgCode}/user-manage/${userId}/edit`;
export const clientsRoute = (orgCode: string) => `/${orgCode}/clients`;
export const addClientRoute = (orgCode: string) => `/${orgCode}/clients/add`;
export const viewClientRoute = (orgCode: string, clientId: string) =>
  `/${orgCode}/clients/${clientId}`;
export const editClientRoute = (orgCode: string, clientId: string) =>
  `/${orgCode}/clients/${clientId}/edit`;
// Billing & Finance is a federated MFE (xo-knee-billing-finance); its internal
// routes live in the MFE. The host only needs the module base, which is the
// standard moduleRoute(orgCode, 'billing-finance').

export const settingsRoute = (orgCode: string) => `/${orgCode}/settings`;
export const profileRoute = (orgCode: string) => `/${orgCode}/profile`;
export const accountSettingsRoute = (orgCode: string) => `/${orgCode}/account-settings`;

/**
 * Roles that land on the modules home after login (everyone except the
 * tenant admin, who manages clients).
 */
const MODULES_HOME_ROLES = new Set(['SUPER_ADMIN', 'MODULE_ADMIN', 'MODULE_USER']);

/**
 * Decide where a user should land based on role + organization.
 * Returns LOGIN_ROUTE if we can't determine an org (caller decides what to do).
 */
export function buildDefaultRoute(user: RoutableUser | null | undefined): string {
  if (!user) return LOGIN_ROUTE;

  const role = getUserRole(user);
  const orgCode = getUserOrgCode(user);

  if (!orgCode) return LOGIN_ROUTE;

  // Tenant admin -> home; super/module admin/user -> modules home.
  if (role === 'TENANT_ADMIN') {
    return `/${orgCode}`;
  }
  if (role && MODULES_HOME_ROLES.has(role)) {
    return modulesRoute(orgCode);
  }
  return clientsRoute(orgCode);
}

/**
 * Resolve an org code from a URL pathname (first segment).
 * e.g. "/MHG/admin" -> "MHG". Returns '' for "/", "/login", or empty paths.
 */
export function orgCodeFromPathname(pathname: string): string {
  const seg = pathname.split('/').filter(Boolean)[0];
  if (!seg || seg === 'login') return '';
  return seg;
}
