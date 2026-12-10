/**
 * Layout System
 * Headless layout state engine + visual layout components re-exported from @xo-knee/shared-ui
 */

// Types
export type { IColorScheme, ITheme, IThemePalette, ILayoutProps, ILayoutDefinition, ILayoutManager, ILayoutContextState, ILayoutContextValue, ISidebarItem, IHeaderConfig, ISidebarConfig, IFooterConfig, IBreadcrumbConfig } from './types';
export type { LayoutType, ThemeType } from './types';

// Visual Components (re-exported from @xo-knee/shared-ui)
export { AdminLayout, ClinicalLayout, OperationalLayout, RootLayout } from '@xo-knee/shared-ui';

// Headless Context and Hooks
export {
  LayoutContext,
  createDefaultLayoutContextValue,
  useLayoutContext,
  useCurrentLayout,
  useSetLayout,
  useTheme,
  useThemeType,
  useToggleTheme,
  useAvailableLayouts,
} from './context';

// Provider
export { LayoutProvider, withLayoutProvider } from './provider';
