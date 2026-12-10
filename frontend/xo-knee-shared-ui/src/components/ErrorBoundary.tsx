/**
 * Error Boundary Component
 * Catches React component errors and displays fallback UI
 * 
 * Usage:
 * ```tsx
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 * 
 * <ErrorBoundary fallback={<CustomErrorUI />}>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */

import React from 'react';
import { Box, Typography, Stack } from '@mui/material';
import { Button } from './Button/Button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Error Boundary Props
 */
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

/**
 * Error Boundary State
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

/**
 * Error Boundary Component
 * 
 * Wraps components to catch runtime errors and display graceful fallback UI.
 * 
 * @example
 * ```tsx
 * <ErrorBoundary>
 *   <PotentiallyBrokenComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error caught by boundary:', error, errorInfo);
    }

    // Update state with error info
    this.setState({ errorInfo });

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In production, you might send to error tracking service
    // sendToErrorTracker(error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            p: 3,
          }}
        >
          <Box
            sx={{
              textAlign: 'center',
              maxWidth: 500,
              p: 3,
              borderRadius: 2,
              border: '1px solid var(--border)',
              backgroundColor: 'background.paper',
            }}
          >
            {/* Error Icon */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: 2,
                color: 'error.main',
              }}
            >
              <AlertTriangle size={48} />
            </Box>

            {/* Error Title */}
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
              Something went wrong
            </Typography>

            {/* Error Message */}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              An unexpected error occurred. Please try refreshing the page or contact support if the problem persists.
            </Typography>

            {/* Error Details (Development only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <Box
                sx={{
                  mb: 2,
                  p: 2,
                  backgroundColor: 'background.default',
                  borderRadius: 1,
                  border: '1px solid var(--border)',
                  textAlign: 'left',
                  overflow: 'auto',
                  maxHeight: 200,
                }}
              >
                <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'error.main' }}>
                  <strong>Error:</strong> {this.state.error.message}
                </Typography>
                {this.state.errorInfo && (
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', display: 'block', mt: 1, color: 'text.secondary' }}>
                    <strong>Stack:</strong>
                    <pre style={{ margin: 0, overflow: 'auto', maxHeight: 150 }}>
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </Typography>
                )}
              </Box>
            )}

            {/* Action Buttons */}
            <Stack direction="row" spacing={1} sx={{ justifyContent: 'center' }}>
              <Button
                variant="contained"
                startIcon={<RefreshCw size={18} />}
                onClick={this.handleReset}
              >
                Try Again
              </Button>
              <Button
                variant="outlined"
                onClick={() => (window.location.href = '/')}
              >
                Go Home
              </Button>
            </Stack>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook version of Error Boundary
 * For functional components with error boundaries
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const [error, setError] = useState<Error | null>(null);
 *   
 *   if (error) {
 *     return <ErrorFallback error={error} onReset={() => setError(null)} />;
 *   }
 *   
 *   try {
 *     return <RiskyComponent />;
 *   } catch (err) {
 *     setError(err);
 *     return null;
 *   }
 * }
 * ```
 */
export interface ErrorFallbackProps {
  /** The caught error. Omitted when used as a static `fallback` node. */
  error?: Error;
  /** Retry handler. Omitted when there is nothing to reset. */
  onReset?: () => void;
  /** Heading override. Defaults to a generic message. */
  title?: string;
  /** Body text override. Defaults to the error's own message. */
  message?: string;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  onReset,
  title,
  message,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px',
        p: 2,
      }}
    >
      <Box
        sx={{
          textAlign: 'center',
          maxWidth: 400,
          p: 2,
          borderRadius: 1,
          border: '1px solid var(--border)',
          backgroundColor: 'background.paper',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mb: 2,
            color: 'error.main',
          }}
        >
          <AlertTriangle size={40} />
        </Box>

        <Typography variant="h6" sx={{ mb: 1 }}>
          {title || 'Oops! Something went wrong'}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {message || error?.message || 'An unexpected error occurred. Please try again.'}
        </Typography>

        {onReset && (
          <Button
            variant="contained"
            size="small"
            startIcon={<RefreshCw size={16} />}
            onClick={onReset}
          >
            Try Again
          </Button>
        )}
      </Box>
    </Box>
  );
};

/**
 * HOC to wrap component with Error Boundary
 * @example
 * const SafeComponent = withErrorBoundary(RiskyComponent);
 */
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ReactNode
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
};
