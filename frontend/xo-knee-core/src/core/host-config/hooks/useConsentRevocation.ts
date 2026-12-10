/**
 * useConsentRevocation Hook
 * Handles real-time consent revocation detection and response
 *
 * COMPLIANCE:
 * - GDPR Article 21 - Right to withdraw consent immediately
 * - HIPAA 164.308(a)(3)(i)(A) - Immediate access revocation
 * - ABDM - Real-time consent state management
 */

import { useEffect, useRef, useCallback, useState } from 'react';

export interface ConsentRevocationConfig {
  pollIntervalMs?: number; // Poll interval (default: 30000 = 30 sec)
  maxRetries?: number; // Max retries on failure (default: 3)
  backoffMultiplier?: number; // Exponential backoff multiplier (default: 2)
  useWebSocket?: boolean; // Use WebSocket if available (default: true)
  autoRecover?: boolean; // Auto-recover after network failure (default: true)
}

interface RevocationState {
  isConnected: boolean;
  lastCheckedAt?: number;
  failureCount: number;
  isRevoked: boolean;
}

/**
 * useConsentRevocation Hook
 * Detects when patient has revoked consent and triggers immediate action
 */
export function useConsentRevocation(
  patientId: string,
  consentType: string,
  onRevoked: () => void,
  config: ConsentRevocationConfig = {}
) {
  const {
    pollIntervalMs = 30000,
    maxRetries = 3,
    backoffMultiplier = 2,
    useWebSocket = true,
    autoRecover = true,
  } = config;

  const [state, setState] = useState<RevocationState>({
    isConnected: false,
    failureCount: 0,
    isRevoked: false,
  });

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const retryDelayRef = useRef<number>(1000);

  /**
   * Check consent status
   */
  const checkConsentStatus = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/v1/consent/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ patientId, consentType }),
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Status check failed: ${response.status}`);
      }

      const data = await response.json();
      const isRevoked = !data.isConsented;

      if (isRevoked && !state.isRevoked) {
        // Consent was just revoked
        onRevoked();
        setState((prev) => ({ ...prev, isRevoked: true }));
      } else if (!isRevoked && state.isRevoked) {
        // Consent was re-granted
        setState((prev) => ({ ...prev, isRevoked: false }));
      }

      // Reset failure count on success
      setState((prev) => ({
        ...prev,
        failureCount: 0,
        lastCheckedAt: Date.now(),
      }));

      retryDelayRef.current = 1000; // Reset backoff
      return isRevoked;
    } catch (error) {
      console.error('[CONSENT] Revocation check failed:', error);

      setState((prev) => ({
        ...prev,
        failureCount: prev.failureCount + 1,
      }));

      // Stop polling if max retries exceeded
      if (state.failureCount >= maxRetries && !autoRecover) {
        stopPolling();
        return false;
      }

      return false;
    }
  }, [patientId, consentType, onRevoked, state.isRevoked, state.failureCount, maxRetries, autoRecover]);

  /**
   * Start polling for consent revocation
   */
  const startPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      return; // Already polling
    }

    // Initial check
    checkConsentStatus();

    // Set up polling
    pollIntervalRef.current = setInterval(async () => {
      // Exponential backoff on repeated failures
      const delay = Math.min(
        retryDelayRef.current * Math.pow(backoffMultiplier, Math.max(0, state.failureCount - 1)),
        pollIntervalMs * 5 // Max delay
      );

      // Only poll if enough time has passed
      if (state.lastCheckedAt && Date.now() - state.lastCheckedAt < delay) {
        return;
      }

      await checkConsentStatus();
    }, pollIntervalMs);

    setState((prev) => ({ ...prev, isConnected: true }));
  }, [checkConsentStatus, pollIntervalMs, state.lastCheckedAt, state.failureCount, backoffMultiplier]);

  /**
   * Stop polling
   */
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setState((prev) => ({ ...prev, isConnected: false }));
  }, []);

  /**
   * Setup WebSocket connection for real-time updates
   */
  const setupWebSocket = useCallback(() => {
    if (!useWebSocket) {
      return;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/v1/consent/ws`;

      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[CONSENT] WebSocket connected');
        setState((prev) => ({ ...prev, isConnected: true }));

        // Subscribe to consent updates
        ws.send(
          JSON.stringify({
            action: 'subscribe',
            patientId,
            consentType,
          })
        );

        retryDelayRef.current = 1000; // Reset backoff
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.action === 'consent_revoked') {
            console.warn('[CONSENT] Consent revoked via WebSocket');
            onRevoked();
            setState((prev) => ({ ...prev, isRevoked: true }));
          } else if (data.action === 'consent_granted') {
            setState((prev) => ({ ...prev, isRevoked: false }));
          }
        } catch (err) {
          console.error('[CONSENT] WebSocket message parse failed:', err);
        }
      };

      ws.onerror = (event) => {
        console.error('[CONSENT] WebSocket error:', event);
        setState((prev) => ({
          ...prev,
          failureCount: Math.min(prev.failureCount + 1, maxRetries),
        }));
      };

      ws.onclose = () => {
        console.warn('[CONSENT] WebSocket disconnected');
        setState((prev) => ({ ...prev, isConnected: false }));

        // Attempt reconnection if autoRecover enabled
        if (autoRecover && state.failureCount < maxRetries) {
          const delay = retryDelayRef.current * Math.pow(backoffMultiplier, state.failureCount);
          retryDelayRef.current = Math.min(delay, 30000); // Max 30 sec backoff

          setTimeout(() => {
            setupWebSocket();
          }, delay);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('[CONSENT] WebSocket setup failed:', error);
      // Fall back to polling
      startPolling();
    }
  }, [patientId, consentType, onRevoked, useWebSocket, autoRecover, state.failureCount, maxRetries, backoffMultiplier, startPolling]);

  /**
   * Close WebSocket
   */
  const closeWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  /**
   * Initialize monitoring
   */
  useEffect(() => {
    // Try WebSocket first, fall back to polling
    if (useWebSocket) {
      setupWebSocket();
    } else {
      startPolling();
    }

    return () => {
      stopPolling();
      closeWebSocket();
    };
  }, [useWebSocket, setupWebSocket, startPolling, stopPolling, closeWebSocket]);

  /**
   * Manual revocation check
   */
  const forceCheck = useCallback(async () => {
    return await checkConsentStatus();
  }, [checkConsentStatus]);

  return {
    isConnected: state.isConnected,
    isRevoked: state.isRevoked,
    lastCheckedAt: state.lastCheckedAt,
    failureCount: state.failureCount,
    forceCheck,
    startPolling,
    stopPolling,
  };
}

/**
 * Hook to handle data cleanup on consent revocation
 */
export function useConsentRevocationCleanup(
  patientId: string,
  consentType: string,
  onCleanup: () => void
) {
  const handleRevoked = useCallback(() => {
    console.log('[CONSENT] Cleaning up data after revocation');
    onCleanup();
  }, [onCleanup]);

  const revocation = useConsentRevocation(patientId, consentType, handleRevoked);

  return revocation;
}

export default useConsentRevocation;
