/**
 * Layout Provider Component
 * 
 * Provides layout context to child components
 */

import React, { ReactNode } from 'react';
import { LayoutContext, createDefaultLayoutContextValue } from './context';
import { ILayoutContextValue } from './types';

// ============================================================================
// LAYOUT PROVIDER
// ============================================================================

/**
 * LayoutProvider - Provides layout context to app
 *
 * Usage:
 * <LayoutProvider>
 *   <App />
 * </LayoutProvider>
 */
export function LayoutProvider({
  children,
  contextValue,
}: {
  children: ReactNode;
  contextValue?: ILayoutContextValue;
}): React.ReactElement {
  const value = React.useMemo(
    () => contextValue || createDefaultLayoutContextValue(),
    [contextValue]
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}

/**
 * withLayoutProvider - HOC to wrap component with LayoutProvider
 */
export function withLayoutProvider(
  Component: React.ComponentType<any>,
  contextValue?: ILayoutContextValue
) {
  return function LayoutProviderWrapper(props: any) {
    return (
      <LayoutProvider contextValue={contextValue}>
        <Component {...props} />
      </LayoutProvider>
    );
  };
}
