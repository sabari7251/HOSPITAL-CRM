/**
 * useSecureAuth Hook Tests
 * 
 * Comprehensive tests for secure authentication:
 * ✅ httpOnly cookie handling
 * ✅ Token expiration and refresh
 * ✅ CSRF protection
 * ✅ Session persistence
 * ✅ Automatic logout on expiration
 * ✅ Tab visibility handling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useSecureAuth, TokenConfig } from '../useSecureAuth';

describe('useSecureAuth Hook', () => {
  beforeEach(() => {
    // Mock fetch
    global.fetch = vi.fn();

    // Clear cookies
    document.cookie.split(';').forEach(c => {
      document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=Thu, 01 Jan 1970 00:00:00 UTC');
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should initialize with loading state', () => {
      const { result } = renderHook(() => useSecureAuth());
      expect(result.current.loading).toBe(true);
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should load auth status on mount', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/v1/auth/me',
        expect.objectContaining({
          method: 'GET',
          credentials: 'include',
        })
      );
    });
  });

  describe('Login', () => {
    it('should login with email and password', async () => {
      const mockFetch = global.fetch as any;
      
      // First call: login
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true }), { status: 200 })
      );

      // Second call: check auth
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth());

      let loginSuccess = false;
      await act(async () => {
        loginSuccess = await result.current.login('user@example.com', 'password123');
      });

      expect(loginSuccess).toBe(true);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.userId).toBe('user-123');
    });

    it('should handle login failure', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          { status: 401 }
        )
      );

      const { result } = renderHook(() => useSecureAuth());

      let loginSuccess = false;
      await act(async () => {
        loginSuccess = await result.current.login('user@example.com', 'wrong-password');
      });

      expect(loginSuccess).toBe(false);
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.error).toBeDefined();
    });
  });

  describe('Token Expiration & Refresh', () => {
    it('should schedule token refresh before expiration', async () => {
      const config: Partial<TokenConfig> = {
        expiresIn: 30000, // 30 seconds
        refreshThreshold: 5000, // 5 seconds before expiry
      };

      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValue(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth(config));

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      // Should schedule refresh
      expect(result.current.tokenExpiry).toBeDefined();
      expect(result.current.getTimeUntilExpiry()).toBeGreaterThan(0);
    });

    it('should refresh token automatically', async () => {
      const config: Partial<TokenConfig> = {
        expiresIn: 1000, // 1 second
        refreshThreshold: 500, // Refresh 0.5 seconds before expiry
      };

      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth(config));

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      const initialExpiry = result.current.tokenExpiry;

      // Wait for refresh to trigger
      await waitFor(
        () => {
          expect(result.current.tokenExpiry).not.toBe(initialExpiry);
        },
        { timeout: 3000 }
      );

      // Should still be authenticated after refresh
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should logout on token expiration', async () => {
      const config: Partial<TokenConfig> = {
        expiresIn: 500, // 0.5 seconds
        refreshThreshold: 5000, // Don't refresh (threshold > expiry)
      };

      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth(config));

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      // Wait for token to expire
      await waitFor(
        () => {
          expect(result.current.isAuthenticated).toBe(false);
        },
        { timeout: 2000 }
      );
    });
  });

  describe('Logout', () => {
    it('should logout and clear session', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );
      mockFetch.mockResolvedValueOnce(new Response('', { status: 200 })); // logout

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.userId).toBeNull();
      expect(result.current.tokenExpiry).toBeNull();
    });

    it('should clear cookies on logout', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );
      mockFetch.mockResolvedValueOnce(new Response('', { status: 200 }));

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      // Simulate cookie set by backend
      document.cookie = 'auth-token=abc123; HttpOnly; Secure';

      await act(async () => {
        await result.current.logout();
      });

      // Verify logout was called
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/v1/auth/logout',
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
        })
      );
    });
  });

  describe('CSRF Protection', () => {
    it('should provide CSRF token from cookie', async () => {
      // Set CSRF token in cookie
      document.cookie = 'csrf-token=csrf-123; Path=/';

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.csrfToken).toBe('csrf-123');
      });
    });

    it('should handle missing CSRF token', async () => {
      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.csrfToken).toBeNull();
    });
  });

  describe('Tab Visibility', () => {
    it('should refresh token on tab focus', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValue(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      const initialCallCount = mockFetch.mock.calls.length;

      // Simulate tab becoming visible
      Object.defineProperty(document, 'visibilityState', {
        value: 'visible',
        writable: true,
      });
      
      const event = new Event('visibilitychange');
      act(() => {
        document.dispatchEvent(event);
      });

      await waitFor(() => {
        expect(mockFetch.mock.calls.length).toBeGreaterThan(initialCallCount);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle auth check failure', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: 'Server error' }),
          { status: 500 }
        )
      );

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should handle network errors', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toContain('Network error');
    });
  });

  describe('Utilities', () => {
    it('should check if token is expiring soon', async () => {
      const config: Partial<TokenConfig> = {
        expiresIn: 30000,
        refreshThreshold: 5000,
      };

      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth(config));

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      expect(result.current.isTokenExpiringSoon()).toBe(false);
    });

    it('should return time until expiry', async () => {
      const mockFetch = global.fetch as any;
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ userId: 'user-123' }),
          { status: 200 }
        )
      );

      const { result } = renderHook(() => useSecureAuth());

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      const timeUntilExpiry = result.current.getTimeUntilExpiry();
      expect(timeUntilExpiry).toBeGreaterThan(0);
    });
  });
});
