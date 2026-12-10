/**
 * Material-UI Typography Configuration
 * Variant-aware: buildTypography(fonts) produces the type scale using the given
 * primary/secondary font families. Headings h1..h3 use the secondary display
 * font (e.g. Barlow for Minimal); the rest use the primary body font.
 */

import type { TypographyVariantsOptions } from '@mui/material/styles';
import type { VariantFonts } from './theme-variants';

export function buildTypography(fonts: VariantFonts): TypographyVariantsOptions {
  const { primary, secondary } = fonts;
  return {
    fontFamily: primary,
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,

    h1: { fontFamily: secondary, fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.015625em' },
    h2: { fontFamily: secondary, fontSize: '2rem', fontWeight: 800, lineHeight: 1.33, letterSpacing: '-0.0078125em' },
    h3: { fontFamily: secondary, fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h4: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: '0.0125em' },
    h5: { fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h6: { fontSize: '1.0625rem', fontWeight: 600, lineHeight: 1.56, letterSpacing: '0.0125em' },

    subtitle1: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.5, letterSpacing: '0.009375em' },
    subtitle2: { fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.57, letterSpacing: '0.0071428571em' },

    body1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.5, letterSpacing: '0.009375em' },
    body2: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.57, letterSpacing: '0.0071428571em' },

    button: { fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.71, letterSpacing: 0, textTransform: 'none' },
    caption: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.5, letterSpacing: '0.0333333333em' },
    overline: { fontSize: '0.75rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: '0.1666666667em', textTransform: 'uppercase' },
  };
}

/** Backward-compatible XO default typography (Roboto). */
export const typography: TypographyVariantsOptions = buildTypography({
  primary: '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  secondary: '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
});
