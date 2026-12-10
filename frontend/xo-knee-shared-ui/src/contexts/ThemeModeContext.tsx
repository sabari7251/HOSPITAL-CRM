import React, { createContext, useContext, type PropsWithChildren } from 'react';
import { useThemeMode, type ThemePreference, type ResolvedThemeMode } from '../hooks/useThemeMode';

export interface ThemeModeContextValue {
  preference: ThemePreference;
  resolvedMode: ResolvedThemeMode;
  setThemePreference: (preference: ThemePreference) => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue | undefined>(undefined);

/**
 * Provided once by the Host (see boots/Host.tsx). Every MFE loaded
 * through Module Federation shares this same context instance because
 * React is a federation singleton — so a theme change in the Host
 * immediately propagates to all mounted MFEs.
 */
export function ThemeModeProvider({ children }: PropsWithChildren) {
  const value = useThemeMode();
  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

export function useThemeModeContext(): ThemeModeContextValue {
  const ctx = useContext(ThemeModeContext);
  if (!ctx) {
    throw new Error('useThemeModeContext must be used within a ThemeModeProvider');
  }
  return ctx;
}
