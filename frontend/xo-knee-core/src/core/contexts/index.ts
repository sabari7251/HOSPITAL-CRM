/**
 * Global Singleton Contexts (TASK 2)
 * 
 * These are singleton contexts that are shared across all MFEs.
 * They use react-singleton-context to ensure only one instance exists,
 * even when MFEs load dynamically via Module Federation.
 * 
 * Without singleton contexts:
 *   Host App ConfigContext ≠ OPD MFE ConfigContext ≠ HIS MFE ConfigContext
 *   Each MFE has separate config instance (BAD!)
 * 
 * With singleton contexts:
 *   Host App ConfigContext = OPD MFE ConfigContext = HIS MFE ConfigContext
 *   All MFEs share same config instance (GOOD!)
 * 
 * Available contexts:
 * - ConfigContext (singleton): App configuration
 * - ProfileContext (singleton): User identity
 * - RoleContext (singleton): Role/permission info
 * - NetworkContext (singleton): Selected hospital
 * - DepartmentContext (singleton): Selected department
 * - FetcherContext (singleton): API client factory
 */

// Re-export all singleton contexts and hooks from singleton.ts
export {
  // Config Context
  ConfigContext,
  useConfig,
  
  // Profile Context
  ProfileContext,
  useProfile,
  
  // Role Context
  RoleContext,
  useRole,
  
  // Network Context
  NetworkContext,
  useNetwork,
  
  // Department Context
  DepartmentContext,
  useDepartment,
  
  // Fetcher Context
  FetcherContext,
  useGetFetcherFactory,
} from './singleton';
