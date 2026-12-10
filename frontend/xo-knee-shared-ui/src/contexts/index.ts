/**
 * Contexts - Global State Providers
 * Export all context providers and hooks from here
 */

export { ThemeModeProvider, useThemeModeContext } from './ThemeModeContext';

// AuthContext moved to src/contexts/AuthContext.tsx (with mock auth for development)
// This is the primary authentication context for the host application

export {
  NotificationProvider,
  useNotification,
  useNotificationSuccess,
  useNotificationError,
  useNotificationWarning,
  useNotificationInfo,
} from './NotificationContext';
export type { NotificationType, Notification, NotificationContextValue } from './NotificationContext';
