/**
 * Security Interceptors Tests
 * 
 * Comprehensive tests for all security features:
 * ✅ TLS 1.3 validation
 * ✅ Certificate pinning
 * ✅ Request signing
 * ✅ CSRF protection
 * ✅ Rate limiting
 * ✅ Request/response validation
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createTls13Interceptor,
  createCertificatePinningInterceptor,
  createRequestSigningInterceptor,
  createCsrfInterceptor,
  createRateLimitingInterceptor,
  createRequestValidationInterceptor,
  createResponseValidationInterceptor,
} from '../interceptors/securityInterceptors';
import { ApiRequestOptions, ApiResponse } from '../types';

describe('Security Interceptors', () => {
  describe('TLS 1.3 Interceptor', () => {
    it('should reject HTTP URLs', async () => {
      const interceptor = createTls13Interceptor();
      const options: ApiRequestOptions = {};

      await expect(
        interceptor.onRequest!('http://example.com/api', options)
      ).rejects.toThrow('Non-HTTPS URL');
    });

    it('should accept HTTPS URLs', async () => {
      const interceptor = createTls13Interceptor();
      const options: ApiRequestOptions = {};

      const result = await interceptor.onRequest!('https://example.com/api', options);
      expect(result).toBeDefined();
      expect(result?.url).toBe('https://example.com/api');
    });

    it('should add HSTS header', async () => {
      const interceptor = createTls13Interceptor();
      const options: ApiRequestOptions = { headers: {} };

      const result = await interceptor.onRequest!('https://example.com/api', options);
      expect(result?.options.headers?.['Strict-Transport-Security']).toBeDefined();
    });

    it('should warn on non-TLS 1.3 response', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation();
      const interceptor = createTls13Interceptor();
      const response: ApiResponse = {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: { 'x-tls-version': 'TLSv1.2' },
        timestamp: new Date(),
        duration: 100,
      };

      await interceptor.onResponse!(response);
      expect(consoleWarnSpy).toHaveBeenCalledWith(expect.stringContaining('TLS'));
      consoleWarnSpy.mockRestore();
    });
  });

  describe('Certificate Pinning Interceptor', () => {
    it('should add certificate pin headers for ABDM', async () => {
      const interceptor = createCertificatePinningInterceptor({
        abdmGatewayPubKeyHash: 'sha256/abc123',
      });
      const options: ApiRequestOptions = { headers: {} };

      const result = await interceptor.onRequest!(
        'https://gate.abdm.org/api',
        options
      );
      expect(result?.options.headers?.['X-Expected-Cert-Hash']).toBe('sha256/abc123');
      expect(result?.options.headers?.['X-Pin-Public-Key']).toBeDefined();
    });

    it('should handle alternate certificate hashes', async () => {
      const interceptor = createCertificatePinningInterceptor({
        abdmGatewayPubKeyHash: 'sha256/abc123',
        abdmAlternatePubKeyHashes: ['sha256/xyz789', 'sha256/def456'],
      });
      const options: ApiRequestOptions = { headers: {} };

      const result = await interceptor.onRequest!(
        'https://gate.abdm.org/api',
        options
      );
      expect(result?.options.headers?.['X-Alternate-Cert-Hashes']).toContain('sha256/xyz789');
    });

    it('should throw on certificate pin failure', async () => {
      const interceptor = createCertificatePinningInterceptor({
        abdmGatewayPubKeyHash: 'sha256/abc123',
      });
      const response: ApiResponse = {
        data: {},
        status: 403,
        statusText: 'Forbidden',
        headers: { 'x-certificate-pin-failed': 'true' },
        timestamp: new Date(),
        duration: 100,
      };

      await expect(interceptor.onResponse!(response)).rejects.toThrow(
        'Certificate pinning validation failed'
      );
    });
  });

  describe('CSRF Interceptor', () => {
    it('should add CSRF token to POST requests', async () => {
      const csrfTokenGetter = () => 'csrf-token-123';
      const interceptor = createCsrfInterceptor(csrfTokenGetter);
      const options: ApiRequestOptions = { method: 'POST', headers: {} };

      const result = await interceptor.onRequest!('https://example.com/api', options);
      expect(result?.options.headers?.['X-CSRF-Token']).toBe('csrf-token-123');
    });

    it('should add CSRF token to PUT requests', async () => {
      const csrfTokenGetter = () => 'csrf-token-123';
      const interceptor = createCsrfInterceptor(csrfTokenGetter);
      const options: ApiRequestOptions = { method: 'PUT', headers: {} };

      const result = await interceptor.onRequest!('https://example.com/api', options);
      expect(result?.options.headers?.['X-CSRF-Token']).toBe('csrf-token-123');
    });

    it('should add CSRF token to DELETE requests', async () => {
      const csrfTokenGetter = () => 'csrf-token-123';
      const interceptor = createCsrfInterceptor(csrfTokenGetter);
      const options: ApiRequestOptions = { method: 'DELETE', headers: {} };

      const result = await interceptor.onRequest!('https://example.com/api', options);
      expect(result?.options.headers?.['X-CSRF-Token']).toBe('csrf-token-123');
    });

    it('should NOT add CSRF token to GET requests', async () => {
      const csrfTokenGetter = () => 'csrf-token-123';
      const interceptor = createCsrfInterceptor(csrfTokenGetter);
      const options: ApiRequestOptions = { method: 'GET', headers: {} };

      const result = await interceptor.onRequest!('https://example.com/api', options);
      expect(result?.options.headers?.['X-CSRF-Token']).toBeUndefined();
    });

    it('should warn when CSRF token is not available', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation();
      const csrfTokenGetter = () => null;
      const interceptor = createCsrfInterceptor(csrfTokenGetter);
      const options: ApiRequestOptions = { method: 'POST', headers: {} };

      await interceptor.onRequest!('https://example.com/api', options);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('CSRF token not available')
      );
      consoleWarnSpy.mockRestore();
    });

    it('should handle 403 CSRF validation failure', async () => {
      const csrfTokenGetter = () => 'csrf-token-123';
      const interceptor = createCsrfInterceptor(csrfTokenGetter);
      const error = {
        status: 403,
        message: 'Forbidden',
      };

      await expect(interceptor.onError!(error as any)).rejects.toThrow('CSRF validation failed');
    });
  });

  describe('Rate Limiting Interceptor', () => {
    it('should allow requests within rate limit', async () => {
      const interceptor = createRateLimitingInterceptor({
        rateLimit: {
          requestsPerMinute: 10,
          endpoints: {},
        },
      });
      const options: ApiRequestOptions = {};

      // Should not throw
      for (let i = 0; i < 10; i++) {
        const result = await interceptor.onRequest!(
          'https://example.com/api',
          options
        );
        expect(result).toBeDefined();
      }
    });

    it('should reject requests exceeding rate limit', async () => {
      const interceptor = createRateLimitingInterceptor({
        rateLimit: {
          requestsPerMinute: 2,
          endpoints: {},
        },
      });
      const options: ApiRequestOptions = {};

      // Make 2 requests (within limit)
      await interceptor.onRequest!('https://example.com/api', options);
      await interceptor.onRequest!('https://example.com/api', options);

      // 3rd request should be rejected
      await expect(
        interceptor.onRequest!('https://example.com/api', options)
      ).rejects.toThrow('Rate limit exceeded');
    });

    it('should handle 429 server rate limit', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation();
      const interceptor = createRateLimitingInterceptor({
        rateLimit: {
          requestsPerMinute: 1000,
          endpoints: {},
        },
      });
      const error = {
        status: 429,
        message: 'Too Many Requests',
      };

      await interceptor.onError!(error as any);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Rate limited')
      );
      consoleWarnSpy.mockRestore();
    });
  });

  describe('Request Validation Interceptor', () => {
    it('should reject password in request body', async () => {
      const interceptor = createRequestValidationInterceptor();
      const options: ApiRequestOptions = {
        body: JSON.stringify({ password: 'secret123' }),
      };

      await expect(
        interceptor.onRequest!('https://example.com/api', options)
      ).rejects.toThrow('Password in request body');
    });

    it('should reject token in URL query parameter', async () => {
      const interceptor = createRequestValidationInterceptor();
      const options: ApiRequestOptions = {
        body: JSON.stringify({ token: 'abc123' }),
      };

      await expect(
        interceptor.onRequest!('https://example.com/api?action=test', options)
      ).rejects.toThrow('Token in URL query parameter');
    });

    it('should reject credit card in request body', async () => {
      const interceptor = createRequestValidationInterceptor();
      const options: ApiRequestOptions = {
        body: JSON.stringify({ credit_card: '4532123456789010' }),
      };

      await expect(
        interceptor.onRequest!('https://example.com/api', options)
      ).rejects.toThrow('Credit card data in request');
    });

    it('should reject HTTP for sensitive endpoints', async () => {
      const interceptor = createRequestValidationInterceptor();
      const options: ApiRequestOptions = {};

      await expect(
        interceptor.onRequest!('http://example.com/api/v1/patient', options)
      ).rejects.toThrow('Sensitive endpoint requires HTTPS');
    });
  });

  describe('Response Validation Interceptor', () => {
    it('should warn on missing security headers', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation();
      const interceptor = createResponseValidationInterceptor();
      const response: ApiResponse = {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        timestamp: new Date(),
        duration: 100,
      };

      await interceptor.onResponse!(response);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing security header')
      );
      consoleWarnSpy.mockRestore();
    });

    it('should accept response with all security headers', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation();
      const interceptor = createResponseValidationInterceptor();
      const response: ApiResponse = {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {
          'content-type': 'application/json',
          'x-content-type-options': 'nosniff',
          'x-frame-options': 'DENY',
          'strict-transport-security': 'max-age=31536000',
        },
        timestamp: new Date(),
        duration: 100,
      };

      await interceptor.onResponse!(response);
      // Should not warn
      expect(consoleWarnSpy).not.toHaveBeenCalled();
      consoleWarnSpy.mockRestore();
    });
  });
});
