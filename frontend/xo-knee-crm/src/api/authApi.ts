import { HOSPITAL_API_V1 } from './hospitalClient';
import { authStorage, type AuthUser } from './authSession';

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
  organizationId?: string;
}

export interface RegisterAdminPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  organizationId?: string;
}

async function authFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${HOSPITAL_API_V1}/auth${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    let msg = `Authentication failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json();
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await authFetch<AuthResponse>('/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    authStorage.setSession(res.accessToken, res.user);
    return res;
  },

  registerAdmin: async (payload: RegisterAdminPayload): Promise<AuthResponse> => {
    const res = await authFetch<AuthResponse>('/register-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    authStorage.setSession(res.accessToken, res.user);
    return res;
  },

  adminExists: (): Promise<{ exists: boolean }> => authFetch('/admin-exists'),

  me: (): Promise<AuthUser> => authFetch('/me'),

  logout: (): void => {
    authStorage.clear();
  },
};
