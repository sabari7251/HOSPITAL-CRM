import { useCallback, useEffect, useMemo, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'xo-knee-theme-preference';

function getSystemPreference(): ResolvedThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  return 'system';
}

function applyResolvedMode(mode: ResolvedThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', mode);
}

/**
 * Owns theme preference (light / dark / system), persists it to
 * localStorage, and reflects the resolved mode onto
 * <html data-theme="..."> so CSS variables (colors.css) update
 * instantly for the Host and every mounted MFE.
 *
 * Only the Host should call this hook and pass the resolved theme
 * down via ThemeProvider. MFEs read theme through MUI's useTheme().
 */
export function useThemeMode() {
  const [preference, setPreference] = useState<ThemePreference>(() => readStoredPreference());
  const [systemMode, setSystemMode] = useState<ResolvedThemeMode>(() => getSystemPreference());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (event: MediaQueryListEvent) => {
      setSystemMode(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  const resolvedMode: ResolvedThemeMode = useMemo(
    () => (preference === 'system' ? systemMode : preference),
    [preference, systemMode]
  );

  useEffect(() => {
    applyResolvedMode(resolvedMode);
  }, [resolvedMode]);

  const setThemePreference = useCallback((next: ThemePreference) => {
    setPreference(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  }, []);

  return {
    preference,
    resolvedMode,
    setThemePreference,
  };
}
