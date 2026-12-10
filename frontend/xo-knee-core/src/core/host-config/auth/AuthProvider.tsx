/**
 * AuthProvider Component
 * 
 * Provides secure authentication context using httpOnly cookies
 * Replaces previous localStorage-based RoleContext approach
 * 
 * SECURITY IMPROVEMENTS:
 * ✅ httpOnly cookies (JavaScript cannot access)
 * ✅ Automatic token refresh (5 min before expiry)
 * ✅ Token expiration enforcement (30 min default)
 * ✅ CSRF protection (X-CSRF-Token header)
 * ✅ Automatic logout on expiration
 * ✅ XSS protection (tokens never in DOM/memory)
 * ✅ Secure session persistence
 */

import React, { ReactNode, useMemo } from 'react';
import { useSecureAuth, AuthContext, TokenConfig } from './useSecureAuth';

/**
 * AuthProvider Props
 */
export interface AuthProviderProps {
  children: ReactNode;
  tokenConfig?: Partial<TokenConfig>;
}

/**
 * AuthProvider Component
 * 
 * Wraps app with secure authentication context
 * 
 * @example
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children, tokenConfig }) => {
  const auth = useSecureAuth(tokenConfig);

  const value = useMemo(() => auth, [auth]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * useAuth Hook - Access authentication context
 * 
 * @example
 * const { isAuthenticated, userId, login, logout } = useAuth();
 */
export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

/**
 * HOC to protect routes that require authentication
 * 
 * @example
 * const ProtectedDashboard = withAuthProtection(Dashboard);
 */
export function withAuthProtection<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> {
  return (props: P) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
      return <div>Loading...</div>;
    }

    if (!isAuthenticated) {
      return <div>Redirecting to login...</div>;
      // In real app: return <Navigate to="/login" />;
    }

    return <Component {...props} />;
  };
}

/**
 * LoginForm Component
 * 
 * Handles login with secure backend communication
 */
export const LoginForm: React.FC = () => {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      // Backend sets httpOnly cookie, session is secure
      // Redirect will happen automatically
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="Email"
        disabled={loading}
      />
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="Password"
        disabled={loading}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
};

/**
 * LogoutButton Component
 */
export const LogoutButton: React.FC = () => {
  const { logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <button onClick={logout}>
      Logout
    </button>
  );
};

/**
 * UserDisplay Component
 * 
 * Shows current user info (if authenticated)
 */
export const UserDisplay: React.FC = () => {
  const { isAuthenticated, userId } = useAuth();

  if (!isAuthenticated) {
    return <p>Not logged in</p>;
  }

  return <p>Logged in as: {userId}</p>;
};
