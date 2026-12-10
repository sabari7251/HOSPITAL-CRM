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
export declare class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps);
    static getDerivedStateFromError(error: Error): ErrorBoundaryState;
    componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void;
    handleReset: () => void;
    render(): React.ReactNode;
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
interface ErrorFallbackProps {
    error: Error;
    onReset: () => void;
    message?: string;
}
export declare const ErrorFallback: React.FC<ErrorFallbackProps>;
/**
 * HOC to wrap component with Error Boundary
 * @example
 * const SafeComponent = withErrorBoundary(RiskyComponent);
 */
export declare const withErrorBoundary: <P extends object>(Component: React.ComponentType<P>, fallback?: React.ReactNode) => {
    (props: P): React.JSX.Element;
    displayName: string;
};
export {};
//# sourceMappingURL=ErrorBoundary.d.ts.map