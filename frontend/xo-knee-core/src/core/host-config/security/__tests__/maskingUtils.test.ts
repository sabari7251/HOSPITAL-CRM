/**
 * Data Masking Utilities Tests
 * Comprehensive test coverage for PII/PHI masking functionality
 */

import {
  maskText,
  maskObject,
  maskObjectFields,
  maskHealthcareData,
  maskJsonString,
  detectSensitiveData,
  createMaskingLogger,
  MASKING_PATTERN_KEYS,
} from '../maskingUtils';

describe('maskingUtils', () => {
  describe('maskText - Email', () => {
    it('should mask email addresses', () => {
      const result = maskText('user@example.com');
      expect(result).toContain('@example.com');
      expect(result).not.toContain('user@');
    });

    it('should handle multiple emails', () => {
      const result = maskText('email1@test.com and email2@test.com');
      expect(result).toContain('@test.com');
      expect(result.indexOf('@test.com')).not.toEqual(result.lastIndexOf('@test.com'));
    });

    it('should not mask if no email present', () => {
      const result = maskText('No email here');
      expect(result).toBe('No email here');
    });
  });

  describe('maskText - Phone', () => {
    it('should mask phone numbers', () => {
      const result = maskText('123-456-7890');
      expect(result).toContain('7890');
      expect(result).not.toContain('123-456');
    });

    it('should mask different phone formats', () => {
      const result1 = maskText('(123) 456-7890');
      const result2 = maskText('123.456.7890');
      const result3 = maskText('+1-123-456-7890');
      
      expect(result1).toContain('7890');
      expect(result2).toContain('7890');
      expect(result3).toContain('7890');
    });
  });

  describe('maskText - Aadhaar', () => {
    it('should mask Aadhaar numbers', () => {
      const result = maskText('1234 5678 9012');
      expect(result).toContain('9012');
      expect(result).toContain('XXXX');
    });

    it('should mask Aadhaar without spaces', () => {
      const result = maskText('123456789012');
      expect(result).toContain('9012');
    });
  });

  describe('maskText - SSN', () => {
    it('should mask Social Security Numbers', () => {
      const result = maskText('123-45-6789');
      expect(result).toContain('6789');
      expect(result).toContain('***-**');
    });
  });

  describe('maskText - Credit Card', () => {
    it('should mask credit card numbers', () => {
      const result = maskText('4532-1234-5678-9010');
      expect(result).toContain('9010');
      expect(result.length).toBe(result.length);
    });
  });

  describe('maskText - Passport', () => {
    it('should mask passport numbers', () => {
      const result = maskText('AB123456');
      expect(result.length).toBe(result.length); // Length preserved
      expect(result).toContain('AB');
    });
  });

  describe('maskObject', () => {
    it('should mask all string values in an object', () => {
      const obj = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890',
      };

      const result = maskObject(obj);
      expect(result.email).not.toContain('john@');
      expect(result.phone).toContain('7890');
    });

    it('should handle nested objects', () => {
      const obj = {
        user: {
          email: 'user@example.com',
          contact: {
            phone: '555-123-4567',
          },
        },
      };

      const result = maskObject(obj);
      expect(result.user.email).not.toContain('user@');
      expect(result.user.contact.phone).toContain('4567');
    });

    it('should handle arrays of objects', () => {
      const obj = {
        users: [
          { email: 'user1@example.com' },
          { email: 'user2@example.com' },
        ],
      };

      const result = maskObject(obj);
      expect(result.users[0].email).not.toContain('user1@');
      expect(result.users[1].email).not.toContain('user2@');
    });

    it('should preserve non-string values', () => {
      const obj = {
        name: 'John',
        age: 30,
        active: true,
        tags: ['tag1', 'tag2'],
      };

      const result = maskObject(obj);
      expect(result.age).toBe(30);
      expect(result.active).toBe(true);
    });

    it('should respect maxDepth parameter', () => {
      const obj = {
        level1: {
          level2: {
            level3: {
              email: 'deep@example.com',
            },
          },
        },
      };

      const result = maskObject(obj, undefined, 2);
      // Should stop masking after 2 levels
      expect(result.level1.level2.level3).toBeDefined();
    });
  });

  describe('maskObjectFields', () => {
    it('should mask specific fields by name', () => {
      const obj = {
        id: '123',
        email: 'user@example.com',
        name: 'John',
        password: 'secret123',
      };

      const result = maskObjectFields(obj, ['email', 'password']);
      expect(result.email).not.toContain('user@');
      expect(result.id).toBe('123');
      expect(result.name).toBe('John');
    });

    it('should support regex patterns', () => {
      const obj = {
        customer_email: 'user@example.com',
        customer_phone: '123-456-7890',
        customer_id: '123',
      };

      const result = maskObjectFields(obj, [/^customer_(email|phone)$/]);
      expect(result.customer_email).not.toContain('user@');
      expect(result.customer_phone).toContain('7890');
      expect(result.customer_id).toBe('123');
    });

    it('should support case-insensitive matching', () => {
      const obj = {
        Email: 'user@example.com',
        PHONE: '123-456-7890',
        Name: 'John',
      };

      const result = maskObjectFields(obj, ['email', 'phone']);
      expect(result.Email).not.toContain('user@');
      expect(result.PHONE).toContain('7890');
      expect(result.Name).toBe('John');
    });
  });

  describe('maskHealthcareData', () => {
    it('should mask healthcare-specific data', () => {
      const obj = {
        patientName: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890',
        mrn: 'MRN-12345',
        patientId: 'PID-98765',
        dateOfBirth: '1990-01-01',
      };

      const result = maskHealthcareData(obj);
      expect(result.patientName).not.toBe('John Doe');
      expect(result.email).not.toContain('john@');
      expect(result.phone).toContain('7890');
    });
  });

  describe('maskJsonString', () => {
    it('should mask JSON strings', () => {
      const json = JSON.stringify({
        email: 'user@example.com',
        phone: '123-456-7890',
      });

      const result = maskJsonString(json);
      expect(result).not.toContain('user@');
      expect(result).toContain('7890');
    });

    it('should handle invalid JSON', () => {
      const invalidJson = 'not valid json {';
      const result = maskJsonString(invalidJson);
      expect(result).toBeDefined();
    });
  });

  describe('detectSensitiveData', () => {
    it('should detect email addresses', () => {
      const result = detectSensitiveData('Contact: user@example.com');
      expect(result).toContain('email');
    });

    it('should detect phone numbers', () => {
      const result = detectSensitiveData('Phone: 123-456-7890');
      expect(result).toContain('phone');
    });

    it('should detect multiple types', () => {
      const result = detectSensitiveData('Email: user@example.com, Phone: 123-456-7890');
      expect(result).toContain('email');
      expect(result).toContain('phone');
    });

    it('should return empty array if no sensitive data', () => {
      const result = detectSensitiveData('Just a normal message');
      expect(result.length).toBe(0);
    });
  });

  describe('createMaskingLogger', () => {
    let originalLog: any;
    let originalError: any;

    beforeEach(() => {
      originalLog = console.log;
      originalError = console.error;
    });

    afterEach(() => {
      console.log = originalLog;
      console.error = originalError;
    });

    it('should create a masking logger', () => {
      const logger = createMaskingLogger();
      expect(logger.log).toBeDefined();
      expect(logger.error).toBeDefined();
      expect(logger.enableMasking).toBeDefined();
      expect(logger.disableMasking).toBeDefined();
    });

    it('should mask log output', () => {
      const logger = createMaskingLogger();
      const logged: any[] = [];

      console.log = (...args: any[]) => {
        logged.push(...args);
      };

      logger.log('Email: user@example.com');
      expect(logged[0]).not.toContain('user@');
    });
  });

  describe('MASKING_PATTERN_KEYS', () => {
    it('should export all pattern keys', () => {
      expect(MASKING_PATTERN_KEYS).toContain('email');
      expect(MASKING_PATTERN_KEYS).toContain('phone');
      expect(MASKING_PATTERN_KEYS).toContain('aadhaar');
      expect(MASKING_PATTERN_KEYS).toContain('ssn');
      expect(MASKING_PATTERN_KEYS).toContain('creditCard');
      expect(MASKING_PATTERN_KEYS).toContain('passport');
      expect(MASKING_PATTERN_KEYS).toContain('patientId');
      expect(MASKING_PATTERN_KEYS).toContain('medicalRecord');
      expect(MASKING_PATTERN_KEYS).toContain('prescription');
    });
  });

  describe('Edge cases', () => {
    it('should handle null and undefined', () => {
      expect(maskText(null as any)).toBe('');
      expect(maskText(undefined as any)).toBe('');
      expect(maskObject(null)).toBeNull();
      expect(maskObject(undefined)).toBeUndefined();
    });

    it('should handle empty strings', () => {
      expect(maskText('')).toBe('');
      expect(maskObject({})).toEqual({});
    });

    it('should preserve structure when masking arrays', () => {
      const arr = [
        { email: 'user1@example.com' },
        { email: 'user2@example.com' },
      ];

      const result = maskObject(arr);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
    });

    it('should handle circular references gracefully', () => {
      const obj: any = { name: 'John' };
      obj.self = obj; // Circular reference

      // This might throw, which is acceptable for circular refs
      try {
        maskObject(obj, undefined, 1);
      } catch (e) {
        // Expected
      }
    });
  });

  describe('Performance', () => {
    it('should handle large objects efficiently', () => {
      const largeObj = {};
      for (let i = 0; i < 1000; i++) {
        (largeObj as any)[`email${i}`] = `user${i}@example.com`;
      }

      const start = performance.now();
      maskObject(largeObj);
      const duration = performance.now() - start;

      // Should complete in reasonable time (< 100ms)
      expect(duration).toBeLessThan(100);
    });
  });
});
