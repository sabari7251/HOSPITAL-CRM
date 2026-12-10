/**
 * XO Healthcare ERP - Runtime Configuration Service
 *
 * This module provides runtime configuration loading and management.
 * All configuration is loaded from the server, allowing multi-tenant
 * and multi-environment deployments without image rebuilding.
 *
 * Features:
 * - Dynamic MFE registry loading
 * - Feature flag management
 * - Environment-specific configuration
 * - Configuration caching with TTL
 * - Fallback to defaults if service unavailable
 */

(function initializeConfigService() {
  // =========================================================================
  // Configuration Service
  // =========================================================================

  const ConfigService = {
    // Configuration cache
    cache: {},
    cacheTTL: {
      mfeRegistry: 5 * 60 * 1000, // 5 minutes
      featureFlags: 1 * 60 * 1000, // 1 minute
      environment: 30 * 60 * 1000, // 30 minutes
    },
    cacheTimestamps: {},

    // =====================================================================
    // Initialize Configuration
    // =====================================================================
    
    async initialize() {
      try {
        console.log('[ConfigService] Initializing runtime configuration...');

        // Load core configuration first
        await this.loadCoreConfig();

        // Load MFE registry
        await this.loadMfeRegistry();

        // Load feature flags
        await this.loadFeatureFlags();

        // Load environment configuration
        await this.loadEnvironmentConfig();

        console.log('[ConfigService] Configuration initialized successfully');
        
        // Emit ready event
        window.dispatchEvent(new CustomEvent('configService:ready', {
          detail: { config: window.__XO_CONFIG__ }
        }));

        return true;
      } catch (error) {
        console.error('[ConfigService] Initialization failed:', error);
        
        // Emit error event but continue with defaults
        window.dispatchEvent(new CustomEvent('configService:error', {
          detail: { error: error.message }
        }));

        return false;
      }
    },

    // =====================================================================
    // Core Configuration (injected by nginx or entrypoint)
    // =====================================================================

    async loadCoreConfig() {
      const config = window.__XO_CONFIG__ || {};
      
      // Merge with defaults
      window.__XO_CONFIG__ = {
        environment: config.environment || this.getEnvVar('ENVIRONMENT') || 'production',
        version: config.version || '1.0.0',
        apiBaseUrl: config.apiBaseUrl || this.getEnvVar('API_BASE_URL') || '/api',
        mfeRegistryUrl: config.mfeRegistryUrl || this.getEnvVar('MFE_REGISTRY_URL') || '/config/mfe-registry',
        authUrl: config.authUrl || this.getEnvVar('AUTH_URL') || '/auth',
        configUrl: config.configUrl || this.getEnvVar('CONFIG_URL') || '/config',
        deploymentMode: config.deploymentMode || this.getEnvVar('DEPLOYMENT_MODE') || 'cloud',
        ...config
      };

      console.log('[ConfigService] Core configuration loaded:', {
        environment: window.__XO_CONFIG__.environment,
        deploymentMode: window.__XO_CONFIG__.deploymentMode,
        apiBaseUrl: window.__XO_CONFIG__.apiBaseUrl
      });
    },

    // =====================================================================
    // MFE Registry Loading (from Config Service)
    // =====================================================================

    async loadMfeRegistry() {
      const cacheKey = 'mfeRegistry';

      // Check cache first
      if (this.isCacheValid(cacheKey)) {
        console.log('[ConfigService] Using cached MFE registry');
        return this.cache[cacheKey];
      }

      try {
        const url = `${window.__XO_CONFIG__.mfeRegistryUrl}?v=${Date.now()}`;
        console.log('[ConfigService] Loading MFE registry from:', url);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
          },
          cache: 'no-store'
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const registry = await response.json();

        // Validate registry
        if (!registry.mfes || !Array.isArray(registry.mfes)) {
          throw new Error('Invalid MFE registry format: missing mfes array');
        }

        // Cache the registry
        this.cache[cacheKey] = registry;
        this.cacheTimestamps[cacheKey] = Date.now();

        // Update global config
        window.__XO_CONFIG__.mfes = registry.mfes;
        window.__XO_CONFIG__.mfeRegistry = registry;

        console.log('[ConfigService] MFE registry loaded:', {
          count: registry.mfes.length,
          timestamp: registry.lastUpdated
        });

        return registry;
      } catch (error) {
        console.warn('[ConfigService] Failed to load MFE registry:', error.message);

        // Use empty registry as fallback
        window.__XO_CONFIG__.mfes = [];
        window.__XO_CONFIG__.mfeRegistry = { mfes: [] };

        return { mfes: [] };
      }
    },

    // =====================================================================
    // Feature Flags Loading
    // =====================================================================

    async loadFeatureFlags() {
      const cacheKey = 'featureFlags';

      // Check cache
      if (this.isCacheValid(cacheKey)) {
        console.log('[ConfigService] Using cached feature flags');
        return this.cache[cacheKey];
      }

      try {
        const url = `${window.__XO_CONFIG__.configUrl}/feature-flags?v=${Date.now()}`;
        console.log('[ConfigService] Loading feature flags from:', url);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
          },
          cache: 'no-store'
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const flags = await response.json();

        // Cache the flags
        this.cache[cacheKey] = flags;
        this.cacheTimestamps[cacheKey] = Date.now();

        // Update global config
        window.__XO_CONFIG__.featureFlags = flags;

        console.log('[ConfigService] Feature flags loaded:', Object.keys(flags).length, 'flags');

        return flags;
      } catch (error) {
        console.warn('[ConfigService] Failed to load feature flags:', error.message);

        // Use empty flags as fallback
        window.__XO_CONFIG__.featureFlags = {};

        return {};
      }
    },

    // =====================================================================
    // Environment Configuration Loading
    // =====================================================================

    async loadEnvironmentConfig() {
      const cacheKey = 'environmentConfig';

      // Check cache
      if (this.isCacheValid(cacheKey)) {
        console.log('[ConfigService] Using cached environment config');
        return this.cache[cacheKey];
      }

      try {
        const url = `${window.__XO_CONFIG__.configUrl}/environment?v=${Date.now()}`;
        console.log('[ConfigService] Loading environment config from:', url);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
          },
          cache: 'no-store'
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const envConfig = await response.json();

        // Cache the config
        this.cache[cacheKey] = envConfig;
        this.cacheTimestamps[cacheKey] = Date.now();

        // Update global config
        window.__XO_CONFIG__.environmentConfig = envConfig;

        console.log('[ConfigService] Environment config loaded:', {
          environment: envConfig.environment,
          region: envConfig.region
        });

        return envConfig;
      } catch (error) {
        console.warn('[ConfigService] Failed to load environment config:', error.message);

        // Use basic config as fallback
        window.__XO_CONFIG__.environmentConfig = {
          environment: window.__XO_CONFIG__.environment,
          version: window.__XO_CONFIG__.version
        };

        return window.__XO_CONFIG__.environmentConfig;
      }
    },

    // =====================================================================
    // Cache Management
    // =====================================================================

    isCacheValid(key) {
      const timestamp = this.cacheTimestamps[key];
      if (!timestamp || !this.cache[key]) {
        return false;
      }

      const ttl = this.cacheTTL[key] || 5 * 60 * 1000; // 5 min default
      const age = Date.now() - timestamp;

      return age < ttl;
    },

    clearCache(key) {
      if (key) {
        delete this.cache[key];
        delete this.cacheTimestamps[key];
      } else {
        this.cache = {};
        this.cacheTimestamps = {};
      }
    },

    // =====================================================================
    // Environment Variable Access
    // =====================================================================

    getEnvVar(name) {
      // Check window.__ENV_* variables (set by nginx or entrypoint)
      const windowKey = `__ENV_${name}__`;
      if (typeof window[windowKey] !== 'undefined') {
        return window[windowKey];
      }

      // Return null if not found
      return null;
    },

    // =====================================================================
    // Feature Flag Checking
    // =====================================================================

    isFeatureEnabled(flagName) {
      const flags = window.__XO_CONFIG__?.featureFlags || {};
      const value = flags[flagName];

      // Handle string values ('true', 'false')
      if (typeof value === 'string') {
        return value.toLowerCase() === 'true';
      }

      // Handle boolean values
      return Boolean(value);
    },

    // =====================================================================
    // Configuration Getters
    // =====================================================================

    getConfig(path, defaultValue) {
      const parts = path.split('.');
      let value = window.__XO_CONFIG__;

      for (const part of parts) {
        if (value && typeof value === 'object' && part in value) {
          value = value[part];
        } else {
          return defaultValue;
        }
      }

      return value !== undefined ? value : defaultValue;
    },

    getMfeList() {
      return (window.__XO_CONFIG__?.mfes || []).filter(mfe => mfe.enabled !== false);
    },

    getMfe(mfeId) {
      const mfes = window.__XO_CONFIG__?.mfes || [];
      return mfes.find(mfe => mfe.id === mfeId);
    },

    getEnvironment() {
      return window.__XO_CONFIG__?.environment || 'production';
    },

    getApiBaseUrl() {
      return window.__XO_CONFIG__?.apiBaseUrl || '/api';
    },

    getAuthUrl() {
      return window.__XO_CONFIG__?.authUrl || '/auth';
    },

    // =====================================================================
    // Refresh Configuration
    // =====================================================================

    async refresh() {
      console.log('[ConfigService] Refreshing configuration...');
      this.clearCache();
      return this.initialize();
    }
  };

  // =========================================================================
  // Expose Service to Window
  // =========================================================================

  window.ConfigService = ConfigService;

  // =========================================================================
  // Auto-Initialize on DOMContentLoaded
  // =========================================================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ConfigService.initialize();
    });
  } else {
    // Document already loaded
    ConfigService.initialize();
  }
})();

/**
 * Usage in Application
 *
 * // Wait for configuration to be ready
 * window.addEventListener('configService:ready', () => {
 *   // Configuration is ready
 *   const config = window.__XO_CONFIG__;
 *   const mfes = ConfigService.getMfeList();
 * });
 *
 * // Check if feature is enabled
 * if (ConfigService.isFeatureEnabled('mfe-opd-enabled')) {
 *   // Load OPD MFE
 * }
 *
 * // Get specific MFE
 * const opdMfe = ConfigService.getMfe('opd');
 * const remoteEntry = opdMfe.remoteEntry;
 *
 * // Refresh configuration
 * await ConfigService.refresh();
 *
 * // Get nested config value
 * const apiUrl = ConfigService.getConfig('apiBaseUrl', '/api');
 */
