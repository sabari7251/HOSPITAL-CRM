import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, type LoginPayload, type RegisterAdminPayload } from '../api/authApi';
import { authStorage, type AuthUser, type CrmDepartment } from '../api/authSession';

interface CrmAuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  registerAdmin: (payload: RegisterAdminPayload) => Promise<AuthUser>;
  logout: () => void;
  hasPageAccess: (pageKey: string) => boolean;
  defaultRouteForUser: () => string;
}

const CrmAuthContext = createContext<CrmAuthContextValue | undefined>(undefined);

const DEPARTMENT_DEFAULT_PAGES: Record<CrmDepartment, string[]> = {
  ADMIN: [
    'dashboard', 'leads', 'contacts', 'appointments', 'services', 'activities', 'tasks',
    'campaigns', 'marketing-metrics', 'manager-workflow', 'content-tasks', 'admin', 'settings', 'reports',
  ],
  MANAGER: [
    'dashboard', 'leads', 'contacts', 'appointments', 'services', 'activities', 'tasks', 'campaigns', 'marketing-metrics', 'manager-workflow', 'reports',
  ],
  SERVICE_DESK: [
    'dashboard', 'leads', 'contacts', 'appointments', 'services', 'activities', 'tasks',
  ],
  CONTENT_MANAGER: [
    'dashboard', 'content-tasks', 'campaigns', 'marketing-metrics',
  ],
};

export const CrmAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => authStorage.getUser());
  const [loading, setLoading] = useState<boolean>(() => Boolean(authStorage.getToken()));

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((freshUser) => {
        authStorage.setSession(token, freshUser);
        setUser(freshUser);
      })
      .catch(() => {
        authStorage.clear();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await authApi.login(payload);
    setUser(res.user);
    return res.user;
  }, []);

  const registerAdmin = useCallback(async (payload: RegisterAdminPayload) => {
    const res = await authApi.registerAdmin(payload);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  const hasPageAccess = useCallback(
    (pageKey: string): boolean => {
      if (!user) return false;
      if (user.department === 'ADMIN') return true;
      const normalized = pageKey.toLowerCase();
      const pages = user.allowedPages || [];
      if (pages.some((p) => p.toLowerCase() === normalized)) return true;
      return (DEPARTMENT_DEFAULT_PAGES[user.department] || []).includes(normalized);
    },
    [user]
  );

  const defaultRouteForUser = useCallback((): string => {
    if (!user) return 'dashboard';
    switch (user.department) {
      case 'ADMIN':
        return 'admin';
      case 'MANAGER':
        return 'manager-workflow';
      case 'SERVICE_DESK':
        return 'leads';
      case 'CONTENT_MANAGER':
        return 'content-tasks';
      default:
        return 'dashboard';
    }
  }, [user]);

  return (
    <CrmAuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user && authStorage.getToken()),
        login,
        registerAdmin,
        logout,
        hasPageAccess,
        defaultRouteForUser,
      }}
    >
      {children}
    </CrmAuthContext.Provider>
  );
};

export function useCrmAuth(): CrmAuthContextValue {
  const ctx = useContext(CrmAuthContext);
  if (!ctx) {
    throw new Error('useCrmAuth must be used inside CrmAuthProvider');
  }
  return ctx;
}
