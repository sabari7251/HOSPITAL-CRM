/**
 * Shared HTTP client for hospital-crm-backend (/api/v1/**)
 */
import { authStorage } from './authSession';

const BACKEND_ROOT =
  (process.env.REACT_APP_HOSPITAL_BACKEND_URL as string)?.replace(/\/api\/v1\/?$/, '') ||
  'http://localhost:8080';

export const HOSPITAL_API_V1 = `${BACKEND_ROOT}/api/v1`;
export const DEFAULT_ORG_ID = '550e8400-e29b-41d4-a716-446655440000';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number?: number;
  size?: number;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(
    new RegExp('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)')
  );
  return m ? decodeURIComponent(m[1]) : null;
}

export async function hospitalRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    organizationId?: string;
  } = {}
): Promise<T> {
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...authStorage.getAuthHeaders(options.organizationId),
  };

  if (method !== 'GET') {
    const csrf = readCookie('XO_CSRF');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const response = await fetch(`${HOSPITAL_API_V1}${path}`, {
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
      /* non-JSON body */
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as unknown as T;
  }
  return response.json();
}
