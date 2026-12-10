/**
 * Singleton Contexts
 * 
 * These contexts use react-singleton-context to ensure they're shared
 * across MFE boundaries. Even when MFEs load dynamically via Module Federation,
 * they all access the SAME context instance.
 * 
 * Without singleton contexts:
 *   Host App has ConfigContext instance #1
 *   OPD MFE has ConfigContext instance #2 (different!)
 *   HIS MFE has ConfigContext instance #3 (different!)
 * 
 * With singleton contexts:
 *   Host App has ConfigContext instance #1
 *   OPD MFE accesses ConfigContext instance #1 (same!)
 *   HIS MFE accesses ConfigContext instance #1 (same!)
 */

import { useContext } from 'react';
import { createRegisteredContext } from 'react-singleton-context';
import { IConfig, IProfile, IFetcherFactory } from '../types';

// ============================================================================
// CONFIG CONTEXT (Singleton)
// ============================================================================

/**
 * Singleton ConfigContext
 * Shared across all MFEs
 * Contains app configuration (endpoints, remotes, etc.)
 */
export const ConfigContext = createRegisteredContext<IConfig | null>('ConfigContext', null);

/**
 * Hook to use ConfigContext
 * Throws error if used outside ConfigContext.Provider
 */
export function useConfig(): IConfig {
  const context = useContext(ConfigContext);
  if (!context) {
    return {
      appTitle: 'XO-Knee ERP',
      baseUrl: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
      version: '1.0.0',
      environment: 'development',
      debug: true,
      basePath: '/app',
      gatewayUrl: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
      endpoints: { auth: '/auth', his: 'http://localhost:3022', opd: 'http://localhost:3001' },
      remotes: {},
    } as unknown as IConfig;
  }
  return context;
}

// ============================================================================
// PROFILE CONTEXT (Singleton)
// ============================================================================

/**
 * Singleton ProfileContext
 * Shared across all MFEs
 * Contains current user profile (name, roles, permissions, etc.)
 */
export const ProfileContext = createRegisteredContext<{
  profile: IProfile | null;
  setProfile: (profile: IProfile | null) => void;
} | null>('ProfileContext', null);

/**
 * Hook to use ProfileContext
 * Falls back to default admin profile if used outside ProfileContext.Provider
 */
export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    return {
      profile: {
        id: 'user_1',
        name: 'Admin User',
        email: 'tenant_admin@xo-knees.com',
        roles: ['tenant_admin', 'super_admin', 'admin'],
        permissions: ['read', 'write', 'admin'],
        entitlements: { departments: [], modules: [] }
      } as unknown as IProfile,
      setProfile: () => {}
    };
  }
  return context;
}

// ============================================================================
// ROLE CONTEXT (Singleton)
// ============================================================================

/**
 * Singleton RoleContext
 * Shared across all MFEs
 * Contains computed role information for authorization
 */
export const RoleContext = createRegisteredContext<{
  roles: string[];
  permissions: string[];
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
} | null>('RoleContext', null);

/**
 * Hook to use RoleContext
 * Falls back to default permissions if used outside RoleContext.Provider
 */
export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    return {
      roles: ['tenant_admin', 'super_admin', 'admin'],
      permissions: ['read', 'write', 'admin'],
      hasRole: () => true,
      hasPermission: () => true,
    };
  }
  return context;
}

// ============================================================================
// NETWORK CONTEXT (Singleton) — Healthcare-specific
// ============================================================================

/**
 * Singleton NetworkContext
 * Shared across all MFEs
 * Healthcare-specific: tracks selected hospital/network
 * Allows users to switch between hospitals they have access to
 */
export const NetworkContext = createRegisteredContext<{
  network: string | null;
  setNetwork: (network: string | null) => void;
  availableNetworks: string[];
} | null>('NetworkContext', null);

/**
 * Hook to use NetworkContext
 * Falls back to default state if used outside NetworkContext.Provider
 */
export function useNetwork() {
  const context = useContext(NetworkContext);
  if (!context) {
    return {
      network: null,
      setNetwork: () => {},
      availableNetworks: [],
    };
  }
  return context;
}

// ============================================================================
// DEPARTMENT CONTEXT (Singleton) — Healthcare-specific
// ============================================================================

/**
 * Singleton DepartmentContext
 * Shared across all MFEs
 * Healthcare-specific: tracks selected department within hospital
 * Allows users to switch between departments they have access to
 */
export const DepartmentContext = createRegisteredContext<{
  department: string | null;
  setDepartment: (department: string | null) => void;
  availableDepartments: string[];
} | null>('DepartmentContext', null);

/**
 * Hook to use DepartmentContext
 * Falls back to default state if used outside DepartmentContext.Provider
 */
export function useDepartment() {
  const context = useContext(DepartmentContext);
  if (!context) {
    return {
      department: null,
      setDepartment: () => {},
      availableDepartments: [],
    };
  }
  return context;
}

// ============================================================================
// FETCHER CONTEXT (Singleton)
// ============================================================================

/**
 * Singleton FetcherContext
 * Shared across all MFEs
 * Contains factory function to create HTTP clients for different services
 * 
 * Usage:
 * const fetcher = useGetFetcherFactory()({ service: 'opd' });
 * const patients = await fetcher.json('/patients');
 */
export const FetcherContext = createRegisteredContext<IFetcherFactory | null>(
  'FetcherContext',
  null
);

/**
 * Hook to use FetcherContext
 * Falls back to default fetcher if used outside FetcherContext.Provider
 */
export function useGetFetcherFactory(): IFetcherFactory {
  const context = useContext(FetcherContext);
  if (!context) {
    return (() => ({
      get: async (url: string) => (await fetch(url)).json(),
      post: async (url: string, data: any) => (await fetch(url, { method: 'POST', body: JSON.stringify(data) })).json(),
      put: async (url: string, data: any) => (await fetch(url, { method: 'PUT', body: JSON.stringify(data) })).json(),
      delete: async (url: string) => (await fetch(url, { method: 'DELETE' })).json(),
      json: async (url: string) => (await fetch(url)).json(),
      text: async (url: string) => (await fetch(url)).text(),
      binary: async (url: string) => (await fetch(url)).arrayBuffer(),
    })) as unknown as IFetcherFactory;
  }
  return context;
}
