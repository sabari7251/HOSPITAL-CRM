/**
 * Validation Utility Functions
 */

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate required field
 * @example
 * validateRequired('', 'Name') => { isValid: false, error: 'Name is required' }
 * validateRequired('John', 'Name') => { isValid: true }
 */
export const validateRequired = (value: string, fieldName: string): ValidationResult => {
  if (!value || !value.trim()) {
    return { isValid: false, error: `${fieldName} is required` };
  }
  return { isValid: true };
};

/**
 * Validate email
 * @example
 * validateEmail('test@example.com') => { isValid: true }
 * validateEmail('invalid-email') => { isValid: false, error: '...' }
 */
export const validateEmail = (email: string): ValidationResult => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Invalid email address' };
  }
  return { isValid: true };
};

/**
 * Validate password strength
 * @example
 * validatePassword('weak') => { isValid: false, error: '...' }
 * validatePassword('Str0ng!Pass') => { isValid: true }
 */
export const validatePassword = (password: string): ValidationResult => {
  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters' };
  }
  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: 'Password must contain lowercase letters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: 'Password must contain uppercase letters' };
  }
  if (!/[0-9]/.test(password)) {
    return { isValid: false, error: 'Password must contain numbers' };
  }
  return { isValid: true };
};

/**
 * Validate phone number
 * @example
 * validatePhone('+1 234-567-8900') => { isValid: true }
 * validatePhone('123') => { isValid: false, error: '...' }
 */
export const validatePhone = (phone: string): ValidationResult => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  const digitsOnly = phone.replace(/\D/g, '');

  if (!phoneRegex.test(phone)) {
    return { isValid: false, error: 'Invalid phone number format' };
  }

  if (digitsOnly.length < 10) {
    return { isValid: false, error: 'Phone number must be at least 10 digits' };
  }

  return { isValid: true };
};

/**
 * Validate URL
 * @example
 * validateUrl('https://example.com') => { isValid: true }
 * validateUrl('not a url') => { isValid: false, error: '...' }
 */
export const validateUrl = (url: string): ValidationResult => {
  try {
    new URL(url);
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'Invalid URL' };
  }
};

/**
 * Validate min length
 * @example
 * validateMinLength('hi', 3, 'Username') => { isValid: false, error: '...' }
 * validateMinLength('hello', 3, 'Username') => { isValid: true }
 */
export const validateMinLength = (
  value: string,
  minLength: number,
  fieldName: string
): ValidationResult => {
  if (value.length < minLength) {
    return {
      isValid: false,
      error: `${fieldName} must be at least ${minLength} characters`,
    };
  }
  return { isValid: true };
};

/**
 * Validate max length
 * @example
 * validateMaxLength('hello world', 5, 'Code') => { isValid: false, error: '...' }
 * validateMaxLength('hello', 5, 'Code') => { isValid: true }
 */
export const validateMaxLength = (
  value: string,
  maxLength: number,
  fieldName: string
): ValidationResult => {
  if (value.length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName} must not exceed ${maxLength} characters`,
    };
  }
  return { isValid: true };
};

/**
 * Validate number range
 * @example
 * validateRange(50, 0, 100, 'Score') => { isValid: true }
 * validateRange(150, 0, 100, 'Score') => { isValid: false, error: '...' }
 */
export const validateRange = (
  value: number,
  min: number,
  max: number,
  fieldName: string
): ValidationResult => {
  if (value < min || value > max) {
    return {
      isValid: false,
      error: `${fieldName} must be between ${min} and ${max}`,
    };
  }
  return { isValid: true };
};

/**
 * Validate date is not in the past
 * @example
 * validateNotPast(new Date(Date.now() + 1000)) => { isValid: true }
 * validateNotPast(new Date(Date.now() - 1000)) => { isValid: false, error: '...' }
 */
export const validateNotPast = (date: Date | string, fieldName: string): ValidationResult => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (d.getTime() < new Date().getTime()) {
    return { isValid: false, error: `${fieldName} cannot be in the past` };
  }
  return { isValid: true };
};

/**
 * Validate date is not in the future
 * @example
 * validateNotFuture(new Date(Date.now() - 1000)) => { isValid: true }
 * validateNotFuture(new Date(Date.now() + 1000)) => { isValid: false, error: '...' }
 */
export const validateNotFuture = (date: Date | string, fieldName: string): ValidationResult => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (d.getTime() > new Date().getTime()) {
    return { isValid: false, error: `${fieldName} cannot be in the future` };
  }
  return { isValid: true };
};

/**
 * Validate matching fields (e.g., password confirmation)
 * @example
 * validateMatch('password123', 'password123', 'Passwords') => { isValid: true }
 * validateMatch('password123', 'password456', 'Passwords') => { isValid: false, error: '...' }
 */
export const validateMatch = (
  value1: string,
  value2: string,
  fieldName: string
): ValidationResult => {
  if (value1 !== value2) {
    return { isValid: false, error: `${fieldName} do not match` };
  }
  return { isValid: true };
};

/**
 * Validate credit card number (basic Luhn algorithm)
 * @example
 * validateCreditCard('4532015112830366') => { isValid: true }
 * validateCreditCard('invalid') => { isValid: false, error: '...' }
 */
export const validateCreditCard = (cardNumber: string): ValidationResult => {
  const sanitized = cardNumber.replace(/\s/g, '');

  if (!/^\d{13,19}$/.test(sanitized)) {
    return { isValid: false, error: 'Invalid credit card number' };
  }

  // Luhn algorithm
  let sum = 0;
  let isEven = false;

  for (let i = sanitized.length - 1; i >= 0; i--) {
    let digit = parseInt(sanitized[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  if (sum % 10 !== 0) {
    return { isValid: false, error: 'Invalid credit card number' };
  }

  return { isValid: true };
};

/**
 * Validate passport/ID number (basic format)
 * @example
 * validatePassport('A12345678') => { isValid: true }
 */
export const validatePassport = (passport: string): ValidationResult => {
  const passportRegex = /^[A-Z]{1,2}[0-9]{6,9}$/;

  if (!passportRegex.test(passport)) {
    return { isValid: false, error: 'Invalid passport number format' };
  }

  return { isValid: true };
};

/**
 * Validate medical license number (basic format)
 * @example
 * validateMedicalLicense('MD123456') => { isValid: true }
 */
export const validateMedicalLicense = (license: string): ValidationResult => {
  const licenseRegex = /^[A-Z]{2}\d{6,8}$/;

  if (!licenseRegex.test(license)) {
    return { isValid: false, error: 'Invalid medical license format' };
  }

  return { isValid: true };
};

/**
 * Validate file size
 * @example
 * validateFileSize(file, 5 * 1024 * 1024) => { isValid: true } (file < 5MB)
 */
export const validateFileSize = (
  file: File,
  maxSizeBytes: number
): ValidationResult => {
  if (file.size > maxSizeBytes) {
    const maxSizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(2);
    return {
      isValid: false,
      error: `File size must not exceed ${maxSizeMB}MB`,
    };
  }
  return { isValid: true };
};

/**
 * Validate file type
 * @example
 * validateFileType(file, ['image/png', 'image/jpeg']) => { isValid: true }
 */
export const validateFileType = (
  file: File,
  allowedTypes: string[]
): ValidationResult => {
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `File type must be one of: ${allowedTypes.join(', ')}`,
    };
  }
  return { isValid: true };
};

/**
 * Run multiple validations
 * @example
 * validateAll([
 *   validateRequired(name, 'Name'),
 *   validateEmail(email),
 *   validatePassword(password),
 * ])
 */
export const validateAll = (results: ValidationResult[]): ValidationResult => {
  for (const result of results) {
    if (!result.isValid) {
      return result;
    }
  }
  return { isValid: true };
};
