/**
 * useModuleUsers Hook
 *
 * MODULE_USER management against the auth-service. Scoped on the backend to the
 * caller's organization and (for module admins) to their modules.
 *
 * Uses plain fetch with STABLE useCallback deps (empty) — same pattern as
 * useAdmins — so load effects don't re-fire and wipe form state.
 */

import { useCallback } from 'react';
import type { Admin, CreateAdminRequest, UpdateAdminRequest, EmployeeLookup } from '../types/admin.types';
import { apiFetch, getApiBase } from '../utils/apiClient';

export interface UseModuleUsersReturn {
  fetchModuleUsers: () => Promise<Admin[]>;
  fetchModuleUser: (id: string) => Promise<Admin | null>;
  createModuleUser: (data: CreateAdminRequest) => Promise<Admin>;
  updateModuleUser: (id: string, data: UpdateAdminRequest) => Promise<Admin>;
  deleteModuleUser: (id: string) => Promise<void>;
  /** Look up an existing HR employee by code (grant-access flow). null if not found. */
  lookupEmployee: (code: string) => Promise<EmployeeLookup | null>;
}

const API_BASE = getApiBase();

async function parseOrThrow(res: Response): Promise<any> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.message || body?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body;
}

export function useModuleUsers(): UseModuleUsersReturn {
  const fetchModuleUsers = useCallback(async (): Promise<Admin[]> => {
    const res = await apiFetch(`${API_BASE}/module-users`);
    const body = await parseOrThrow(res);
    return (body.data as Admin[]) || [];
  }, []);

  const fetchModuleUser = useCallback(async (id: string): Promise<Admin | null> => {
    const res = await apiFetch(`${API_BASE}/module-users/${id}`);
    const body = await parseOrThrow(res);
    return (body.data as Admin) || null;
  }, []);

  const createModuleUser = useCallback(async (data: CreateAdminRequest): Promise<Admin> => {
    const res = await apiFetch(`${API_BASE}/module-users`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const body = await parseOrThrow(res);
    return body.data as Admin;
  }, []);

  const updateModuleUser = useCallback(async (id: string, data: UpdateAdminRequest): Promise<Admin> => {
    const res = await apiFetch(`${API_BASE}/module-users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    const body = await parseOrThrow(res);
    return body.data as Admin;
  }, []);

  const deleteModuleUser = useCallback(async (id: string): Promise<void> => {
    const res = await apiFetch(`${API_BASE}/module-users/${id}`, {
      method: 'DELETE',
    });
    await parseOrThrow(res);
  }, []);

  const lookupEmployee = useCallback(async (code: string): Promise<EmployeeLookup | null> => {
    const res = await apiFetch(`${API_BASE}/module-users/employee-lookup/${encodeURIComponent(code)}`);
    if (res.status === 404) return null;
    const body = await parseOrThrow(res);
    return (body.data as EmployeeLookup) || null;
  }, []);

  return { fetchModuleUsers, fetchModuleUser, createModuleUser, updateModuleUser, deleteModuleUser, lookupEmployee };
}

export default useModuleUsers;
