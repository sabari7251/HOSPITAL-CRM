export type CrmDepartment = 'ADMIN' | 'MANAGER' | 'SERVICE_DESK' | 'CONTENT_MANAGER';

export interface AuthUser {
  id: string;
  organizationId: string;
  fullName: string;
  email: string;
  department: CrmDepartment;
  roleCode: string;
  roleName: string;
  allowedPages: string[];
  profile?: Record<string, unknown>;
}

const TOKEN_KEY = 'hospital_crm_jwt_token';
const USER_KEY = 'hospital_crm_auth_user';
const DEFAULT_ORG_ID = '550e8400-e29b-41d4-a716-446655440000';

export const authStorage = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setSession: (token: string, user: AuthUser): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      window.dispatchEvent(new Event('hospital-crm-auth-changed'));
    } catch {
      /* ignore storage errors */
    }
  },

  getUser: (): AuthUser | null => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  },

  clear: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('hospital-crm-auth-changed'));
    } catch {
      /* ignore */
    }
  },

  getAuthHeaders: (organizationId?: string): Record<string, string> => {
    const token = authStorage.getToken();
    const user = authStorage.getUser();
    const headers: Record<string, string> = {
      'X-Organization-Id': organizationId || user?.organizationId || DEFAULT_ORG_ID,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  },
};
