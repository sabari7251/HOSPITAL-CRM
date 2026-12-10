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
export { LoginLayout } from './layouts/LoginLayout';
export { AppShell } from './layouts/AppShell';
// Hooks
export { useThemeMode } from './hooks/useThemeMode';
export { useDataQuery, } from './hooks/useDataQuery';
export { useFetcher, } from './hooks/useFetcher';
export { useModules, useModuleCategories, useModuleById, useModulesByCategory, } from './hooks/useModules';
export { useModuleStats } from './hooks/useModuleStats';
export { useUserProfile, useUserEntitlements, useHasPermission as useHasModulePermission, } from './hooks/useUserProfile';
// Contexts
export { ThemeModeProvider, useThemeModeContext } from './contexts/ThemeModeContext';
// AuthContext moved to src/contexts/AuthContext.tsx (host-specific with mock auth)
// MFEs should use their own auth context or import from host
export { NotificationProvider, useNotification, useNotificationSuccess, useNotificationError, useNotificationWarning, useNotificationInfo, } from './contexts/NotificationContext';
export * from './models/navigation';
export * from './models/common';
export { ASSET_PATHS } from './models/assets';
// Factories
export { createQueryClient } from './factories/createQueryClient';
export { createConfig } from './factories/createConfig';
// Theming
export { buildTheme } from './styles/theme/buildTheme';
// Data & Seed
export * from './data/seedRoles';
export * from './data/seedQuery';
// Showcase
export { DesignSystemShowcase } from './showcase/DesignSystemShowcase';
//# sourceMappingURL=index.js.map