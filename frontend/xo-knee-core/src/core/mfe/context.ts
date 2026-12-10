/**
 * MFE Context
 * 
 * React context for managing MFE state and operations
 */

import React from 'react';
import {
  IMFEContextValue,
  IMFEState,
  IMFERegistration,
  IMFEModule,
  IMFELoaderOptions,
} from './types';
import { MFERegistry, MFELoader } from './registry';
import { RouteConfig } from '../types';

// ============================================================================
// MFE CONTEXT
// ============================================================================

/**
 * MFE Context
 */
export const MFEContext = React.createContext<IMFEContextValue | null>(null);

/**
 * Create default MFE context value
 */
export function createDefaultMFEContextValue(): IMFEContextValue {
  const registry = new MFERegistry();
  const loader = new MFELoader();
  const loadedMFEs = new Map<string, IMFEModule>();
  const errors = new Map<string, Error>();

  const state: IMFEState = {
    registry,
    loader,
    loadedMFEs,
    errors,
  };

  return {
    state,
    registerMFE(registration: IMFERegistration) {
      state.registry.add(registration);
    },
    unregisterMFE(id: string) {
      state.registry.remove(id);
      state.loadedMFEs.delete(id);
      state.errors.delete(id);
    },
    async loadMFE(id: string, options?: IMFELoaderOptions) {
      const mfe = state.registry.get(id);
      if (!mfe) {
        throw new Error(`MFE not found: ${id}`);
      }

      try {
        const module = await state.loader.load(mfe, options);
        state.loadedMFEs.set(id, module);
        state.errors.delete(id);
        return module;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        state.errors.set(id, err);
        throw err;
      }
    },
    async unloadMFE(id: string) {
      const mfe = state.registry.get(id);
      if (!mfe) {
        throw new Error(`MFE not found: ${id}`);
      }

      await state.loader.unload(mfe);
      state.loadedMFEs.delete(id);
    },
    getMFE(id: string) {
      return state.registry.get(id);
    },
    getAllMFEs() {
      return state.registry.getAll();
    },
    getAllRoutes() {
      return state.registry.getAllRoutes();
    },
    getErrors() {
      return state.errors;
    },
  };
}

// ============================================================================
// MFE HOOKS
// ============================================================================

/**
 * Hook to access MFE context
 */
export function useMFEContext(): IMFEContextValue {
  const context = React.useContext(MFEContext);
  if (!context) {
    throw new Error('useMFEContext must be used within MFEProvider');
  }
  return context;
}

/**
 * Hook to register MFE
 */
export function useRegisterMFE(): (registration: IMFERegistration) => void {
  const { registerMFE } = useMFEContext();
  return registerMFE;
}

/**
 * Hook to load MFE
 */
export function useLoadMFE(): (id: string, options?: IMFELoaderOptions) => Promise<IMFEModule> {
  const { loadMFE } = useMFEContext();
  return loadMFE;
}

/**
 * Hook to get all MFEs
 */
export function useAllMFEs(): IMFERegistration[] {
  const { getAllMFEs } = useMFEContext();
  return React.useMemo(() => getAllMFEs(), [getAllMFEs]);
}

/**
 * Hook to get all routes from MFEs
 */
export function useAllMFERoutes(): RouteConfig[] {
  const { getAllRoutes } = useMFEContext();
  return React.useMemo(() => getAllRoutes(), [getAllRoutes]);
}

/**
 * Hook to get MFE errors
 */
export function useMFEErrors(): Map<string, Error> {
  const { getErrors } = useMFEContext();
  return React.useMemo(() => getErrors(), [getErrors]);
}

/**
 * Hook to get single MFE
 */
export function useMFE(id: string): IMFERegistration | undefined {
  const { getMFE } = useMFEContext();
  return React.useMemo(() => getMFE(id), [id, getMFE]);
}

/**
 * Hook to load and manage MFE lifecycle
 */
export function useLoadMFEEffect(id: string, options?: IMFELoaderOptions): IMFEModule | undefined {
  const { loadMFE } = useMFEContext();
  const [module, setModule] = React.useState<IMFEModule | undefined>();
  const [error, setError] = React.useState<Error | undefined>();

  React.useEffect(() => {
    let mounted = true;

    loadMFE(id, options)
      .then((mod) => {
        if (mounted) {
          setModule(mod);
          setError(undefined);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err);
        }
      });

    return () => {
      mounted = false;
    };
  }, [id, loadMFE, options]);

  if (error) {
    throw error;
  }

  return module;
}
