/**
 * Material-UI Palette Configuration
 * Builds a MUI PaletteOptions from a brand variant + mode. The variant supplies
 * 50..900 ramps + surface tokens; this maps them to MUI's
 * lighter/light/main/dark/darker slots and text/background/action.
 */

import type { PaletteOptions } from '@mui/material/styles';
import {
  themeVariants,
  DEFAULT_VARIANT,
  type ThemeVariant,
  type VariantPalette,
} from './theme-variants';

type Mode = 'light' | 'dark';

function ramp(v: VariantPalette, key: keyof VariantPalette, mode: Mode, contrast: string) {
  const c = v[key] as VariantPalette['primary'];
  // Light uses the mid/strong end for `main`; dark shifts one step lighter so
  // colors stay legible on dark surfaces — mirrors the previous XO mapping.
  return mode === 'light'
    ? { lighter: c[100], light: c[300], main: c[500], dark: c[700], darker: c[900], contrastText: contrast }
    : { lighter: c[200], light: c[400], main: c[600], dark: c[800], darker: c[900], contrastText: contrast };
}

export function buildPalette(
  variant: ThemeVariant = DEFAULT_VARIANT,
  mode: Mode = 'light'
): PaletteOptions {
  const v = themeVariants[variant].palette;
  const s = mode === 'light' ? v.light : v.dark;
  const pc = v.primaryContrast;
  const sc = v.secondaryContrast;
  const grey500 = v.grey[500];

  return {
    mode,
    primary: ramp(v, 'primary', mode, pc),
    secondary: ramp(v, 'secondary', mode, sc),
    info: ramp(v, 'info', mode, pc),
    success: ramp(v, 'success', mode, pc),
    warning: ramp(v, 'warning', mode, v.warningContrast),
    error: ramp(v, 'error', mode, pc),
    grey: v.grey as any,
    common: v.common,
    text: {
      primary: s.textPrimary,
      secondary: s.textSecondary,
      disabled: s.textDisabled,
    },
    background: {
      paper: s.backgroundPaper,
      default: s.backgroundDefault,
    },
    action: {
      active: mode === 'light' ? v.primary[600] : v.primary[500],
      hover: hexAlpha(grey500, 0.08),
      selected: hexAlpha(grey500, 0.16),
      focus: hexAlpha(grey500, 0.24),
      disabled: hexAlpha(grey500, 0.8),
      disabledBackground: hexAlpha(grey500, 0.24),
    },
    divider: s.divider,
  };
}

/** Convert #RRGGBB + alpha -> rgba() string. Accepts already-rgba() values verbatim. */
function hexAlpha(hex: string, alpha: number): string {
  if (!hex.startsWith('#')) return hex;
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Backward-compatible XO defaults (used if a caller still imports these). */
export const lightPalette: PaletteOptions = buildPalette('xo', 'light');
export const darkPalette: PaletteOptions = buildPalette('xo', 'dark');

export { hexAlpha };
