/**
 * Version Management System for MFEs
 * 
 * Purpose:
 * - Track each MFE version independently
 * - Enable version comparison (compatible, deprecated, latest)
 * - Support semver versioning (MAJOR.MINOR.PATCH)
 * - Handle version compatibility checks
 * 
 * Usage:
 * const versionMgr = new VersionManager();
 * versionMgr.register('his', '1.2.3', 'remoteEntry.js');
 * versionMgr.isCompatible('his', '1.2.3', '1.3.0'); // true
 * versionMgr.getVersion('his'); // 1.2.3
 */

export interface MFEVersion {
  moduleName: string;
  version: string; // semver format: MAJOR.MINOR.PATCH
  remoteUrl: string;
  deployedAt: Date;
  status: 'stable' | 'beta' | 'deprecated' | 'experimental';
  dependencies?: Record<string, string>; // e.g., { 'react': '18.3.1' }
}

export interface VersionInfo {
  current: string;
  latest: string;
  compatible: boolean;
  isDeprecated: boolean;
  isBeta: boolean;
}

/**
 * VersionManager
 * Manages semantic versioning and compatibility checking for MFEs
 */
export class VersionManager {
  private versions = new Map<string, MFEVersion>();
  private compatibilityCache = new Map<string, boolean>();

  /**
   * Register a module version
   */
  register(
    moduleName: string,
    version: string,
    remoteUrl: string,
    status: 'stable' | 'beta' | 'deprecated' | 'experimental' = 'stable',
    dependencies?: Record<string, string>
  ): void {
    const mfeVersion: MFEVersion = {
      moduleName,
      version: this.normalizeVersion(version),
      remoteUrl,
      deployedAt: new Date(),
      status,
      dependencies,
    };

    this.versions.set(`${moduleName}:${version}`, mfeVersion);

    // Log version registration
    console.log(`[VersionManager] Registered ${moduleName}@${version} as ${status}`);
  }

  /**
   * Get version info for a module
   */
  getVersionInfo(moduleName: string, currentVersion: string): VersionInfo {
    const current = this.normalizeVersion(currentVersion);
    const allVersions = Array.from(this.versions.values()).filter(
      (v) => v.moduleName === moduleName
    );

    if (allVersions.length === 0) {
      return {
        current,
        latest: 'unknown',
        compatible: false,
        isDeprecated: false,
        isBeta: false,
      };
    }

    // Find latest stable version
    const stableVersions = allVersions
      .filter((v) => v.status === 'stable')
      .sort((a, b) => this.compareVersions(b.version, a.version));

    const latest = stableVersions[0]?.version || current;

    // Check if current version is deprecated or beta
    const currentVersionData = allVersions.find((v) => v.version === current);
    const isDeprecated = currentVersionData?.status === 'deprecated';
    const isBeta = currentVersionData?.status === 'beta';

    return {
      current,
      latest,
      compatible: this.isCompatible(moduleName, current, latest),
      isDeprecated,
      isBeta,
    };
  }

  /**
   * Check if two versions are compatible (same MAJOR version)
   */
  isCompatible(moduleName: string, version1: string, version2: string): boolean {
    const cacheKey = `${moduleName}:${version1}:${version2}`;

    if (this.compatibilityCache.has(cacheKey)) {
      return this.compatibilityCache.get(cacheKey) || false;
    }

    const v1Parts = this.parseVersion(version1);
    const v2Parts = this.parseVersion(version2);

    // Compatible if major versions match
    const compatible = v1Parts.major === v2Parts.major;

    this.compatibilityCache.set(cacheKey, compatible);
    return compatible;
  }

  /**
   * Check if a version needs updating
   */
  needsUpdate(moduleName: string, currentVersion: string): boolean {
    const versionInfo = this.getVersionInfo(moduleName, currentVersion);
    return versionInfo.isDeprecated || this.compareVersions(versionInfo.latest, currentVersion) > 0;
  }

  /**
   * Check if version is deprecated
   */
  isDeprecated(moduleName: string, version: string): boolean {
    const versionData = this.versions.get(`${moduleName}:${version}`);
    return versionData?.status === 'deprecated' || false;
  }

  /**
   * Check if version is beta
   */
  isBeta(moduleName: string, version: string): boolean {
    const versionData = this.versions.get(`${moduleName}:${version}`);
    return versionData?.status === 'beta' || false;
  }

  /**
   * Get all registered versions of a module
   */
  getAllVersions(moduleName: string): MFEVersion[] {
    return Array.from(this.versions.values()).filter((v) => v.moduleName === moduleName);
  }

  /**
   * Get remote URL for a specific version
   */
  getRemoteUrl(moduleName: string, version: string): string | null {
    const normalized = this.normalizeVersion(version);
    const versionData = this.versions.get(`${moduleName}:${normalized}`);
    return versionData?.remoteUrl || null;
  }

  /**
   * Normalize version string (ensure semver format)
   */
  private normalizeVersion(version: string): string {
    const match = version.match(/^v?(\d+)\.(\d+)\.(\d+)(-[a-z0-9.]+)?(\+[a-z0-9.]+)?$/i);
    if (!match) {
      throw new Error(`Invalid semver format: ${version}`);
    }
    return `${match[1]}.${match[2]}.${match[3]}${match[4] || ''}${match[5] || ''}`;
  }

  /**
   * Parse version string into components
   */
  private parseVersion(version: string): { major: number; minor: number; patch: number } {
    const normalized = this.normalizeVersion(version);
    const parts = normalized.split('.');
    return {
      major: parseInt(parts[0], 10),
      minor: parseInt(parts[1], 10),
      patch: parseInt(parts[2], 10),
    };
  }

  /**
   * Compare two versions
   * Returns: -1 if v1 < v2, 0 if v1 === v2, 1 if v1 > v2
   */
  private compareVersions(v1: string, v2: string): number {
    const parts1 = this.parseVersion(v1);
    const parts2 = this.parseVersion(v2);

    if (parts1.major !== parts2.major) return parts1.major - parts2.major;
    if (parts1.minor !== parts2.minor) return parts1.minor - parts2.minor;
    if (parts1.patch !== parts2.patch) return parts1.patch - parts2.patch;
    return 0;
  }
}

// Singleton instance
export const versionManager = new VersionManager();

/**
 * React Hook: useVersionInfo
 * Get version info for a module
 */
export function useVersionInfo(moduleName: string, currentVersion: string): VersionInfo {
  const [versionInfo, setVersionInfo] = React.useState<VersionInfo>(() =>
    versionManager.getVersionInfo(moduleName, currentVersion)
  );

  React.useEffect(() => {
    setVersionInfo(versionManager.getVersionInfo(moduleName, currentVersion));
  }, [moduleName, currentVersion]);

  return versionInfo;
}

// Import React for hook
import React from 'react';
