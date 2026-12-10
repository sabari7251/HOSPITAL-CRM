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

import React, { createContext, useContext, useCallback, useState } from 'react';
import {
  Snackbar,
  SnackbarContent,
  Box,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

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
 * Notification Context
 */
const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

/**
 * Notification Provider Props
 */
interface NotificationProviderProps {
  children: React.ReactNode;
  maxNotifications?: number;
}

/**
 * Get icon based on notification type
 */
const getIcon = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return <CheckCircle size={20} />;
    case 'error':
      return <AlertCircle size={20} />;
    case 'warning':
      return <AlertTriangle size={20} />;
    case 'info':
      return <Info size={20} />;
  }
};

/**
 * Get color based on notification type
 */
const getColor = (type: NotificationType, theme: any) => {
  switch (type) {
    case 'success':
      return theme.palette.success.main;
    case 'error':
      return theme.palette.error.main;
    case 'warning':
      return theme.palette.warning.main;
    case 'info':
      return theme.palette.info.main;
  }
};

/**
 * Single Notification Toast Component
 */
const NotificationToast: React.FC<{
  notification: Notification;
  onClose: (id: string) => void;
}> = ({ notification, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Snackbar
      open
      autoHideDuration={notification.duration || 5000}
      onClose={() => onClose(notification.id)}
      anchorOrigin={{ vertical: 'bottom', horizontal: isMobile ? 'center' : 'right' }}
      sx={{
        '& .MuiSnackbar-root': {
          maxWidth: isMobile ? 'calc(100% - 32px)' : 400,
        },
      }}
    >
      <SnackbarContent
        message={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ color: getColor(notification.type, theme), display: 'flex' }}>
              {getIcon(notification.type)}
            </Box>
            <span>{notification.message}</span>
          </Box>
        }
        action={
          <IconButton
            size="small"
            color="inherit"
            onClick={() => onClose(notification.id)}
            sx={{ ml: 1 }}
          >
            <X size={16} />
          </IconButton>
        }
        sx={{
          backgroundColor:
            notification.type === 'success'
              ? theme.palette.success.light
              : notification.type === 'error'
                ? theme.palette.error.light
                : notification.type === 'warning'
                  ? theme.palette.warning.light
                  : theme.palette.info.light,
          color:
            notification.type === 'success'
              ? theme.palette.success.dark
              : notification.type === 'error'
                ? theme.palette.error.dark
                : notification.type === 'warning'
                  ? theme.palette.warning.dark
                  : theme.palette.info.dark,
          borderRadius: theme.shape.borderRadius,
          boxShadow: theme.shadows[8],
        }}
      />
    </Snackbar>
  );
};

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
export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
  maxNotifications = 5,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  /**
   * Show a notification
   */
  const show = useCallback(
    (type: NotificationType, message: string, duration?: number) => {
      const id = `notification-${Date.now()}-${Math.random()}`;

      const notification: Notification = {
        id,
        type,
        message,
        duration,
      };

      setNotifications(prev => {
        const updated = [...prev, notification];

        // Keep max notifications
        if (updated.length > maxNotifications) {
          return updated.slice(-maxNotifications);
        }

        return updated;
      });

      // Auto-remove after duration
      if (duration !== Infinity) {
        const timeoutId = setTimeout(() => {
          dismiss(id);
        }, duration || 5000);

        return () => clearTimeout(timeoutId);
      }
    },
    [maxNotifications]
  );

  /**
   * Show success notification
   */
  const success = useCallback(
    (message: string, duration?: number) => {
      show('success', message, duration);
    },
    [show]
  );

  /**
   * Show error notification
   */
  const error = useCallback(
    (message: string, duration?: number) => {
      show('error', message, duration);
    },
    [show]
  );

  /**
   * Show warning notification
   */
  const warning = useCallback(
    (message: string, duration?: number) => {
      show('warning', message, duration);
    },
    [show]
  );

  /**
   * Show info notification
   */
  const info = useCallback(
    (message: string, duration?: number) => {
      show('info', message, duration);
    },
    [show]
  );

  /**
   * Dismiss specific notification
   */
  const dismiss = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  /**
   * Clear all notifications
   */
  const clear = useCallback(() => {
    setNotifications([]);
  }, []);

  const value: NotificationContextValue = {
    success,
    error,
    warning,
    info,
    show,
    dismiss,
    clear,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {/* Render all notifications */}
      {notifications.map(notification => (
        <NotificationToast
          key={notification.id}
          notification={notification}
          onClose={dismiss}
        />
      ))}
    </NotificationContext.Provider>
  );
};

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
export const useNotification = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

/**
 * Hook for success notifications
 */
export const useNotificationSuccess = () => {
  const { success } = useNotification();
  return success;
};

/**
 * Hook for error notifications
 */
export const useNotificationError = () => {
  const { error } = useNotification();
  return error;
};

/**
 * Hook for warning notifications
 */
export const useNotificationWarning = () => {
  const { warning } = useNotification();
  return warning;
};

/**
 * Hook for info notifications
 */
export const useNotificationInfo = () => {
  const { info } = useNotification();
  return info;
};
