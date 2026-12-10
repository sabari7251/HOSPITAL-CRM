/**
 * Shared Dependencies Configuration for Module Federation
 * 
 * Purpose:
 * - Define which dependencies are shared across all MFEs
 * - Avoid duplication (huge bundle savings)
 * - Ensure version compatibility
 * - Control singleton vs non-singleton sharing
 * 
 * Sharing Strategy:
 * - Singleton: Only one instance across all modules (React, React-Router, MUI)
 * - Non-singleton: Multiple instances allowed (utilities)
 * - Eager: Load before modules (React)
 * - Lazy: Load on demand (most dependencies)
 */

export interface SharedDependencyConfig {
  name: string;
  version: string;
  singleton: boolean;
  eager?: boolean;
  requiredVersion: string;
  strictVersion: boolean;
  description: string;
  reason: string;
}

/**
 * Core shared dependencies
 * These are shared across ALL 16 MFEs
 */
export const CORE_SHARED_DEPS: SharedDependencyConfig[] = [
  // React Ecosystem (MUST be singleton)
  {
    name: 'react',
    version: '18.3.1',
    singleton: true,
    eager: true, // Load immediately before modules
    requiredVersion: '18.3.1',
    strictVersion: false,
    description: 'Core React library',
    reason: 'Singleton required - manages component lifecycle. Early load needed for module federation bootstrap.',
  },
  {
    name: 'react-dom',
    version: '18.3.1',
    singleton: true,
    eager: true,
    requiredVersion: '18.3.1',
    strictVersion: false,
    description: 'React DOM rendering',
    reason: 'Singleton required - couples with React instance. Early load for DOM rendering.',
  },
  {
    name: 'react-router-dom',
    version: '6.20.0',
    singleton: true,
    eager: false,
    requiredVersion: '6.20.0',
    strictVersion: false,
    description: 'React Router for navigation',
    reason: 'Singleton required - maintains single routing context across modules.',
  },

  // Material-UI (MUST be singleton for theme consistency)
  {
    name: '@mui/material',
    version: '5.14.0',
    singleton: true,
    eager: false,
    requiredVersion: '5.14.0',
    strictVersion: false,
    description: 'Material-UI component library',
    reason: 'Singleton required - theme context must be shared. Prevents theme duplication.',
  },
  {
    name: '@mui/icons-material',
    version: '5.14.0',
    singleton: true,
    eager: false,
    requiredVersion: '5.14.0',
    strictVersion: false,
    description: 'Material-UI Icons',
    reason: 'Singleton required - depends on MUI material instance.',
  },
  {
    name: '@emotion/react',
    version: '11.11.0',
    singleton: true,
    eager: false,
    requiredVersion: '11.11.0',
    strictVersion: false,
    description: 'CSS-in-JS library (MUI dependency)',
    reason: 'Singleton required - emotion cache must be shared for MUI theme.',
  },
  {
    name: '@emotion/styled',
    version: '11.11.0',
    singleton: true,
    eager: false,
    requiredVersion: '11.11.0',
    strictVersion: false,
    description: 'Styled component generation',
    reason: 'Singleton required - couples with emotion/react.',
  },

  // Data Fetching (Singleton for query cache)
  {
    name: '@tanstack/react-query',
    version: '5.0.0',
    singleton: true,
    eager: false,
    requiredVersion: '5.0.0',
    strictVersion: false,
    description: 'React Query for data fetching',
    reason: 'Singleton required - query cache must be shared across modules. Prevents duplicate requests.',
  },

  // Utilities (Can be non-singleton but recommend singleton)
  {
    name: 'lucide-react',
    version: '0.344.0',
    singleton: false,
    eager: false,
    requiredVersion: '0.344.0',
    strictVersion: false,
    description: 'Icon library',
    reason: 'Non-singleton - small package, duplication acceptable.',
  },
];

/**
 * Optional shared dependencies (can be toggled)
 * These improve performance but aren't strictly required
 */
export const OPTIONAL_SHARED_DEPS: SharedDependencyConfig[] = [
  {
    name: 'axios',
    version: '1.6.0',
    singleton: false,
    eager: false,
    requiredVersion: '1.6.0',
    strictVersion: false,
    description: 'HTTP client',
    reason: 'Optional - for modules that use axios instead of fetch/react-query.',
  },
  {
    name: 'lodash-es',
    version: '4.17.21',
    singleton: false,
    eager: false,
    requiredVersion: '4.17.21',
    strictVersion: false,
    description: 'Utility library',
    reason: 'Optional - shared for modules that use lodash utilities.',
  },
];

/**
 * Build sharing statistics
 */
export const SHARING_STATS = {
  totalSharedDeps: CORE_SHARED_DEPS.length + OPTIONAL_SHARED_DEPS.length,
  singletonDeps: CORE_SHARED_DEPS.filter((d) => d.singleton).length,
  estimatedBundleSavings: '~60%', // Rough estimate
  description:
    'By sharing core dependencies, we reduce bundle size from ~7.5MB (no sharing) to ~3.5MB (with sharing)',
};

/**
 * Verify shared dependency compatibility
 */
export function verifyDependencyCompatibility(
  depName: string,
  moduleVersion: string,
  requiredVersion: string
): { compatible: boolean; reason: string } {
  // Simple semver check: MAJOR.MINOR.PATCH
  const parseVersion = (v: string) => {
    const parts = v.split('.');
    return { major: parseInt(parts[0]), minor: parseInt(parts[1]), patch: parseInt(parts[2]) };
  };

  const moduleVer = parseVersion(moduleVersion);
  const requiredVer = parseVersion(requiredVersion);

  // Compatible if major version matches
  if (moduleVer.major !== requiredVer.major) {
    return {
      compatible: false,
      reason: `Major version mismatch: ${moduleVersion} vs ${requiredVersion}`,
    };
  }

  // Warn if minor version differs
  if (moduleVer.minor !== requiredVer.minor) {
    return {
      compatible: true,
      reason: `Minor version differs (${moduleVersion} vs ${requiredVersion}), but compatible`,
    };
  }

  return { compatible: true, reason: 'Exact version match' };
}

/**
 * Get shared dependencies config for webpack
 */
export function getWebpackSharedConfig(includeOptional = false) {
  const allDeps = includeOptional ? CORE_SHARED_DEPS.concat(OPTIONAL_SHARED_DEPS) : CORE_SHARED_DEPS;

  return allDeps.reduce(
    (acc, dep) => {
      acc[dep.name] = {
        singleton: dep.singleton,
        eager: dep.eager || false,
        requiredVersion: dep.requiredVersion,
        strictVersion: dep.strictVersion,
      };
      return acc;
    },
    {} as Record<string, any>
  );
}

/**
 * Log shared dependency configuration
 */
export function logSharedDependencies(): void {
  console.group('[Module Federation] Shared Dependencies');
  console.log(`Total: ${SHARING_STATS.totalSharedDeps}`);
  console.log(`Singletons: ${SHARING_STATS.singletonDeps}`);
  console.log(`Estimated Bundle Savings: ${SHARING_STATS.estimatedBundleSavings}`);

  console.group('Core Shared');
  CORE_SHARED_DEPS.forEach((dep) => {
    const type = dep.singleton ? 'SINGLETON' : 'shared';
    const eager = dep.eager ? '[EAGER]' : '';
    console.log(`  ${dep.name}@${dep.version} - ${type} ${eager}`);
  });
  console.groupEnd();

  console.group('Optional');
  OPTIONAL_SHARED_DEPS.forEach((dep) => {
    console.log(`  ${dep.name}@${dep.version}`);
  });
  console.groupEnd();

  console.groupEnd();
}

export default {
  CORE_SHARED_DEPS,
  OPTIONAL_SHARED_DEPS,
  SHARING_STATS,
  verifyDependencyCompatibility,
  getWebpackSharedConfig,
  logSharedDependencies,
};
