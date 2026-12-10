/**
 * @xo-knee/shared
 *
 * Bare-minimum shared foundation for all 24 MFEs:
 * - Components: Logo, UserAvatar, StatusBadge, PageHeader, StatCard, DataTable, SearchBar, FilterBar, EmptyState, LoadingState, ErrorState
 * - Layouts: Header, Sidebar, LoginLayout, AppShell
 * - Hooks: useThemeMode
 * - Contexts: ThemeModeContext
 * - Models: user, navigation, common, assets
 * - Factories: createQueryClient, createConfig
 * - Types: module, navigation, auth, common type definitions
 * - Config: MODULES_CONFIG, MODULE_NAVIGATIONS, helper functions
 * - Theming: buildTheme, CSS variables (colors, spacing, fonts, typography)
 */

// Types
export * from './types';

// Config
export * from './config';

// Components
export * from './components';

// Layouts (re-export)
export { Header } from './layouts/Header';
export type { HeaderProps, HeaderNotification } from './layouts/Header';

export { LoginLayout } from './layouts/LoginLayout';
export type { LoginLayoutProps } from './layouts/LoginLayout';

export { AppShell } from './layouts/AppShell';
export type { AppShellProps } from './layouts/AppShell';

export { AppLayout } from './layouts/AppLayout';
export type { AppLayoutProps } from './layouts/AppLayout';

export { Page, PageHeader, ContainerPage, PlainPage } from './layouts/PageLayout';
export type { PageProps, PageHeaderProps, ContainerPageProps, PlainPageProps } from './layouts/PageLayout';


export {
  AdminLayout,
  ClinicalLayout,
  OperationalLayout,
  RootLayout,
  type ILayoutProps,
} from './layouts/LayoutComponents';

// Hooks
export { useThemeMode } from './hooks/useThemeMode';
export {
  useDataQuery,
  type UseDataQueryOptions,
  type UseDataQueryResult,
} from './hooks/useDataQuery';
export {
  useFetcher,
  type Fetcher,
  type FetcherOptions,
} from './hooks/useFetcher';
export {
  useModules,
  useModuleCategories,
  useModuleById,
  useModulesByCategory,
} from './hooks/useModules';
export { useModuleStats } from './hooks/useModuleStats';
export {
  useUserProfile,
  useUserEntitlements,
  useHasPermission as useHasModulePermission,
} from './hooks/useUserProfile';

// Contexts
export { ThemeModeProvider, useThemeModeContext } from './contexts/ThemeModeContext';

// AuthContext moved to src/contexts/AuthContext.tsx (host-specific with mock auth)
// MFEs should use their own auth context or import from host

export {
  NotificationProvider,
  useNotification,
  useNotificationSuccess,
  useNotificationError,
  useNotificationWarning,
  useNotificationInfo,
} from './contexts/NotificationContext';
export type { NotificationType, Notification, NotificationContextValue } from './contexts/NotificationContext';

// Models
export { type AuthSession } from './models/user';
export * from './models/navigation';
export * from './models/common';
export { ASSET_PATHS } from './models/assets';

// Factories
export { createQueryClient } from './factories/createQueryClient';
export { createConfig } from './factories/createConfig';
export type { AppConfig, ToURL, ToHeaders, ToRequest, ToError } from './factories/types';

// Theming
export { buildTheme } from './styles/theme/buildTheme';

// Data & Seed
export * from './data/seedRoles';
export * from './data/seedQuery';

// Showcase
export { DesignSystemShowcase } from './showcase/DesignSystemShowcase';


