import { useState } from 'react';

export type ThemeVariant = 'xo' | 'minimal';

export function useThemeController() {
  const [variant, setVariant] = useState<ThemeVariant>('xo');
  const [mode, setMode] = useState<'light' | 'dark'>('light');

  return {
    variant,
    mode,
    setVariant,
    setMode,
  };
}
