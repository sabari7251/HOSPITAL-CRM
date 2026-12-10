/**
 * Date Utility Functions
 */

/**
 * Format date to locale string
 * @example
 * formatDate(new Date('2024-08-17')) => '8/17/2024'
 * formatDate(new Date('2024-08-17'), 'long') => 'August 17, 2024'
 */
export const formatDate = (
  date: Date | string,
  format: 'short' | 'long' | 'iso' = 'short'
): string => {
  const d = typeof date === 'string' ? new Date(date) : date;

  switch (format) {
    case 'long':
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    case 'iso':
      return d.toISOString().split('T')[0];
    case 'short':
    default:
      return d.toLocaleDateString('en-US');
  }
};

/**
 * Format date and time
 * @example
 * formatDateTime(new Date('2024-08-17T14:30:00')) => '8/17/2024, 2:30 PM'
 */
export const formatDateTime = (
  date: Date | string,
  includeTime = true
): string => {
  const d = typeof date === 'string' ? new Date(date) : date;

  if (!includeTime) {
    return formatDate(d, 'short');
  }

  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format time only
 * @example
 * formatTime(new Date('2024-08-17T14:30:00')) => '2:30 PM'
 */
export const formatTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

/**
 * Get relative time string (e.g., "2 hours ago")
 * @example
 * relativeTime(new Date(Date.now() - 3600000)) => '1 hour ago'
 * relativeTime(new Date(Date.now() - 60000)) => '1 minute ago'
 */
export const relativeTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)} week${Math.floor(diffDay / 7) !== 1 ? 's' : ''} ago`;

  return formatDate(d, 'long');
};

/**
 * Check if date is today
 * @example
 * isToday(new Date()) => true
 * isToday(new Date('2024-01-01')) => false
 */
export const isToday = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
};

/**
 * Check if date is tomorrow
 */
export const isTomorrow = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return (
    d.getFullYear() === tomorrow.getFullYear() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getDate() === tomorrow.getDate()
  );
};

/**
 * Check if date is yesterday
 */
export const isYesterday = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate()
  );
};

/**
 * Add days to date
 * @example
 * addDays(new Date('2024-08-17'), 5) => 2024-08-22
 */
export const addDays = (date: Date | string, days: number): Date => {
  const d = typeof date === 'string' ? new Date(date) : new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

/**
 * Subtract days from date
 * @example
 * subtractDays(new Date('2024-08-17'), 5) => 2024-08-12
 */
export const subtractDays = (date: Date | string, days: number): Date => {
  return addDays(date, -days);
};

/**
 * Get start of day (midnight)
 * @example
 * startOfDay(new Date('2024-08-17T14:30:00')) => 2024-08-17T00:00:00
 */
export const startOfDay = (date: Date | string): Date => {
  const d = typeof date === 'string' ? new Date(date) : new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Get end of day (23:59:59)
 * @example
 * endOfDay(new Date('2024-08-17T14:30:00')) => 2024-08-17T23:59:59
 */
export const endOfDay = (date: Date | string): Date => {
  const d = typeof date === 'string' ? new Date(date) : new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

/**
 * Get days difference between two dates
 * @example
 * daysBetween(new Date('2024-08-17'), new Date('2024-08-20')) => 3
 */
export const daysBetween = (date1: Date | string, date2: Date | string): number => {
  const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
  const d2 = typeof date2 === 'string' ? new Date(date2) : date2;
  const diffMs = Math.abs(d2.getTime() - d1.getTime());
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

/**
 * Check if date is in the past
 * @example
 * isPast(new Date(Date.now() - 1000)) => true
 */
export const isPast = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.getTime() < new Date().getTime();
};

/**
 * Check if date is in the future
 * @example
 * isFuture(new Date(Date.now() + 1000)) => true
 */
export const isFuture = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.getTime() > new Date().getTime();
};

/**
 * Get age from birthdate
 * @example
 * getAge(new Date('1990-08-17')) => 34
 */
export const getAge = (birthDate: Date | string): number => {
  const d = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  const today = new Date();
  let age = today.getFullYear() - d.getFullYear();
  const monthDiff = today.getMonth() - d.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d.getDate())) {
    age--;
  }
  return age;
};

/**
 * Get day name from date
 * @example
 * getDayName(new Date('2024-08-17')) => 'Saturday'
 */
export const getDayName = (date: Date | string, length: 'short' | 'long' = 'long'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { weekday: length });
};

/**
 * Get month name from date
 * @example
 * getMonthName(new Date('2024-08-17')) => 'August'
 */
export const getMonthName = (date: Date | string, length: 'short' | 'long' = 'long'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { month: length });
};
