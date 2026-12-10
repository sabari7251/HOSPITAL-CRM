/**
 * XO Healthcare ERP - Runtime Configuration
 *
 * This file is served dynamically and should NOT be cached.
 * Configuration values are loaded at runtime, allowing the same Docker image
 * to be deployed to multiple environments without rebuilding.
 *
 * Usage:
 *   const config = window.__XO_CONFIG__ || {};
 *   const apiUrl = config.apiBaseUrl || '/api';
 *
 * Environment Variables (Docker):
 *   - MFE_REGISTRY_URL: URL to MFE registry (default: /config/mfe-registry)
 *   - API_BASE_URL: Backend API URL (default: /api)
 *   - AUTH_URL: Auth service URL (default: /auth)
 *   - ENVIRONMENT: Deployment environment (default: production)
 */

(function initializeConfig() {
  // Read environment variables from window or set defaults
  // In Docker, these can be injected via nginx template or entrypoint script

  window.__XO_CONFIG__ = {
    // =====================================================================
    // Environment
    // =====================================================================
    environment: window.__ENV_ENVIRONMENT__ || 'production',
    version: '1.0.0',

    // =====================================================================
    // API Configuration
    // =====================================================================
    apiBaseUrl: window.__ENV_API_BASE_URL__ || '/api',
    apiTimeout: 30000, // 30 seconds

    // =====================================================================
    // MFE Registry (Config Service)
    // =====================================================================
    mfeRegistryUrl: window.__ENV_MFE_REGISTRY_URL__ || '/config/mfe-registry',
    mfeRegistryCacheTtl: 60000, // 1 minute

    // =====================================================================
    // Auth Configuration
    // =====================================================================
    authUrl: window.__ENV_AUTH_URL__ || '/auth',
    authTokenStorageKey: 'xo-knee-auth-token',
    authUserStorageKey: 'xo-knee-auth-user',
    authExpiryStorageKey: 'xo-knee-auth-expiry',

    // =====================================================================
    // Feature Flags
    // =====================================================================
    features: {
      canaryDeployments: true,
      offlineMode: false,
      debugMode: window.__ENV_ENVIRONMENT__ === 'development',
    },

    // =====================================================================
    // Deployment Mode
    // =====================================================================
    deploymentMode: window.__ENV_DEPLOYMENT_MODE__ || 'cloud', // 'cloud' or 'on-premise'

    // =====================================================================
    // Logging
    // =====================================================================
    logging: {
      enabled: true,
      level: window.__ENV_ENVIRONMENT__ === 'development' ? 'debug' : 'error',
      persistentStorage: true,
    },

    // =====================================================================
    // Security
    // =====================================================================
    security: {
      csrfProtectionEnabled: true,
      corsEnabled: true,
      httpsRequired: window.__ENV_ENVIRONMENT__ === 'production',
    },

    // =====================================================================
    // UI Configuration
    // =====================================================================
    ui: {
      theme: 'light', // 'light' or 'dark'
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24H',
      language: 'en',
    },

    // =====================================================================
    // Performance
    // =====================================================================
    performance: {
      enableMetrics: true,
      enableTracing: window.__ENV_ENVIRONMENT__ === 'development',
      bundleAnalysis: false,
    },

    // =====================================================================
    // Advanced Configuration (read from window or defaults)
    // =====================================================================
    advanced: {
      enableModuleFederationDebug: false,
      enableNetworkDebug: false,
      enablePerformanceMonitoring: true,
      checkHealthIntervalMs: 30000,
    },
  };

  // Log configuration (debug mode only)
  if (window.__XO_CONFIG__.logging.level === 'debug') {
    console.log('[XO-Config] Runtime configuration loaded:', window.__XO_CONFIG__);
  }

  // Validate critical configuration
  if (!window.__XO_CONFIG__.apiBaseUrl) {
    console.warn('[XO-Config] apiBaseUrl not configured, using default: /api');
  }

  if (!window.__XO_CONFIG__.mfeRegistryUrl) {
    console.warn('[XO-Config] mfeRegistryUrl not configured, using default: /config/mfe-registry');
  }
})();

/**
 * Configuration Injection Methods
 *
 * Method 1: Environment Variables (Docker)
 * ========================================
 * In Docker entrypoint or nginx template:
 *
 *   export API_BASE_URL="https://api.customer.com"
 *   export MFE_REGISTRY_URL="https://api.customer.com/config/mfe-registry"
 *   export AUTH_URL="https://api.customer.com/auth"
 *   export ENVIRONMENT="production"
 *
 * Method 2: Window Variables (JavaScript)
 * ========================================
 * Set before config.js loads:
 *
 *   <script>
 *     window.__ENV_API_BASE_URL__ = '/api';
 *     window.__ENV_MFE_REGISTRY_URL__ = '/config/mfe-registry';
 *   </script>
 *   <script src="/config.js"></script>
 *
 * Method 3: Fetch Configuration (Advanced)
 * =======================================
 * Fetch from endpoint before app loads:
 *
 *   fetch('/config/load').then(r => r.json()).then(cfg => {
 *     window.__XO_CONFIG__ = cfg;
 *   });
 *
 * Method 4: Docker Environment Variables + nginx Substitution
 * ===========================================================
 * In nginx configuration template:
 *
 *   location = /config.js {
 *     return 200 'window.__XO_CONFIG__ = {
 *       apiBaseUrl: "${API_BASE_URL:-/api}",
 *       mfeRegistryUrl: "${MFE_REGISTRY_URL:-/config/mfe-registry}"
 *     };';
 *   }
 */

/**
 * Usage in Application Code
 *
 * // Import or access configuration
 * import { useConfig } from '@hooks/useConfig';
 * // or
 * const config = window.__XO_CONFIG__;
 *
 * // Use configuration
 * const apiClient = axios.create({
 *   baseURL: config.apiBaseUrl,
 *   timeout: config.apiTimeout,
 * });
 *
 * // Load MFE registry
 * const registry = await fetch(config.mfeRegistryUrl).then(r => r.json());
 *
 * // Auth
 * const token = localStorage.getItem(config.authTokenStorageKey);
 */
