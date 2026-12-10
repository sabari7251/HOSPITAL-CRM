/**
 * Consent Validator Service
 * Server-side consent verification for API endpoints
 * Intercepts requests to patient/medical endpoints and verifies consent
 *
 * COMPLIANCE:
 * - HIPAA 164.304 - Patient authorization
 * - GDPR Articles 6, 7 - Explicit consent
 * - ABDM - Consent gateway integration
 * - India DCR - Patient consent tracking
 */

import { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { auditConsentAction } from '../../../host-config/src/security/auditLogMasking';

export interface ConsentRequirement {
  endpoint: string; // Regex pattern for endpoint
  consentType: 'data_access' | 'data_share' | 'treatment' | 'payment' | 'research';
  description: string;
}

export interface ConsentVerificationResult {
  isConsented: boolean;
  consentType: string;
  patientId: string;
  reason?: string;
  expiresAt?: string;
}

// Endpoints requiring consent
const CONSENT_REQUIRED_ENDPOINTS: ConsentRequirement[] = [
  {
    endpoint: '/api/v1/patients/.+/records',
    consentType: 'data_access',
    description: 'Patient medical records access',
  },
  {
    endpoint: '/api/v1/patients/.+/data',
    consentType: 'data_access',
    description: 'Patient data access',
  },
  {
    endpoint: '/api/v1/patients/.+/prescriptions',
    consentType: 'data_access',
    description: 'Patient prescription data',
  },
  {
    endpoint: '/api/v1/patients/.+/observations',
    consentType: 'data_access',
    description: 'Patient medical observations',
  },
  {
    endpoint: '/api/v1/patients/.+/share',
    consentType: 'data_share',
    description: 'Patient data sharing',
  },
  {
    endpoint: '/api/v1/patients/.+/treatment',
    consentType: 'treatment',
    description: 'Patient treatment data',
  },
];

/**
 * Consent Validator Service
 */
export class ConsentValidator {
  private apiClient: AxiosInstance;
  private consentCache: Map<string, ConsentVerificationResult> = new Map();
  private cacheDurationMs: number = 30000; // 30 seconds

  constructor(apiClient: AxiosInstance, cacheDurationMs: number = 30000) {
    this.apiClient = apiClient;
    this.cacheDurationMs = cacheDurationMs;
  }

  /**
   * Extract patient ID from URL
   */
  private extractPatientId(url: string): string | null {
    const match = url.match(/\/patients\/([^/]+)/);
    return match ? match[1] : null;
  }

  /**
   * Get consent requirement for endpoint
   */
  private getConsentRequirement(url: string): ConsentRequirement | null {
    return CONSENT_REQUIRED_ENDPOINTS.find((req) => new RegExp(req.endpoint).test(url)) || null;
  }

  /**
   * Generate cache key
   */
  private getCacheKey(patientId: string, consentType: string): string {
    return `${patientId}:${consentType}`;
  }

  /**
   * Check if cache is valid
   */
  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheDurationMs;
  }

  /**
   * Verify consent with backend
   */
  async verifyConsent(
    patientId: string,
    consentType: string
  ): Promise<ConsentVerificationResult> {
    const cacheKey = this.getCacheKey(patientId, consentType);

    // Check cache
    const cached = this.consentCache.get(cacheKey);
    if (cached) {
      const cacheTimestamp = (cached as any).timestamp;
      if (this.isCacheValid(cacheTimestamp)) {
        return cached;
      }
    }

    try {
      const response = await this.apiClient.post<ConsentVerificationResult>(
        '/api/v1/consent/verify',
        {
          patientId,
          consentType,
        }
      );

      const result: ConsentVerificationResult = {
        ...response.data,
        timestamp: Date.now(),
      } as any;

      // Cache result
      this.consentCache.set(cacheKey, result);

      // Audit
      auditConsentAction(patientId, 'verified', consentType);

      return result;
    } catch (error) {
      console.error('[CONSENT] Verification failed:', error);

      // Deny access on error (fail-safe)
      return {
        isConsented: false,
        consentType,
        patientId,
        reason: 'Unable to verify consent',
      };
    }
  }

  /**
   * Create consent verification interceptor
   */
  createInterceptor() {
    return {
      request: async (config: AxiosRequestConfig) => {
        const url = config.url || '';
        const requirement = this.getConsentRequirement(url);

        if (!requirement) {
          // No consent required for this endpoint
          return config;
        }

        const patientId = this.extractPatientId(url);
        if (!patientId) {
          // Cannot extract patient ID, deny access
          throw new Error('Cannot determine patient ID for consent verification');
        }

        try {
          const result = await this.verifyConsent(patientId, requirement.consentType);

          if (!result.isConsented) {
            // Audit denial
            auditConsentAction(patientId, 'verified', requirement.consentType);

            throw new Error(
              `Consent required for ${requirement.description}. Reason: ${result.reason || 'Not granted'}`
            );
          }

          // Add consent info to request headers
          config.headers = config.headers || {};
          (config.headers as any)['X-Patient-Consent'] = requirement.consentType;
          (config.headers as any)['X-Consent-Verified'] = 'true';

          return config;
        } catch (error) {
          throw error;
        }
      },

      response: (response: AxiosResponse) => {
        // No special response handling needed
        return response;
      },

      error: (error: any) => {
        // Handle consent-related errors
        if (error.response?.status === 403) {
          console.error('[CONSENT] Access denied - consent verification failed');
        }
        return Promise.reject(error);
      },
    };
  }

  /**
   * Check if endpoint requires consent
   */
  requiresConsent(url: string): boolean {
    return this.getConsentRequirement(url) !== null;
  }

  /**
   * Get consent requirement for endpoint
   */
  getRequirement(url: string): ConsentRequirement | null {
    return this.getConsentRequirement(url);
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.consentCache.clear();
  }

  /**
   * Clear specific cache entry
   */
  clearCacheEntry(patientId: string, consentType: string): void {
    const cacheKey = this.getCacheKey(patientId, consentType);
    this.consentCache.delete(cacheKey);
  }

  /**
   * Get cache status
   */
  getCacheStatus(): { size: number; entries: string[] } {
    return {
      size: this.consentCache.size,
      entries: Array.from(this.consentCache.keys()),
    };
  }

  /**
   * Add custom consent requirement
   */
  static addConsentRequirement(requirement: ConsentRequirement): void {
    CONSENT_REQUIRED_ENDPOINTS.push(requirement);
  }

  /**
   * Get all consent requirements
   */
  static getConsentRequirements(): ConsentRequirement[] {
    return [...CONSENT_REQUIRED_ENDPOINTS];
  }
}

/**
 * Create consent validator instance
 */
export function createConsentValidator(
  apiClient: AxiosInstance,
  cacheDurationMs?: number
): ConsentValidator {
  return new ConsentValidator(apiClient, cacheDurationMs);
}

export default ConsentValidator;
