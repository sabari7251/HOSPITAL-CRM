/**
 * MFE Error Boundary Component
 * 
 * Catches runtime chunk loading errors or module federation crashes gracefully.
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class MFEErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[MFEErrorBoundary] Caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div style={{ padding: 24, border: '1px solid #f87171', borderRadius: 8, backgroundColor: '#fef2f2', color: '#991b1b' }}>
          <h3>Module Load Failure</h3>
          <p>{this.state.error?.message || 'An unexpected error occurred while loading this micro-frontend component.'}</p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default MFEErrorBoundary;
