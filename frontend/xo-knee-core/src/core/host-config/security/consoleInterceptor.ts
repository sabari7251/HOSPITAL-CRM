/**
 * Console Output Masking Interceptor
 * Prevents sensitive PII/PHI from being leaked through console.log/error/warn/info
 *
 * COMPLIANCE:
 * - HIPAA 164.312(a)(2)(i) - Audit Controls
 * - GDPR Article 32 - Confidentiality
 * - Automatically masks all console output in production
 */

import { maskText, maskObject, maskHealthcareData, detectSensitiveData } from './maskingUtils';

export interface ConsoleInterceptorConfig {
  enabled: boolean;
  maskHealthcareData?: boolean;
  detectAndLog?: boolean; // Log when sensitive data is detected
  excludePatterns?: RegExp[]; // Patterns to exclude from masking
}

const DEFAULT_CONFIG: ConsoleInterceptorConfig = {
  enabled: process.env.NODE_ENV === 'production',
  maskHealthcareData: true,
  detectAndLog: process.env.NODE_ENV === 'development',
  excludePatterns: [],
};

let currentConfig = { ...DEFAULT_CONFIG };
let originalLog: typeof console.log;
let originalError: typeof console.error;
let originalWarn: typeof console.warn;
let originalInfo: typeof console.info;
let originalDebug: typeof console.debug;
let isInterceptorActive = false;

/**
 * Initialize console interceptor
 * @param config - Configuration options
 */
export function initConsoleInterceptor(config?: Partial<ConsoleInterceptorConfig>): void {
  if (isInterceptorActive) {
    return; // Already active
  }

  currentConfig = { ...DEFAULT_CONFIG, ...config };

  if (!currentConfig.enabled) {
    return;
  }

  // Store original console methods
  originalLog = console.log;
  originalError = console.error;
  originalWarn = console.warn;
  originalInfo = console.info;
  originalDebug = console.debug;

  // Override console methods
  console.log = createMaskedConsoleMethod('log', originalLog);
  console.error = createMaskedConsoleMethod('error', originalError);
  console.warn = createMaskedConsoleMethod('warn', originalWarn);
  console.info = createMaskedConsoleMethod('info', originalInfo);
  console.debug = createMaskedConsoleMethod('debug', originalDebug);

  isInterceptorActive = true;
}

/**
 * Disable console interceptor and restore original methods
 */
export function disableConsoleInterceptor(): void {
  if (!isInterceptorActive) {
    return;
  }

  console.log = originalLog;
  console.error = originalError;
  console.warn = originalWarn;
  console.info = originalInfo;
  console.debug = originalDebug;

  isInterceptorActive = false;
}

/**
 * Create a masked console method
 */
function createMaskedConsoleMethod(
  methodName: 'log' | 'error' | 'warn' | 'info' | 'debug',
  originalMethod: any
): typeof console.log {
  return function (...args: any[]) {
    const maskedArgs = args.map((arg) => maskConsoleArg(arg));

    // Detect and log sensitive data in development
    if (currentConfig.detectAndLog && process.env.NODE_ENV === 'development') {
      for (const arg of args) {
        if (typeof arg === 'string') {
          const detected = detectSensitiveData(arg);
          if (detected.length > 0) {
            originalMethod(
              `[SECURITY] Sensitive data detected in ${methodName}():`,
              detected.join(', ')
            );
          }
        }
      }
    }

    // Call original console method with masked args
    originalMethod(...maskedArgs);
  };
}

/**
 * Mask a single console argument
 */
function maskConsoleArg(arg: any): any {
  if (arg === null || arg === undefined) {
    return arg;
  }

  if (typeof arg === 'string') {
    return shouldExcludeFromMasking(arg) ? arg : maskText(arg);
  }

  if (typeof arg === 'object') {
    if (currentConfig.maskHealthcareData) {
      return maskHealthcareData(arg);
    }
    return maskObject(arg);
  }

  return arg;
}

/**
 * Check if a string should be excluded from masking
 */
function shouldExcludeFromMasking(text: string): boolean {
  if (!currentConfig.excludePatterns) {
    return false;
  }

  return currentConfig.excludePatterns.some((pattern) => pattern.test(text));
}

/**
 * Update console interceptor configuration
 */
export function updateConsoleInterceptorConfig(
  config: Partial<ConsoleInterceptorConfig>
): void {
  currentConfig = { ...currentConfig, ...config };

  if (config.enabled !== undefined) {
    if (config.enabled && !isInterceptorActive) {
      initConsoleInterceptor(currentConfig);
    } else if (!config.enabled && isInterceptorActive) {
      disableConsoleInterceptor();
    }
  }
}

/**
 * Check if console interceptor is active
 */
export function isConsoleInterceptorActive(): boolean {
  return isInterceptorActive;
}

/**
 * Get current console interceptor configuration
 */
export function getConsoleInterceptorConfig(): ConsoleInterceptorConfig {
  return { ...currentConfig };
}

/**
 * Temporary bypass masking for a function call
 * @param fn - Function to call without masking
 * @returns Function result
 */
export function bypassMasking<T>(fn: () => T): T {
  const wasActive = isInterceptorActive;
  if (wasActive) {
    disableConsoleInterceptor();
  }

  try {
    return fn();
  } finally {
    if (wasActive) {
      initConsoleInterceptor(currentConfig);
    }
  }
}

/**
 * Export console interceptor utilities
 */
export default {
  initConsoleInterceptor,
  disableConsoleInterceptor,
  updateConsoleInterceptorConfig,
  isConsoleInterceptorActive,
  getConsoleInterceptorConfig,
  bypassMasking,
};
