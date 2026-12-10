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
export * from './types';
export * from './config';
export * from './components';
export { Header } from './layouts/Header';
export type { HeaderProps, HeaderNotification } from './layouts/Header';
export { LoginLayout } from './layouts/LoginLayout';
export type { LoginLayoutProps } from './layouts/LoginLayout';
export { AppShell } from './layouts/AppShell';
export type { AppShellProps } from './layouts/AppShell';
export { useThemeMode } from './hooks/useThemeMode';
export { useDataQuery, type UseDataQueryOptions, type UseDataQueryResult, } from './hooks/useDataQuery';
export { useFetcher, type Fetcher, type FetcherOptions, } from './hooks/useFetcher';
export { useModules, useModuleCategories, useModuleById, useModulesByCategory, } from './hooks/useModules';
export { useModuleStats } from './hooks/useModuleStats';
export { useUserProfile, useUserEntitlements, useHasPermission as useHasModulePermission, } from './hooks/useUserProfile';
export { ThemeModeProvider, useThemeModeContext } from './contexts/ThemeModeContext';
export { NotificationProvider, useNotification, useNotificationSuccess, useNotificationError, useNotificationWarning, useNotificationInfo, } from './contexts/NotificationContext';
export type { NotificationType, Notification, NotificationContextValue } from './contexts/NotificationContext';
export { type AuthSession } from './models/user';
export * from './models/navigation';
export * from './models/common';
export { ASSET_PATHS } from './models/assets';
export { createQueryClient } from './factories/createQueryClient';
export { createConfig } from './factories/createConfig';
export type { AppConfig, ToURL, ToHeaders, ToRequest, ToError } from './factories/types';
export { buildTheme } from './styles/theme/buildTheme';
export * from './data/seedRoles';
export * from './data/seedQuery';
export { DesignSystemShowcase } from './showcase/DesignSystemShowcase';
//# sourceMappingURL=index.d.ts.map