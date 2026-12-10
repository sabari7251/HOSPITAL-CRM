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
export declare const fontFamily = "var(--font-family-primary)";
export declare const typography: TypographyOptions;
/**
 * Sizes outside MUI's default variant set. Consumed as:
 *   <Typography sx={{ ...theme.customTypography.display }}>
 * (kept as a plain object rather than a new variant to avoid the
 * boilerplate of augmenting MUI's TypographyPropsVariantOverrides
 * this early in the project — revisit if "display" gets heavy use.)
 */
export declare const customTypography: {
    display: {
        fontSize: string;
        fontWeight: number;
        lineHeight: number;
    };
    bodySmall: {
        fontSize: string;
        fontWeight: number;
        lineHeight: number;
    };
};
//# sourceMappingURL=typography.d.ts.map