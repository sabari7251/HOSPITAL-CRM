import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.handleReset = () => {
            this.setState({ hasError: false, error: undefined, errorInfo: undefined });
        };
        this.state = {
            hasError: false,
        };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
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
    render() {
        if (this.state.hasError) {
            // Use custom fallback if provided
            if (this.props.fallback) {
                return this.props.fallback;
            }
            // Default error UI
            return (_jsx(Box, { sx: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '400px',
                    p: 3,
                }, children: _jsxs(Box, { sx: {
                        textAlign: 'center',
                        maxWidth: 500,
                        p: 3,
                        borderRadius: 2,
                        border: '1px solid var(--border)',
                        backgroundColor: 'background.paper',
                    }, children: [_jsx(Box, { sx: {
                                display: 'flex',
                                justifyContent: 'center',
                                mb: 2,
                                color: 'error.main',
                            }, children: _jsx(AlertTriangle, { size: 48 }) }), _jsx(Typography, { variant: "h5", sx: { mb: 1, fontWeight: 600 }, children: "Something went wrong" }), _jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mb: 2 }, children: "An unexpected error occurred. Please try refreshing the page or contact support if the problem persists." }), process.env.NODE_ENV === 'development' && this.state.error && (_jsxs(Box, { sx: {
                                mb: 2,
                                p: 2,
                                backgroundColor: 'background.default',
                                borderRadius: 1,
                                border: '1px solid var(--border)',
                                textAlign: 'left',
                                overflow: 'auto',
                                maxHeight: 200,
                            }, children: [_jsxs(Typography, { variant: "caption", sx: { fontFamily: 'monospace', color: 'error.main' }, children: [_jsx("strong", { children: "Error:" }), " ", this.state.error.message] }), this.state.errorInfo && (_jsxs(Typography, { variant: "caption", sx: { fontFamily: 'monospace', display: 'block', mt: 1, color: 'text.secondary' }, children: [_jsx("strong", { children: "Stack:" }), _jsx("pre", { style: { margin: 0, overflow: 'auto', maxHeight: 150 }, children: this.state.errorInfo.componentStack })] }))] })), _jsxs(Stack, { direction: "row", spacing: 1, sx: { justifyContent: 'center' }, children: [_jsx(Button, { variant: "contained", startIcon: _jsx(RefreshCw, { size: 18 }), onClick: this.handleReset, children: "Try Again" }), _jsx(Button, { variant: "outlined", onClick: () => (window.location.href = '/'), children: "Go Home" })] })] }) }));
        }
        return this.props.children;
    }
}
export const ErrorFallback = ({ error, onReset, message, }) => {
    return (_jsx(Box, { sx: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '300px',
            p: 2,
        }, children: _jsxs(Box, { sx: {
                textAlign: 'center',
                maxWidth: 400,
                p: 2,
                borderRadius: 1,
                border: '1px solid var(--border)',
                backgroundColor: 'background.paper',
            }, children: [_jsx(Box, { sx: {
                        display: 'flex',
                        justifyContent: 'center',
                        mb: 2,
                        color: 'error.main',
                    }, children: _jsx(AlertTriangle, { size: 40 }) }), _jsx(Typography, { variant: "h6", sx: { mb: 1 }, children: "Oops! Something went wrong" }), _jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mb: 2 }, children: message || error.message }), _jsx(Button, { variant: "contained", size: "small", startIcon: _jsx(RefreshCw, { size: 16 }), onClick: onReset, children: "Try Again" })] }) }));
};
/**
 * HOC to wrap component with Error Boundary
 * @example
 * const SafeComponent = withErrorBoundary(RiskyComponent);
 */
export const withErrorBoundary = (Component, fallback) => {
    const WrappedComponent = (props) => (_jsx(ErrorBoundary, { fallback: fallback, children: _jsx(Component, { ...props }) }));
    WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
    return WrappedComponent;
};
//# sourceMappingURL=ErrorBoundary.js.map