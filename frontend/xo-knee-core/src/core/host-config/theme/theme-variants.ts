/**
 * Theme Variants
 * ----------------------------------------------------------------------------
 * A brand "variant" is a full color + font identity that the whole app can be
 * switched to at runtime, independent of light/dark mode. This lets XO ship its
 * own healthcare brand ("xo") plus the polished Minimal/vui-kit look ("minimal")
 * and flip between them live.
 *
 * Each variant expresses colors as 50..900 ramps (+ common) — the same shape
 * palette.ts consumes — so nothing downstream needs to know which variant is
 * active. Adding a new variant = adding one entry here.
 */

export type ThemeVariant = 'xo' | 'minimal';

export interface VariantColorRamp {
  50: string; 100: string; 200: string; 300: string; 400: string;
  500: string; 600: string; 700: string; 800: string; 900: string;
}

export interface VariantPalette {
  primary: VariantColorRamp;
  secondary: VariantColorRamp;
  info: VariantColorRamp;
  success: VariantColorRamp;
  warning: VariantColorRamp;
  error: VariantColorRamp;
  grey: VariantColorRamp;
  common: { black: string; white: string };
  /** Contrast text for the primary/secondary buttons etc. */
  primaryContrast: string;
  secondaryContrast: string;
  /** Semantic warning contrast can differ (Minimal uses near-black on amber). */
  warningContrast: string;
  /** Surface tokens per mode. */
  light: VariantSurfaces;
  dark: VariantSurfaces;
}

export interface VariantSurfaces {
  textPrimary: string;
  textSecondary: string;
  textDisabled: string;
  backgroundPaper: string;
  backgroundDefault: string;
  /** Subtle neutral fill (table heads, hover zones). */
  backgroundNeutral: string;
  divider: string;
}

export interface VariantFonts {
  primary: string;
  /** Used for display headings (h1..h3). Falls back to primary if unset. */
  secondary: string;
}

// ---------------------------------------------------------------------------
// XO — the existing healthcare brand (navy/teal). Preserves current look.
// ---------------------------------------------------------------------------
const xoPalette: VariantPalette = {
  primary: {
    50: '#F0F5FF', 100: '#E8EFFE', 200: '#D4DFFD', 300: '#B8CFFC', 400: '#A3C4FA',
    500: '#315FE8', 600: '#2563EB', 700: '#1D4ED8', 800: '#1e40af', 900: '#0B2148',
  },
  secondary: {
    50: '#EFFFFE', 100: '#DFFFFC', 200: '#BFFFFA', 300: '#80E0D9', 400: '#40C1B0',
    500: '#00B4A6', 600: '#008B7F', 700: '#006258', 800: '#003831', 900: '#001C18',
  },
  info: {
    50: '#E1F5FE', 100: '#B3E5FC', 200: '#81D4FA', 300: '#4FC3F7', 400: '#29B6F6',
    500: '#0EA5E9', 600: '#0288D1', 700: '#0277BD', 800: '#01579B', 900: '#004B7A',
  },
  success: {
    50: '#F0FDF4', 100: '#DCFCE7', 200: '#BBF7D0', 300: '#86EFAC', 400: '#4ADE80',
    500: '#22C55E', 600: '#16A34A', 700: '#15803D', 800: '#166534', 900: '#0F3718',
  },
  warning: {
    50: '#FFF7ED', 100: '#FFEDD5', 200: '#FED7AA', 300: '#FDBA74', 400: '#FB923C',
    500: '#F97316', 600: '#EA580C', 700: '#C2410C', 800: '#9A360D', 900: '#7C2D12',
  },
  error: {
    50: '#FEE2E2', 100: '#FECACA', 200: '#FCA5A5', 300: '#F87171', 400: '#F54E4E',
    500: '#DC2626', 600: '#B91C1C', 700: '#991B1B', 800: '#7F1D1D', 900: '#5F1A1A',
  },
  grey: {
    50: '#F9FAFB', 100: '#F3F4F6', 200: '#E5E7EB', 300: '#D1D5DB', 400: '#9CA3AF',
    500: '#6B7280', 600: '#4B5563', 700: '#374151', 800: '#1F2937', 900: '#111827',
  },
  common: { black: '#000000', white: '#FFFFFF' },
  primaryContrast: '#FFFFFF',
  secondaryContrast: '#FFFFFF',
  warningContrast: '#FFFFFF',
  light: {
    textPrimary: '#101828',
    textSecondary: '#475467',
    textDisabled: '#98A2B3',
    backgroundPaper: '#FFFFFF',
    backgroundDefault: '#F7F9FC',
    backgroundNeutral: '#F3F4F6',
    divider: '#E7EBF2',
  },
  dark: {
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textDisabled: '#64748B',
    backgroundPaper: '#172238',
    backgroundDefault: '#0F172A',
    backgroundNeutral: '#1E293B',
    divider: '#26344D',
  },
};

// ---------------------------------------------------------------------------
// Minimal — the vui-kit-v2 (minimals.cc) look: vivid blue + purple, clean greys.
// ---------------------------------------------------------------------------
const minimalPalette: VariantPalette = {
  // vui-kit expresses lighter/light/main/dark/darker; mapped to the 50..900
  // slots palette.ts reads (100=lighter, 300=light, 500=main, 700=dark,
  // 900=darker) with intermediate slots filled for completeness.
  primary: {
    50: '#EAF4FE', 100: '#D0ECFE', 200: '#A5D6FD', 300: '#73BAFB', 400: '#3E97F7',
    500: '#1877F2', 600: '#0C5FD6', 700: '#0C44AE', 800: '#082F8C', 900: '#042174',
  },
  secondary: {
    50: '#F6EBFF', 100: '#EFD6FF', 200: '#DDB0FF', 300: '#C684FF', 400: '#A557FF',
    500: '#8E33FF', 600: '#6E22DB', 700: '#5119B7', 800: '#3B1197', 900: '#27097A',
  },
  info: {
    50: '#E6FCFB', 100: '#CAFDF5', 200: '#9CF5EF', 300: '#61F3F3', 400: '#26D9E5',
    500: '#00B8D9', 600: '#009BC4', 700: '#006C9C', 800: '#005080', 900: '#003768',
  },
  success: {
    50: '#E9FCE8', 100: '#D3FCD2', 200: '#AEF3AE', 300: '#77ED8B', 400: '#47D274',
    500: '#22C55E', 600: '#18A957', 700: '#118D57', 800: '#0B7150', 900: '#065E49',
  },
  warning: {
    50: '#FFFAE6', 100: '#FFF5CC', 200: '#FFEA99', 300: '#FFD666', 400: '#FFC13D',
    500: '#FFAB00', 600: '#DB8B00', 700: '#B76E00', 800: '#935600', 900: '#7A4100',
  },
  error: {
    50: '#FFF3EC', 100: '#FFE9D5', 200: '#FFC9AA', 300: '#FFAC82', 400: '#FF7A50',
    500: '#FF5630', 600: '#DB3423', 700: '#B71D18', 800: '#93110F', 900: '#7A0916',
  },
  grey: {
    50: '#FCFDFD', 100: '#F9FAFB', 200: '#F4F6F8', 300: '#DFE3E8', 400: '#C4CDD5',
    500: '#919EAB', 600: '#637381', 700: '#454F5B', 800: '#1C252E', 900: '#141A21',
  },
  common: { black: '#000000', white: '#FFFFFF' },
  primaryContrast: '#FFFFFF',
  secondaryContrast: '#FFFFFF',
  warningContrast: '#1C252E',
  light: {
    textPrimary: '#1C252E', // grey800
    textSecondary: '#637381', // grey600
    textDisabled: '#919EAB', // grey500
    backgroundPaper: '#FFFFFF',
    backgroundDefault: '#F9FAFB', // grey100
    backgroundNeutral: '#F4F6F8', // grey200
    divider: 'rgba(145, 158, 171, 0.2)', // grey500 / 0.2
  },
  dark: {
    textPrimary: '#FFFFFF',
    textSecondary: '#919EAB', // grey500
    textDisabled: '#637381', // grey600
    backgroundPaper: '#1C252E', // grey800
    backgroundDefault: '#141A21', // grey900
    backgroundNeutral: '#454F5B', // grey700
    divider: 'rgba(145, 158, 171, 0.2)',
  },
};

const xoFonts: VariantFonts = {
  primary: '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  secondary: '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const minimalFonts: VariantFonts = {
  primary:
    '"DM Sans Variable", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  secondary: '"Barlow", "DM Sans Variable", -apple-system, BlinkMacSystemFont, sans-serif',
};

export interface ThemeVariantDef {
  palette: VariantPalette;
  fonts: VariantFonts;
}

export const themeVariants: Record<ThemeVariant, ThemeVariantDef> = {
  xo: { palette: xoPalette, fonts: xoFonts },
  minimal: { palette: minimalPalette, fonts: minimalFonts },
};

export const DEFAULT_VARIANT: ThemeVariant = 'xo';
