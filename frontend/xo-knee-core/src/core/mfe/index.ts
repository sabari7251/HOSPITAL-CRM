/**
 * MFE (Micro Frontend) System
 * 
 * Module Federation integration for healthcare ERP
 */

// Types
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
} from './types';

// Registry and Loader
export { MFERegistry, MFELoader, createMFERegistration, mergeRoutesFromMFEs, getMFEErrors, getMFEStatusSummary } from './registry';

// Context and Hooks
export {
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
} from './context';

// Provider
export { MFEProvider, withMFEProvider } from './provider';
