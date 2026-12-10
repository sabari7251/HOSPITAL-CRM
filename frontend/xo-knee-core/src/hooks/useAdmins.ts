/**
 * useAdmins Hook
 *
 * Admin (SUPER_ADMIN / MODULE_ADMIN) management API operations against the
 * auth-service. Admins are scoped to the caller's organization on the backend
 * (derived from the JWT), so no orgCode is sent from the client.
 *
 * Implementation note: this hook uses plain fetch with STABLE useCallback
 * dependencies (the API base URL string only). We deliberately avoid depending
 * on the shared useFetcher, which returns a new object every render — that
 * instability caused load effects to re-fire and wipe form input (flicker).
 */

import { useCallback } from 'react';
import type { Admin, CreateAdminRequest, UpdateAdminRequest, EmployeeLookup } from '../types/admin.types';
import { apiFetch, getApiBase } from '../utils/apiClient';

export interface UseAdminsReturn {
  fetchAdmins: () => Promise<Admin[]>;
  fetchAdmin: (id: string) => Promise<Admin | null>;
  createAdmin: (data: CreateAdminRequest) => Promise<Admin>;
  updateAdmin: (id: string, data: UpdateAdminRequest) => Promise<Admin>;
  deleteAdmin: (id: string) => Promise<void>;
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

export function useAdmins(): UseAdminsReturn {
  const fetchAdmins = useCallback(async (): Promise<Admin[]> => {
    const res = await apiFetch(`${API_BASE}/admins`);
    const body = await parseOrThrow(res);
    return (body.data as Admin[]) || [];
  }, []);

  const fetchAdmin = useCallback(async (id: string): Promise<Admin | null> => {
    const res = await apiFetch(`${API_BASE}/admins/${id}`);
    const body = await parseOrThrow(res);
    return (body.data as Admin) || null;
  }, []);

  const createAdmin = useCallback(async (data: CreateAdminRequest): Promise<Admin> => {
    const res = await apiFetch(`${API_BASE}/admins`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const body = await parseOrThrow(res);
    return body.data as Admin;
  }, []);

  const updateAdmin = useCallback(async (id: string, data: UpdateAdminRequest): Promise<Admin> => {
    const res = await apiFetch(`${API_BASE}/admins/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    const body = await parseOrThrow(res);
    return body.data as Admin;
  }, []);

  const deleteAdmin = useCallback(async (id: string): Promise<void> => {
    const res = await apiFetch(`${API_BASE}/admins/${id}`, {
      method: 'DELETE',
    });
    await parseOrThrow(res);
  }, []);

  const lookupEmployee = useCallback(async (code: string): Promise<EmployeeLookup | null> => {
    const res = await apiFetch(`${API_BASE}/admins/employee-lookup/${encodeURIComponent(code)}`);
    if (res.status === 404) return null;
    const body = await parseOrThrow(res);
    return (body.data as EmployeeLookup) || null;
  }, []);

  return { fetchAdmins, fetchAdmin, createAdmin, updateAdmin, deleteAdmin, lookupEmployee };
}

export default useAdmins;
