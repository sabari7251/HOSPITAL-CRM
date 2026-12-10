/**
 * Feature Flags System for Gradual MFE Rollout
 * 
 * Purpose:
 * - Enable/disable features without deployment
 * - Gradual rollout (% of users)
 * - A/B testing capabilities
 * - Per-user, per-role, per-organization flags
 * - Remote configuration support
 * 
 * Usage:
 * const flags = new FeatureFlags();
 * flags.registerFlag('his-v2', { rolloutPercent: 50 });
 * if (flags.isEnabled('his-v2', userId)) {
 *   // Load HIS v2
 * } else {
 *   // Load HIS v1
 * }
 */

export interface FeatureFlag {
  name: string;
  enabled: boolean;
  rolloutPercent?: number; // 0-100, percentage of users
  allowedRoles?: string[]; // e.g., ['admin', 'doctor']
  allowedOrganizations?: string[]; // e.g., ['org-1', 'org-2']
  allowedUsers?: string[]; // e.g., ['user-1', 'user-2']
  description?: string;
  deployedAt?: Date;
  expiresAt?: Date; // Auto-disable after date
  config?: Record<string, any>; // Additional config
}

export interface FeatureFlagContext {
  userId?: string;
  role?: string;
  organization?: string;
  customAttributes?: Record<string, any>;
}

/**
 * FeatureFlags
 * Manages feature flags for gradual MFE rollout and A/B testing
 */
export class FeatureFlags {
  private flags = new Map<string, FeatureFlag>();
  private evalCache = new Map<string, boolean>();
  private cacheExpiry = 60000; // 60 seconds

  /**
   * Register a feature flag
   */
  registerFlag(flagName: string, options: Partial<FeatureFlag> = {}): void {
    const flag: FeatureFlag = {
      name: flagName,
      enabled: true,
      rolloutPercent: 100,
      ...options,
    };

    this.flags.set(flagName, flag);
    console.log(`[FeatureFlags] Registered flag: ${flagName} (${flag.rolloutPercent}% rollout)`);
  }

  /**
   * Check if a feature is enabled for a user
   */
  isEnabled(flagName: string, context?: FeatureFlagContext): boolean {
    const flag = this.flags.get(flagName);

    if (!flag) {
      console.warn(`[FeatureFlags] Unknown flag: ${flagName}`);
      return false;
    }

    // Check if flag is globally disabled
    if (!flag.enabled) {
      return false;
    }

    // Check if flag has expired
    if (flag.expiresAt && new Date() > flag.expiresAt) {
      return false;
    }

    // Check user context
    if (context) {
      // Check allowed users
      if (flag.allowedUsers?.length && !flag.allowedUsers.includes(context.userId || '')) {
        return false;
      }

      // Check allowed roles
      if (flag.allowedRoles?.length && !flag.allowedRoles.includes(context.role || '')) {
        return false;
      }

      // Check allowed organizations
      if (
        flag.allowedOrganizations?.length &&
        !flag.allowedOrganizations.includes(context.organization || '')
      ) {
        return false;
      }

      // Check rollout percentage (hash-based)
      if (flag.rolloutPercent && flag.rolloutPercent < 100) {
        if (!this.isUserInRollout(flagName, context.userId, flag.rolloutPercent)) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Get flag configuration
   */
  getConfig(flagName: string): Record<string, any> {
    const flag = this.flags.get(flagName);
    return flag?.config || {};
  }

  /**
   * Update flag status
   */
  updateFlag(flagName: string, updates: Partial<FeatureFlag>): void {
    const flag = this.flags.get(flagName);
    if (!flag) {
      console.warn(`[FeatureFlags] Unknown flag: ${flagName}`);
      return;
    }

    const updated = { ...flag, ...updates };
    this.flags.set(flagName, updated);
    this.evalCache.clear(); // Clear cache on update

    console.log(`[FeatureFlags] Updated flag: ${flagName}`);
  }

  /**
   * Get all flags (for debugging)
   */
  getAllFlags(): FeatureFlag[] {
    return Array.from(this.flags.values());
  }

  /**
   * Get active flags for a context
   */
  getActiveFlags(context?: FeatureFlagContext): string[] {
    return Array.from(this.flags.values())
      .filter((flag) => this.isEnabled(flag.name, context))
      .map((flag) => flag.name);
  }

  /**
   * Determine if user should be in rollout (consistent hash-based)
   * Same user always gets same result
   */
  private isUserInRollout(flagName: string, userId: string | undefined, percent: number): boolean {
    if (!userId || percent >= 100) {
      return true;
    }

    const cacheKey = `${flagName}:${userId}`;
    if (this.evalCache.has(cacheKey)) {
      return this.evalCache.get(cacheKey) || false;
    }

    // Hash user + flag to consistent value
    const hash = this.hashString(`${flagName}:${userId}`);
    const inRollout = (hash % 100) < percent;

    this.evalCache.set(cacheKey, inRollout);

    // Clear cache after expiry
    setTimeout(() => this.evalCache.delete(cacheKey), this.cacheExpiry);

    return inRollout;
  }

  /**
   * Simple hash function for consistent rollout
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }
}

// Singleton instance
export const featureFlags = new FeatureFlags();

/**
 * Initialize common feature flags
 */
export function initializeDefaultFlags(): void {
  // Per-module enablement flags (mfe-<id>-enabled), matching the 18 modules in
  // shared MODULES_CONFIG / mfe-manifest.json and the routes in App.tsx.
  const MODULE_IDS = [
    // Clinical
    'opd', 'pes', 'physio', 'ip', 'cssd', 'his', 'pulmonary-testing',
    'lims', 'rehab-centre', 'pacs', 'patient-portal',
    // Non-Clinical
    'crm', 'hr', 'billing-finance', 'supply-chain', 'asset-management',
    'maintenance', 'reports-analytics',
  ];
  MODULE_IDS.forEach((id) => {
    featureFlags.registerFlag(`mfe-${id}-enabled`, {
      enabled: true,
      rolloutPercent: 100,
      description: `Enable ${id} module`,
    });
  });

  // Feature flags for gradual feature enablement
  featureFlags.registerFlag('advanced-reporting', {
    enabled: true,
    rolloutPercent: 75,
    description: 'Advanced reporting features',
  });

  featureFlags.registerFlag('real-time-sync', {
    enabled: true,
    rolloutPercent: 100,
    allowedRoles: ['admin'],
    description: 'Real-time data synchronization',
  });

  console.log('[FeatureFlags] Default flags initialized');
}

/**
 * React Hook: useFeatureFlag
 * Check if feature is enabled in component
 */
export function useFeatureFlag(flagName: string, context?: FeatureFlagContext): boolean {
  const [isEnabled, setIsEnabled] = React.useState(() =>
    featureFlags.isEnabled(flagName, context)
  );

  React.useEffect(() => {
    setIsEnabled(featureFlags.isEnabled(flagName, context));
  }, [flagName, context?.userId, context?.role, context?.organization]);

  return isEnabled;
}

/**
 * React Hook: useActiveFlags
 * Get all active flags for current user
 */
export function useActiveFlags(context?: FeatureFlagContext): string[] {
  const [active, setActive] = React.useState(() => featureFlags.getActiveFlags(context));

  React.useEffect(() => {
    setActive(featureFlags.getActiveFlags(context));
  }, [context?.userId, context?.role, context?.organization]);

  return active;
}

// Import React for hooks
import React from 'react';
