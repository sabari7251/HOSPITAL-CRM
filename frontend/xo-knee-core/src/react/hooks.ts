/**
 * React Platform Hooks & Adapters
 */

import { useState, useEffect } from 'react';
import { auth, sessionManager, authorization, type AuthSession } from '../auth/index.ts';
import { eventBus, type EventHandler } from '../events/index.ts';

export function useAuth(): AuthSession {
  const [session, setSession] = useState<AuthSession>(auth.getSession());

  useEffect(() => {
    return sessionManager.subscribe((newSession) => {
      setSession(newSession);
    });
  }, []);

  return session;
}

export function useOrganization() {
  const session = useAuth();
  return {
    organizationId: session.user?.tenantId || null,
    roles: session.user?.roles || [],
    permissions: session.user?.permissions || [],
    can: (action: string, resource?: string) => authorization.can(action, resource),
    hasRole: (role: string) => authorization.hasRole(role),
  };
}

export function useEvent<T = unknown>(event: string, handler: EventHandler<T>): void {
  useEffect(() => {
    return eventBus.on<T>(event, handler);
  }, [event, handler]);
}
