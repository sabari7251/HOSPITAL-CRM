/**
 * String Utility Functions
 */
/**
 * Convert camelCase to Title Case
 * @example
 * camelToTitle('firstName') => 'First Name'
 * camelToTitle('userName') => 'User Name'
 */
export declare const camelToTitle: (camelCase: string) => string;
/**
 * Convert camelCase to kebab-case
 * @example
 * camelToKebab('firstName') => 'first-name'
 * camelToKebab('userName') => 'user-name'
 */
export declare const camelToKebab: (camelCase: string) => string;
/**
 * Convert kebab-case to camelCase
 * @example
 * kebabToCamel('first-name') => 'firstName'
 * kebabToCamel('user-name') => 'userName'
 */
export declare const kebabToCamel: (kebabCase: string) => string;
/**
 * Truncate string to max length with ellipsis
 * @example
 * truncate('Hello World', 8) => 'Hello...'
 * truncate('Hi', 8) => 'Hi'
 */
export declare const truncate: (text: string, maxLength: number, ellipsis?: string) => string;
/**
 * Capitalize first letter
 * @example
 * capitalize('hello') => 'Hello'
 * capitalize('WORLD') => 'WORLD'
 */
export declare const capitalize: (text: string) => string;
/**
 * Convert string to slug
 * @example
 * toSlug('Hello World!') => 'hello-world'
 * toSlug('Patient Profile') => 'patient-profile'
 */
export declare const toSlug: (text: string) => string;
/**
 * Check if string is valid email
 * @example
 * isValidEmail('test@example.com') => true
 * isValidEmail('invalid-email') => false
 */
export declare const isValidEmail: (email: string) => boolean;
/**
 * Check if string is valid phone number (basic)
 * @example
 * isValidPhone('+1 234-567-8900') => true
 * isValidPhone('invalid') => false
 */
export declare const isValidPhone: (phone: string) => boolean;
/**
 * Check if string is empty or whitespace
 * @example
 * isEmpty('') => true
 * isEmpty('  ') => true
 * isEmpty('hello') => false
 */
export declare const isEmpty: (text: string) => boolean;
/**
 * Repeat string multiple times
 * @example
 * repeat('ab', 3) => 'ababab'
 * repeat('x', 2) => 'xx'
 */
export declare const repeat: (text: string, count: number) => string;
/**
 * Pad string to length with character
 * @example
 * padStart('5', 3, '0') => '005'
 * padEnd('hello', 8, '.') => 'hello...'
 */
export declare const padStart: (text: string, length: number, char?: string) => string;
export declare const padEnd: (text: string, length: number, char?: string) => string;
/**
 * Reverse string
 * @example
 * reverse('hello') => 'olleh'
 */
export declare const reverse: (text: string) => string;
/**
 * Count occurrences of substring
 * @example
 * countOccurrences('hello world hello', 'hello') => 2
 */
export declare const countOccurrences: (text: string, substring: string) => number;
/**
 * Remove whitespace from string
 * @example
 * removeWhitespace('  hello  world  ') => 'helloworld'
 */
export declare const removeWhitespace: (text: string) => string;
/**
 * Convert initials from name
 * @example
 * initials('John Doe') => 'JD'
 * initials('john') => 'J'
 */
export declare const initials: (name: string) => string;
//# sourceMappingURL=strings.d.ts.map