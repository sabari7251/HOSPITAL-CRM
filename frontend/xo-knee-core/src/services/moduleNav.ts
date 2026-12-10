/**
 * moduleNav — loads a module MFE's exported nav manifest (each MFE
 * owns its sidebar nav; the host renders it).
 *
 * Uses __webpack_require__ to access federated remotes at runtime.
 * Unknown/not-yet-loaded modules resolve to null so the host can fall back gracefully.
 */

export interface ModuleNavItem {
  label: string;
  path: string; // relative to the module base
  icon?: string; // lucide icon name
}

export interface ModuleNavSection {
  id: string;
  title: string;
  items: ModuleNavItem[];
}

export interface ModuleNav {
  moduleId: string;
  moduleName: string;
  logo?: string;
  items: ModuleNavItem[];
  sections?: ModuleNavSection[];
}

/**
 * Module ID to remote name mapping.
 * Matches the Module Federation remote names in webpack.dev.cjs
 */
const REMOTE_MAP: Record<string, string> = {
  'crm': 'CRM',
  'hr': 'HR',
  'opd': 'OPD',
  'his': 'HIS',
  'assets': 'ASSETS',
  'asset-management': 'ASSETS',
  'prom': 'PROM',
  'billing-finance': 'BILLING',
  'analytics': 'ANALYTICS',
  'reports-analytics': 'ANALYTICS',
  'supply-chain': 'SUPPLY',
  'maintenance': 'MAINT',
  'pes': 'PES',
  'physio': 'PHYSIO',
  'ip': 'IP',
  'cssd': 'CSSD',
  'pulmonary-testing': 'PULMONARY',
  'lims': 'LIMS',
  'pacs': 'PACS',
  'rehab-centre': 'REHAB',
};

/**
 * Get webpack require - tries multiple approaches to find it
 */
function getWebpackRequire() {
  // Approach 1: Direct window property
  let webpackRequire = (window as any).__webpack_require__;
  if (webpackRequire) {
    console.log('[moduleNav] Found __webpack_require__ in window');
    return webpackRequire;
  }

  // Approach 2: From document.currentScript (during module loading)
  if (typeof document !== 'undefined' && (document as any).currentScript) {
    webpackRequire = ((document as any).currentScript as any).__webpack_require__;
    if (webpackRequire) {
      console.log('[moduleNav] Found __webpack_require__ in currentScript');
      return webpackRequire;
    }
  }

  // Approach 3: Check if any remote container has access to shared scope
  // The first loaded remote should have initialized __webpack_require__
  for (const key of Object.keys(window)) {
    if (key.match(/^[A-Z]/) && key.length > 1) {
      // Looks like a remote name (PascalCase, not single letters)
      const remote = (window as any)[key];
      if (remote && typeof remote === 'object' && remote.init) {
        console.log(`[moduleNav] Found remote container: ${key}`);
      }
    }
  }

  console.warn('[moduleNav] Could not find __webpack_require__ anywhere');
  return null;
}

/**
 * Load a module's nav at runtime using webpack Module Federation.
 * Returns null if the module isn't loaded or doesn't export nav.
 */
export async function loadModuleNav(moduleId: string): Promise<ModuleNav | null> {
  try {
    const remoteName = REMOTE_MAP[moduleId];
    if (!remoteName) {
      return null;
    }

    // Access webpack's federation container for the remote
    const webpackRequire = getWebpackRequire();
    // Note: webpackRequire may be null with dynamic remotes - it's optional

    // Wait for the remote to be loaded (with retry logic)
    let remoteContainer = (window as any)[remoteName];
    let retries = 0;
    const maxRetries = 10; // Try for up to 1 second (10 x 100ms)

    while (!remoteContainer && retries < maxRetries) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      remoteContainer = (window as any)[remoteName];
      retries++;
    }

    if (!remoteContainer) {
      console.warn(`[moduleNav] remote '${remoteName}' not loaded after ${maxRetries * 100}ms`);
      return null;
    }

    // Initialize the remote's shared scope with host's shared modules if available
    // With dynamic remotes, this may not be necessary - webpack federation should handle it
    try {
      if (webpackRequire && webpackRequire.S && webpackRequire.S.default) {
        console.log(`[moduleNav] Initializing shared scope for '${remoteName}'`);
        await remoteContainer.init(webpackRequire.S.default);
      } else if (webpackRequire && webpackRequire.S) {
        console.log(`[moduleNav] Initializing with raw shared scope for '${remoteName}'`);
        await remoteContainer.init(webpackRequire.S);
      }
      // If webpackRequire is null or doesn't have S, that's OK - webpack federation
      // for dynamic remotes may handle initialization internally
    } catch (initError) {
      console.warn(`[moduleNav] Error initializing remote '${remoteName}':`, initError);
      // Don't fail here - remote might still work without explicit shared scope init
    }

    // Get the nav factory from the remote
    let factory;
    try {
      factory = await remoteContainer.get('./nav');
    } catch (factoryError) {
      console.warn(`[moduleNav] Error getting ./nav factory from '${remoteName}':`, factoryError);
      return null;
    }

    if (!factory) {
      console.warn(`[moduleNav] remote '${remoteName}' does not export ./nav`);
      return null;
    }

    // Get the default export (nav is exported as default from modules)
    const navModule = factory();
    console.log(`[moduleNav] Successfully loaded nav for '${moduleId}'`);
    return navModule.default as ModuleNav;
  } catch (e) {
    // Remote not running / not initialized / doesn't export nav
    // eslint-disable-next-line no-console
    console.warn(`[moduleNav] could not load nav for module '${moduleId}':`, e);
    return null;
  }
}
