/**
 * Data Masking Utilities for HIPAA/GDPR/India DCR Compliance
 * Masks PII (Personally Identifiable Information) and PHI (Protected Health Information)
 * Prevents sensitive data exposure in logs, UI, error messages, and audit trails
 *
 * Supported patterns:
 * - PII: Email, Phone, Aadhaar, SSN, Credit Card, Passport, Driver's License
 * - PHI: Patient ID, Medical Record Number, Prescription Number
 *
 * COMPLIANCE:
 * - HIPAA 164.312(a)(2)(i) - Audit Controls (mask sensitive data in logs)
 * - GDPR Article 32 - Confidentiality & Integrity (mask PII)
 * - India DCR - Patient data protection (mask Aadhaar, phone)
 * - ABDM - Patient consent before unmasking
 */

/**
 * Masking configuration per data type
 */
export interface MaskingConfig {
  type: 'email' | 'phone' | 'aadhaar' | 'ssn' | 'creditCard' | 'passport' | 'license' | 'patientId' | 'medicalRecord' | 'prescription';
  pattern: RegExp;
  mask: (match: string) => string;
}

/**
 * Masking patterns for different data types
 */
const MASKING_PATTERNS: Record<string, MaskingConfig> = {
  // PII Patterns
  email: {
    type: 'email',
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    mask: (email: string) => {
      const [local, domain] = email.split('@');
      const maskedLocal = local.substring(0, 2) + '*'.repeat(Math.max(0, local.length - 4)) + local.substring(local.length - 2);
      return `${maskedLocal}@${domain}`;
    },
  },

  phone: {
    type: 'phone',
    pattern: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    mask: (phone: string) => {
      // Keep last 4 digits, mask the rest
      const digits = phone.replace(/\D/g, '');
      if (digits.length >= 4) {
        return `***-***-${digits.slice(-4)}`;
      }
      return '*'.repeat(phone.length);
    },
  },

  aadhaar: {
    type: 'aadhaar',
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, // 12-digit Aadhaar
    mask: (aadhaar: string) => {
      const digits = aadhaar.replace(/\D/g, '');
      if (digits.length === 12) {
        return `XXXX-XXXX-${digits.slice(-4)}`;
      }
      return '*'.repeat(aadhaar.length);
    },
  },

  ssn: {
    type: 'ssn',
    pattern: /\b\d{3}-\d{2}-\d{4}\b/g, // US Social Security Number
    mask: (ssn: string) => {
      const digits = ssn.replace(/\D/g, '');
      if (digits.length === 9) {
        return `***-**-${digits.slice(-4)}`;
      }
      return '*'.repeat(ssn.length);
    },
  },

  creditCard: {
    type: 'creditCard',
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, // 16-digit credit card
    mask: (card: string) => {
      const digits = card.replace(/\D/g, '');
      if (digits.length >= 4) {
        return `*'.repeat(Math.max(0, digits.length - 4)) + digits.slice(-4)}`;
      }
      return '*'.repeat(card.length);
    },
  },

  passport: {
    type: 'passport',
    pattern: /\b[A-Z]{1,2}\d{6,9}\b/g, // Passport format: 1-2 letters + 6-9 digits
    mask: (passport: string) => {
      if (passport.length > 4) {
        return passport.substring(0, 2) + '*'.repeat(Math.max(0, passport.length - 4)) + passport.slice(-2);
      }
      return '*'.repeat(passport.length);
    },
  },

  license: {
    type: 'license',
    pattern: /\b[A-Z]{2}\d{2}\s\d{2}\s\d{5}\d{4}\d{3}\b/g, // Driver's license format
    mask: (license: string) => {
      const alpha = license.replace(/\D/g, '');
      if (alpha.length >= 4) {
        return `**-**-${alpha.slice(-4)}`;
      }
      return '*'.repeat(license.length);
    },
  },

  // PHI Patterns
  patientId: {
    type: 'patientId',
    pattern: /\b(patient[_-]?id|pid|patient[_-]?no)[:\s=]*([A-Z0-9-]+)\b/gi,
    mask: (patientId: string) => {
      const parts = patientId.split(/[:\s=]+/);
      if (parts.length >= 2) {
        const id = parts[parts.length - 1];
        return `${parts[0]}:****${id.slice(-4)}`;
      }
      return '*'.repeat(patientId.length);
    },
  },

  medicalRecord: {
    type: 'medicalRecord',
    pattern: /\b(mrn|medical[_-]?record[_-]?no|record[_-]?no)[:\s=]*([A-Z0-9-]+)\b/gi,
    mask: (mrn: string) => {
      const parts = mrn.split(/[:\s=]+/);
      if (parts.length >= 2) {
        const id = parts[parts.length - 1];
        return `${parts[0]}:****${id.slice(-4)}`;
      }
      return '*'.repeat(mrn.length);
    },
  },

  prescription: {
    type: 'prescription',
    pattern: /\b(rx|prescription)[:\s=]*([A-Z0-9-]+)\b/gi,
    mask: (prescription: string) => {
      const parts = prescription.split(/[:\s=]+/);
      if (parts.length >= 2) {
        const id = parts[parts.length - 1];
        return `${parts[0]}:****${id.slice(-4)}`;
      }
      return '*'.repeat(prescription.length);
    },
  },
};

/**
 * Mask a single string using all applicable patterns
 * @param text - Text to mask
 * @param allowedPatterns - Specific patterns to apply (default: all)
 * @returns Masked text
 */
export function maskText(
  text: string | null | undefined,
  allowedPatterns?: string[]
): string {
  if (!text || typeof text !== 'string') {
    return text ?? '';
  }

  let masked = text;
  const patterns = allowedPatterns || Object.keys(MASKING_PATTERNS);

  for (const patternKey of patterns) {
    const config = MASKING_PATTERNS[patternKey];
    if (config) {
      masked = masked.replace(config.pattern, config.mask);
    }
  }

  return masked;
}

/**
 * Mask an object by recursively masking all string values
 * @param obj - Object to mask
 * @param allowedPatterns - Specific patterns to apply (default: all)
 * @param maxDepth - Maximum recursion depth (default: 10)
 * @returns Masked object
 */
export function maskObject(
  obj: any,
  allowedPatterns?: string[],
  maxDepth: number = 10
): any {
  if (maxDepth <= 0) {
    return obj;
  }

  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj === 'string') {
    return maskText(obj, allowedPatterns);
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => maskObject(item, allowedPatterns, maxDepth - 1));
  }

  if (typeof obj === 'object') {
    const masked: any = {};
    for (const [key, value] of Object.entries(obj)) {
      masked[key] = maskObject(value, allowedPatterns, maxDepth - 1);
    }
    return masked;
  }

  return obj;
}

/**
 * Mask specific fields in an object (by field name)
 * @param obj - Object to mask
 * @param fieldsToMask - Field names to mask (exact or regex)
 * @returns Object with masked fields
 */
export function maskObjectFields(
  obj: any,
  fieldsToMask: (string | RegExp)[]
): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj !== 'object' || Array.isArray(obj)) {
    return obj;
  }

  const masked: any = {};

  for (const [key, value] of Object.entries(obj)) {
    const shouldMask = fieldsToMask.some((pattern) => {
      if (typeof pattern === 'string') {
        return key.toLowerCase().includes(pattern.toLowerCase());
      }
      return pattern.test(key);
    });

    if (shouldMask && typeof value === 'string') {
      masked[key] = '*'.repeat(Math.max(0, value.length - 4)) + (value.length >= 4 ? value.slice(-4) : '');
    } else if (shouldMask && typeof value === 'object') {
      masked[key] = maskObject(value);
    } else {
      masked[key] = value;
    }
  }

  return masked;
}

/**
 * Mask sensitive fields common in healthcare data
 * @param obj - Object to mask
 * @returns Object with healthcare-sensitive fields masked
 */
export function maskHealthcareData(obj: any): any {
  const sensitiveFields = [
    /^(patient|person).*name$/i,
    /^(email|phone|mobile|contact)$/i,
    /^(ssn|aadhaar|passport|license|id)$/i,
    /^(mrn|patient_id|record_no)$/i,
    /^(prescription|rx|medication).*no$/i,
    /^(credit|card|payment).*no$/i,
    /^(address|location|residence)$/i,
    /^(date.*birth|dob|age)$/i,
  ];

  return maskObjectFields(obj, sensitiveFields);
}

/**
 * Mask sensitive keys in a JSON string
 * @param jsonStr - JSON string to mask
 * @returns Masked JSON string
 */
export function maskJsonString(jsonStr: string): string {
  try {
    const obj = JSON.parse(jsonStr);
    const masked = maskObject(obj);
    return JSON.stringify(masked);
  } catch (error) {
    // If not valid JSON, just mask the text
    return maskText(jsonStr);
  }
}

/**
 * Unmask text (for debugging/admin only)
 * WARNING: Only use in non-production environments with proper authorization
 * @param maskedText - Masked text
 * @returns Unmasked text (for reference only, cannot recover actual values)
 */
export function unmaskTextDebugOnly(maskedText: string): string {
  // Cannot recover actual masked values, only indicates what was masked
  console.warn(
    '[SECURITY] Unmask debug function called. This should only happen in development/debug mode.'
  );
  return maskedText; // Cannot actually unmask, return as-is
}

/**
 * Check if text contains sensitive data (before masking)
 * @param text - Text to check
 * @returns Array of detected sensitive data types
 */
export function detectSensitiveData(text: string): string[] {
  const detected: string[] = [];

  for (const [key, config] of Object.entries(MASKING_PATTERNS)) {
    if (config.pattern.test(text)) {
      detected.push(key);
    }
  }

  return detected;
}

/**
 * Create a masking logger for console output
 * @returns Masking logger object
 */
export function createMaskingLogger() {
  const originalLog = console.log;
  const originalError = console.error;
  const originalWarn = console.warn;
  const originalInfo = console.info;

  const maskedConsole = {
    log: (...args: any[]) => {
      const maskedArgs = args.map((arg) =>
        typeof arg === 'object' ? maskObject(arg) : maskText(String(arg))
      );
      originalLog(...maskedArgs);
    },

    error: (...args: any[]) => {
      const maskedArgs = args.map((arg) =>
        typeof arg === 'object' ? maskObject(arg) : maskText(String(arg))
      );
      originalError(...maskedArgs);
    },

    warn: (...args: any[]) => {
      const maskedArgs = args.map((arg) =>
        typeof arg === 'object' ? maskObject(arg) : maskText(String(arg))
      );
      originalWarn(...maskedArgs);
    },

    info: (...args: any[]) => {
      const maskedArgs = args.map((arg) =>
        typeof arg === 'object' ? maskObject(arg) : maskText(String(arg))
      );
      originalInfo(...maskedArgs);
    },

    enableMasking: () => {
      console.log = maskedConsole.log;
      console.error = maskedConsole.error;
      console.warn = maskedConsole.warn;
      console.info = maskedConsole.info;
    },

    disableMasking: () => {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
      console.info = originalInfo;
    },
  };
  return maskedConsole;
}

/**
 * Export all masking patterns for reference
 */
export const MASKING_PATTERN_KEYS = Object.keys(MASKING_PATTERNS) as Array<
  keyof typeof MASKING_PATTERNS
>;

export default {
  maskText,
  maskObject,
  maskObjectFields,
  maskHealthcareData,
  maskJsonString,
  detectSensitiveData,
  createMaskingLogger,
  MASKING_PATTERN_KEYS,
};
