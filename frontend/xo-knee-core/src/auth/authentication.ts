/**
 * Authentication Service (IDP Abstraction & Session Lifecycle)
 */

import { tokenManager } from './token.ts';
import { sessionManager, type AuthSession, type SessionUser } from './session.ts';

export class AuthService {
  public async loginWithCredentials(user: SessionUser, token: string): Promise<AuthSession> {
    tokenManager.setToken(token);
    sessionManager.setSession({
      user,
      accessToken: token,
      isAuthenticated: true,
    });
    return sessionManager.getSession();
  }

  public async logout(): Promise<void> {
    tokenManager.clearToken();
    sessionManager.clearSession();
  }

  public getSession(): AuthSession {
    return sessionManager.getSession();
  }

  public getAccessToken(): string | null {
    return tokenManager.getToken();
  }

  public isAuthenticated(): boolean {
    return sessionManager.getSession().isAuthenticated;
  }
}

export const auth = new AuthService();
