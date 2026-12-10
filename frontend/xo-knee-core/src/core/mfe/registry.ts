/**
 * MFE Registry System
 * 
 * Manages MFE (Micro Frontend) registration, loading, and lifecycle
 */

import { IMFERegistration, IMFERegistry, IMFEModule, IMFELoaderOptions } from './types';
import { RouteConfig } from '../types';

// ============================================================================
// MFE REGISTRY
// ============================================================================

/**
 * MFE Registry - manages registered MFEs
 */
export class MFERegistry implements IMFERegistry {
  mfes: Map<string, IMFERegistration> = new Map();

  add(registration: IMFERegistration): void {
    this.mfes.set(registration.id, registration);
  }

  get(id: string): IMFERegistration | undefined {
    return this.mfes.get(id);
  }

  getAll(): IMFERegistration[] {
    return Array.from(this.mfes.values());
  }

  remove(id: string): boolean {
    return this.mfes.delete(id);
  }

  clear(): void {
    this.mfes.clear();
  }

  /**
   * Get all loaded MFEs
   */
  getLoaded(): IMFERegistration[] {
    return this.getAll().filter((mfe) => mfe.status === 'loaded' || mfe.status === 'mounted');
  }

  /**
   * Get all MFE routes
   */
  getAllRoutes(): RouteConfig[] {
    const routes: RouteConfig[] = [];
    this.getAll().forEach((mfe) => {
      if (mfe.routes) {
        routes.push(...mfe.routes);
      }
    });
    return routes;
  }

  /**
   * Get MFEs with errors
   */
  getErrors(): IMFERegistration[] {
    return this.getAll().filter((mfe) => mfe.status === 'error' && mfe.error);
  }
}

// ============================================================================
// MFE LOADER
// ============================================================================

/**
 * MFE Loader - dynamically loads MFEs from remote URLs
 */
export class MFELoader {
  private loadingCache: Map<string, Promise<IMFEModule>> = new Map();
  private loadedModules: Map<string, IMFEModule> = new Map();

  /**
   * Load a single MFE
   */
  async load(
    mfe: IMFERegistration,
    options: IMFELoaderOptions = {}
  ): Promise<IMFEModule> {
    // Check cache
    if (this.loadedModules.has(mfe.id)) {
      return this.loadedModules.get(mfe.id)!;
    }

    // Check loading promise
    if (this.loadingCache.has(mfe.id)) {
      return this.loadingCache.get(mfe.id)!;
    }

    // Create loading promise
    const loadPromise = this._loadWithRetry(mfe, options);
    this.loadingCache.set(mfe.id, loadPromise);

    try {
      const module = await loadPromise;
      this.loadedModules.set(mfe.id, module);
      mfe.module = module;
      mfe.status = 'loaded';
      mfe.loadedAt = new Date();

      if (options.onSuccess) {
        options.onSuccess(mfe);
      }

      return module;
    } catch (error) {
      mfe.status = 'error';
      mfe.error = error instanceof Error ? error : new Error(String(error));

      if (options.onError) {
        options.onError(mfe.error, mfe);
      }

      throw error;
    } finally {
      this.loadingCache.delete(mfe.id);
    }
  }

  /**
   * Load multiple MFEs
   */
  async loadAll(
    mfes: IMFERegistration[],
    options: IMFELoaderOptions = {}
  ): Promise<IMFEModule[]> {
    return Promise.all(mfes.map((mfe) => this.load(mfe, options)));
  }

  /**
   * Unload MFE
   */
  async unload(mfe: IMFERegistration): Promise<void> {
    if (mfe.module?.unmount) {
      await mfe.module.unmount();
    }

    this.loadedModules.delete(mfe.id);
    mfe.module = undefined;
    mfe.status = 'pending';
  }

  /**
   * Clear all loaded modules
   */
  async clearAll(): Promise<void> {
    const unloadPromises = Array.from(this.loadedModules.keys()).map((id) => {
      const mfe = Array.from(this.loadedModules.values()).find((m) => m);
      if (mfe) {
        return this.unload({ id } as IMFERegistration);
      }
      return Promise.resolve();
    });

    await Promise.all(unloadPromises);
    this.loadedModules.clear();
    this.loadingCache.clear();
  }

  /**
   * Load with retry logic
   */
  private async _loadWithRetry(
    mfe: IMFERegistration,
    options: IMFELoaderOptions
  ): Promise<IMFEModule> {
    const retryCount = options.retryCount ?? 3;
    const retryDelay = options.retryDelay ?? 1000;
    const timeout = options.timeout ?? 10000;

    let lastError: Error | undefined;

    for (let attempt = 0; attempt < retryCount; attempt++) {
      try {
        mfe.status = 'loading';
        return await this._loadMFE(mfe, timeout, options.shared);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < retryCount - 1) {
          // Wait before retry
          await new Promise((resolve) => setTimeout(resolve, retryDelay * (attempt + 1)));
        }
      }
    }

    throw lastError || new Error(`Failed to load MFE: ${mfe.id}`);
  }

  /**
   * Load MFE module
   */
  private async _loadMFE(
    mfe: IMFERegistration,
    timeout: number,
    shared?: Record<string, any>
  ): Promise<IMFEModule> {
    // Create timeout promise
    const timeoutPromise = new Promise<never>((_, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`MFE load timeout: ${mfe.id}`)),
        timeout
      );
      return () => clearTimeout(timer);
    });

    // Create loading promise
    const loadPromise = (async () => {
      try {
        // Load remote container
        await this._loadRemoteEntry(mfe.remote.url);

        // Initialize shared modules if needed
        if (shared) {
          // Shared context will be injected via props
        }

        // Import from remote
        const scope = mfe.remote.scope;
        const module = mfe.remote.module || './index';

        // Access the remote module
        const remoteModule = await this._importRemote(scope, module);

        return remoteModule as IMFEModule;
      } catch (error) {
        throw error;
      }
    })();

    // Race between load and timeout
    return Promise.race([loadPromise, timeoutPromise]);
  }

  /**
   * Load remote entry point
   */
  private async _loadRemoteEntry(url: string): Promise<void> {
    const entryUrl = `${url}/remoteEntry.js`;

    // Check if already loaded
    if ((window as any).__MFE_LOADED__ && (window as any).__MFE_LOADED__[url]) {
      return;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = entryUrl;
      script.type = 'text/javascript';
      script.async = true;

      script.onload = () => {
        if (!(window as any).__MFE_LOADED__) {
          (window as any).__MFE_LOADED__ = {};
        }
        (window as any).__MFE_LOADED__[url] = true;
        resolve();
      };

      script.onerror = () => {
        reject(new Error(`Failed to load remote entry: ${entryUrl}`));
      };

      document.head.appendChild(script);
    });
  }

  /**
   * Import from remote scope
   */
  private async _importRemote(scope: string, module: string): Promise<any> {
    // This is a simplified version - in real implementation, would use Module Federation API
    const globalScope = (window as any);

    if (!globalScope[scope]) {
      throw new Error(`Remote scope not found: ${scope}`);
    }

    const remoteContainer = globalScope[scope];

    // Initialize remote if needed
    if (remoteContainer.init) {
      await remoteContainer.init([]);
    }

    // Get factory function
    const factory = remoteContainer.get(module);

    if (!factory) {
      throw new Error(`Module not found in ${scope}: ${module}`);
    }

    return factory();
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create default MFE registration
 */
export function createMFERegistration(
  id: string,
  name: string,
  scope: string,
  url: string,
  module?: string
): IMFERegistration {
  return {
    id,
    name,
    remote: {
      scope,
      url,
      module,
    },
    status: 'pending',
    enabled: true,
  };
}

/**
 * Merge routes from all loaded MFEs
 */
export function mergeRoutesFromMFEs(registry: IMFERegistry): RouteConfig[] {
  return registry.getAllRoutes();
}

/**
 * Get all MFE errors
 */
export function getMFEErrors(registry: IMFERegistry): Map<string, Error> {
  const errors = new Map<string, Error>();
  registry.getErrors().forEach((mfe) => {
    if (mfe.error) {
      errors.set(mfe.id, mfe.error);
    }
  });
  return errors;
}

/**
 * Get MFE status summary
 */
export function getMFEStatusSummary(registry: IMFERegistry): {
  total: number;
  loaded: number;
  loading: number;
  errors: number;
  pending: number;
} {
  const mfes = registry.getAll();
  return {
    total: mfes.length,
    loaded: mfes.filter((m) => m.status === 'loaded' || m.status === 'mounted').length,
    loading: mfes.filter((m) => m.status === 'loading').length,
    errors: mfes.filter((m) => m.status === 'error').length,
    pending: mfes.filter((m) => m.status === 'pending').length,
  };
}
