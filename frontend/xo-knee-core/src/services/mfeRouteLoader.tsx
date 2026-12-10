/**
 * PHASE 2 - MFE Route Loader
 * Dynamic Route Discovery from MFE Manifest
 * 
 * Previously: MFE routes were hardcoded in Host
 * Now: Routes are loaded dynamically from mfe-manifest.json
 * 
 * Benefits:
 * 1. Add MFE: just add entry to manifest.json
 * 2. No Host code changes needed
 * 3. Routes automatically discovered at runtime
 * 4. MFE versions can be updated independently
 */

import React from 'react';
import type { RouteConfig } from '../types/route.types';

export interface MFEManifest {
  version: string;
  mfes: MFEEntry[];
}

export interface MFEEntry {
  id: string;
  name: string;
  displayName: string;
  category: string;
  version: string;
  port: number;
  remoteEntry: string;
  exports: string[];
  featureFlagName: string;
  requiredRoles: string[];
  dependencies?: string[];
}

// Cache manifest to avoid repeated fetches
let cachedManifest: MFEManifest | null = null;

/**
 * Load MFE manifest from public folder
 * Manifest defines all 24 MFEs with their ports, URLs, metadata
 */
export async function loadMFEManifest(): Promise<MFEManifest> {
  if (cachedManifest) {
    return cachedManifest;
  }

  try {
    const response = await fetch('/mfe-manifest.json');
    if (!response.ok) {
      throw new Error(`Failed to load manifest: ${response.statusText}`);
    }

    cachedManifest = await response.json();
    console.log(`[MFE Routes] Loaded manifest with ${cachedManifest?.mfes?.length || 0} MFEs`);
    return cachedManifest || { version: '1.0.0', mfes: [] };
  } catch (err) {
    console.error('[MFE Routes] Failed to load mfe-manifest.json:', err);
    return { version: '1.0.0', mfes: [] };
  }
}

/**
 * Build React Router RouteConfig for each MFE
 * Each MFE mounted at /xo-knee-{id}/*
 */
export async function buildMFERoutes(): Promise<RouteConfig[]> {
  const manifest = await loadMFEManifest();

  return manifest.mfes.map((mfe) => ({
    path: `xo-knee-${mfe.id}/*`,
    lazy: async () => {
      try {
        // Dynamically import MFE App component
        const { App } = await import(/* webpackIgnore: true */ mfe.name + '/App');

        return {
          Component: App,
        };
      } catch (err) {
        console.error(`[MFE Routes] Failed to load ${mfe.displayName}:`, err);

        // Return error component
        return {
          Component: () => (
            <div style={{ padding: '20px', color: 'red' }}>
              <h2>Failed to load {mfe.displayName}</h2>
              <p>Module: {mfe.name}</p>
              <p>Error: {err instanceof Error ? err.message : String(err)}</p>
            </div>
          ),
        };
      }
    },
  }));
}

/**
 * Get list of all available MFEs
 * Useful for building navigation menus, module dashboards
 */
export async function getAllMFEs(): Promise<MFEEntry[]> {
  const manifest = await loadMFEManifest();
  return manifest.mfes;
}

/**
 * Get MFE by ID
 */
export async function getMFEById(mfeId: string): Promise<MFEEntry | undefined> {
  const manifest = await loadMFEManifest();
  return manifest.mfes.find((mfe) => mfe.id === mfeId);
}

/**
 * Get MFEs by category
 * E.g., all "Clinical" MFEs
 */
export async function getMFEsByCategory(category: string): Promise<MFEEntry[]> {
  const manifest = await loadMFEManifest();
  return manifest.mfes.filter((mfe) => mfe.category === category);
}

/**
 * Get MFEs for a specific user role
 * E.g., doctor can access HIS, OPD, PACS
 * E.g., patient can access patient-portal only
 */
export async function getMFEsByRole(userRole: string): Promise<MFEEntry[]> {
  const manifest = await loadMFEManifest();
  return manifest.mfes.filter((mfe) => mfe.requiredRoles.includes(userRole));
}

/**
 * Validate MFE availability
 * Checks if MFE can be loaded (health check)
 */
export async function checkMFEHealth(mfeId: string): Promise<boolean> {
  const mfe = await getMFEById(mfeId);
  if (!mfe || !mfe.remoteEntry) {
    return false;
  }

  try {
    // Try to fetch remoteEntry.js with 5 second timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(mfe.remoteEntry, { signal: controller.signal });
    clearTimeout(timeoutId);

    return response.ok;
  } catch (err) {
    console.warn(`[MFE Health] ${mfe.displayName} is unavailable:`, err);
    return false;
  }
}

/**
 * Get MFE remote entry URL
 * Resolves environment variable overrides
 */
export async function getMFERemoteEntry(mfeId: string): Promise<string | null> {
  const mfe = await getMFEById(mfeId);
  if (!mfe) {
    return null;
  }

  // Check for environment variable override
  const envVarName = `MFE_${mfeId.replace(/-/g, '_').toUpperCase()}_URL`;
  return process.env[envVarName] || mfe.remoteEntry;
}

/**
 * Utility: Generate navigation menu items from MFEs
 * Groups by category for sidebar navigation
 */
export async function generateMFENavigationMenu() {
  const manifest = await loadMFEManifest();

  const categories = new Map<string, MFEEntry[]>();

  for (const mfe of manifest.mfes) {
    if (!categories.has(mfe.category)) {
      categories.set(mfe.category, []);
    }
    categories.get(mfe.category)!.push(mfe);
  }

  return Array.from(categories.entries()).map(([category, mfes]) => ({
    category,
    mfes,
  }));
}

/**
 * Clear manifest cache (for dev/refresh scenarios)
 */
export function clearManifestCache() {
  cachedManifest = null;
  console.log('[MFE Routes] Manifest cache cleared');
}
