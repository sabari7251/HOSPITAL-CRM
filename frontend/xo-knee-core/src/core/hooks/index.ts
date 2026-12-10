/**
 * @xo-knee/core Hooks
 * 
 * High-level hooks for:
 * - MFE loading and dynamic module federation
 * - Context access (useProfile, useRole, useNetwork, useDepartment, useConfig)
 * - Healthcare domain operations (usePatients, useAppointments, etc.)
 * - React Query integration
 * - Performance monitoring and tracking
 */

// ============================================================================
// CONTEXT HOOKS (Phase 1)
// ============================================================================

export {
  useConfig,
  useProfile,
  useRole,
  useNetwork,
  useDepartment,
} from '../contexts';

// ============================================================================
// REMOTE MODULE HOOK (Phase 1)
// ============================================================================

export {
  useRemote,
  clearRemoteModuleCache,
  clearRemoteModuleCacheEntry,
  getRemoteModuleCache,
  type UseRemoteOptions,
  type UseRemoteResult,
} from './useRemote';

// ============================================================================
// HEALTHCARE DOMAIN HOOKS (Phase 2)
// ============================================================================
// NOTE: useHealthcare hooks are excluded from the build — they depend on
// @xo-knee/api-client APIs that have since changed and are unused by any MFE
// (each MFE has its own data client). Re-introduce when the api-client
// integration is refreshed. (Excluded in tsconfig.json.)

// ============================================================================
// PERFORMANCE MONITORING HOOKS (Phase 4)
// ============================================================================

export {
  usePerformanceTracking,
  useNavigationTiming,
  useAPITiming,
  useMFELoadTracking,
  usePerformanceReport,
  useWebVitals,
  useMetrics,
  usePerformanceAlerts,
  useErrorRateTracking,
} from './usePerformance';
