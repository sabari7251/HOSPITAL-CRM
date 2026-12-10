/**
 * useModuleRequests Hook
 *
 * Module access request/approval workflow API. Stable useCallback deps.
 *
 * All methods throw if called while the user is not authenticated.
 * In normal flow the AppRoutes auth guard prevents unauthenticated renders,
 * but this defence-in-depth check ensures no stale effect or race condition
 * can fire an API call before the session cookie is established.
 *
 * Request types:
 *  - ADMINISTER    (module admin -> super admin): administer another module
 *  - USE_MODULE    (module user -> module admin): use another module
 *  - CAPABILITIES  (module user -> module admin): extra capabilities in a module
 */

import { useCallback } from 'react';
import { useAuth } from '@xo-knee/host-config';
import { apiFetch, getApiBase } from '../utils/apiClient';

export type ModuleRequestType = 'ADMINISTER' | 'USE_MODULE' | 'CAPABILITIES';
export type ModuleRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ModuleAccessRequest {
  id: string;
  requesterUserId: string;
  requesterName?: string;
  requesterEmail?: string;
  requesterRole?: string;
  moduleId: string;
  requestType: ModuleRequestType;
  requestedCapabilities?: string;
  reason?: string;
  status: ModuleRequestStatus;
  decisionComment?: string;
  createdAt?: string;
  decidedAt?: string;
}

export interface CreateModuleRequestPayload {
  moduleId: string;
  requestType?: ModuleRequestType;
  requestedCapabilities?: string;
  reason?: string;
}

export interface UseModuleRequestsReturn {
  createRequest: (data: CreateModuleRequestPayload) => Promise<ModuleAccessRequest>;
  listIncoming: (status?: ModuleRequestStatus) => Promise<ModuleAccessRequest[]>;
  listMine: () => Promise<ModuleAccessRequest[]>;
  approve: (id: string, comment?: string) => Promise<ModuleAccessRequest>;
  reject: (id: string, comment?: string) => Promise<ModuleAccessRequest>;
}

const API_BASE = getApiBase();

async function parseOrThrow(res: Response): Promise<any> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Enhanced error logging for 401 to help diagnose auth issues
    if (res.status === 401) {
      console.error('[MODULE-REQUESTS] 401 Unauthorized', {
        url: res.url,
        status: res.status,
        message: body?.message,
        error: body?.error,
      });
    }
    throw new Error(body?.message || body?.error || `Request failed (${res.status})`);
  }
  return body;
}

export function useModuleRequests(): UseModuleRequestsReturn {
  const { user, isLoading } = useAuth();

  /** Throws a clear error if the auth session is not ready yet. */
  const assertAuthenticated = useCallback(() => {
    if (isLoading) throw new Error('Authentication is still loading. Please wait.');
    if (!user) throw new Error('You must be logged in to perform this action.');
  }, [user, isLoading]);

  const createRequest = useCallback(async (data: CreateModuleRequestPayload) => {
    assertAuthenticated();
    const res = await apiFetch(`${API_BASE}/module-requests`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return (await parseOrThrow(res)).data as ModuleAccessRequest;
  }, [assertAuthenticated]);

  const listIncoming = useCallback(async (status?: ModuleRequestStatus) => {
    assertAuthenticated();
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await apiFetch(`${API_BASE}/module-requests/incoming${qs}`);
    return ((await parseOrThrow(res)).data as ModuleAccessRequest[]) || [];
  }, [assertAuthenticated]);

  const listMine = useCallback(async () => {
    assertAuthenticated();
    const res = await apiFetch(`${API_BASE}/module-requests/mine`);
    return ((await parseOrThrow(res)).data as ModuleAccessRequest[]) || [];
  }, [assertAuthenticated]);

  const approve = useCallback(async (id: string, comment?: string) => {
    assertAuthenticated();
    const res = await apiFetch(`${API_BASE}/module-requests/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ comment: comment || '' }),
    });
    return (await parseOrThrow(res)).data as ModuleAccessRequest;
  }, [assertAuthenticated]);

  const reject = useCallback(async (id: string, comment?: string) => {
    assertAuthenticated();
    const res = await apiFetch(`${API_BASE}/module-requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ comment: comment || '' }),
    });
    return (await parseOrThrow(res)).data as ModuleAccessRequest;
  }, [assertAuthenticated]);

  return { createRequest, listIncoming, listMine, approve, reject };
}

export default useModuleRequests;
