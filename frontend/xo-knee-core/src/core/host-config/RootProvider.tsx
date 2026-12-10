import React, { ReactNode, useMemo } from 'react';
import { BootProvider, type IConfig, type IProfile } from '@xo-knee/core';
import { AuthProvider } from './auth/AuthContext';
import { ThemeControllerProvider } from './theme/ThemeController';
import { getCurrentSeedUser } from '@xo-knee/shared/data/seedRoles';

export interface HostRootProviderProps {
  children: ReactNode;
  mode?: 'light' | 'dark';
  env?: any;
}

/**
 * Create default configuration from environment
 */
function createDefaultConfig(env: any): IConfig {
  return {
    appTitle: env?.APP_TITLE || 'XO-Knee ERP',
    baseUrl: env?.BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'),
    version: '1.0.0',
    environment: 'development',
    debug: true,
    basePath: env?.APP_BASE_PATH || '/app',
    gatewayUrl: env?.BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'),
    endpoints: {
      auth: env?.ENDPOINT_AUTH || '/auth',
      his: env?.ENDPOINT_HIS || 'http://localhost:3022',
      opd: env?.ENDPOINT_OPD || 'http://localhost:3001',
    },
    remotes: {},
  } as unknown as IConfig;
}

/**
 * Create default guest profile for unauthenticated users
 */
function createGuestProfile(): IProfile {
  return {
    id: 'guest',
    name: 'Guest',
    email: 'guest@xo-knee.local',
    department: '',
    roles: [], // No roles for guest
    permissions: [],
    entitlements: {
      departments: [],
      modules: [],
    },
  };
}

/**
 * Transform seed user data to IProfile format
 * Converts UserWithRole from seed data to IProfile for BootProvider
 */
function transformSeedUserToProfile(seedUser: any): IProfile {
  if (!seedUser) return createGuestProfile();
  return {
    id: seedUser.id,
    name: seedUser.name,
    email: seedUser.email,
    department: seedUser.organization?.name || '',
    roles: [seedUser.role.role], // Role type as array
    permissions: seedUser.role.permissions || ['read'],
    entitlements: {
      departments: seedUser.organization?.id ? [seedUser.organization.id] : [],
      modules: seedUser.role.moduleId ? [seedUser.role.moduleId] : [],
    },
  };
}

/**
 * Create default fetcher for API calls
 */
function createDefaultFetcher(): any {
  return {
    endpoint: (path: string) => path,
    json: async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    text: async (url: string) => {
      const response = await fetch(url);
      return response.text();
    },
    binary: async (url: string) => {
      const response = await fetch(url);
      return response.arrayBuffer();
    },
    get: async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    post: async (url: string, data: any) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    put: async (url: string, data: any) => {
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    delete: async (url: string) => {
      const response = await fetch(url, { method: 'DELETE' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
  };
}

export function RootProvider({
  children,
  mode = 'light',
  env,
}: HostRootProviderProps): React.ReactElement {
  // Initialize boot config from environment
  const config = useMemo(() => createDefaultConfig(env), [env]);

  // Initialize profile from seed data (development mode)
  // In production, this would come from authenticated user via Bootstrap
  const profile = useMemo<IProfile>(() => {
    const seedUser = getCurrentSeedUser();
    return transformSeedUserToProfile(seedUser);
  }, []);

  // Initialize fetcher for API calls
  const fetcher = useMemo(() => createDefaultFetcher(), []);

  return (
    <BootProvider config={config} profile={profile} fetcher={fetcher}>
      <ThemeControllerProvider defaultMode={mode}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </ThemeControllerProvider>
    </BootProvider>
  );
}

export default RootProvider;
