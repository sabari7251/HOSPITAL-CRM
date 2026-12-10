/**
 * @xo-knee/core
 * 
 * Core boot infrastructure for Healthcare ERP
 * 
 * Exports:
 * - Boot components (Bootstrap, Sentinel, Routable, RootProvider)
 * - Contexts (Config, Profile, Fetcher, Role, Network, Department)
 * - Factories (createConfig, createFetcher, createQueryClient, etc.)
 * - Configuration (environment-driven config system)
 * - Types (IConfig, IProfile, RouteConfig, IFetcher, etc.)
 * - Hooks (useConfig, useProfile, useRole, useNetwork, useDepartment, useRemote, etc.)
 */

// ============================================================================
// COMPONENTS
// ============================================================================

export { PerformanceDashboard, type PerformanceDashboardProps } from '@xo-knee/shared-ui';

// ============================================================================
// XO CHARTS (shared charting library — Host + all MFEs)
// ============================================================================

export {
  Chart, useChart, type ChartProps, type ChartType,
  XoStatCard, type XoStatCardProps, type XoTone,
  XoChartCard, type XoChartCardProps,
  XoDonut, XoRadial, XoTrendArea, XoBar, type XoDatum,
} from '@xo-knee/shared-ui';

// ============================================================================
// SERVICES
// ============================================================================

export {
  PerformanceMonitor,
  performanceMonitor,
  type WebVitalsMetric,
  type CustomMetric,
  type PerformanceAlert,
  type PerformanceReport,
} from './services';

// ============================================================================
// CONFIGURATION
// ============================================================================

export {
  loadEnvConfig,
  getEnvConfig,
  resetEnvConfig,
  getConfigValue,
  getConfigValueOrDefault,
  isFeatureEnabled,
  getEndpoints,
  getRemoteEntries,
  type EnvironmentConfig,
  // React Query configuration
  createHealthcareQueryClient,
  calculateRetryDelay,
  isRetryableError,
  retryDelay,
  shouldRetryQuery,
  shouldRetryMutation,
  getStaleTime,
  getGcTime,
  createQueryOptions,
  createMutationOptions,
  setupBroadcastChannelSync,
  setupOfflineDetection,
  setupQueryPersistence,
  prefetchListQueries,
  prefetchDetailQuery,
  clearAllCache,
  DEFAULT_QUERY_OPTIONS,
  DEFAULT_MUTATION_OPTIONS,
  STALE_TIMES,
  GC_TIMES,
  DEFAULT_RETRY_CONFIG,
  // Provider flattening
  BootContext,
  BootProvider,
  StandaloneProvider,
  useBoot,
  useBootSelector,
  useBootConfig,
  useBootProfile,
  useBootRBAC,
  useBootNetwork,
  useBootDepartment,
  useBootFetcher,
  PROVIDER_NESTING_COMPARISON,
  type RetryConfig,
  type IBootContext,
  type BootProviderProps,
  type StandaloneProviderProps,
} from './config';

// ============================================================================
// BOOT COMPONENTS
// ============================================================================

export { RootProvider, RootProviderWithLayout } from './RootProvider';
export { Bootstrap } from './boots/Bootstrap';
export {
  Sentinel,
  filterRoutes,
  groupRoutesByLayout,
  userHasRole,
  userHasPermission,
  isAccessibleInContext,
  RouteErrorBoundary,
} from './boots/Sentinel';
export {
  Routable,
  findRoute,
  findRoutesByPattern,
  getRoutesByLevel,
  generateBreadcrumbs,
  routeConfigToRouteElement,
  useRouteState,
  useRouteNavigation,
  useCurrentRoute,
  RouteStateContext,
  LoadingFallback,
  NotFound,
  ErrorFallback,
} from './boots/Routable';
// Per-route Suspense boundaries (Task 15) live in RoutableSuspense.
export {
  RouteWithSuspense,
  RouteErrorBoundary as RouteErrorBoundaryComponent,
  DelayedLoadingComponent,
  useRouteSuspense,
  lazyRouteComponent,
  prefetchRoute,
  prefetchRoutes,
  getRouteSuspenseMetrics,
  recordRouteStarted,
  recordRouteCompleted,
  recordRouteError,
  logRouteSuspensePerformance,
  SUSPENSE_PRESETS,
  type RouteSuspenseConfig,
  type RouteSuspenseMetrics,
} from './boots/RoutableSuspense';

// ============================================================================
// CONTEXTS & HOOKS
// ============================================================================

export {
  ConfigContext,
  ProfileContext,
  FetcherContext,
  RoleContext,
  NetworkContext,
  DepartmentContext,
  useConfig,
  useProfile,
  useGetFetcherFactory,
  useNetwork,
  useDepartment,
} from './contexts';

export {
  useRemote,
  clearRemoteModuleCache,
  clearRemoteModuleCacheEntry,
  getRemoteModuleCache,
  // NOTE: Healthcare domain hooks (usePatients/useAppointments/...) are
  // temporarily excluded from the build (stale api-client integration, unused
  // by MFEs). See src/hooks/index.ts + tsconfig exclude.
  // Performance monitoring hooks (Phase 4)
  usePerformanceTracking,
  useNavigationTiming,
  useAPITiming,
  useMFELoadTracking,
  usePerformanceReport,
  useWebVitals,
  useMetrics,
  usePerformanceAlerts,
  useErrorRateTracking,
  type UseRemoteOptions,
  type UseRemoteResult,
} from './hooks';

// ============================================================================
// FACTORIES
// ============================================================================

export {
  createConfig,
  createFetcher,
  createToURL,
  createToHeaders,
  createToError,
  createQueryClient,
} from './factories';

// ============================================================================
// MFE SYSTEM
// ============================================================================

export type {
  IMFERemote,
  IMFEModule,
  IMFERegistration,
  IMFERegistry,
  IMFELoaderOptions,
  IMFELoader,
  IMFESharedConfig,
  IMFESharedModules,
  IMFEState,
  IMFEContextValue,
  IModuleFederationConfig,
} from './mfe';

export {
  MFERegistry,
  MFELoader,
  createMFERegistration,
  mergeRoutesFromMFEs,
  getMFEErrors,
  getMFEStatusSummary,
  MFEContext,
  createDefaultMFEContextValue,
  useMFEContext,
  useRegisterMFE,
  useLoadMFE,
  useAllMFEs,
  useAllMFERoutes,
  useMFEErrors,
  useMFE,
  useLoadMFEEffect,
  MFEProvider,
  withMFEProvider,
} from './mfe';

// ============================================================================
// LAYOUT SYSTEM
// ============================================================================

export type {
  IColorScheme,
  ITheme,
  IThemePalette,
  ILayoutProps,
  ILayoutDefinition,
  ILayoutManager,
  ILayoutContextState,
  ILayoutContextValue,
  ISidebarItem,
  IHeaderConfig,
  ISidebarConfig,
  IFooterConfig,
  IBreadcrumbConfig,
  LayoutType,
  ThemeType,
} from './layouts';

export {
  AdminLayout,
  ClinicalLayout,
  OperationalLayout,
  RootLayout,
  LayoutContext,
  createDefaultLayoutContextValue,
  useLayoutContext,
  useCurrentLayout,
  useSetLayout,
  useTheme,
  useThemeType,
  useToggleTheme,
  useAvailableLayouts,
  LayoutProvider,
  withLayoutProvider,
} from './layouts';

// ============================================================================
// TYPES
// ============================================================================

export type {
  IEnv,
  IConfig,
  IProfile,
  RouteConfig,
  IFetchScope,
  IFetcherOptions,
  IFetcher,
  IFetcherFactory,
  IRemote,
  IQueryOptions,
  RootProviderProps,
  BootstrapProps,
  SentinelProps,
  RoutableProps,
} from './types';


// ============================================================================
// UTILITIES
// ============================================================================

export {
  trackMFELoadStart,
  measureMFELoad,
  trackMFEBatchLoad,
  getMFELoadStats,
} from './utils/mfeLoadTracker';

// ============================================================================
// HOST & SHARED HOOKS, UTILS, ROUTES & SERVICES
// ============================================================================

export { useOrganizations } from '../hooks/useOrganizations';
export { useRole } from '../hooks/useRole';
export { useAuth, type AuthUser, type AuthContextValue } from './host-config/auth/AuthContext';
export { useAdmins } from '../hooks/useAdmins';
export { useModuleUsers } from '../hooks/useModuleUsers';
export { useModuleRequests, type ModuleAccessRequest, type ModuleRequestStatus } from '../hooks/useModuleRequests';
export { useAuthUser } from '../hooks/useAuthUser';
export { useOrgBranches } from '../hooks/useOrgBranches';
export { useModuleAccess, type ModuleAccess } from '../hooks/useModuleAccess';
export { MODULE_CAPABILITIES, DEFAULT_CAPABILITIES, getModuleCapabilities, getModuleCapabilityKeys, type ModuleCapability } from '../config/module-capabilities';
export type { Admin, AdminFormData, AdminRole, AdminModuleAccess } from '../types/admin.types';
export { RoleProvider } from '../contexts/RoleContext';
export { authorization } from '../auth/authorization';
export { apiFetch, getApiBase, setApiFetchAuthenticated } from '../utils/apiClient';
export {
  clientsRoute,
  addClientRoute,
  viewClientRoute,
  editClientRoute,
  modulesRoute,
  moduleRoute,
  adminsRoute,
  addAdminRoute,
  viewAdminRoute,
  editAdminRoute,
  usersRoute,
  addUserRoute,
  editUserRoute,
  requestsRoute,
  requestDetailRoute,
  requestAccessRoute,
  myRequestsRoute,
  buildDefaultRoute,
  getUserRole,
  getUserOrgCode,
  moduleIdFromPathname,
} from '../utils/routes';
export type { Organization } from '@xo-knee/shared/types/role.types';
export type { ModuleNav, ModuleNavItem, ModuleNavSection } from '../services/moduleNav';


