/**
 * Error Sanitizer Tests
 * Tests for error message masking and sanitization
 */

import {
  sanitizeError,
  sanitizeErrorObject,
  sanitizeHttpError,
  initErrorSanitization,
  updateErrorSanitizationConfig,
  getErrorSanitizationConfig,
  getSecureErrorLog,
  clearSecureErrorLog,
  withErrorSanitization,
  withErrorSanitizationSync,
} from '../errorSanitizer';

describe('errorSanitizer', () => {
  beforeEach(() => {
    clearSecureErrorLog();
    initErrorSanitization({ maskPii: true, genericMessage: false, logOriginal: true });
  });

  describe('sanitizeError', () => {
    it('should sanitize string errors', () => {
      const error = 'Error: User john@example.com not found';
      const result = sanitizeError(error);
      expect(result).not.toContain('john@');
    });

    it('should sanitize Error objects', () => {
      const error = new Error('Patient 123-45-6789 access denied');
      const result = sanitizeError(error);
      expect(result).not.toContain('123-45-6789');
    });

    it('should sanitize objects with message property', () => {
      const error = { message: 'Email user@example.com is invalid' };
      const result = sanitizeError(error);
      expect(result).not.toContain('user@');
    });

    it('should show generic message in production mode', () => {
      initErrorSanitization({ genericMessage: true });
      const error = new Error('Database connection failed');
      const result = sanitizeError(error);
      expect(result).toBe('Server error. Please try again later.');
    });

    it('should handle null/undefined', () => {
      expect(sanitizeError(null)).toBe('An error occurred. Please try again.');
      expect(sanitizeError(undefined)).toBe('An error occurred. Please try again.');
    });

    it('should remove paths from error messages', () => {
      const error = '/home/user/app/src/file.ts failed at line 42';
      const result = sanitizeError(error);
      expect(result).not.toContain('/home/user');
    });

    it('should remove URLs from error messages', () => {
      const error = 'Failed to reach https://api.example.com/data';
      const result = sanitizeError(error);
      expect(result).not.toContain('https://api.example.com');
    });

    it('should log original error to secure log', () => {
      const error = new Error('Original error message');
      sanitizeError(error);
      const log = getSecureErrorLog();
      expect(log.length).toBeGreaterThan(0);
      expect(log[0].error.message).toBe('Original error message');
    });
  });

  describe('sanitizeErrorObject', () => {
    it('should sanitize error objects', () => {
      const error = {
        message: 'User user@example.com not found',
        code: 'NOT_FOUND',
        status: 404,
      };

      const result = sanitizeErrorObject(error);
      expect(result.message).not.toContain('user@');
      expect(result.code).toBe('NOT_FOUND');
      expect(result.status).toBe(404);
    });

    it('should remove sensitive fields', () => {
      const error = {
        message: 'Auth failed',
        password: 'secret123',
        apiKey: 'sk-12345',
        token: 'abc123',
      };

      const result = sanitizeErrorObject(error);
      expect(result.password).toBeUndefined();
      expect(result.apiKey).toBeUndefined();
      expect(result.token).toBeUndefined();
    });

    it('should only include allowed fields', () => {
      initErrorSanitization({ allowedFields: ['message', 'code'] });
      const error = {
        message: 'Error message',
        code: 'ERR_001',
        details: 'sensitive details',
        stack: 'stack trace',
      };

      const result = sanitizeErrorObject(error);
      expect(result.message).toBeDefined();
      expect(result.code).toBeDefined();
      expect(result.details).toBeUndefined();
      expect(result.stack).toBeUndefined();
    });

    it('should recursively sanitize nested objects', () => {
      const error = {
        message: 'Error',
        nested: {
          email: 'user@example.com',
          details: {
            phone: '123-456-7890',
          },
        },
      };

      const result = sanitizeErrorObject(error);
      expect(result.nested.email).not.toContain('user@');
      expect(result.nested.details.phone).toContain('7890');
    });
  });

  describe('sanitizeHttpError', () => {
    it('should sanitize HTTP errors with status 400', () => {
      const result = sanitizeHttpError(400, { message: 'Invalid user@example.com' });
      expect(result).not.toContain('user@');
    });

    it('should show generic message for 401 Unauthorized', () => {
      initErrorSanitization({ genericMessage: true });
      const result = sanitizeHttpError(401, {});
      expect(result).toBe('Authentication failed. Please log in again.');
    });

    it('should show generic message for 403 Forbidden', () => {
      initErrorSanitization({ genericMessage: true });
      const result = sanitizeHttpError(403, {});
      expect(result).toBe('You do not have permission to access this resource.');
    });

    it('should show generic message for 404 Not Found', () => {
      initErrorSanitization({ genericMessage: true });
      const result = sanitizeHttpError(404, {});
      expect(result).toBe('The requested resource was not found.');
    });

    it('should show generic message for 500 Server Error', () => {
      initErrorSanitization({ genericMessage: true });
      const result = sanitizeHttpError(500, {});
      expect(result).toBe('Server error. Please try again later.');
    });

    it('should handle rate limiting (429)', () => {
      initErrorSanitization({ genericMessage: true });
      const result = sanitizeHttpError(429, {});
      expect(result).toBe('Too many requests. Please wait and try again.');
    });
  });

  describe('Configuration', () => {
    it('should initialize with custom config', () => {
      initErrorSanitization({ maskPii: false, genericMessage: true });
      const config = getErrorSanitizationConfig();
      expect(config.maskPii).toBe(false);
      expect(config.genericMessage).toBe(true);
    });

    it('should update config', () => {
      updateErrorSanitizationConfig({ maskPii: false });
      const config = getErrorSanitizationConfig();
      expect(config.maskPii).toBe(false);
    });
  });

  describe('Secure Error Log', () => {
    it('should maintain secure error log', () => {
      sanitizeError(new Error('Error 1'));
      sanitizeError(new Error('Error 2'));
      const log = getSecureErrorLog();
      expect(log.length).toBe(2);
    });

    it('should keep only last 100 errors', () => {
      for (let i = 0; i < 150; i++) {
        sanitizeError(new Error(`Error ${i}`));
      }
      const log = getSecureErrorLog();
      expect(log.length).toBeLessThanOrEqual(100);
    });

    it('should clear error log', () => {
      sanitizeError(new Error('Error'));
      clearSecureErrorLog();
      expect(getSecureErrorLog().length).toBe(0);
    });
  });

  describe('Async Error Wrapper', () => {
    it('should catch and sanitize async errors', async () => {
      const fn = async () => {
        throw new Error('User user@example.com not found');
      };

      try {
        await withErrorSanitization(fn);
      } catch (error: any) {
        expect(error.message).not.toContain('user@');
      }
    });

    it('should return successful results', async () => {
      const fn = async () => 'success';
      const result = await withErrorSanitization(fn);
      expect(result).toBe('success');
    });
  });

  describe('Sync Error Wrapper', () => {
    it('should catch and sanitize sync errors', () => {
      const fn = () => {
        throw new Error('Patient 123-45-6789 not found');
      };

      try {
        withErrorSanitizationSync(fn);
      } catch (error: any) {
        expect(error.message).not.toContain('123-45');
      }
    });

    it('should return successful results', () => {
      const fn = () => 'success';
      const result = withErrorSanitizationSync(fn);
      expect(result).toBe('success');
    });
  });

  describe('Edge Cases', () => {
    it('should handle errors with no message', () => {
      const result = sanitizeError({});
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });

    it('should handle deeply nested errors', () => {
      const error = {
        message: 'Error',
        nested: {
          error: {
            message: 'Nested email@example.com',
          },
        },
      };

      const result = sanitizeErrorObject(error);
      expect(JSON.stringify(result)).not.toContain('email@');
    });

    it('should handle circular error references gracefully', () => {
      const error: any = { message: 'Error' };
      error.self = error;

      const result = sanitizeError(error);
      expect(result).toBeDefined();
    });
  });

  describe('PII Detection in Errors', () => {
    it('should detect and mask emails', () => {
      const result = sanitizeError('Failed for user@example.com');
      expect(result).not.toContain('user@');
    });

    it('should detect and mask phone numbers', () => {
      const result = sanitizeError('Contact 123-456-7890 failed');
      expect(result).not.toContain('123-456');
    });

    it('should detect and mask SSN', () => {
      const result = sanitizeError('SSN 123-45-6789 invalid');
      expect(result).not.toContain('123-45-6789');
    });
  });
});
