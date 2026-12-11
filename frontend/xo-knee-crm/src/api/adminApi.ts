/**
 * Admin API Client — communicates with hospital-crm-backend (/api/v1/admin/**)
 */
import { authStorage } from './authSession';

const BACKEND_ROOT =
  (process.env.REACT_APP_HOSPITAL_BACKEND_URL as string)?.replace(/\/api\/v1\/?$/, '') ||
  'http://localhost:8080';

const BACKEND_V1_BASE = `${BACKEND_ROOT}/api/v1`;
const ADMIN_BASE = `${BACKEND_V1_BASE}/admin`;
const DEFAULT_ORG_ID = '550e8400-e29b-41d4-a716-446655440000';

export type AdProvider = 'GOOGLE' | 'META';
export type DepartmentType = 'ADMIN' | 'MANAGER' | 'SERVICE_DESK' | 'CONTENT_MANAGER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'INVITED';
export type FailureSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type FailureStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface PermissionDto {
  id: string;
  code: string;
  module: string;
  name: string;
  description?: string;
}

export interface RoleResponse {
  id: string;
  code: string;
  name: string;
  department: DepartmentType;
  description?: string;
  systemRole: boolean;
  active: boolean;
  userCount: number;
  permissions: PermissionDto[];
  createdAt: string;
  updatedAt: string;
}

export interface RoleRequest {
  code: string;
  name: string;
  department: DepartmentType;
  description?: string;
  active?: boolean;
  permissionCodes?: string[];
}

export interface UserResponse {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  department: DepartmentType;
  roleId?: string | null;
  roleCode?: string | null;
  roleName?: string | null;
  status: UserStatus;
  permissionCodes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserRequest {
  fullName: string;
  email: string;
  phone?: string;
  department: DepartmentType;
  roleId?: string | null;
  status?: UserStatus;
  password?: string;
  shiftWindow?: string;
  primaryChannel?: string;
  specialization?: string;
  departmentScope?: string;
}

export interface AdEngineConfigResponse {
  id: string | null;
  provider: AdProvider;
  enabled: boolean;
  accountId?: string | null;
  businessOrManagerId?: string | null;
  pixelOrConversionId?: string | null;
  webhookUrl?: string | null;
  syncIntervalMinutes: number;
  extraConfigJson?: string | null;
  oauthStatus: string;
  connectedEmail?: string | null;
  updatedBy?: string | null;
  updatedAt?: string | null;
}

export interface AdEngineConfigRequest {
  enabled?: boolean;
  accountId?: string;
  businessOrManagerId?: string;
  pixelOrConversionId?: string;
  webhookUrl?: string;
  syncIntervalMinutes?: number;
  extraConfigJson?: string;
}

export interface FailureQueryResponse {
  id: string;
  provider: AdProvider;
  title: string;
  errorCode?: string | null;
  description: string;
  reportedByUserId?: string | null;
  reportedByName?: string | null;
  severity: FailureSeverity;
  status: FailureStatus;
  resolutionNotes?: string | null;
  resolvedBy?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FailureQueryRequest {
  provider: AdProvider;
  title: string;
  errorCode?: string;
  description: string;
  reportedByUserId?: string;
  reportedByName?: string;
  severity?: FailureSeverity;
}

export interface AdminContextHeaders {
  organizationId?: string;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(
    new RegExp('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)')
  );
  return m ? decodeURIComponent(m[1]) : null;
}

async function adminRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    ctx?: AdminContextHeaders;
  } = {}
): Promise<T> {
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...authStorage.getAuthHeaders(options.ctx?.organizationId),
  };

  if (method !== 'GET') {
    const csrf = readCookie('XO_CSRF');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const response = await fetch(`${ADMIN_BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const err = await response.json();
      message = err.message || err.error || message;
    } catch {
      /* ignore non-JSON body */
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as unknown as T;
  }
  return response.json();
}

export const adminApi = {
  // Permissions
  listPermissions: (ctx?: AdminContextHeaders): Promise<PermissionDto[]> =>
    adminRequest('/permissions', { ctx }),

  // Roles
  listRoles: (ctx?: AdminContextHeaders): Promise<RoleResponse[]> =>
    adminRequest('/roles', { ctx }),
  createRole: (data: RoleRequest, ctx?: AdminContextHeaders): Promise<RoleResponse> =>
    adminRequest('/roles', { method: 'POST', body: data, ctx }),
  updateRole: (roleId: string, data: RoleRequest, ctx?: AdminContextHeaders): Promise<RoleResponse> =>
    adminRequest(`/roles/${roleId}`, { method: 'PUT', body: data, ctx }),
  updateRolePermissions: (
    roleId: string,
    permissionCodes: string[],
    ctx?: AdminContextHeaders
  ): Promise<RoleResponse> =>
    adminRequest(`/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: { permissionCodes },
      ctx,
    }),
  deleteRole: (roleId: string, ctx?: AdminContextHeaders): Promise<void> =>
    adminRequest(`/roles/${roleId}`, { method: 'DELETE', ctx }),

  // Users
  listUsers: (department?: DepartmentType, ctx?: AdminContextHeaders): Promise<UserResponse[]> =>
    adminRequest(department ? `/users?department=${department}` : '/users', { ctx }),
  createUser: (data: UserRequest, ctx?: AdminContextHeaders): Promise<UserResponse> =>
    adminRequest('/users', { method: 'POST', body: data, ctx }),
  updateUser: (userId: string, data: UserRequest, ctx?: AdminContextHeaders): Promise<UserResponse> =>
    adminRequest(`/users/${userId}`, { method: 'PUT', body: data, ctx }),
  assignUserRole: (userId: string, roleId: string, ctx?: AdminContextHeaders): Promise<UserResponse> =>
    adminRequest(`/users/${userId}/role`, { method: 'PATCH', body: { roleId }, ctx }),
  deleteUser: (userId: string, ctx?: AdminContextHeaders): Promise<void> =>
    adminRequest(`/users/${userId}`, { method: 'DELETE', ctx }),

  // Ad Engine Config & OAuth Connect (Google & Meta)
  listAdEngines: (ctx?: AdminContextHeaders): Promise<AdEngineConfigResponse[]> =>
    adminRequest('/ad-engines', { ctx }),
  saveAdEngine: (
    provider: AdProvider,
    data: AdEngineConfigRequest,
    ctx?: AdminContextHeaders
  ): Promise<AdEngineConfigResponse> =>
    adminRequest(`/ad-engines/${provider}`, { method: 'PUT', body: data, ctx }),
  initiateOAuthConnect: async (
    provider: AdProvider,
    ctx?: AdminContextHeaders
  ): Promise<{ authorizationUrl?: string; url?: string }> => {
    const isGoogle = provider === 'GOOGLE';
    const path = isGoogle
      ? `${BACKEND_V1_BASE}/marketing/oauth/google/authorize`
      : `${BACKEND_ROOT}/api/integrations/meta/connect`;
    const res = await fetch(path, {
      method: isGoogle ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Organization-Id': ctx?.organizationId || DEFAULT_ORG_ID,
      },
      credentials: 'include',
    });
    if (!res.ok) {
      throw new Error(`Failed to initiate ${provider} OAuth (${res.status})`);
    }
    return res.json();
  },

  // Google & Meta Failure Queries
  listFailureQueries: (
    filters?: { provider?: AdProvider; status?: FailureStatus },
    ctx?: AdminContextHeaders
  ): Promise<FailureQueryResponse[]> => {
    const params = new URLSearchParams();
    if (filters?.provider) params.set('provider', filters.provider);
    if (filters?.status) params.set('status', filters.status);
    const qs = params.toString();
    return adminRequest(qs ? `/failure-queries?${qs}` : '/failure-queries', { ctx });
  },
  createFailureQuery: (
    data: FailureQueryRequest,
    ctx?: AdminContextHeaders
  ): Promise<FailureQueryResponse> =>
    adminRequest('/failure-queries', { method: 'POST', body: data, ctx }),
  updateFailureQueryStatus: (
    queryId: string,
    status: FailureStatus,
    resolutionNotes?: string,
    ctx?: AdminContextHeaders
  ): Promise<FailureQueryResponse> =>
    adminRequest(`/failure-queries/${queryId}/status`, {
      method: 'PATCH',
      body: { status, resolutionNotes },
      ctx,
    }),
};

// ── Pure UI helpers ───────────────────────────────────────────────────────────

export function groupPermissionsByModule(
  permissions: PermissionDto[]
): Record<string, PermissionDto[]> {
  return permissions.reduce<Record<string, PermissionDto[]>>((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {});
}
