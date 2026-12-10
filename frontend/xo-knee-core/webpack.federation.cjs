const deps = require('./package.json').dependencies;
const fs = require('fs');
const path = require('path');

/**
 * PHASE 2 - DYNAMIC MFE DISCOVERY
 * 
 * Module Federation Configuration with Dynamic Remote Loading
 * 
 * Architecture:
 * - HOST shares: React, ReactDOM, React-Router, MUI
 * - Each MFE loads independently from its remote
 * - Remotes are built dynamically from mfe-manifest.json
 * - Environment variables can override manifest entries
 * - Eliminates need to hardcode 24 MFE URLs in this file
 * 
 * Manifest-Driven Benefits:
 * 1. Add new MFE: just add entry to manifest.json (no webpack change)
 * 2. Remove MFE: remove manifest entry (no webpack change)
 * 3. Change port: update manifest (no webpack rebuild)
 * 4. A/B testing: manifest can specify different URLs per user
 * 
 * Environment Variables (override manifest):
 * - MFE_HIS_URL: Override HIS module URL
 * - MFE_OPD_URL: Override OPD module URL
 * - etc. (allows version switching without code change)
 */

// Load MFE manifest
function loadManifest() {
  const manifestPath = path.join(__dirname, 'public/mfe-manifest.json');
  try {
    const manifestContent = fs.readFileSync(manifestPath, 'utf-8');
    return JSON.parse(manifestContent);
  } catch (err) {
    console.warn('[webpack.federation] Failed to load mfe-manifest.json:', err.message);
    console.warn('[webpack.federation] Falling back to default remotes');
    return { mfes: [] };
  }
}

// Build remotes object from manifest
function buildRemotesFromManifest(manifest) {
  const remotes = {};

  for (const mfe of manifest.mfes) {
    const envVarName = `MFE_${mfe.id.replace(/-/g, '_').toUpperCase()}_URL`;
    const url = process.env[envVarName] || mfe.remoteEntry;

    remotes[mfe.name] = `promise new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Failed to load ${mfe.name} (timeout)'));
      }, 10000);
      
      try {
        const remoteUrl = '${url}';
        console.log('[MFE Loading] ${mfe.displayName}', remoteUrl);
        resolve(remoteUrl);
        clearTimeout(timeout);
      } catch (err) {
        clearTimeout(timeout);
        reject(err);
      }
    })`;
  }

  return remotes;
}

// Helper to get module URL (fallback for manual entries)
function getModuleUrl(moduleName, defaultPort) {
  const envVar = `MFE_${moduleName.toUpperCase()}_URL`;
  return process.env[envVar] || `http://localhost:${defaultPort}/remoteEntry.js`;
}

// Build remotes dynamically
const manifest = loadManifest();
const dynamicRemotes = buildRemotesFromManifest(manifest);

module.exports = {
  name: 'xo_knee_os_host',
  filename: 'remoteEntry.js',
  
  // Version: Helps Module Federation validate compatibility
  runtimePlugins: [
    'react', // Load React first before modules
  ],

  // Use dynamic remotes built from manifest
  // This eliminates hardcoding 24 MFE URLs in this file
  remotes: dynamicRemotes,

  exposes: {},

  // Shared dependencies across all modules
  shared: {
    // React ecosystem - Must be singleton
    react: {
      singleton: true,
      requiredVersion: deps.react,
      strictVersion: false,
      shareKey: 'react',
      shareScope: 'default',
      eager: true, // Load immediately
    },
    'react-dom': {
      singleton: true,
      requiredVersion: deps['react-dom'],
      strictVersion: false,
      shareKey: 'react-dom',
      shareScope: 'default',
      eager: true,
    },
    'react-router-dom': {
      singleton: true,
      requiredVersion: deps['react-router-dom'],
      strictVersion: false,
      shareKey: 'react-router-dom',
      shareScope: 'default',
    },

    // Material-UI - Must be singleton for theme
    '@mui/material': {
      singleton: true,
      requiredVersion: deps['@mui/material'],
      strictVersion: false,
      shareKey: '@mui/material',
      shareScope: 'default',
    },
    '@mui/icons-material': {
      singleton: true,
      requiredVersion: deps['@mui/icons-material'],
      strictVersion: false,
      shareKey: '@mui/icons-material',
      shareScope: 'default',
    },
    '@emotion/react': {
      singleton: true,
      strictVersion: false,
    },
    '@emotion/styled': {
      singleton: true,
      strictVersion: false,
    },

    // Data fetching
    '@tanstack/react-query': {
      singleton: true,
      requiredVersion: deps['@tanstack/react-query'],
      strictVersion: false,
    },

    // Utilities
    'lucide-react': {
      singleton: false,
      requiredVersion: deps['lucide-react'],
      strictVersion: false,
    },
  },

  /**
   * Shared package configuration
   * Allows modules to reference @xo-knee/shared from host
   */
  sharePackageLocation: './shared/package.json',

  /**
   * Options for Module Federation
   */
  exposes: {},
};
