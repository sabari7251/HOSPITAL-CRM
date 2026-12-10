/**
 * Seed Data for Roles and Organizations
 * 
 * Mock data for different user types:
 * - Tenant Admin: First contact for company/healthcare client (onboarding)
 * - Super Admin: First admin per tenant (manages module admins)
 * - Module Admin: Admin for specific modules (manages module users)
 * - Module User: Regular user within a module
 */

import type {
  Organization,
  UserRole,
  UserWithRole,
  ComposableRole,
} from '../types/role.types';
import {
  RoleType,
  DashboardComponent,
  ROLE_DASHBOARD_MAP,
} from '../types/role.types';
import { composeRole } from '../utils/roleComposition';

/**
 * ORGANIZATIONS (TENANTS)
 */
export const seedOrganizations: Organization[] = [
  {
    id: 'org-001',
    name: 'XO-Knees-HealthOS',
    code: 'XOH',
    type: 'platform',
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
    metadata: {
      country: 'India',
      region: 'Tamil Nadu',
      contactPerson: 'Admin Team',
      contactEmail: 'admin@xo-knees.com',
    },
  },
];

/**
 * Get organization by ID
 */
export function getSeedOrganization(organizationId: string): Organization | undefined {
  return seedOrganizations.find((org) => org.id === organizationId);
}

/**
 * TENANT ADMIN USERS
 * First contact for company/healthcare client (onboarding)
 */
export const seedTenantAdminUsers: UserWithRole[] = [
  {
    id: 'user-tenant-001',
    name: 'Tenant Admin',
    email: 'tenant_admin@xo-knees.com',
    organization: seedOrganizations[0],
    role: {
      role: RoleType.TENANT_ADMIN,
      organizationId: 'org-001',
    },
    composedRole: {} as ComposableRole, // Will be composed below
    status: 'active',
    avatar: 'https://i.pravatar.cc/150?img=1',
    lastLogin: '2024-08-20T09:30:00Z',
    createdAt: '2024-01-15T10:00:00Z',
  },
];

/**
 * SUPER ADMIN USERS
 * First admin per tenant (manages module admins)
 */
export const seedSuperAdminUsers: UserWithRole[] = [
  {
    id: 'user-super-001',
    name: 'Super Admin',
    email: 'super_admin@xo-knees.com',
    organization: seedOrganizations[0],
    role: {
      role: RoleType.SUPER_ADMIN,
      organizationId: 'org-001',
    },
    composedRole: {} as ComposableRole,
    status: 'active',
    avatar: 'https://i.pravatar.cc/150?img=3',
    lastLogin: '2024-08-20T08:45:00Z',
    createdAt: '2024-01-20T10:00:00Z',
  },
];

/**
 * MODULE ADMIN USERS
 * Admin for specific modules (manages module users)
 */
export const seedModuleAdminUsers: UserWithRole[] = [];

/**
 * MODULE USERS
 * Regular users within a module. This demo user is seeded in the backend
 * (module_user@xo-knees.com / Test@123, MODULE_USER on the CRM module in XOH).
 */
export const seedModuleUsers: UserWithRole[] = [
  {
    id: 'user-module-001',
    name: 'Module User',
    email: 'module_user@xo-knees.com',
    organization: seedOrganizations[0],
    role: {
      role: RoleType.MODULE_USER,
      organizationId: 'org-001',
      moduleId: 'crm',
    },
    composedRole: {} as ComposableRole,
    status: 'active',
    avatar: 'https://i.pravatar.cc/150?img=5',
    lastLogin: '2024-08-20T08:00:00Z',
    createdAt: '2024-02-01T10:00:00Z',
  },
];

/**
 * Compose all seed users with their roles
 */
function composeSeedUsers() {
  const allUsers = [
    ...seedTenantAdminUsers,
    ...seedSuperAdminUsers,
    ...seedModuleAdminUsers,
    ...seedModuleUsers,
  ];

  allUsers.forEach((user) => {
    user.composedRole = composeRole(user.role, user.organization);
  });
}

// Compose users on module load
composeSeedUsers();

/**
 * Get all seed users by role type
 */
export function getSeedUsersByRole(roleType: RoleType): UserWithRole[] {
  const allUsers = [
    ...seedTenantAdminUsers,
    ...seedSuperAdminUsers,
    ...seedModuleAdminUsers,
    ...seedModuleUsers,
  ];

  return allUsers.filter((user) => user.role.role === roleType);
}

/**
 * Get all seed users for an organization
 */
export function getSeedUsersByOrganization(organizationId: string): UserWithRole[] {
  const allUsers = [
    ...seedTenantAdminUsers,
    ...seedSuperAdminUsers,
    ...seedModuleAdminUsers,
    ...seedModuleUsers,
  ];

  return allUsers.filter((user) => user.organization.id === organizationId);
}

/**
 * Get a seed user by ID
 */
export function getSeedUserById(userId: string): UserWithRole | undefined {
  const allUsers = [
    ...seedTenantAdminUsers,
    ...seedSuperAdminUsers,
    ...seedModuleAdminUsers,
    ...seedModuleUsers,
  ];

  return allUsers.find((user) => user.id === userId);
}

/**
 * Get current user for demo (returns null to force login)
 * In production, this would come from authentication
 * 
 * Can be overridden via localStorage key 'demo_user_id'
 */
export function getCurrentSeedUser(): UserWithRole | null {
  // Check if user ID is set in localStorage (for demo/testing)
  if (typeof window !== 'undefined') {
    const demoUserId = localStorage.getItem('demo_user_id');
    if (demoUserId) {
      const user = getSeedUserById(demoUserId);
      if (user) return user;
    }
  }
  
  // Return null - user must login via login page
  return null;
}

/**
 * Get dashboard component for a user's role
 */
export function getDashboardComponentForUser(user: UserWithRole): DashboardComponent {
  return ROLE_DASHBOARD_MAP[user.role.role];
}

/**
 * Get all seed users
 */
export function getAllSeedUsers(): UserWithRole[] {
  return [
    ...seedTenantAdminUsers,
    ...seedSuperAdminUsers,
    ...seedModuleAdminUsers,
    ...seedModuleUsers,
  ];
}
