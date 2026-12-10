/**
 * Notification/Toast Context
 * Provides toast notifications across all modules
 *
 * Usage:
 * 1. Wrap your app with NotificationProvider
 * 2. Use useNotification() hook to show toasts
 *
 * @example
 * ```tsx
 * const { success, error, warning, info } = useNotification();
 *
 * success('Patient created successfully');
 * error('Failed to save patient');
 * warning('This action cannot be undone');
 * info('Processing request...');
 * ```
 */
import React from 'react';
/**
 * Notification types
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';
/**
 * Notification object
 */
export interface Notification {
    id: string;
    type: NotificationType;
    message: string;
    duration?: number;
}
/**
 * Notification context value
 */
export interface NotificationContextValue {
    success: (message: string, duration?: number) => void;
    error: (message: string, duration?: number) => void;
    warning: (message: string, duration?: number) => void;
    info: (message: string, duration?: number) => void;
    show: (type: NotificationType, message: string, duration?: number) => void;
    dismiss: (id: string) => void;
    clear: () => void;
}
/**
 * Notification Provider Props
 */
interface NotificationProviderProps {
    children: React.ReactNode;
    maxNotifications?: number;
}
/**
 * Notification Provider Component
 *
 * Wraps your app to enable toast notifications.
 *
 * @example
 * ```tsx
 * <NotificationProvider>
 *   <YourApp />
 * </NotificationProvider>
 * ```
 */
export declare const NotificationProvider: React.FC<NotificationProviderProps>;
/**
 * Hook to access notification context
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { success, error } = useNotification();
 *
 *   const handleSave = async () => {
 *     try {
 *       await savePatient(data);
 *       success('Patient saved successfully');
 *     } catch (err) {
 *       error('Failed to save patient');
 *     }
 *   };
 *
 *   return <Button onClick={handleSave}>Save</Button>;
 * }
 * ```
 */
export declare const useNotification: () => NotificationContextValue;
/**
 * Hook for success notifications
 */
export declare const useNotificationSuccess: () => (message: string, duration?: number) => void;
/**
 * Hook for error notifications
 */
export declare const useNotificationError: () => (message: string, duration?: number) => void;
/**
 * Hook for warning notifications
 */
export declare const useNotificationWarning: () => (message: string, duration?: number) => void;
/**
 * Hook for info notifications
 */
export declare const useNotificationInfo: () => (message: string, duration?: number) => void;
export {};
//# sourceMappingURL=NotificationContext.d.ts.map