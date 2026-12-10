import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppThemeProvider } from './ThemeProvider';
import { DEFAULT_VARIANT, type ThemeVariant } from './theme-variants';

export type { ThemeVariant };

export type ThemeMode = 'light' | 'dark';

export interface ThemeControllerValue {
  variant: ThemeVariant;
  mode: ThemeMode;
  setVariant: (variant: ThemeVariant) => void;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const VARIANT_KEY = 'xo-knee-theme-variant';
const MODE_KEY = 'xo-knee-theme-mode';

const ThemeControllerContext = createContext<ThemeControllerValue | undefined>(undefined);

function readVariant(fallback: ThemeVariant): ThemeVariant {
  if (typeof window === 'undefined') return fallback;
  const v = window.localStorage.getItem(VARIANT_KEY);
  return v === 'xo' || v === 'minimal' ? v : fallback;
}

function readMode(fallback: ThemeMode): ThemeMode {
  if (typeof window === 'undefined') return fallback;
  const m = window.localStorage.getItem(MODE_KEY);
  return m === 'light' || m === 'dark' ? m : fallback;
}

export interface ThemeControllerProviderProps {
  children: React.ReactNode;
  defaultVariant?: ThemeVariant;
  defaultMode?: ThemeMode;
}

/**
 * Owns the active brand variant + light/dark mode, persists both to
 * localStorage, and renders AppThemeProvider with them. Provided once by the
 * Host (via RootProvider). Because MUI + React are Module Federation
 * singletons, changing variant/mode here re-themes the Host AND every mounted
 * MFE instantly. Consume via useThemeController() to build a switcher.
 */
export function ThemeControllerProvider({
  children,
  defaultVariant = DEFAULT_VARIANT,
  defaultMode = 'light',
}: ThemeControllerProviderProps) {
  const [variant, setVariantState] = useState<ThemeVariant>(() => readVariant(defaultVariant));
  const [mode, setModeState] = useState<ThemeMode>(() => readMode(defaultMode));

  const setVariant = useCallback((next: ThemeVariant) => {
    setVariantState(next);
    if (typeof window !== 'undefined') window.localStorage.setItem(VARIANT_KEY, next);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    if (typeof window !== 'undefined') window.localStorage.setItem(MODE_KEY, next);
  }, []);

  const toggleMode = useCallback(() => {
    setMode(mode === 'light' ? 'dark' : 'light');
  }, [mode, setMode]);

  // Reflect mode on <html data-theme> too, so any CSS-variable-driven styles
  // (e.g. shared/styles/css/colors.css) stay in sync with MUI.
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', mode);
      document.documentElement.setAttribute('data-brand', variant);
    }
  }, [mode, variant]);

  const value = useMemo<ThemeControllerValue>(
    () => ({ variant, mode, setVariant, setMode, toggleMode }),
    [variant, mode, setVariant, setMode, toggleMode]
  );

  return (
    <ThemeControllerContext.Provider value={value}>
      <AppThemeProvider variant={variant} mode={mode}>
        {children}
      </AppThemeProvider>
    </ThemeControllerContext.Provider>
  );
}

export function useThemeController(): ThemeControllerValue {
  const ctx = useContext(ThemeControllerContext);
  if (!ctx) {
    throw new Error('useThemeController must be used within a ThemeControllerProvider');
  }
  return ctx;
}
