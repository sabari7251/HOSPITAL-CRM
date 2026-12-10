/**
 * Configuration Factory
 * Creates IConfig from environment variables
 */

import { IEnv, IConfig } from '../types/index';

/**
 * Create configuration from environment variables
 * 
 * This runs once on app startup and initializes all configuration.
 * Environment variables are typically loaded from:
 * - public/env.js (in production)
 * - process.env (in development)
 * - window.ENV (at runtime)
 * 
 * @param env - Environment variables object
 * @returns Configuration object
 * @throws Error if required environment variables are missing
 */
export function createConfig(env: IEnv): IConfig {
  // Validate required environment variables
  const requiredVars = ['BASE_URL'];
  const missing = requiredVars.filter((v) => !env[v]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}.\n` +
      `Check your public/env.js or .env file.\n` +
      `BASE_URL should be set to something like: http://localhost:3000`,
    );
  }

  // Extract all ENDPOINT_* and REMOTE_ENTRY_* variables
  const endpoints: Record<string, string> = {};
  const remotes: Record<string, string> = {};

  Object.entries(env).forEach(([key, value]) => {
    // Process ENDPOINT_* variables
    // e.g., ENDPOINT_AUTH -> endpoints.auth, ENDPOINT_HIS -> endpoints.his
    if (key.startsWith('ENDPOINT_') && value) {
      const serviceName = key.replace('ENDPOINT_', '').toLowerCase();
      endpoints[serviceName] = value;
    }

    // Process REMOTE_ENTRY_* variables
    // e.g., REMOTE_ENTRY_OPD -> remotes.opd, REMOTE_ENTRY_HIS -> remotes.his
    if (key.startsWith('REMOTE_ENTRY_') && value) {
      const moduleName = key.replace('REMOTE_ENTRY_', '').toLowerCase();
      remotes[moduleName] = value;
    }
  });

  // Create and return configuration object
  return {
    appTitle: env.APP_TITLE || 'Healthcare ERP',
    baseUrl: env.BASE_URL || 'http://localhost:3000',
    basePath: env.APP_BASE_PATH || '/',
    gatewayUrl: env.BASE_URL || 'http://localhost:3000',
    endpoints,
    remotes,
  };
}
