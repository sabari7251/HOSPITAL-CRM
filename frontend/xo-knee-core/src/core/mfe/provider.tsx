/**
 * MFE Provider Component
 * 
 * Provides MFE context to child components
 */

import React, { ReactNode } from 'react';
import { MFEContext, createDefaultMFEContextValue } from './context';
import { IMFEContextValue } from './types';

// ============================================================================
// MFE PROVIDER COMPONENT
// ============================================================================

/**
 * MFEProvider - Provides MFE context to app
 *
 * Usage:
 * <MFEProvider>
 *   <App />
 * </MFEProvider>
 */
export function MFEProvider({
  children,
  contextValue,
}: {
  children: ReactNode;
  contextValue?: IMFEContextValue;
}): React.ReactElement {
  const value = React.useMemo(
    () => contextValue || createDefaultMFEContextValue(),
    [contextValue]
  );

  return <MFEContext.Provider value={value}>{children}</MFEContext.Provider>;
}

/**
 * withMFEProvider - HOC to wrap component with MFEProvider
 */
export function withMFEProvider(
  Component: React.ComponentType<any>,
  contextValue?: IMFEContextValue
) {
  return function MFEProviderWrapper(props: any) {
    return (
      <MFEProvider contextValue={contextValue}>
        <Component {...props} />
      </MFEProvider>
    );
  };
}
