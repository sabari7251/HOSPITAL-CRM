/**
 * ConsentValidator Service Tests
 * Tests for consent verification on API endpoints
 */

import { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ConsentValidator, createConsentValidator } from '../ConsentValidator';

describe('ConsentValidator', () => {
  let mockApiClient: jest.Mocked<AxiosInstance>;
  let validator: ConsentValidator;

  beforeEach(() => {
    mockApiClient = {
      post: jest.fn(),
      get: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as any;

    validator = new ConsentValidator(mockApiClient, 30000);
  });

  describe('verifyConsent', () => {
    it('should verify consent successfully', async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      const result = await validator.verifyConsent('pat-123', 'data_access');

      expect(result.isConsented).toBe(true);
      expect(mockApiClient.post).toHaveBeenCalledWith('/api/v1/consent/verify', {
        patientId: 'pat-123',
        consentType: 'data_access',
      });
    });

    it('should return denied consent on error', async () => {
      mockApiClient.post.mockRejectedValueOnce(new Error('API error'));

      const result = await validator.verifyConsent('pat-123', 'data_access');

      expect(result.isConsented).toBe(false);
      expect(result.reason).toBe('Unable to verify consent');
    });

    it('should cache consent verification', async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      // First call
      const result1 = await validator.verifyConsent('pat-123', 'data_access');

      // Second call should use cache
      const result2 = await validator.verifyConsent('pat-123', 'data_access');

      expect(result1).toEqual(result2);
      expect(mockApiClient.post).toHaveBeenCalledTimes(1);
    });

    it('should invalidate cache after timeout', async () => {
      const validator2 = new ConsentValidator(mockApiClient, 100); // 100ms cache

      mockApiClient.post.mockResolvedValue({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      // First call
      await validator2.verifyConsent('pat-123', 'data_access');

      // Wait for cache to expire
      await new Promise((resolve) => setTimeout(resolve, 150));

      // Second call should fetch again
      await validator2.verifyConsent('pat-123', 'data_access');

      expect(mockApiClient.post).toHaveBeenCalledTimes(2);
    });
  });

  describe('interceptor creation', () => {
    it('should create interceptor that verifies consent', async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      const interceptor = validator.createInterceptor();
      const config: AxiosRequestConfig = {
        url: '/api/v1/patients/pat-123/records',
        method: 'GET',
        headers: {},
      };

      const result = await interceptor.request(config);

      expect(result.headers?.['X-Patient-Consent']).toBe('data_access');
      expect(result.headers?.['X-Consent-Verified']).toBe('true');
    });

    it('should throw error when consent not granted', async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          isConsented: false,
          consentType: 'data_access',
          patientId: 'pat-123',
          reason: 'Consent not granted',
        },
      });

      const interceptor = validator.createInterceptor();
      const config: AxiosRequestConfig = {
        url: '/api/v1/patients/pat-123/records',
        method: 'GET',
      };

      await expect(interceptor.request(config)).rejects.toThrow();
    });

    it('should not verify consent for non-patient endpoints', async () => {
      const interceptor = validator.createInterceptor();
      const config: AxiosRequestConfig = {
        url: '/api/v1/departments',
        method: 'GET',
      };

      const result = await interceptor.request(config);

      expect(result).toEqual(config);
      expect(mockApiClient.post).not.toHaveBeenCalled();
    });
  });

  describe('endpoint pattern matching', () => {
    it('should match patient records endpoint', () => {
      const requirement = validator.getRequirement('/api/v1/patients/pat-123/records');
      expect(requirement).toBeDefined();
      expect(requirement?.consentType).toBe('data_access');
    });

    it('should match patient data endpoint', () => {
      const requirement = validator.getRequirement('/api/v1/patients/pat-123/data');
      expect(requirement).toBeDefined();
    });

    it('should match prescriptions endpoint', () => {
      const requirement = validator.getRequirement('/api/v1/patients/pat-123/prescriptions');
      expect(requirement).toBeDefined();
    });

    it('should match data sharing endpoint', () => {
      const requirement = validator.getRequirement('/api/v1/patients/pat-123/share');
      expect(requirement?.consentType).toBe('data_share');
    });

    it('should not match non-patient endpoints', () => {
      const requirement = validator.getRequirement('/api/v1/departments');
      expect(requirement).toBeNull();
    });
  });

  describe('cache management', () => {
    it('should clear all cache', async () => {
      mockApiClient.post.mockResolvedValue({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      await validator.verifyConsent('pat-123', 'data_access');
      await validator.verifyConsent('pat-456', 'data_access');

      validator.clearCache();

      const status = validator.getCacheStatus();
      expect(status.size).toBe(0);
    });

    it('should clear specific cache entry', async () => {
      mockApiClient.post.mockResolvedValue({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      await validator.verifyConsent('pat-123', 'data_access');
      await validator.verifyConsent('pat-456', 'data_access');

      validator.clearCacheEntry('pat-123', 'data_access');

      const status = validator.getCacheStatus();
      expect(status.entries).toContain('pat-456:data_access');
      expect(status.entries).not.toContain('pat-123:data_access');
    });

    it('should get cache status', async () => {
      mockApiClient.post.mockResolvedValue({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      await validator.verifyConsent('pat-123', 'data_access');

      const status = validator.getCacheStatus();
      expect(status.size).toBe(1);
      expect(status.entries).toContain('pat-123:data_access');
    });
  });

  describe('patient ID extraction', () => {
    it('should extract patient ID from URL', () => {
      const requirement = validator.getRequirement('/api/v1/patients/pat-abc123/records');
      expect(requirement).toBeDefined();
    });

    it('should handle malformed URLs gracefully', () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'unknown',
        },
      });

      const interceptor = validator.createInterceptor();
      const config: AxiosRequestConfig = {
        url: '/api/v1/invalid/url',
        method: 'GET',
      };

      // Should pass through for non-patient URLs
      expect(interceptor.request(config)).resolves.toBeDefined();
    });
  });

  describe('custom consent requirements', () => {
    it('should add custom consent requirement', () => {
      const customReq = {
        endpoint: '/api/v1/custom/patient/.+/data',
        consentType: 'research' as const,
        description: 'Custom research data',
      };

      ConsentValidator.addConsentRequirement(customReq);

      const requirement = validator.getRequirement('/api/v1/custom/patient/pat-123/data');
      expect(requirement?.consentType).toBe('research');
    });

    it('should get all consent requirements', () => {
      const requirements = ConsentValidator.getConsentRequirements();
      expect(requirements.length).toBeGreaterThan(0);
      expect(requirements[0]).toHaveProperty('endpoint');
      expect(requirements[0]).toHaveProperty('consentType');
    });
  });

  describe('factory function', () => {
    it('should create ConsentValidator instance', () => {
      const instance = createConsentValidator(mockApiClient, 60000);
      expect(instance).toBeInstanceOf(ConsentValidator);
    });

    it('should use default cache duration', () => {
      const instance = createConsentValidator(mockApiClient);
      expect(instance).toBeInstanceOf(ConsentValidator);
    });
  });

  describe('error handling', () => {
    it('should handle HTTP errors', async () => {
      mockApiClient.post.mockRejectedValueOnce({
        response: {
          status: 403,
          data: { error: 'Access denied' },
        },
      });

      const result = await validator.verifyConsent('pat-123', 'data_access');
      expect(result.isConsented).toBe(false);
    });

    it('should handle timeout errors', async () => {
      mockApiClient.post.mockRejectedValueOnce({
        code: 'ECONNABORTED',
        message: 'timeout of 5000ms exceeded',
      });

      const result = await validator.verifyConsent('pat-123', 'data_access');
      expect(result.isConsented).toBe(false);
    });

    it('should fail safely for interceptor', async () => {
      mockApiClient.post.mockRejectedValueOnce(new Error('Network error'));

      const interceptor = validator.createInterceptor();
      const config: AxiosRequestConfig = {
        url: '/api/v1/patients/pat-123/records',
        method: 'GET',
      };

      await expect(interceptor.request(config)).rejects.toThrow();
    });
  });

  describe('edge cases', () => {
    it('should handle empty patient ID', async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          isConsented: false,
          consentType: 'data_access',
          patientId: '',
          reason: 'Invalid patient ID',
        },
      });

      const result = await validator.verifyConsent('', 'data_access');
      expect(result.reason).toBe('Invalid patient ID');
    });

    it('should handle different consent types', async () => {
      const types = ['data_access', 'data_share', 'treatment', 'payment', 'research'];

      for (const type of types) {
        mockApiClient.post.mockResolvedValueOnce({
          data: {
            isConsented: true,
            consentType: type,
            patientId: 'pat-123',
          },
        });

        const result = await validator.verifyConsent('pat-123', type as any);
        expect(result.consentType).toBe(type);
      }
    });

    it('should handle concurrent verifications', async () => {
      mockApiClient.post.mockResolvedValue({
        data: {
          isConsented: true,
          consentType: 'data_access',
          patientId: 'pat-123',
        },
      });

      const promises = Array(5)
        .fill(null)
        .map(() => validator.verifyConsent('pat-123', 'data_access'));

      const results = await Promise.all(promises);
      expect(results).toHaveLength(5);
      expect(results.every((r) => r.isConsented === true)).toBe(true);

      // Should only call API once due to caching
      expect(mockApiClient.post).toHaveBeenCalledTimes(1);
    });
  });
});
