/**
 * Seed Data for Roles and Organizations
 *
 * Mock data for different user types:
 * - Tenant Admin: First contact for company/healthcare client (onboarding)
 * - Super Admin: First admin per tenant (manages module admins)
 * - Module Admin: Admin for specific modules (manages module users)
 * - Module User: Regular user within a module
 */
import type { Organization, UserWithRole } from '../types/role.types';
import { RoleType, DashboardComponent } from '../types/role.types';
/**
 * ORGANIZATIONS (TENANTS)
 */
export declare const seedOrganizations: Organization[];
/**
 * Get organization by ID
 */
export declare function getSeedOrganization(organizationId: string): Organization | undefined;
/**
 * TENANT ADMIN USERS
 * First contact for company/healthcare client (onboarding)
 */
export declare const seedTenantAdminUsers: UserWithRole[];
/**
 * SUPER ADMIN USERS
 * First admin per tenant (manages module admins)
 */
export declare const seedSuperAdminUsers: UserWithRole[];
/**
 * MODULE ADMIN USERS
 * Admin for specific modules (manages module users)
 */
export declare const seedModuleAdminUsers: UserWithRole[];
/**
 * MODULE USERS
 * Regular users within a module. This demo user is seeded in the backend
 * (module_user@xo-knees.com / Test@123, MODULE_USER on the CRM module in XOH).
 */
export declare const seedModuleUsers: UserWithRole[];
/**
 * Get all seed users by role type
 */
export declare function getSeedUsersByRole(roleType: RoleType): UserWithRole[];
/**
 * Get all seed users for an organization
 */
export declare function getSeedUsersByOrganization(organizationId: string): UserWithRole[];
/**
 * Get a seed user by ID
 */
export declare function getSeedUserById(userId: string): UserWithRole | undefined;
/**
 * Get current user for demo (returns null to force login)
 * In production, this would come from authentication
 *
 * Can be overridden via localStorage key 'demo_user_id'
 */
export declare function getCurrentSeedUser(): UserWithRole | null;
/**
 * Get dashboard component for a user's role
 */
export declare function getDashboardComponentForUser(user: UserWithRole): DashboardComponent;
/**
 * Get all seed users
 */
export declare function getAllSeedUsers(): UserWithRole[];
//# sourceMappingURL=seedRoles.d.ts.map