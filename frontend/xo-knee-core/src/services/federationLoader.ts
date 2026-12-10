/**
 * Federation Loader
 * 
 * Pre-loads all Module Federation remotes at app startup to register them in window.
 * This ensures they're available for later access via loadModuleNav.
 */

/**
 * Manifest of all federation remotes and their runtime URLs
 */
const REMOTE_MANIFEST = [
  { name: 'PHYSIO', url: 'http://localhost:3002/remoteEntry.js' },
  { name: 'ANALYTICS', url: 'http://localhost:3003/remoteEntry.js' },
  { name: 'MAINT', url: 'http://localhost:3004/remoteEntry.js' },
  { name: 'CRM', url: 'http://localhost:3005/remoteEntry.js' },
  { name: 'IP', url: 'http://localhost:3006/remoteEntry.js' },
  { name: 'PES', url: 'http://localhost:3007/remoteEntry.js' },
  { name: 'PULMONARY', url: 'http://localhost:3008/remoteEntry.js' },
  { name: 'PACS', url: 'http://localhost:3009/remoteEntry.js' },
  { name: 'LIMS', url: 'http://localhost:3010/remoteEntry.js' },
  { name: 'CSSD', url: 'http://localhost:3011/remoteEntry.js' },
  { name: 'REHAB', url: 'http://localhost:3012/remoteEntry.js' },
  { name: 'ASSETS', url: 'http://localhost:3013/remoteEntry.js' },
  { name: 'SUPPLY', url: 'http://localhost:3014/remoteEntry.js' },
  { name: 'PROM', url: 'http://localhost:3015/remoteEntry.js' },
  { name: 'HR', url: 'http://localhost:3016/remoteEntry.js' },
  { name: 'BILLING', url: 'http://localhost:3017/remoteEntry.js' },
  { name: 'HIS', url: 'http://localhost:3018/remoteEntry.js' },
  { name: 'OPD', url: 'http://localhost:3019/remoteEntry.js' },
];

/**
 * Load a single remote entry and register it in window
 */
async function loadRemoteEntry(name: string, url: string): Promise<boolean> {
  try {
    // Check if already loaded
    if ((window as any)[name]) {
      console.log(`[federation] Remote '${name}' already loaded`);
      return true;
    }

    // Create a script tag to load the remote entry
    const script = document.createElement('script');
    script.src = url;
    script.type = 'text/javascript';
    script.async = true;

    return new Promise((resolve, reject) => {
      script.onload = () => {
        // After script loads, the remote should be in window[name]
        if ((window as any)[name]) {
          console.log(`[federation] Remote '${name}' loaded successfully`);
          resolve(true);
        } else {
          console.warn(`[federation] Remote '${name}' script loaded but container not found in window`);
          resolve(false);
        }
      };

      script.onerror = () => {
        console.warn(`[federation] Failed to load remote entry for '${name}': ${url}`);
        reject(new Error(`Failed to load ${name} from ${url}`));
      };

      document.head.appendChild(script);
    });
  } catch (error) {
    console.warn(`[federation] Error loading remote '${name}':`, error);
    return false;
  }
}

/**
 * Pre-load all federation remotes in parallel (with timeout handling)
 */
export async function registerFederationRemotes(): Promise<void> {
  console.log('[federation] Starting remote registration...');

  // Load all remotes in parallel, but don't fail if some don't load
  const promises = REMOTE_MANIFEST.map(async (remote) => {
    try {
      // Set a 5-second timeout per remote
      const result = await Promise.race([
        loadRemoteEntry(remote.name, remote.url),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Timeout')), 5000)
        ),
      ]);
      return { name: remote.name, success: result };
    } catch (error) {
      // Silently fail - remotes might not be running yet
      // They can still load later when accessed via lazy boundaries
      return { name: remote.name, success: false };
    }
  });

  const results = await Promise.all(promises);

  const loaded = results.filter((r) => r.success).length;
  const total = results.length;

  console.log(`[federation] Registered ${loaded}/${total} remotes`);

  if (loaded === 0) {
    console.warn('[federation] No remotes loaded - modules will be unavailable');
  }
}
