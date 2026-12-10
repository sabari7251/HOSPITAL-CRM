/**
 * Date Utility Functions
 */
/**
 * Format date to locale string
 * @example
 * formatDate(new Date('2024-08-17')) => '8/17/2024'
 * formatDate(new Date('2024-08-17'), 'long') => 'August 17, 2024'
 */
export declare const formatDate: (date: Date | string, format?: "short" | "long" | "iso") => string;
/**
 * Format date and time
 * @example
 * formatDateTime(new Date('2024-08-17T14:30:00')) => '8/17/2024, 2:30 PM'
 */
export declare const formatDateTime: (date: Date | string, includeTime?: boolean) => string;
/**
 * Format time only
 * @example
 * formatTime(new Date('2024-08-17T14:30:00')) => '2:30 PM'
 */
export declare const formatTime: (date: Date | string) => string;
/**
 * Get relative time string (e.g., "2 hours ago")
 * @example
 * relativeTime(new Date(Date.now() - 3600000)) => '1 hour ago'
 * relativeTime(new Date(Date.now() - 60000)) => '1 minute ago'
 */
export declare const relativeTime: (date: Date | string) => string;
/**
 * Check if date is today
 * @example
 * isToday(new Date()) => true
 * isToday(new Date('2024-01-01')) => false
 */
export declare const isToday: (date: Date | string) => boolean;
/**
 * Check if date is tomorrow
 */
export declare const isTomorrow: (date: Date | string) => boolean;
/**
 * Check if date is yesterday
 */
export declare const isYesterday: (date: Date | string) => boolean;
/**
 * Add days to date
 * @example
 * addDays(new Date('2024-08-17'), 5) => 2024-08-22
 */
export declare const addDays: (date: Date | string, days: number) => Date;
/**
 * Subtract days from date
 * @example
 * subtractDays(new Date('2024-08-17'), 5) => 2024-08-12
 */
export declare const subtractDays: (date: Date | string, days: number) => Date;
/**
 * Get start of day (midnight)
 * @example
 * startOfDay(new Date('2024-08-17T14:30:00')) => 2024-08-17T00:00:00
 */
export declare const startOfDay: (date: Date | string) => Date;
/**
 * Get end of day (23:59:59)
 * @example
 * endOfDay(new Date('2024-08-17T14:30:00')) => 2024-08-17T23:59:59
 */
export declare const endOfDay: (date: Date | string) => Date;
/**
 * Get days difference between two dates
 * @example
 * daysBetween(new Date('2024-08-17'), new Date('2024-08-20')) => 3
 */
export declare const daysBetween: (date1: Date | string, date2: Date | string) => number;
/**
 * Check if date is in the past
 * @example
 * isPast(new Date(Date.now() - 1000)) => true
 */
export declare const isPast: (date: Date | string) => boolean;
/**
 * Check if date is in the future
 * @example
 * isFuture(new Date(Date.now() + 1000)) => true
 */
export declare const isFuture: (date: Date | string) => boolean;
/**
 * Get age from birthdate
 * @example
 * getAge(new Date('1990-08-17')) => 34
 */
export declare const getAge: (birthDate: Date | string) => number;
/**
 * Get day name from date
 * @example
 * getDayName(new Date('2024-08-17')) => 'Saturday'
 */
export declare const getDayName: (date: Date | string, length?: "short" | "long") => string;
/**
 * Get month name from date
 * @example
 * getMonthName(new Date('2024-08-17')) => 'August'
 */
export declare const getMonthName: (date: Date | string, length?: "short" | "long") => string;
//# sourceMappingURL=dates.d.ts.map