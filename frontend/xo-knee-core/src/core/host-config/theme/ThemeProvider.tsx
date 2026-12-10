import React, { ReactNode, useMemo } from 'react';
import { ThemeProvider as MUIThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { buildPalette } from './palette';
import { buildTypography } from './typography';
import { buildComponents } from './components';
import { buildShadows, cardShadow } from './shadows';
import { themeVariants, DEFAULT_VARIANT, type ThemeVariant } from './theme-variants';

export interface AppThemeProviderProps {
  children: ReactNode;
  mode?: 'light' | 'dark';
  /** Brand variant: 'xo' (default healthcare) or 'minimal' (vui-kit look). */
  variant?: ThemeVariant;
}

/**
 * Custom Theme Provider for MUI.
 * Assembles the active theme from a brand variant + light/dark mode:
 * palette + typography (per-variant fonts) + shared component overrides +
 * soft shadow ramp. Switching variant/mode recreates the theme and — because
 * the Host shares MUI as a Module Federation singleton — re-themes every MFE.
 */
export const AppThemeProvider: React.FC<AppThemeProviderProps> = ({
  children,
  mode = 'light',
  variant = DEFAULT_VARIANT,
}) => {
  const theme = useMemo(() => {
    const def = themeVariants[variant] ?? themeVariants[DEFAULT_VARIANT];
    const greyBase = def.palette.grey[500];

    return createTheme({
      palette: buildPalette(variant, mode),
      typography: buildTypography(def.fonts),
      shape: { borderRadius: 8 },
      spacing: 8,
      shadows: buildShadows(greyBase),
      components: buildComponents(cardShadow(greyBase)),
    });
  }, [variant, mode]);

  return (
    <MUIThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MUIThemeProvider>
  );
};

export default AppThemeProvider;
