/**
 * Shared, intentionally loose user/session model.
 *
 * This is a UI-facing "profile" shape, not a backend domain model.
 * Fields here are expected to change as auth/permissions get designed
 * per the deep-dive phase. Keep this permissive — index signature
 * allows unknown extra fields from the backend without breaking builds.
 */
export interface UserProfile {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string;
    roles?: string[];
    permissions?: string[];
    /** Anything backend-specific that hasn't been modeled yet. */
    [key: string]: unknown;
}
export interface AuthSession {
    isAuthenticated: boolean;
    profile: UserProfile | null;
    /** Opaque token/credential — shape intentionally not fixed yet. */
    token?: string | null;
}
//# sourceMappingURL=user.d.ts.map