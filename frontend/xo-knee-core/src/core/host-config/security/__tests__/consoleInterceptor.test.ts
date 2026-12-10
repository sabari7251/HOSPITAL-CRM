/**
 * Console Interceptor Tests
 * Tests for console output masking
 */

import {
  initConsoleInterceptor,
  disableConsoleInterceptor,
  updateConsoleInterceptorConfig,
  isConsoleInterceptorActive,
  getConsoleInterceptorConfig,
  bypassMasking,
} from '../consoleInterceptor';

describe('consoleInterceptor', () => {
  let originalLog: typeof console.log;
  let originalError: typeof console.error;
  let originalWarn: typeof console.warn;
  let originalInfo: typeof console.info;
  let loggedOutput: any[];

  beforeEach(() => {
    // Store originals
    originalLog = console.log;
    originalError = console.error;
    originalWarn = console.warn;
    originalInfo = console.info;

    // Capture logged output
    loggedOutput = [];
    console.log = (...args: any[]) => loggedOutput.push(args);
    console.error = (...args: any[]) => loggedOutput.push(args);
    console.warn = (...args: any[]) => loggedOutput.push(args);
    console.info = (...args: any[]) => loggedOutput.push(args);
  });

  afterEach(() => {
    // Restore originals
    console.log = originalLog;
    console.error = originalError;
    console.warn = originalWarn;
    console.info = originalInfo;
    disableConsoleInterceptor();
  });

  describe('initialization', () => {
    it('should initialize console interceptor', () => {
      initConsoleInterceptor({ enabled: true });
      expect(isConsoleInterceptorActive()).toBe(true);
    });

    it('should not initialize if disabled', () => {
      initConsoleInterceptor({ enabled: false });
      expect(isConsoleInterceptorActive()).toBe(false);
    });

    it('should not double-initialize', () => {
      initConsoleInterceptor({ enabled: true });
      const firstState = isConsoleInterceptorActive();
      initConsoleInterceptor({ enabled: true });
      expect(isConsoleInterceptorActive()).toBe(firstState);
    });
  });

  describe('masking console output', () => {
    it('should mask email in console.log', () => {
      initConsoleInterceptor({ enabled: true });
      console.log('User email: user@example.com');

      expect(loggedOutput[0][0]).not.toContain('user@');
    });

    it('should mask phone in console.log', () => {
      initConsoleInterceptor({ enabled: true });
      console.log('Phone: 123-456-7890');

      expect(loggedOutput[0][0]).toContain('7890');
      expect(loggedOutput[0][0]).not.toContain('123-456');
    });

    it('should mask multiple emails', () => {
      initConsoleInterceptor({ enabled: true });
      console.log('Emails: user1@example.com, user2@example.com');

      const output = String(loggedOutput[0][0]);
      expect(output).not.toContain('user1@');
      expect(output).not.toContain('user2@');
    });

    it('should mask objects with PII', () => {
      initConsoleInterceptor({ enabled: true });
      const obj = {
        name: 'John',
        email: 'john@example.com',
        phone: '555-123-4567',
      };

      console.log(obj);
      const logged = loggedOutput[0][0];
      expect(JSON.stringify(logged)).not.toContain('john@');
    });

    it('should mask console.error output', () => {
      initConsoleInterceptor({ enabled: true });
      console.error('Error for user@example.com');

      expect(loggedOutput[0][0]).not.toContain('user@');
    });

    it('should mask console.warn output', () => {
      initConsoleInterceptor({ enabled: true });
      console.warn('Warning: Phone 123-456-7890');

      expect(loggedOutput[0][0]).not.toContain('123-456');
    });

    it('should mask console.info output', () => {
      initConsoleInterceptor({ enabled: true });
      console.info('Info for patient@example.com');

      expect(loggedOutput[0][0]).not.toContain('patient@');
    });
  });

  describe('healthcare data masking', () => {
    it('should mask healthcare data when enabled', () => {
      initConsoleInterceptor({ enabled: true, maskHealthcareData: true });
      const data = {
        patientName: 'John Doe',
        email: 'john@example.com',
        mrn: 'MRN-12345',
      };

      console.log(data);
      const logged = JSON.stringify(loggedOutput[0][0]);
      expect(logged).not.toContain('John Doe');
      expect(logged).not.toContain('john@');
    });
  });

  describe('disable masking', () => {
    it('should disable console interceptor', () => {
      initConsoleInterceptor({ enabled: true });
      expect(isConsoleInterceptorActive()).toBe(true);

      disableConsoleInterceptor();
      expect(isConsoleInterceptorActive()).toBe(false);
    });

    it('should restore original console methods', () => {
      initConsoleInterceptor({ enabled: true });
      disableConsoleInterceptor();

      loggedOutput = [];
      console.log = (...args: any[]) => loggedOutput.push(args);

      console.log('user@example.com');
      expect(loggedOutput[0][0]).toContain('user@');
    });
  });

  describe('update config', () => {
    it('should update configuration', () => {
      initConsoleInterceptor({ enabled: true });
      updateConsoleInterceptorConfig({ maskHealthcareData: false });

      const config = getConsoleInterceptorConfig();
      expect(config.maskHealthcareData).toBe(false);
    });

    it('should enable when updating enabled flag', () => {
      disableConsoleInterceptor();
      expect(isConsoleInterceptorActive()).toBe(false);

      updateConsoleInterceptorConfig({ enabled: true });
      expect(isConsoleInterceptorActive()).toBe(true);
    });

    it('should disable when updating enabled flag', () => {
      initConsoleInterceptor({ enabled: true });
      expect(isConsoleInterceptorActive()).toBe(true);

      updateConsoleInterceptorConfig({ enabled: false });
      expect(isConsoleInterceptorActive()).toBe(false);
    });
  });

  describe('exclude patterns', () => {
    it('should exclude specified patterns from masking', () => {
      initConsoleInterceptor({
        enabled: true,
        excludePatterns: [/test@example.com/],
      });

      console.log('test@example.com should not be masked');
      const output = String(loggedOutput[0][0]);
      expect(output).toContain('test@example.com');
    });

    it('should still mask other patterns', () => {
      initConsoleInterceptor({
        enabled: true,
        excludePatterns: [/test@example.com/],
      });

      console.log('user@example.com should be masked');
      const output = String(loggedOutput[0][0]);
      expect(output).not.toContain('user@');
    });
  });

  describe('bypassMasking', () => {
    it('should temporarily disable masking', () => {
      initConsoleInterceptor({ enabled: true });

      bypassMasking(() => {
        console.log('user@example.com');
      });

      expect(loggedOutput[0][0]).toContain('user@');
    });

    it('should re-enable masking after bypass', () => {
      initConsoleInterceptor({ enabled: true });

      bypassMasking(() => {
        console.log('First');
      });

      loggedOutput = [];
      console.log = (...args: any[]) => loggedOutput.push(args);

      console.log('user@example.com');
      expect(loggedOutput[0][0]).not.toContain('user@');
    });

    it('should return function result', () => {
      initConsoleInterceptor({ enabled: true });

      const result = bypassMasking(() => 'result');
      expect(result).toBe('result');
    });

    it('should handle bypassed functions that throw', () => {
      initConsoleInterceptor({ enabled: true });

      expect(() => {
        bypassMasking(() => {
          throw new Error('Test error');
        });
      }).toThrow();
    });
  });

  describe('multiple console calls', () => {
    it('should mask multiple sequential logs', () => {
      initConsoleInterceptor({ enabled: true });

      console.log('Email: user1@example.com');
      console.log('Phone: 123-456-7890');
      console.log('SSN: 123-45-6789');

      expect(String(loggedOutput[0][0])).not.toContain('user1@');
      expect(String(loggedOutput[1][0])).not.toContain('123-456');
      expect(String(loggedOutput[2][0])).not.toContain('123-45');
    });

    it('should handle multiple arguments per call', () => {
      initConsoleInterceptor({ enabled: true });

      console.log('User:', { email: 'user@example.com' }, 'Status:', 'active');

      const logged = loggedOutput[0];
      expect(String(logged[1])).not.toContain('user@');
    });
  });

  describe('configuration persistence', () => {
    it('should maintain config after disable/enable', () => {
      initConsoleInterceptor({
        enabled: true,
        maskHealthcareData: true,
        detectAndLog: false,
      });

      disableConsoleInterceptor();
      const config1 = getConsoleInterceptorConfig();

      updateConsoleInterceptorConfig({ enabled: true });
      const config2 = getConsoleInterceptorConfig();

      expect(config1.maskHealthcareData).toBe(config2.maskHealthcareData);
      expect(config1.detectAndLog).toBe(config2.detectAndLog);
    });
  });
});
