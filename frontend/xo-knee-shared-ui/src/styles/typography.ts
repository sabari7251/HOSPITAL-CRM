import type { TypographyOptions } from '@mui/material/styles/createTypography';

/**
 * Centralized typography scale consumed by buildTheme().
 * Font family/weights are the CSS-variable source of truth defined in
 * css/fonts.css — mirrored here because MUI's typography config needs
 * literal values (var() strings work for fontFamily but not reliably
 * for numeric fields like fontWeight in all browsers/SSR paths).
 *
 * Do not redefine typography locally in an MFE. Consume via theme.typography.*
 */
export const fontFamily = 'var(--font-family-primary)';

export const typography: TypographyOptions = {
  fontFamily,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 700,
  h1: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.3 }, // 28px
  h2: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.33 }, // 24px
  h3: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.4 }, // 20px
  h4: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.4 }, // 18px
  h5: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.5 }, // 16px
  h6: { fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.5 }, // 14px
  subtitle1: { fontSize: '1rem', fontWeight: 500, lineHeight: 1.5 },
  subtitle2: { fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.43 },
  body1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.5 }, // Body Large 16px
  body2: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.43 }, // Body 14px
  button: { fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.5, textTransform: 'none' },
  caption: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.6 }, // 12px
  overline: {
    fontSize: '0.75rem',
    fontWeight: 600,
    lineHeight: 1.6,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
};

/**
 * Sizes outside MUI's default variant set. Consumed as:
 *   <Typography sx={{ ...theme.customTypography.display }}>
 * (kept as a plain object rather than a new variant to avoid the
 * boilerplate of augmenting MUI's TypographyPropsVariantOverrides
 * this early in the project — revisit if "display" gets heavy use.)
 */
export const customTypography = {
  display: { fontSize: '2rem', fontWeight: 700, lineHeight: 1.25 }, // 32px
  bodySmall: { fontSize: '0.8125rem', fontWeight: 400, lineHeight: 1.5 }, // 13px
};
