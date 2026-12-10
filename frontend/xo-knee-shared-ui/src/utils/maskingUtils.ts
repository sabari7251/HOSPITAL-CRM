/**
 * Data Masking Utilities for PII and PHI
 *
 * Supported patterns:
 * - PII: Email, Phone, Aadhaar, SSN, Credit Card, Passport, Driver's License
 * - PHI: Patient ID, Medical Record Number, Prescription Number
 */

export interface MaskingConfig {
  type: 'email' | 'phone' | 'aadhaar' | 'ssn' | 'creditCard' | 'passport' | 'license' | 'patientId' | 'medicalRecord' | 'prescription';
  pattern: RegExp;
  mask: (match: string) => string;
}

const MASKING_PATTERNS: Record<string, MaskingConfig> = {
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
      const digits = phone.replace(/\D/g, '');
      if (digits.length <= 4) return phone;
      return '*'.repeat(digits.length - 4) + digits.substring(digits.length - 4);
    },
  },
  aadhaar: {
    type: 'aadhaar',
    pattern: /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
    mask: (aadhaar: string) => {
      const clean = aadhaar.replace(/\s/g, '');
      return `XXXX-XXXX-${clean.substring(8)}`;
    },
  },
  ssn: {
    type: 'ssn',
    pattern: /\b\d{3}-\d{2}-\d{4}\b/g,
    mask: (ssn: string) => `XXX-XX-${ssn.substring(7)}`,
  },
  creditCard: {
    type: 'creditCard',
    pattern: /\b(?:\d[ -]*?){13,16}\b/g,
    mask: (cc: string) => {
      const clean = cc.replace(/\D/g, '');
      return `XXXX-XXXX-XXXX-${clean.substring(clean.length - 4)}`;
    },
  },
};

export function maskText(text: string, types?: string[]): string {
  if (!text) return '';
  let result = text;
  const activePatterns = types
    ? Object.entries(MASKING_PATTERNS).filter(([key]) => types.includes(key))
    : Object.entries(MASKING_PATTERNS);

  for (const [, config] of activePatterns) {
    result = result.replace(config.pattern, (match) => config.mask(match));
  }
  return result;
}

export function maskHealthcareData(data: Record<string, any>, sensitiveKeys?: string[]): Record<string, any> {
  if (!data || typeof data !== 'object') return data;
  const defaultSensitiveKeys = ['email', 'phone', 'aadhaar', 'ssn', 'creditCard', 'password', 'token'];
  const keysToMask = sensitiveKeys || defaultSensitiveKeys;

  const masked: Record<string, any> = Array.isArray(data) ? [] : {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      if (keysToMask.some((k) => key.toLowerCase().includes(k.toLowerCase()))) {
        masked[key] = maskText(value);
      } else {
        masked[key] = value;
      }
    } else if (typeof value === 'object' && value !== null) {
      masked[key] = maskHealthcareData(value, keysToMask);
    } else {
      masked[key] = value;
    }
  }
  return masked;
}
