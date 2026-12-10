/**
 * useUserProfile Hook
 *
 * Fetches and manages current user profile
 * Falls back to default profile if API is unavailable
 */
import { useMemo } from 'react';
import { useFetcher } from './useFetcher';
import { useDataQuery } from './useDataQuery';
import { seedUserProfile } from '../data/seedQuery';
/**
 * Default user profile fallback
 */
const defaultUserProfile = seedUserProfile;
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
export function useUserProfile() {
    const fetcher = useFetcher({ service: 'healthcare_erp' });
    const { data = defaultUserProfile } = useDataQuery(['userProfile'], () => fetcher.json('./api/user/profile/'), {
        enabled: true,
        staleTime: 30 * 60 * 1000, // 30 minutes
        suspense: true,
        structuralSharing: true,
        notifyOnChangeProps: ['data'],
        fallbackData: defaultUserProfile,
        retry: 1,
        retryDelay: 1000,
    });
    return useMemo(() => data, [data]);
}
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
export function useUserEntitlements() {
    const profile = useUserProfile();
    return useMemo(() => profile.permissions ?? [], [profile.permissions]);
}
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
export function useHasPermission(permission) {
    const entitlements = useUserEntitlements();
    return useMemo(() => entitlements.includes(permission), [entitlements, permission]);
}
//# sourceMappingURL=useUserProfile.js.map