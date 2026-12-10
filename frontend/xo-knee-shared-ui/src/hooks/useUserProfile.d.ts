/**
 * useUserProfile Hook
 *
 * Fetches and manages current user profile
 * Falls back to default profile if API is unavailable
 */
import type { UserProfile } from '../types/common.types';
/**
 * Fetches the current user's profile information
 *
 * @returns User profile object with entitlements and permissions
 *
 * @example
 * ```tsx
 * function Header() {
 *   const profile = useUserProfile();
 *   return <span>{profile.name}</span>;
 * }
 * ```
 */
export declare function useUserProfile(): UserProfile;
/**
 * Gets user's entitlements for modules
 *
 * @returns Array of module codes the user has access to
 *
 * @example
 * ```tsx
 * function FeatureGate({ requiredModule }) {
 *   const entitlements = useUserEntitlements();
 *   return entitlements.includes(requiredModule) ? <Feature /> : null;
 * }
 * ```
 */
export declare function useUserEntitlements(): string[];
/**
 * Checks if user has a specific permission/entitlement
 *
 * @param permission - Permission code to check
 * @returns True if user has the permission
 *
 * @example
 * ```tsx
 * if (useHasPermission('ADMIN.ACCESS')) {
 *   return <AdminPanel />;
 * }
 * ```
 */
export declare function useHasPermission(permission: string): boolean;
//# sourceMappingURL=useUserProfile.d.ts.map