/**
 * Authentication type definitions
 */

export interface AuthToken {
  access: string;
  refresh?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  roles: string[];
}
