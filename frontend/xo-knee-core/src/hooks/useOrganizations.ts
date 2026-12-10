/**
 * useOrganizations Hook
 * 
 * Handles all organization API operations with fallback to seed data
 * Provides methods for: fetch, create, update, delete
 */

import { useCallback } from 'react';
import { useFetcher } from '@xo-knee/shared';
import type { Organization } from '@xo-knee/shared/types/role.types';

export interface UseOrganizationsReturn {
  /**
   * Fetch single organization by ID
   * Falls back to seed data if API fails
   */
  fetchOrganization: (id: string) => Promise<Organization | null>;

  /**
   * Fetch all organizations
   * Falls back to seed data if API fails
   */
  fetchOrganizations: () => Promise<Organization[]>;

  /**
   * Create new organization
   */
  createOrganization: (data: Record<string, unknown>) => Promise<Organization>;

  /**
   * Update existing organization
   */
  updateOrganization: (id: string, data: Partial<Organization>) => Promise<Organization>;

  /**
   * Delete organization
   */
  deleteOrganization: (id: string) => Promise<void>;

  /**
   * Finalize onboarding: grant the newly-created client's first SUPER_ADMIN
   * access to the selected modules and trigger their activation email.
   * Separate from createOrganization so the wizard can create the org + admin
   * first (step 2) and grant access + invite last (step 3).
   */
  grantSuperAdminAccess: (orgId: string, moduleIds: string[]) => Promise<void>;
}

/**
 * Hook for managing organization API calls
 * @returns Object with methods for organization operations
 */
/**
 * Resolve the backend origin for the organizations API.
 *
 * The rest of the app uses XO_BACKEND_API_URL (which includes the /api/v1
 * suffix, e.g. http://localhost:8080/api/v1). This hook's paths already start
 * with /api/v1, so we strip a trailing /api/v1 to get the origin and avoid
 * duplicating it. Falls back to the Java auth-service on port 8080.
 */
function getOrganizationsBaseUrl(): string {
  const configured = (import.meta as any).env?.XO_BACKEND_API_URL as string | undefined;
  const raw = configured || 'http://localhost:8080/api/v1';
  return raw.replace(/\/?api\/v1\/?$/, '');
}

export function useOrganizations(): UseOrganizationsReturn {
  const fetcher = useFetcher({ baseUrl: getOrganizationsBaseUrl() });

  /**
   * Fetch single organization by ID
   */
  const fetchOrganization = useCallback(
    async (id: string): Promise<Organization | null> => {
      // No seed fallback — surface real errors to the caller.
      const response = await fetcher.json<{ data: Organization }>(
        `/api/v1/organizations/${id}`
      );
      return response.data;
    },
    [fetcher]
  );

  /**
   * Fetch all organizations
   */
  const fetchOrganizations = useCallback(async (): Promise<Organization[]> => {
    // No seed fallback: the backend is the source of truth. Errors propagate so
    // the caller can show a real error state instead of silently showing mock
    // data that doesn't match reality.
    const response = await fetcher.json<{ data: Organization[] }>(
      '/api/v1/organizations'
    );
    return response.data;
  }, [fetcher]);

  /**
   * Create new organization
   */
  const createOrganization = useCallback(
    async (data: Record<string, unknown>): Promise<Organization> => {
      const response = await fetcher.post<{ data: Organization }>(
        '/api/v1/organizations',
        data
      );
      return response.data;
    },
    [fetcher]
  );

  /**
   * Update existing organization
   */
  const updateOrganization = useCallback(
    async (id: string, data: Partial<Organization>): Promise<Organization> => {
      const response = await fetcher.put<{ data: Organization }>(
        `/api/v1/organizations/${id}`,
        data
      );
      return response.data;
    },
    [fetcher]
  );

  /**
   * Delete organization
   */
  const deleteOrganization = useCallback(
    async (id: string): Promise<void> => {
      await fetcher.delete(`/api/v1/organizations/${id}`);
    },
    [fetcher]
  );

  /**
   * Grant the client's first super admin module access + send activation email.
   */
  const grantSuperAdminAccess = useCallback(
    async (orgId: string, moduleIds: string[]): Promise<void> => {
      await fetcher.post(`/api/v1/organizations/${orgId}/grant-super-admin`, {
        moduleIds,
      });
    },
    [fetcher]
  );

  return {
    fetchOrganization,
    fetchOrganizations,
    createOrganization,
    updateOrganization,
    deleteOrganization,
    grantSuperAdminAccess,
  };
}

export default useOrganizations;
