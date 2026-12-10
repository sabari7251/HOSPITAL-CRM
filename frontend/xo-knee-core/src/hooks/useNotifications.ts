/**
 * useNotifications Hook
 *
 * DB-backed, per-user notifications (the header bell). Talks to the auth-service
 * Notification API. Distinct from transient toast/snackbar notifications.
 *
 * Endpoints (auth-service, {data} envelope):
 *   GET  /api/v1/notifications              -> { data: NotificationItem[], total }
 *   GET  /api/v1/notifications/unread-count  -> { data: { count } }
 *   PUT  /api/v1/notifications/:id/read      -> { data: NotificationItem }
 *   PUT  /api/v1/notifications/read-all      -> { data: { updated } }
 *   PUT  /api/v1/notifications/:id/dismiss   -> { data: NotificationItem }
 *   PUT  /api/v1/notifications/dismiss-all   -> { data: { dismissed } }
 */

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@xo-knee/host-config';
import { apiFetch } from '../utils/apiClient';

export type NotificationSeverity = 'info' | 'success' | 'warning' | 'error';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message?: string;
  severity: NotificationSeverity;
  read: boolean;
  dismissed: boolean;
  action_url?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

/**
 * Backend origin for the auth-service (same resolution as useOrganizations).
 * XO_BACKEND_API_URL includes the /api/v1 suffix; strip it to get the origin.
 */
function getBackendBaseUrl(): string {
  const configured = (import.meta as any).env?.XO_BACKEND_API_URL as string | undefined;
  const raw = configured || 'http://localhost:8080/api/v1';
  return raw.replace(/\/?api\/v1\/?$/, '');
}

export interface UseNotificationsReturn {
  notifications: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  dismiss: (id: string) => Promise<void>;
  dismissAll: () => Promise<void>;
}

export function useNotifications(pollMs = 60000): UseNotificationsReturn {
  const { isAuthenticated } = useAuth();
  const baseUrl = getBackendBaseUrl();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch(`${baseUrl}/api/v1/notifications`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      const items: NotificationItem[] = body?.data ?? [];
      setNotifications(items);
      setUnreadCount(items.filter((n) => !n.read).length);
    } catch (err) {
      // Non-fatal: the bell just shows nothing if the service is unreachable.
      console.warn('Failed to load notifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [baseUrl, isAuthenticated]);

  const markRead = useCallback(
    async (id: string) => {
      await apiFetch(`${baseUrl}/api/v1/notifications/${id}/read`, {
        method: 'PUT',
      });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    },
    [baseUrl]
  );

  const markAllRead = useCallback(async () => {
    await apiFetch(`${baseUrl}/api/v1/notifications/read-all`, {
      method: 'PUT',
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, [baseUrl]);

  const dismiss = useCallback(
    async (id: string) => {
      await apiFetch(`${baseUrl}/api/v1/notifications/${id}/dismiss`, {
        method: 'PUT',
      });
      setNotifications((prev) => {
        const removed = prev.find((n) => n.id === id);
        const next = prev.filter((n) => n.id !== id);
        if (removed && !removed.read) setUnreadCount((c) => Math.max(0, c - 1));
        return next;
      });
    },
    [baseUrl]
  );

  const dismissAll = useCallback(async () => {
    await apiFetch(`${baseUrl}/api/v1/notifications/dismiss-all`, {
      method: 'PUT',
    });
    setNotifications([]);
    setUnreadCount(0);
  }, [baseUrl]);

  // Initial load + light polling so new server-side events show up.
  // Only starts when the user is authenticated — avoids 401s during the auth
  // initialisation window that would fire the session-expired event and log out
  // a user who just logged in.
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    refresh();
    if (pollMs <= 0) return;
    const timer = setInterval(refresh, pollMs);
    return () => clearInterval(timer);
  }, [refresh, isAuthenticated, pollMs]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refresh,
    markRead,
    markAllRead,
    dismiss,
    dismissAll,
  };
}

export default useNotifications;
