/**
 * Session Lifecycle & Cross-Tab Management Module
 */

export interface SessionUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
  permissions: string[];
  tenantId: string;
  avatar?: string;
}

export interface AuthSession {
  user: SessionUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  expiresAt?: number;
}

export class SessionManager {
  private currentSession: AuthSession = {
    user: null,
    accessToken: null,
    isAuthenticated: false,
  };

  private listeners: Array<(session: AuthSession) => void> = [];

  public getSession(): AuthSession {
    return { ...this.currentSession };
  }

  public setSession(session: Partial<AuthSession>): void {
    this.currentSession = {
      ...this.currentSession,
      ...session,
      isAuthenticated: Boolean(session.accessToken || this.currentSession.accessToken),
    };
    this.notifyListeners();
  }

  public clearSession(): void {
    this.currentSession = {
      user: null,
      accessToken: null,
      isAuthenticated: false,
    };
    this.notifyListeners();
  }

  public subscribe(listener: (session: AuthSession) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.getSession()));
  }
}

export const sessionManager = new SessionManager();
