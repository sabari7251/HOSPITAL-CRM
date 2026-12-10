/**
 * MFE (Micro Frontend) Type Definitions
 * 
 * Types for Module Federation remote MFE management
 */

import { RouteConfig } from '../types';

// ============================================================================
// MFE CONFIGURATION
// ============================================================================

/**
 * Remote MFE definition from Module Federation
 */
export interface IMFERemote {
  scope: string;      // Unique scope name (e.g., 'opd', 'his')
  url: string;        // Module Federation URL (e.g., 'http://localhost:3001')
  module?: string;    // Module to load (default: './index')
}

/**
 * Loaded MFE module
 */
export interface IMFEModule {
  bootstrap?: () => Promise<void> | void;
  mount?: (el: HTMLElement, props?: any) => Promise<void> | void;
  unmount?: (el?: HTMLElement) => Promise<void> | void;
  
  // Routes exported by MFE
  routes?: RouteConfig[];
  
  // Other exports
  [key: string]: any;
}

/**
 * MFE registration entry
 */
export interface IMFERegistration {
  id: string;                    // Unique MFE ID
  name: string;                  // Display name
  remote: IMFERemote;            // Module Federation remote config
  
  // Status tracking
  status: 'pending' | 'loading' | 'loaded' | 'error' | 'mounted';
  error?: Error;
  module?: IMFEModule;
  
  // Routes provided by MFE
  routes?: RouteConfig[];
  
  // Lifecycle tracking
  loadedAt?: Date;
  mountedAt?: Date;
  
  // Configuration
  enabled?: boolean;
  shared?: Record<string, any>;
  props?: Record<string, any>;
}

/**
 * MFE Registry
 */
export interface IMFERegistry {
  mfes: Map<string, IMFERegistration>;
  add(registration: IMFERegistration): void;
  get(id: string): IMFERegistration | undefined;
  getAll(): IMFERegistration[];
  /** All routes contributed by registered MFEs. */
  getAllRoutes(): RouteConfig[];
  /** Registrations that failed to load (carry an `error`). */
  getErrors(): IMFERegistration[];
  remove(id: string): boolean;
  clear(): void;
}

/**
 * MFE Loader options
 */
export interface IMFELoaderOptions {
  timeout?: number;              // Loading timeout in ms (default: 10000)
  retryCount?: number;           // Retry attempts (default: 3)
  retryDelay?: number;           // Delay between retries in ms (default: 1000)
  shared?: Record<string, any>;  // Shared modules/contexts
  onError?: (error: Error, mfe: IMFERegistration) => void;
  onSuccess?: (mfe: IMFERegistration) => void;
}

/**
 * MFE Loader service
 */
export interface IMFELoader {
  load(mfe: IMFERegistration, options?: IMFELoaderOptions): Promise<IMFEModule>;
  loadAll(mfes: IMFERegistration[], options?: IMFELoaderOptions): Promise<IMFEModule[]>;
  unload(mfe: IMFERegistration): Promise<void>;
}

/**
 * Shared module configuration
 */
export interface IMFESharedConfig {
  singleton?: boolean;           // Only one instance across all MFEs
  requiredVersion?: string | false;
  strictVersion?: boolean;
  eager?: boolean;               // Load immediately (not lazy)
}

/**
 * Module Federation shared modules
 */
export interface IMFESharedModules {
  react?: IMFESharedConfig;
  'react-dom'?: IMFESharedConfig;
  '@mui/material'?: IMFESharedConfig;
  'react-router-dom'?: IMFESharedConfig;
  [key: string]: IMFESharedConfig | undefined;
}

// ============================================================================
// MFE STATE
// ============================================================================

/**
 * MFE state in context
 */
export interface IMFEState {
  registry: IMFERegistry;
  loader: IMFELoader;
  loadedMFEs: Map<string, IMFEModule>;
  errors: Map<string, Error>;
}

/**
 * MFE context value
 */
export interface IMFEContextValue {
  state: IMFEState;
  registerMFE(registration: IMFERegistration): void;
  unregisterMFE(id: string): void;
  loadMFE(id: string, options?: IMFELoaderOptions): Promise<IMFEModule>;
  unloadMFE(id: string): Promise<void>;
  getMFE(id: string): IMFERegistration | undefined;
  getAllMFEs(): IMFERegistration[];
  getAllRoutes(): RouteConfig[];
  getErrors(): Map<string, Error>;
}

// ============================================================================
// MODULE FEDERATION CONFIG
// ============================================================================

/**
 * Module Federation container config
 */
export interface IModuleFederationConfig {
  name: string;                  // Container name (e.g., 'host')
  filename: string;              // Output filename
  remotes: Record<string, string>; // Remote URLs
  exposes: Record<string, string>; // Exposed modules
  shared: IMFESharedModules;     // Shared modules
}
