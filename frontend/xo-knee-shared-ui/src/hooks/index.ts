/**
 * Shared Hooks
 * 
 * Collection of reusable React hooks for data fetching, state management,
 * and common functionality across the healthcare ERP application
 */

// Data fetching
export { useDataQuery, type UseDataQueryOptions, type UseDataQueryResult } from './useDataQuery';
export { useFetcher, type Fetcher, type FetcherOptions } from './useFetcher';

// Module hooks
export { useModules, useModuleCategories, useModuleById, useModulesByCategory } from './useModules';
export { useModuleStats } from './useModuleStats';

// User hooks
export { useUserProfile, useUserEntitlements, useHasPermission } from './useUserProfile';

// Theme hook
export { useThemeMode } from './useThemeMode';
