/**
 * String Utility Functions
 */

/**
 * Convert camelCase to Title Case
 * @example
 * camelToTitle('firstName') => 'First Name'
 * camelToTitle('userName') => 'User Name'
 */
export const camelToTitle = (camelCase: string): string => {
  return camelCase
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
};

/**
 * Convert camelCase to kebab-case
 * @example
 * camelToKebab('firstName') => 'first-name'
 * camelToKebab('userName') => 'user-name'
 */
export const camelToKebab = (camelCase: string): string => {
  return camelCase.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
};

/**
 * Convert kebab-case to camelCase
 * @example
 * kebabToCamel('first-name') => 'firstName'
 * kebabToCamel('user-name') => 'userName'
 */
export const kebabToCamel = (kebabCase: string): string => {
  return kebabCase.replace(/-([a-z0-9])/g, (g) => g[1].toUpperCase());
};

/**
 * Truncate string to max length with ellipsis
 * @example
 * truncate('Hello World', 8) => 'Hello...'
 * truncate('Hi', 8) => 'Hi'
 */
export const truncate = (text: string, maxLength: number, ellipsis = '...'): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - ellipsis.length) + ellipsis;
};

/**
 * Capitalize first letter
 * @example
 * capitalize('hello') => 'Hello'
 * capitalize('WORLD') => 'WORLD'
 */
export const capitalize = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * Convert string to slug
 * @example
 * toSlug('Hello World!') => 'hello-world'
 * toSlug('Patient Profile') => 'patient-profile'
 */
export const toSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Check if string is valid email
 * @example
 * isValidEmail('test@example.com') => true
 * isValidEmail('invalid-email') => false
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Check if string is valid phone number (basic)
 * @example
 * isValidPhone('+1 234-567-8900') => true
 * isValidPhone('invalid') => false
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/.test(phone) && phone.replace(/\D/g, '').length >= 10;
  return phoneRegex;
};

/**
 * Check if string is empty or whitespace
 * @example
 * isEmpty('') => true
 * isEmpty('  ') => true
 * isEmpty('hello') => false
 */
export const isEmpty = (text: string): boolean => {
  return !text || !text.trim();
};

/**
 * Repeat string multiple times
 * @example
 * repeat('ab', 3) => 'ababab'
 * repeat('x', 2) => 'xx'
 */
export const repeat = (text: string, count: number): string => {
  return text.repeat(Math.max(0, count));
};

/**
 * Pad string to length with character
 * @example
 * padStart('5', 3, '0') => '005'
 * padEnd('hello', 8, '.') => 'hello...'
 */
export const padStart = (text: string, length: number, char = ' '): string => {
  return text.padStart(length, char);
};

export const padEnd = (text: string, length: number, char = ' '): string => {
  return text.padEnd(length, char);
};

/**
 * Reverse string
 * @example
 * reverse('hello') => 'olleh'
 */
export const reverse = (text: string): string => {
  return text.split('').reverse().join('');
};

/**
 * Count occurrences of substring
 * @example
 * countOccurrences('hello world hello', 'hello') => 2
 */
export const countOccurrences = (text: string, substring: string): number => {
  if (!substring) return 0;
  return text.split(substring).length - 1;
};

/**
 * Remove whitespace from string
 * @example
 * removeWhitespace('  hello  world  ') => 'helloworld'
 */
export const removeWhitespace = (text: string): string => {
  return text.replace(/\s+/g, '');
};

/**
 * Convert initials from name
 * @example
 * initials('John Doe') => 'JD'
 * initials('john') => 'J'
 */
export const initials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2);
};
