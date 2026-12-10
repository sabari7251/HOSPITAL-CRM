/**
 * useConsent Hook
 * Manages patient consent verification and tracking
 * Ensures HIPAA/GDPR compliance by verifying consent before data access
 *
 * COMPLIANCE:
 * - HIPAA 164.304 - Patient authorization required for data access
 * - GDPR Articles 6, 7 - Explicit consent requirement
 * - ABDM - Consent verification for patient data access
 * - India DCR - Patient consent tracking
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { auditConsentAction } from '../security/auditLogMasking';

export interface ConsentVerificationRequest {
  patientId: string;
  consentType: 'data_access' | 'data_share' | 'treatment' | 'payment' | 'research';
  dataTypes?: string[];
  recipientId?: string; // Who is receiving the data
}

export interface ConsentStatus {
  patientId: string;
  consentType: string;
  isConsented: boolean;
  grantedAt?: string;
  expiresAt?: string;
  lastVerifiedAt?: string;
  dataTypes?: string[];
  recipientId?: string;
}

export interface UseConsentOptions {
  autoVerify?: boolean;
  refetchIntervalMs?: number; // Poll interval for consent changes (default: 60000 = 1 min)
  cacheTimeMs?: number; // Cache consent for N ms (default: 30000 = 30 sec)
  onConsentDenied?: (reason?: string) => void;
  onConsentExpired?: () => void;
  onConsentRevoked?: () => void;
  enableAuditLogging?: boolean;
}

interface ConsentCache {
  status: ConsentStatus;
  timestamp: number;
}

// Global consent cache to avoid duplicate verifications
const consentCache = new Map<string, ConsentCache>();

/**
 * useConsent Hook - Verify patient consent before data access
 * @param patientId - Patient ID
 * @param consentType - Type of consent needed
 * @param options - Configuration options
 * @returns Consent status and verification functions
 */
export function useConsent(
  patientId: string,
  consentType: string = 'data_access',
  options: UseConsentOptions = {}
) {
  const {
    autoVerify = true,
    refetchIntervalMs = 60000,
    cacheTimeMs = 30000,
    onConsentDenied,
    onConsentExpired,
    onConsentRevoked,
    enableAuditLogging = true,
  } = options;

  const [consentStatus, setConsentStatus] = useState<ConsentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastVerifyTimeRef = useRef<number>(0);

  /**
   * Generate cache key
   */
  const getCacheKey = useCallback((id: string, type: string): string => {
    return `${id}:${type}`;
  }, []);

  /**
   * Check if cache is still valid
   */
  const isCacheValid = useCallback(
    (cacheEntry: ConsentCache): boolean => {
      return Date.now() - cacheEntry.timestamp < cacheTimeMs;
    },
    [cacheTimeMs]
  );

  /**
   * Verify consent with backend
   */
  const verifyConsent = useCallback(
    async (request: ConsentVerificationRequest) => {
      const cacheKey = getCacheKey(request.patientId, request.consentType);

      // Check cache first
      const cached = consentCache.get(cacheKey);
      if (cached && isCacheValid(cached)) {
        setConsentStatus(cached.status);
        return cached.status;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/v1/consent/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`Consent verification failed: ${response.status}`);
        }

        const data: ConsentStatus = await response.json();

        // Update cache
        consentCache.set(cacheKey, {
          status: data,
          timestamp: Date.now(),
        });

        setConsentStatus(data);

        // Audit logging
        if (enableAuditLogging) {
          auditConsentAction(
            request.patientId,
            'verified',
            request.consentType
          );
        }

        // Handle consent states
        if (!data.isConsented && onConsentDenied) {
          onConsentDenied();
        }

        if (data.expiresAt && new Date(data.expiresAt) < new Date() && onConsentExpired) {
          onConsentExpired();
        }

        return data;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        console.error('[CONSENT] Verification failed:', errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
        lastVerifyTimeRef.current = Date.now();
      }
    },
    [getCacheKey, isCacheValid, enableAuditLogging, onConsentDenied, onConsentExpired]
  );

  /**
   * Grant consent
   */
  const grantConsent = useCallback(
    async (request: ConsentVerificationRequest) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/v1/consent/grant', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...request,
            grantedAt: new Date().toISOString(),
          }),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`Grant consent failed: ${response.status}`);
        }

        const data: ConsentStatus = await response.json();

        // Clear cache and update
        const cacheKey = getCacheKey(request.patientId, request.consentType);
        consentCache.delete(cacheKey);

        setConsentStatus(data);

        if (enableAuditLogging) {
          auditConsentAction(
            request.patientId,
            'granted',
            request.consentType
          );
        }

        return data;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [getCacheKey, enableAuditLogging]
  );

  /**
   * Revoke consent
   */
  const revokeConsent = useCallback(
    async (request: ConsentVerificationRequest) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/v1/consent/revoke', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...request,
            revokedAt: new Date().toISOString(),
          }),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`Revoke consent failed: ${response.status}`);
        }

        // Clear cache
        const cacheKey = getCacheKey(request.patientId, request.consentType);
        consentCache.delete(cacheKey);

        setConsentStatus(null);

        if (enableAuditLogging) {
          auditConsentAction(
            request.patientId,
            'revoked',
            request.consentType
          );
        }

        if (onConsentRevoked) {
          onConsentRevoked();
        }

        return true;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [getCacheKey, enableAuditLogging, onConsentRevoked]
  );

  /**
   * Check if consent is needed (i.e., not yet granted)
   */
  const isConsentNeeded = (): boolean => {
    return !consentStatus || !consentStatus.isConsented;
  };

  /**
   * Check if consent is expired
   */
  const isConsentExpired = (): boolean => {
    if (!consentStatus?.expiresAt) {
      return false;
    }
    return new Date(consentStatus.expiresAt) < new Date();
  };

  /**
   * Check if consent can be accessed
   */
  const canAccessData = (): boolean => {
    return consentStatus?.isConsented === true && !isConsentExpired();
  };

  /**
   * Start polling for consent changes
   */
  const startPolling = useCallback(
    (request: ConsentVerificationRequest) => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }

      // Initial verification
      verifyConsent(request);

      // Poll for changes
      pollIntervalRef.current = setInterval(() => {
        verifyConsent(request);
      }, refetchIntervalMs);
    },
    [verifyConsent, refetchIntervalMs]
  );

  /**
   * Stop polling
   */
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  /**
   * Auto-verify consent on mount
   */
  useEffect(() => {
    if (autoVerify && patientId && consentType) {
      verifyConsent({
        patientId,
        consentType,
      });
    }
  }, [autoVerify, patientId, consentType, verifyConsent]);

  return {
    // State
    consentStatus,
    isLoading,
    error,

    // Checks
    isConsentNeeded,
    isConsentExpired,
    canAccessData,

    // Actions
    verifyConsent,
    grantConsent,
    revokeConsent,
    startPolling,
    stopPolling,

    // Utilities
    clearCache: () => consentCache.clear(),
  };
}

/**
 * Hook wrapper for patient data access with consent check
 */
export function useConsentedData<T>(
  patientId: string,
  fetchFn: () => Promise<T>,
  consentType: string = 'data_access'
) {
  const { canAccessData, isLoading: consentLoading, verifyConsent } = useConsent(
    patientId,
    consentType
  );

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    // Verify consent first
    await verifyConsent({ patientId, consentType });

    if (!canAccessData()) {
      setError('Consent not granted for this action');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [patientId, consentType, verifyConsent, canAccessData, fetchFn]);

  useEffect(() => {
    if (!consentLoading && patientId) {
      fetchData();
    }
  }, [patientId, consentLoading, fetchData]);

  return { data, isLoading: isLoading || consentLoading, error, refetch: fetchData };
}

export default useConsent;
