/**
 * Configuration module for @xo-knee/core
 * 
 * Exports:
 * - Environment-driven configuration system (EnvConfig)
 * - React Query optimization and tuning (QueryConfig)
 * - Provider flattening (ProviderConfig)
 */

// ============================================================================
// ENVIRONMENT CONFIGURATION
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
} from './EnvConfig';

// ============================================================================
// REACT QUERY CONFIGURATION
// ============================================================================

export {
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
  type RetryConfig,
} from './QueryConfig';

// ============================================================================
// PROVIDER FLATTENING
// ============================================================================

export {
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
  type IBootContext,
  type BootProviderProps,
  type StandaloneProviderProps,
} from './ProviderConfig';
