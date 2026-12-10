/**
 * @xo-knee/host-config
 *
 * Centralized host application configuration package
 *
 * Exports:
 * - RootProvider: Unified bootstrap provider (wraps @xo-knee/core + auth + theme)
 * - AuthProvider, useAuth: Authentication context and hooks
 * - ThemeProvider: MUI theme with custom palette and typography
 * - Auth types and utilities
 * - Theme configuration and utilities
 *
 * This is the SINGLE SOURCE OF TRUTH for host app configuration
 * All host-specific setup (auth, theme, bootstrap) comes through here
 */

// Main Provider
export { RootProvider } from './RootProvider';
export type { HostRootProviderProps } from './RootProvider';

// Auth Module
export { AuthProvider, useAuth, useAuthToken } from './auth';
export type { AuthUser, AuthContextValue, AuthProviderProps } from './auth';

// Theme Module
export { AppThemeProvider as ThemeProvider } from './theme/ThemeProvider';
export type { AppThemeProviderProps } from './theme/ThemeProvider';
export { lightPalette, darkPalette, typography, themeConfig } from './theme';
export { buildPalette, buildTypography, hexAlpha } from './theme';
export { themeVariants, DEFAULT_VARIANT } from './theme';
export type { ThemeVariant, VariantPalette, VariantFonts } from './theme';
// Theme controller + switcher (brand variant + light/dark, persisted)
export {
  ThemeControllerProvider,
  useThemeController,
  type ThemeControllerValue,
  type ThemeMode,
} from './theme/ThemeController';
export { ThemeSwitcher } from '@xo-knee/shared-ui';

// Types
export type { HostConfig, EnvironmentConfig } from './types';
