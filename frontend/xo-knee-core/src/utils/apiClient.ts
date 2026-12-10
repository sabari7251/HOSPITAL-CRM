/**
 * apiClient - cookie-based fetch helpers for the auth-secured backend.
 *
 * Auth transport is httpOnly cookies (XO_ACCESS / XO_REFRESH). JavaScript can no
 * longer read the access token, which is exactly the point (XSS-safe). Every
 * request therefore:
 *   - sends cookies via `credentials: 'include'`, and
 *   - for state-changing methods (POST/PUT/DELETE/PATCH), echoes the readable
 *     XO_CSRF cookie back in the X-CSRF-Token header (double-submit CSRF).
 *
 * Use these helpers instead of raw fetch for any backend call.
 *
 * 401 handling: when the backend returns 401 on a protected endpoint AND the
 * app believes the user is authenticated, apiFetch dispatches a global
 * "xo:session-expired" CustomEvent. AppRoutes listens for this to trigger
 * logout + redirect to /login.
 *
 * Auth endpoints (/auth/*) are excluded — a 401 on logout/refresh/current-user
 * is a normal expected response, not a "session expired" condition.
 *
 * The event is only dispatched when setApiFetchAuthenticated(true) has been
 * called (i.e. after login succeeds). This prevents a 401 from an in-flight
 * preflight request or race condition from triggering a spurious logout.
 */

/** Backend API base (includes /api/v1), from env or the default auth-service. */
export function getApiBase(): string {
  const configured = (import.meta as any).env?.XO_BACKEND_API_URL as string | undefined;
  const raw = configured || 'http://localhost:8080/api/v1';
  return raw.replace(/\/$/, '');
}

/** Read a non-httpOnly cookie value by name (used for the CSRF token). */
export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

const CSRF_COOKIE = 'XO_CSRF';
const UNSAFE = new Set(['POST', 'PUT', 'DELETE', 'PATCH']);

/**
 * Fired on the window when the backend returns 401 on a protected endpoint
 * while the app believes the user is authenticated (session expired mid-session).
 * AppRoutes listens for this to trigger logout + redirect to /login.
 */
export const SESSION_EXPIRED_EVENT = 'xo:session-expired';

/**
 * Auth-service paths whose 401s are expected and must NOT trigger the
 * session-expired event (logout, refresh, current-user, login).
 */
const AUTH_PATHS = ['/auth/login', '/auth/logout', '/auth/refresh', '/auth/current-user'];

function isAuthEndpoint(url: string): boolean {
  return AUTH_PATHS.some((p) => url.includes(p));
}

/**
 * Module-level flag: true only while a user is known to be authenticated.
 * Set via setApiFetchAuthenticated() from AppRoutes when auth state changes.
 * This prevents spurious session-expired events from 401s that occur before
 * or during login (e.g. race conditions, preflight requests, page reloads).
 */
let _isAuthenticated = false;

export function setApiFetchAuthenticated(value: boolean): void {
  _isAuthenticated = value;
}

/**
 * fetch wrapper that always includes credentials and adds the CSRF header on
 * writes. Merges any caller-provided headers.
 *
 * Only dispatches SESSION_EXPIRED_EVENT when:
 *   1. Response is 401
 *   2. URL is not an auth endpoint
 *   3. The app currently believes the user is authenticated
 */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (UNSAFE.has(method)) {
    const csrf = readCookie(CSRF_COOKIE);
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }
  
  // Log the request for debugging
  console.debug('[apiFetch]', {
    method,
    url: input,
    authenticated: _isAuthenticated,
    csrfPresent: !!headers['X-CSRF-Token'],
  });

  const response = await fetch(input, {
    ...init,
    headers,
    credentials: 'include',
  });

  // Log the response status for debugging
  if (response.status >= 400) {
    console.warn('[apiFetch] Error response', {
      method,
      url: input,
      status: response.status,
      authenticated: _isAuthenticated,
    });
  }

  if (response.status === 401 && !isAuthEndpoint(input) && _isAuthenticated) {
    // Session expired mid-session — notify the app to log out and redirect.
    console.error('[apiFetch] 401 on protected endpoint, session expired');
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
  }

  return response;
}
