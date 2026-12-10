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
export declare const validateRequired: (value: string, fieldName: string) => ValidationResult;
/**
 * Validate email
 * @example
 * validateEmail('test@example.com') => { isValid: true }
 * validateEmail('invalid-email') => { isValid: false, error: '...' }
 */
export declare const validateEmail: (email: string) => ValidationResult;
/**
 * Validate password strength
 * @example
 * validatePassword('weak') => { isValid: false, error: '...' }
 * validatePassword('Str0ng!Pass') => { isValid: true }
 */
export declare const validatePassword: (password: string) => ValidationResult;
/**
 * Validate phone number
 * @example
 * validatePhone('+1 234-567-8900') => { isValid: true }
 * validatePhone('123') => { isValid: false, error: '...' }
 */
export declare const validatePhone: (phone: string) => ValidationResult;
/**
 * Validate URL
 * @example
 * validateUrl('https://example.com') => { isValid: true }
 * validateUrl('not a url') => { isValid: false, error: '...' }
 */
export declare const validateUrl: (url: string) => ValidationResult;
/**
 * Validate min length
 * @example
 * validateMinLength('hi', 3, 'Username') => { isValid: false, error: '...' }
 * validateMinLength('hello', 3, 'Username') => { isValid: true }
 */
export declare const validateMinLength: (value: string, minLength: number, fieldName: string) => ValidationResult;
/**
 * Validate max length
 * @example
 * validateMaxLength('hello world', 5, 'Code') => { isValid: false, error: '...' }
 * validateMaxLength('hello', 5, 'Code') => { isValid: true }
 */
export declare const validateMaxLength: (value: string, maxLength: number, fieldName: string) => ValidationResult;
/**
 * Validate number range
 * @example
 * validateRange(50, 0, 100, 'Score') => { isValid: true }
 * validateRange(150, 0, 100, 'Score') => { isValid: false, error: '...' }
 */
export declare const validateRange: (value: number, min: number, max: number, fieldName: string) => ValidationResult;
/**
 * Validate date is not in the past
 * @example
 * validateNotPast(new Date(Date.now() + 1000)) => { isValid: true }
 * validateNotPast(new Date(Date.now() - 1000)) => { isValid: false, error: '...' }
 */
export declare const validateNotPast: (date: Date | string, fieldName: string) => ValidationResult;
/**
 * Validate date is not in the future
 * @example
 * validateNotFuture(new Date(Date.now() - 1000)) => { isValid: true }
 * validateNotFuture(new Date(Date.now() + 1000)) => { isValid: false, error: '...' }
 */
export declare const validateNotFuture: (date: Date | string, fieldName: string) => ValidationResult;
/**
 * Validate matching fields (e.g., password confirmation)
 * @example
 * validateMatch('password123', 'password123', 'Passwords') => { isValid: true }
 * validateMatch('password123', 'password456', 'Passwords') => { isValid: false, error: '...' }
 */
export declare const validateMatch: (value1: string, value2: string, fieldName: string) => ValidationResult;
/**
 * Validate credit card number (basic Luhn algorithm)
 * @example
 * validateCreditCard('4532015112830366') => { isValid: true }
 * validateCreditCard('invalid') => { isValid: false, error: '...' }
 */
export declare const validateCreditCard: (cardNumber: string) => ValidationResult;
/**
 * Validate passport/ID number (basic format)
 * @example
 * validatePassport('A12345678') => { isValid: true }
 */
export declare const validatePassport: (passport: string) => ValidationResult;
/**
 * Validate medical license number (basic format)
 * @example
 * validateMedicalLicense('MD123456') => { isValid: true }
 */
export declare const validateMedicalLicense: (license: string) => ValidationResult;
/**
 * Validate file size
 * @example
 * validateFileSize(file, 5 * 1024 * 1024) => { isValid: true } (file < 5MB)
 */
export declare const validateFileSize: (file: File, maxSizeBytes: number) => ValidationResult;
/**
 * Validate file type
 * @example
 * validateFileType(file, ['image/png', 'image/jpeg']) => { isValid: true }
 */
export declare const validateFileType: (file: File, allowedTypes: string[]) => ValidationResult;
/**
 * Run multiple validations
 * @example
 * validateAll([
 *   validateRequired(name, 'Name'),
 *   validateEmail(email),
 *   validatePassword(password),
 * ])
 */
export declare const validateAll: (results: ValidationResult[]) => ValidationResult;
//# sourceMappingURL=validation.d.ts.map