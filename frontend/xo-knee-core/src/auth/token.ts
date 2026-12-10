/**
 * Token Management Module
 * Secure memory token storage, JWT claim parsing, and expiration evaluation.
 */

export interface JwtPayload {
  sub?: string;
  email?: string;
  name?: string;
  roles?: string[];
  permissions?: string[];
  org_id?: string;
  tenant_id?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

class TokenManager {
  private inMemoryToken: string | null = null;

  public setToken(token: string | null): void {
    this.inMemoryToken = token;
  }

  public getToken(): string | null {
    return this.inMemoryToken;
  }

  public clearToken(): void {
    this.inMemoryToken = null;
  }

  public parseJwt(token: string): JwtPayload | null {
    try {
      const base64Url = token.split('.')[1];
      if (!base64Url) return null;
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload) as JwtPayload;
    } catch {
      return null;
    }
  }

  public isTokenExpired(token: string, bufferSeconds = 10): boolean {
    const payload = this.parseJwt(token);
    if (!payload || !payload.exp) return true;
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp <= currentTime + bufferSeconds;
  }
}

export const tokenManager = new TokenManager();
