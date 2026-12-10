/**
 * Environment-Driven Configuration System
 * 
 * Loads configuration from multiple sources in priority order:
 * 1. Environment variables (VITE_*, REACT_APP_*, NODE_ENV)
 * 2. Runtime window config (window.__ENV__)
 * 3. Config file (public/env.js)
 * 4. .env file values
 * 5. Default values
 * 
 * Supports multiple deployment environments:
 * - development
 * - staging
 * - production
 * 
 * Per-environment overrides via:
 * - public/env.development.js
 * - public/env.staging.js
 * - public/env.production.js
 */

/**
 * Environment configuration interface
 */
export interface EnvironmentConfig {
  // App identity
  APP_TITLE?: string;
  BASE_URL?: string;
  APP_BASE_PATH?: string;
  ENVIRONMENT?: 'development' | 'staging' | 'production';
  DEBUG?: boolean;

  // API Endpoints (one per service)
  ENDPOINT_AUTH?: string;
  ENDPOINT_HIS?: string;
  ENDPOINT_OPD?: string;
  ENDPOINT_ADMIN?: string;
  ENDPOINT_PACS?: string;
  ENDPOINT_LIMS?: string;
  ENDPOINT_GATEWAY?: string;

  // Remote MFE Entry Points (Module Federation)
  REMOTE_HIS?: string;
  REMOTE_OPD?: string;
  REMOTE_PACS?: string;
  REMOTE_LIMS?: string;
  REMOTE_GATEWAY?: string;

  // Feature Flags
  FEATURE_TELEMEDICINE?: boolean;
  FEATURE_ANALYTICS?: boolean;
  FEATURE_AUDIT_LOGGING?: boolean;
  FEATURE_BETA?: boolean;

  // Auth Configuration
  AUTH_TIMEOUT_MS?: number;
  AUTH_TOKEN_STORAGE?: 'localStorage' | 'sessionStorage' | 'memory';
  AUTH_REDIRECT_URL?: string;

  // API Configuration
  API_TIMEOUT_MS?: number;
  API_MAX_RETRIES?: number;
  API_RETRY_DELAY_MS?: number;

  // Cache Configuration
  CACHE_ENABLED?: boolean;
  CACHE_TTL_MS?: number;

  // Logging
  LOG_LEVEL?: 'debug' | 'info' | 'warn' | 'error';
  LOG_TO_CONSOLE?: boolean;
  LOG_TO_SERVER?: boolean;

  // Custom domain-specific settings
  [key: string]: string | number | boolean | undefined;
}

/**
 * Default environment configuration
 */
const DEFAULT_CONFIG: EnvironmentConfig = {
  APP_TITLE: 'XO-Knee ERP',
  BASE_URL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
  APP_BASE_PATH: '/app',
  ENVIRONMENT: 'development',
  DEBUG: false,

  // Default endpoints (should be overridden per deployment)
  ENDPOINT_AUTH: 'http://localhost:4001',
  ENDPOINT_GATEWAY: 'http://localhost:4000',

  // Auth
  AUTH_TIMEOUT_MS: 30000,
  AUTH_TOKEN_STORAGE: 'localStorage',

  // API
  API_TIMEOUT_MS: 30000,
  API_MAX_RETRIES: 3,
  API_RETRY_DELAY_MS: 1000,

  // Cache
  CACHE_ENABLED: true,
  CACHE_TTL_MS: 5 * 60 * 1000, // 5 minutes

  // Logging
  LOG_LEVEL: 'info',
  LOG_TO_CONSOLE: true,
  LOG_TO_SERVER: false,

  // Feature flags
  FEATURE_TELEMEDICINE: false,
  FEATURE_ANALYTICS: true,
  FEATURE_AUDIT_LOGGING: true,
  FEATURE_BETA: false,
};

/**
 * Environment-specific overrides
 */
const ENV_OVERRIDES: Record<string, EnvironmentConfig> = {
  development: {
    DEBUG: true,
    LOG_LEVEL: 'debug',
    LOG_TO_CONSOLE: true,
    FEATURE_BETA: true,
  },

  staging: {
    DEBUG: false,
    LOG_LEVEL: 'info',
    LOG_TO_CONSOLE: true,
    LOG_TO_SERVER: true,
    FEATURE_BETA: true,
  },

  production: {
    DEBUG: false,
    LOG_LEVEL: 'warn',
    LOG_TO_CONSOLE: false,
    LOG_TO_SERVER: true,
    FEATURE_BETA: false,
  },
};

/**
 * Load configuration from environment variables
 * Supports both Vite (VITE_*) and Create React App (REACT_APP_*) conventions
 */
function loadFromEnvironment(): EnvironmentConfig {
  const config: EnvironmentConfig = {};

  // Keys that can be loaded from env vars
  const envKeys = [
    'APP_TITLE',
    'BASE_URL',
    'APP_BASE_PATH',
    'ENVIRONMENT',
    'DEBUG',
    'ENDPOINT_AUTH',
    'ENDPOINT_HIS',
    'ENDPOINT_OPD',
    'ENDPOINT_ADMIN',
    'ENDPOINT_PACS',
    'ENDPOINT_LIMS',
    'ENDPOINT_GATEWAY',
    'REMOTE_HIS',
    'REMOTE_OPD',
    'REMOTE_PACS',
    'REMOTE_LIMS',
    'REMOTE_GATEWAY',
    'AUTH_TIMEOUT_MS',
    'AUTH_TOKEN_STORAGE',
    'API_TIMEOUT_MS',
    'API_MAX_RETRIES',
    'API_RETRY_DELAY_MS',
    'CACHE_ENABLED',
    'CACHE_TTL_MS',
    'LOG_LEVEL',
    'LOG_TO_CONSOLE',
    'LOG_TO_SERVER',
    'FEATURE_TELEMEDICINE',
    'FEATURE_ANALYTICS',
    'FEATURE_AUDIT_LOGGING',
    'FEATURE_BETA',
  ];

  // Try Vite convention (VITE_*)
  for (const key of envKeys) {
    const viteKey = `VITE_${key}`;
    const value = process.env[viteKey];
    if (value !== undefined) {
      config[key] = parseEnvValue(value);
    }
  }

  // Try Create React App convention (REACT_APP_*)
  for (const key of envKeys) {
    const craKey = `REACT_APP_${key}`;
    const value = process.env[craKey];
    if (value !== undefined) {
      config[key] = parseEnvValue(value);
    }
  }

  // Try direct env vars (without prefix)
  for (const key of envKeys) {
    const value = process.env[key];
    if (value !== undefined) {
      config[key] = parseEnvValue(value);
    }
  }

  return config;
}

/**
 * Load configuration from window.__ENV__
 * Set by public/env.js or similar
 */
function loadFromWindow(): EnvironmentConfig {
  if (typeof window !== 'undefined' && (window as any).__ENV__) {
    return (window as any).__ENV__;
  }
  return {};
}

/**
 * Load configuration from .env file
 * (Requires server-side processing or bundler support)
 */
function loadFromEnvFile(): EnvironmentConfig {
  // This would typically be handled by:
  // - Vite: .env, .env.development, .env.production, .env.staging
  // - CRA: .env, .env.development, .env.production
  // - Environment variables set via deployment platform
  return {};
}

/**
 * Parse environment variable value
 * Converts strings like "true", "123", "5000" to appropriate types
 */
function parseEnvValue(value: string): string | number | boolean {
  // Boolean values
  if (value.toLowerCase() === 'true') return true;
  if (value.toLowerCase() === 'false') return false;

  // Numeric values
  if (/^\d+$/.test(value)) return Number(value);

  // String values
  return value;
}

/**
 * Merge configuration objects (later overrides earlier)
 */
function mergeConfigs(...configs: EnvironmentConfig[]): EnvironmentConfig {
  return configs.reduce((merged, config) => {
    return { ...merged, ...config };
  }, {} as EnvironmentConfig);
}

/**
 * Validate required configuration
 */
function validateConfig(config: EnvironmentConfig): void {
  const required = ['ENDPOINT_GATEWAY', 'BASE_URL'];
  const missing = required.filter((key) => !config[key]);

  if (missing.length > 0) {
    console.warn(
      `[EnvConfig] Missing required configuration: ${missing.join(', ')}. Using defaults.`
    );
  }
}

/**
 * Load environment configuration
 * 
 * Priority order:
 * 1. Default config
 * 2. Environment-specific overrides
 * 3. .env file
 * 4. window.__ENV__
 * 5. Process env vars (VITE_*, REACT_APP_*, direct)
 */
export function loadEnvConfig(): EnvironmentConfig {
  // Determine environment
  const environment =
    process.env.NODE_ENV ||
    (typeof window !== 'undefined' && (window as any).__ENV__?.ENVIRONMENT) ||
    DEFAULT_CONFIG.ENVIRONMENT;

  // Load config in priority order (later overrides earlier)
  const config = mergeConfigs(
    DEFAULT_CONFIG,
    ENV_OVERRIDES[environment] || {},
    loadFromEnvFile(),
    loadFromWindow(),
    loadFromEnvironment()
  );

  // Validate
  validateConfig(config);

  // Log configuration (debug mode only)
  if (config.DEBUG) {
    console.debug('[EnvConfig] Environment configuration loaded:', {
      environment,
      ...config,
    });
  }

  return config;
}

/**
 * Singleton instance
 */
let envConfigInstance: EnvironmentConfig | null = null;

/**
 * Get environment configuration (cached)
 */
export function getEnvConfig(): EnvironmentConfig {
  if (!envConfigInstance) {
    envConfigInstance = loadEnvConfig();
  }
  return envConfigInstance;
}

/**
 * Reset configuration (useful for testing)
 */
export function resetEnvConfig(): void {
  envConfigInstance = null;
}

/**
 * Get specific config value with type safety
 */
export function getConfigValue<T extends keyof EnvironmentConfig>(
  key: T
): EnvironmentConfig[T] {
  const config = getEnvConfig();
  return config[key];
}

/**
 * Get config value or default
 */
export function getConfigValueOrDefault<T extends keyof EnvironmentConfig>(
  key: T,
  defaultValue: NonNullable<EnvironmentConfig[T]>
): NonNullable<EnvironmentConfig[T]> {
  const value = getConfigValue(key);
  return value ?? defaultValue;
}

/**
 * Check if feature is enabled
 */
export function isFeatureEnabled(feature: string): boolean {
  const config = getEnvConfig();
  const key = `FEATURE_${feature.toUpperCase()}` as keyof EnvironmentConfig;
  return (config[key] as boolean) || false;
}

/**
 * Get all endpoints
 */
export function getEndpoints(): Record<string, string> {
  const config = getEnvConfig();
  const endpoints: Record<string, string> = {};

  for (const [key, value] of Object.entries(config)) {
    if (key.startsWith('ENDPOINT_') && typeof value === 'string') {
      const serviceName = key.replace('ENDPOINT_', '').toLowerCase();
      endpoints[serviceName] = value;
    }
  }

  return endpoints;
}

/**
 * Get all remote entry points
 */
export function getRemoteEntries(): Record<string, string> {
  const config = getEnvConfig();
  const remotes: Record<string, string> = {};

  for (const [key, value] of Object.entries(config)) {
    if (key.startsWith('REMOTE_') && typeof value === 'string') {
      const mfeName = key.replace('REMOTE_', '').toLowerCase();
      remotes[mfeName] = value;
    }
  }

  return remotes;
}

/**
 * Environment config module exports
 */
// EnvironmentConfig (a type) is already exported inline above.
export { DEFAULT_CONFIG, ENV_OVERRIDES };
