/**
 * RoleContext and RoleProvider
 *
 * SINGLE SOURCE OF TRUTH: user identity and roles come from AuthContext
 * (@xo-knee/host-config), which fetches the user fresh from the backend
 * (/auth/current-user) on login and on reload. RoleProvider simply adapts that
 * AuthUser into the richer UserWithRole shape and composes role/permissions.
 *
 * SECURITY / COMPLIANCE:
 * - No user identity or roles are read from or written to localStorage here.
 * - Authorization data is always server-authoritative (fetched via token).
 */

import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import type { UserWithRole, ComposableRole } from '@xo-knee/shared/types/role.types';
import { composeRole } from '@xo-knee/shared/utils/roleComposition';
import { useAuth } from '@xo-knee/host-config';

/**
 * Role Context interface
 */
export interface RoleContextType {
  user: UserWithRole | null;
  composedRole: ComposableRole;
  loading: boolean;
  error: string | null;
  setUser: (user: UserWithRole) => void;
  updateUserRole: (user: UserWithRole) => void;
}

/**
 * Create the Role Context
 */
export const RoleContext = createContext<RoleContextType | undefined>(undefined);

/**
 * RoleProvider Props
 */
export interface RoleProviderProps {
  children: ReactNode;
  /** Optional override (tests/storybook). If provided, AuthContext is ignored. */
  initialUser?: UserWithRole;
  onUserChange?: (user: UserWithRole) => void;
}

/**
 * Adapt the flat AuthUser (from AuthContext) into the richer UserWithRole shape
 * used by role utilities and pages. This is a pure mapping — no network calls.
 */
function adaptAuthUser(authUser: any): UserWithRole | null {
  if (!authUser) return null;

  const primaryRole = authUser.roles?.[0];
  const roleType = primaryRole?.role_type || authUser.role || 'MODULE_USER';
  const orgCode = authUser.organization_code || 'default';

  return {
    id: authUser.id,
    name:
      authUser.display_name ||
      `${authUser.first_name || ''} ${authUser.last_name || ''}`.trim() ||
      authUser.email,
    email: authUser.email,
    role: {
      role: roleType as any,
      // The organization's UUID (from the backend), NOT the user id.
      organizationId: authUser.organization_id || '',
      moduleId: primaryRole?.module_id,
      permissions: Array.from(authUser.permissions || []) as any,
    },
    organization: {
      // Use the real organization UUID so org-scoped APIs target the right row.
      id: authUser.organization_id || '',
      name: authUser.organization || 'Unknown Organization',
      code: orgCode,
      type: 'healthcare',
      status: (authUser.status as any) || 'active',
      createdAt: authUser.created_at,
    },
    status: (authUser.status as any) || 'active',
    composedRole: {} as any, // set by effect below
    lastLogin: authUser.last_login,
    createdAt: authUser.created_at,
  };
}

/**
 * RoleProvider Component
 *
 * Derives its user from AuthContext (the single source of truth). When the
 * authenticated user changes (login, reload-rehydrate, refresh, logout), the
 * role context follows automatically.
 */
export const RoleProvider: React.FC<RoleProviderProps> = ({
  children,
  initialUser,
  onUserChange,
}) => {
  // Auth is the source of truth for identity/roles.
  const { user: authUser, isLoading: authLoading } = useAuth();

  const [user, setUserState] = useState<UserWithRole | null>(initialUser || null);
  const [error, setError] = useState<string | null>(null);
  const [composedRole, setComposedRole] = useState<ComposableRole>(
    initialUser ? initialUser.composedRole : ({} as ComposableRole)
  );

  // Sync our user from the auth user whenever it changes (unless overridden).
  useEffect(() => {
    if (initialUser) return; // explicit override wins (tests)
    const adapted = adaptAuthUser(authUser);
    setUserState(adapted);
    if (adapted) onUserChange?.(adapted);
  }, [authUser, initialUser, onUserChange]);

  // Compose role/permissions whenever the user changes.
  useEffect(() => {
    if (!user) {
      setComposedRole({} as ComposableRole);
      return;
    }
    try {
      const composed = composeRole(user.role, user.organization);
      setComposedRole(composed);
      setError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to compose role';
      setError(msg);
      console.error('[ROLE] Role composition error:', err);
    }
  }, [user]);

  const handleSetUser = useCallback(
    (newUser: UserWithRole) => {
      setUserState(newUser);
      onUserChange?.(newUser);
    },
    [onUserChange]
  );

  const handleUpdateUserRole = useCallback(
    (updatedUser: UserWithRole) => {
      try {
        const composed = composeRole(updatedUser.role, updatedUser.organization);
        updatedUser.composedRole = composed;
        setUserState(updatedUser);
        setComposedRole(composed);
        setError(null);
        onUserChange?.(updatedUser);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update user role';
        setError(msg);
        console.error('[ROLE] User role update error:', err);
      }
    },
    [onUserChange]
  );

  const value: RoleContextType = {
    user,
    composedRole,
    // Role loading follows auth loading (we don't do our own fetch anymore).
    loading: initialUser ? false : authLoading,
    error,
    setUser: handleSetUser,
    updateUserRole: handleUpdateUserRole,
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
};

/**
 * Hook to use Role Context
 */
export function useRole(): RoleContextType {
  const context = React.useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within RoleProvider');
  }
  return context;
}

/**
 * HOC to wrap a component with RoleProvider
 */
export function withRoleProvider<P extends object>(
  Component: React.ComponentType<P>,
  initialUser?: UserWithRole
): React.FC<P> {
  return (props: P) => (
    <RoleProvider initialUser={initialUser}>
      <Component {...props} />
    </RoleProvider>
  );
}
