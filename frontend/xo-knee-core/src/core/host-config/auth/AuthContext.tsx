import React, { type ReactNode, createContext, useState, useEffect } from 'react';

export interface AuthUser {
  id: string;
  name?: string;
  email: string;
  role: string;
  roles?: Array<{ role_type: string; display_name: string; module_id?: string }>;
  permissions?: string[];
  avatarUrl?: string;
  organization?: string;
  organization_id?: string;
  organization_code?: string;
  status?: string;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  last_login?: string;
  created_at?: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  error: Error | null;
  /** Deprecated with cookie auth: the access token lives in an httpOnly cookie
   *  and is NOT readable by JS. Kept as null for backward-compatible typing. */
  token: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
}

const BACKEND_API_URL =
  (import.meta as unknown as { env?: { XO_BACKEND_API_URL?: string } }).env?.XO_BACKEND_API_URL ||
  'http://localhost:8080/api/v1';

/** Read a readable (non-httpOnly) cookie — used for the CSRF token. */
function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : null;
}

/**
 * Auth transport = httpOnly cookies (XO_ACCESS / XO_REFRESH) set by the backend,
 * plus a readable XO_CSRF cookie echoed back on writes. The frontend NEVER holds
 * the access token (XSS-safe). Session presence is determined by calling
 * /auth/current-user with credentials; user identity/roles are always fetched
 * fresh from the backend (server-authoritative).
 *
 * Legacy localStorage token keys are swept on init for hygiene.
 */
const LEGACY_KEYS = [
  'xo-knee-auth-token',
  'xo-knee-auth-refresh-token',
  'xo-knee-auth-expiry',
  'xo-knee-auth-user',
  'userId',
  'userRoles',
  'userRole',
  'demo_user',
];

/** Normalize a raw backend user payload into the AuthUser shape. */
function normalizeUser(userData: any): AuthUser {
  return {
    id: userData.id,
    email: userData.email,
    display_name:
      userData.display_name ||
      `${userData.first_name || ''} ${userData.last_name || ''}`.trim(),
    first_name: userData.first_name,
    last_name: userData.last_name,
    organization: userData.organization,
    organization_id: userData.organization_id,
    organization_code: userData.organization_code,
    role: userData.roles?.[0]?.role_type || 'MODULE_USER',
    roles: userData.roles,
    permissions: Array.from(userData.permissions || []),
    status: userData.status,
    last_login: userData.last_login,
    created_at: userData.created_at,
  };
}

/** Fetch the authenticated user fresh from the backend using the auth cookie. */
async function fetchCurrentUser(): Promise<AuthUser> {
  const res = await fetch(`${BACKEND_API_URL}/auth/current-user`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch current user: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  // Response is wrapped in {user: ...} format from backend
  const userData = data.user || data;
  return normalizeUser(userData);
}

/**
 * Host Auth Context (cookie-based).
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function initializeAuth() {
    try {
      // Hygiene: remove any tokens older builds persisted to localStorage.
      LEGACY_KEYS.forEach((k) => {
        try { localStorage.removeItem(k); } catch { /* ignore */ }
      });

      // Session presence is decided by whether the auth cookie authenticates us.
      try {
        const freshUser = await fetchCurrentUser();
        setUser(freshUser);
      } catch {
        // Not authenticated (no/invalid cookie) — stay logged out silently.
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BACKEND_API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // receive httpOnly auth cookies
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Login failed: ${response.statusText}`);
      }

      const data = await response.json();
      // Backend returns {user: UserDto} format after login
      const userData = data.user || data;
      setUser(normalizeUser(userData));
    } catch (err) {
      const e = err instanceof Error ? err : new Error('Login failed');
      setError(e);
      throw e;
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshAccessToken() {
    try {
      const csrf = readCookie('XO_CSRF');
      const response = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
        },
        credentials: 'include', // send + receive cookies
      });
      if (!response.ok) throw new Error('Token refresh failed');
      // New access cookie is set by the server; refresh the in-memory user.
      try {
        setUser(await fetchCurrentUser());
      } catch {
        /* keep existing user */
      }
    } catch (err) {
      // Refresh failed -> end the session.
      await logout();
    }
  }

  async function logout() {
    try {
      const csrf = readCookie('XO_CSRF');
      await fetch(`${BACKEND_API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
        },
        credentials: 'include',
      });
    } catch {
      /* best-effort */
    } finally {
      setUser(null);
      setError(null);
      LEGACY_KEYS.forEach((k) => {
        try { localStorage.removeItem(k); } catch { /* ignore */ }
      });
    }
  }

  const value: AuthContextValue = {
    user,
    isLoading,
    error,
    token: null,
    refreshToken: null,
    login,
    logout,
    refreshAccessToken,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

/**
 * Legacy hook. With cookie auth the access token is httpOnly and unreadable by
 * JS, so this returns null. Kept so existing imports still compile; callers
 * should rely on cookies (credentials: 'include') instead of a bearer token.
 */
export function useAuthToken(): string | null {
  return null;
}
