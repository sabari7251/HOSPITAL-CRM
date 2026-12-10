/**
 * Secure Environment Configuration
 * Handles sensitive configuration without exposing secrets
 *
 * COMPLIANCE:
 * - OWASP: Never hardcode secrets
 * - HIPAA: Secure configuration management
 * - SOC2: Configuration audit
 */

/**
 * Configuration encryption/decryption utilities
 */
export interface SecureConfigOptions {
  vaultType?: 'hashicorp' | 'aws-secrets-manager' | 'env';
  vaultUrl?: string;
  vaultToken?: string;
  vaultNamespace?: string;
  encryptionKey?: string;
}

/**
 * Secure Configuration Manager
 */
export class SecureConfig {
  private static vaultType: 'hashicorp' | 'aws-secrets-manager' | 'env' = 'env';
  private static vaultUrl: string = '';
  private static vaultToken: string = '';
  private static vaultNamespace: string = '';
  private static encryptionKey: string = '';
  private static configCache: Map<string, any> = new Map();
  private static cacheExpiry: Map<string, number> = new Map();

  /**
   * Initialize secure configuration
   */
  static initialize(options: SecureConfigOptions = {}): void {
    this.vaultType = options.vaultType || 'env';
    this.vaultUrl = options.vaultUrl || process.env.VAULT_ADDR || '';
    this.vaultToken = options.vaultToken || process.env.VAULT_TOKEN || '';
    this.vaultNamespace = options.vaultNamespace || 'xo-knee';
    this.encryptionKey = options.encryptionKey || process.env.CONFIG_ENCRYPTION_KEY || '';

    console.log(`[CONFIG] Initialized with vault type: ${this.vaultType}`);
  }

  /**
   * Get configuration value securely
   */
  static async get(key: string, defaultValue?: any, cacheTTL?: number): Promise<any> {
    // Check cache first
    if (this.configCache.has(key)) {
      const expiry = this.cacheExpiry.get(key);
      if (expiry && Date.now() < expiry) {
        return this.configCache.get(key);
      } else {
        this.configCache.delete(key);
        this.cacheExpiry.delete(key);
      }
    }

    try {
      let value;

      switch (this.vaultType) {
        case 'hashicorp':
          value = await this.getFromHashiCorpVault(key);
          break;
        case 'aws-secrets-manager':
          value = await this.getFromAWSSecretsManager(key);
          break;
        case 'env':
        default:
          value = this.getFromEnvironment(key);
      }

      if (value === undefined && defaultValue !== undefined) {
        value = defaultValue;
      }

      // Cache the value
      if (value !== undefined && cacheTTL) {
        this.configCache.set(key, value);
        this.cacheExpiry.set(key, Date.now() + cacheTTL);
      }

      return value;
    } catch (error) {
      console.error(`[CONFIG] Error retrieving ${key}:`, error);

      if (defaultValue !== undefined) {
        return defaultValue;
      }

      throw error;
    }
  }

  /**
   * Get multiple configuration values
   */
  static async getMultiple(
    keys: string[],
    defaults?: Record<string, any>
  ): Promise<Record<string, any>> {
    const result: Record<string, any> = {};

    for (const key of keys) {
      result[key] = await this.get(key, defaults?.[key]);
    }

    return result;
  }

  /**
   * Get from HashiCorp Vault
   */
  private static async getFromHashiCorpVault(key: string): Promise<any> {
    if (!this.vaultUrl || !this.vaultToken) {
      throw new Error('HashiCorp Vault not configured');
    }

    const response = await fetch(`${this.vaultUrl}/v1/${this.vaultNamespace}/${key}`, {
      method: 'GET',
      headers: {
        'X-Vault-Token': this.vaultToken,
      },
    });

    if (!response.ok) {
      throw new Error(`Vault error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.data?.data?.[key] || data.data?.value;
  }

  /**
   * Get from AWS Secrets Manager
   */
  private static async getFromAWSSecretsManager(key: string): Promise<any> {
    // This requires AWS SDK - placeholder for demonstration
    // In production, use: import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";

    console.warn('[CONFIG] AWS Secrets Manager not implemented');
    return undefined;
  }

  /**
   * Get from environment variables
   */
  private static getFromEnvironment(key: string): any {
    const envKey = `VITE_${key.toUpperCase()}`;
    const value = process.env[envKey];

    if (!value) {
      console.warn(`[CONFIG] Environment variable ${envKey} not found`);
      return undefined;
    }

    // Parse JSON if it looks like JSON
    if (value.startsWith('{') || value.startsWith('[')) {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    // Parse booleans
    if (value === 'true') return true;
    if (value === 'false') return false;

    // Parse numbers
    if (!isNaN(Number(value))) return Number(value);

    return value;
  }

  /**
   * Validate configuration is secure
   */
  static validateSecurityProfile(): {
    isSecure: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    // Check environment type
    if (process.env.NODE_ENV !== 'production') {
      issues.push('Not running in production mode');
    }

    // Check for secrets in environment
    const secretPatterns = [
      /password/i,
      /secret/i,
      /token/i,
      /api_key/i,
      /private_key/i,
      /api_secret/i,
    ];

    for (const [key, value] of Object.entries(process.env)) {
      if (secretPatterns.some((pattern) => pattern.test(key))) {
        if (!key.startsWith('VITE_') && !key.startsWith('CONFIG_')) {
          issues.push(`Secret exposed in environment: ${key}`);
        }
      }
    }

    // Check vault configuration
    if (this.vaultType === 'hashicorp' && !this.vaultUrl) {
      issues.push('HashiCorp Vault configured but URL not set');
    }

    if (this.vaultType === 'hashicorp' && !this.vaultToken) {
      issues.push('HashiCorp Vault configured but token not set');
    }

    // Check encryption key
    if (this.encryptionKey.length < 32) {
      issues.push('Encryption key too short (minimum 32 characters)');
    }

    return {
      isSecure: issues.length === 0,
      issues,
    };
  }

  /**
   * Sanitize configuration for logging
   */
  static sanitizeForLogging(config: Record<string, any>): Record<string, any> {
    const sanitized: Record<string, any> = {};
    const secretPatterns = [
      /password/i,
      /secret/i,
      /token/i,
      /api_key/i,
      /private_key/i,
    ];

    for (const [key, value] of Object.entries(config)) {
      if (secretPatterns.some((pattern) => pattern.test(key))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'object') {
        sanitized[key] = this.sanitizeForLogging(value as Record<string, any>);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * Clear configuration cache
   */
  static clearCache(): void {
    this.configCache.clear();
    this.cacheExpiry.clear();
  }

  /**
   * Get configuration audit trail
   */
  static getAuditTrail(): Array<{
    timestamp: string;
    key: string;
    source: string;
  }> {
    // Placeholder for audit trail - implement based on your audit logging system
    return [];
  }
}

/**
 * Secure configuration hooks for React
 */
export function useSecureConfig(key: string, defaultValue?: any) {
  const [value, setValue] = React.useState<any>(defaultValue);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    SecureConfig.get(key, defaultValue)
      .then((result) => {
        setValue(result);
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, [key, defaultValue]);

  return { value, loading, error };
}

/**
 * Configuration validation schema
 */
export const CONFIG_SCHEMA = {
  // API Configuration
  'API_BASE_URL': {
    type: 'string',
    required: true,
    pattern: /^https:\/\//,
    description: 'API base URL (must be HTTPS)',
  },

  // Authentication
  'AUTH_TOKEN_EXPIRY': {
    type: 'number',
    required: false,
    default: 1800000, // 30 minutes
    description: 'Token expiry in milliseconds',
  },

  // TLS/Certificate
  'TLS_MIN_VERSION': {
    type: 'string',
    required: false,
    default: 'TLSv1.3',
    enum: ['TLSv1.2', 'TLSv1.3'],
    description: 'Minimum TLS version',
  },

  'ABDM_GATEWAY_PUBKEY_HASH': {
    type: 'string',
    required: true,
    pattern: /^[a-f0-9]{64}$/i,
    description: 'ABDM gateway certificate SHA-256 hash',
  },

  // Vault Configuration
  'VAULT_ADDR': {
    type: 'string',
    required: false,
    description: 'HashiCorp Vault address',
  },

  'VAULT_TOKEN': {
    type: 'string',
    required: false,
    description: 'HashiCorp Vault token (never in .env)',
  },

  // Audit Logging
  'AUDIT_LOG_ENDPOINT': {
    type: 'string',
    required: true,
    description: 'Audit log ingestion endpoint',
  },

  'AUDIT_LOG_RETENTION_DAYS': {
    type: 'number',
    required: false,
    default: 2555, // 7 years for HIPAA
    description: 'Audit log retention period',
  },
};

/**
 * Validate configuration against schema
 */
export function validateConfiguration(config: Record<string, any>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  for (const [key, schema] of Object.entries(CONFIG_SCHEMA)) {
    const value = config[key];

    // Check required
    if ((schema as any).required && !value) {
      errors.push(`Required configuration missing: ${key}`);
      continue;
    }

    if (!value) continue;

    // Check type
    if ((schema as any).type && typeof value !== (schema as any).type) {
      errors.push(`Configuration ${key} has wrong type: expected ${(schema as any).type}`);
    }

    // Check pattern
    if ((schema as any).pattern && !(schema as any).pattern.test(value)) {
      errors.push(`Configuration ${key} does not match required pattern`);
    }

    // Check enum
    if ((schema as any).enum && !(schema as any).enum.includes(value)) {
      errors.push(
        `Configuration ${key} has invalid value. Expected one of: ${(schema as any).enum.join(', ')}`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Import React for hook
import React from 'react';

export default SecureConfig;
