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
export type ModulePermission = 
  | 'read'      // View module data
  | 'write'     // Create and update records
  | 'delete'    // Delete records
  | 'approve'   // Approve workflows
  | 'export';   // Export data

/**
 * Permissions map for a module
 */
export interface ModulePermissions {
  [moduleId: string]: ModulePermission[];
}

/**
 * Role definition
 */
export enum RoleType {
  TENANT_ADMIN = 'TENANT_ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  MODULE_ADMIN = 'MODULE_ADMIN',
  MODULE_USER = 'MODULE_USER',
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
  moduleId?: string; // Only for MODULE_ADMIN and MODULE_USER
  permissions?: ModulePermission[]; // Only for MODULE_USER and MODULE_ADMIN
}

/**
 * Composed role with hierarchy and permissions
 */
export interface ComposableRole {
  type: RoleType;
  organization: Organization;
  moduleId?: string; // For module-level roles
  permissions: ModulePermissions; // All permissions across modules
  hierarchy: RoleType[]; // Role hierarchy for inheritance
  canManage?: RoleType[]; // Roles this role can manage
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
export const ROLE_HIERARCHY: Record<RoleType, RoleType[]> = {
  [RoleType.TENANT_ADMIN]: [RoleType.TENANT_ADMIN],
  [RoleType.SUPER_ADMIN]: [RoleType.SUPER_ADMIN, RoleType.TENANT_ADMIN],
  [RoleType.MODULE_ADMIN]: [RoleType.MODULE_ADMIN, RoleType.SUPER_ADMIN, RoleType.TENANT_ADMIN],
  [RoleType.MODULE_USER]: [RoleType.MODULE_USER],
};

/**
 * Role management capabilities
 */
export const ROLE_MANAGEMENT: Record<RoleType, RoleType[]> = {
  [RoleType.TENANT_ADMIN]: [RoleType.SUPER_ADMIN],
  [RoleType.SUPER_ADMIN]: [RoleType.MODULE_ADMIN],
  [RoleType.MODULE_ADMIN]: [RoleType.MODULE_USER],
  [RoleType.MODULE_USER]: [],
};

/**
 * Default permissions by role
 */
export const DEFAULT_PERMISSIONS: Record<RoleType, ModulePermission[]> = {
  [RoleType.TENANT_ADMIN]: ['read'], // Limited access for onboarding
  [RoleType.SUPER_ADMIN]: ['read', 'write', 'approve', 'export'],
  [RoleType.MODULE_ADMIN]: ['read', 'write', 'approve', 'export'],
  [RoleType.MODULE_USER]: ['read', 'write'], // Can be customized per user
};

/**
 * Dashboard component mapping by role
 */
export enum DashboardComponent {
  TENANT_ADMIN_DASHBOARD = 'TenantAdminDashboard',
  SUPER_ADMIN_DASHBOARD = 'SuperAdminDashboard',
  MODULE_ADMIN_DASHBOARD = 'ModuleAdminDashboard',
  MODULE_USER_DASHBOARD = 'ModuleUserDashboard',
}

/**
 * Role to dashboard mapping
 */
export const ROLE_DASHBOARD_MAP: Record<RoleType, DashboardComponent> = {
  [RoleType.TENANT_ADMIN]: DashboardComponent.TENANT_ADMIN_DASHBOARD,
  [RoleType.SUPER_ADMIN]: DashboardComponent.SUPER_ADMIN_DASHBOARD,
  [RoleType.MODULE_ADMIN]: DashboardComponent.MODULE_ADMIN_DASHBOARD,
  [RoleType.MODULE_USER]: DashboardComponent.MODULE_USER_DASHBOARD,
};
