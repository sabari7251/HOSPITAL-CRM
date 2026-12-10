import { type Theme } from '@mui/material/styles';
import { customTypography } from '../typography';
export type ThemeMode = 'light' | 'dark';
/**
 * Builds the shared MUI theme. Called once by <Host /> (in boots/) and
 * passed down via ThemeProvider. MFEs never call this themselves —
 * they consume the theme object provided by the Host through context/props.
 *
 * mode only affects palette.mode metadata; actual colors come from CSS
 * variables which are toggled separately (see hooks/useThemeMode.ts).
 */
export declare function buildTheme(mode?: ThemeMode): Theme;
/** Non-MUI-variant extra typography, attached separately (see styles/typography.ts). */
export { customTypography };
//# sourceMappingURL=buildTheme.d.ts.map