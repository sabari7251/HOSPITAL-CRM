/**
 * useAuthUser Hook
 *
 * Handles user profile data fetching and updates for the Profile & Settings pages.
 * Talks to the auth-service user profile API.
 *
 * Endpoints (auth-service, {data} envelope):
 *   GET  /api/v1/users/profile              -> { data: UserProfile }
 *   PUT  /api/v1/users/profile              -> { data: UserProfile }
 *   POST /api/v1/auth/change-password       -> { data: { message } }
 */

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@xo-knee/host-config';
import { apiFetch } from '../utils/apiClient';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  role: string;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  avatar?: string;
  created_at: string;
  updated_at: string;
  password_expires_at?: string;
  password_expires_in_days?: number;
  needs_password_change?: boolean;
}

export interface PasswordChangeRequest {
  oldPassword: string;
  newPassword: string;
}

export interface UseAuthUserReturn {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<UserProfile>;
  changePassword: (data: PasswordChangeRequest) => Promise<{ message: string }>;
}

/**
 * Resolve the backend origin for the auth-service API.
 * XO_BACKEND_API_URL includes the /api/v1 suffix; strip it to get the origin.
 */
function getBackendBaseUrl(): string {
  const configured = (import.meta as any).env?.XO_BACKEND_API_URL as string | undefined;
  const raw = configured || 'http://localhost:8080/api/v1';
  return raw.replace(/\/?api\/v1\/?$/, '');
}

export function useAuthUser(): UseAuthUserReturn {
  const { isAuthenticated } = useAuth();
  const baseUrl = getBackendBaseUrl();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch the user's profile from the backend
   */
  const refreshProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setProfile(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch(`${baseUrl}/api/v1/users/profile`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Failed to fetch profile`);
      }
      const body = await res.json();
      const userData: UserProfile = body?.data;
      setProfile(userData);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch profile';
      console.error('Failed to load user profile:', err);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, isAuthenticated]);

  /**
   * Update user profile (personal details, preferences)
   */
  const updateProfile = useCallback(
    async (data: Partial<UserProfile>): Promise<UserProfile> => {
      try {
        setError(null);
        const res = await apiFetch(`${baseUrl}/api/v1/users/profile`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        if (!res.ok) {
          const errorBody = await res.json();
          throw new Error(errorBody?.message || `HTTP ${res.status}: Failed to update profile`);
        }
        const body = await res.json();
        const updatedProfile: UserProfile = body?.data;
        setProfile(updatedProfile);
        return updatedProfile;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to update profile';
        setError(errorMsg);
        throw err;
      }
    },
    [baseUrl]
  );

  /**
   * Change password
   */
  const changePassword = useCallback(
    async (data: PasswordChangeRequest): Promise<{ message: string }> => {
      try {
        setError(null);
        const res = await apiFetch(`${baseUrl}/api/v1/auth/change-password`, {
          method: 'POST',
          body: JSON.stringify(data),
        });
        if (!res.ok) {
          const errorBody = await res.json();
          throw new Error(errorBody?.message || `HTTP ${res.status}: Failed to change password`);
        }
        const body = await res.json();
        return body?.data || { message: 'Password changed successfully' };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to change password';
        setError(errorMsg);
        throw err;
      }
    },
    [baseUrl]
  );

  // Initial load on mount
  useEffect(() => {
    if (isAuthenticated) {
      refreshProfile();
    }
  }, [isAuthenticated, refreshProfile]);

  return {
    profile,
    loading,
    error,
    refreshProfile,
    updateProfile,
    changePassword,
  };
}

export default useAuthUser;
