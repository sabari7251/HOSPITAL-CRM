/**
 * @xo-knee/api-client/versioning/versionHandler
 * 
 * Version resolution, validation, and transformation
 */

import {
  ApiVersion,
  ServiceVersionConfig,
  VersionRequest,
  VersionResponse,
  VersionTransform,
  VersionTransformKey,
  VersionNegotiation,
} from './types';

export class VersionHandler {
  private versionConfig: ServiceVersionConfig;
  private versionCache: Map<ApiVersion, VersionResponse> = new Map();

  constructor(config: ServiceVersionConfig) {
    this.versionConfig = config;
    this.validateConfig();
  }

  /**
   * Resolve version from multiple sources (priority order)
   * Priority: explicit > path > header > query > default
   */
  resolveVersion(request: VersionRequest): ApiVersion {
    const sources = {
      explicit: request.requestedVersion,
      path: request.pathVersion,
      header: request.headerVersion,
      query: request.queryVersion,
      default: this.versionConfig.defaultVersion,
    };

    // Find first non-undefined source
    let priority: keyof typeof sources = 'default';
    let version = this.versionConfig.defaultVersion;

    for (const [key, value] of Object.entries(sources)) {
      if (value) {
        priority = key as keyof typeof sources;
        version = value;
        break;
      }
    }

    return this.normalizeVersion(version);
  }

  /**
   * Get full version negotiation details
   */
  getVersionNegotiation(request: VersionRequest): VersionNegotiation {
    const resolved = this.resolveVersion(request);

    let priority: 'explicit' | 'path' | 'header' | 'query' | 'default' = 'default';
    if (request.requestedVersion) priority = 'explicit';
    else if (request.pathVersion) priority = 'path';
    else if (request.headerVersion) priority = 'header';
    else if (request.queryVersion) priority = 'query';

    return {
      requested: request.requestedVersion,
      resolved,
      sources: {
        path: request.pathVersion,
        header: request.headerVersion,
        query: request.queryVersion,
        default: this.versionConfig.defaultVersion,
      },
      priority,
    };
  }

  /**
   * Validate version is supported and return metadata
   */
  validateVersion(version: ApiVersion): VersionResponse {
    const { availableVersions, deprecatedVersions = [], unsupportedVersions = [] } = this.versionConfig;

    // Check cache first
    if (this.versionCache.has(version)) {
      return this.versionCache.get(version)!;
    }

    let response: VersionResponse = { apiVersion: version };

    // Check if version not available
    if (!availableVersions.includes(version)) {
      throw new Error(
        `Version ${version} not available for ${this.versionConfig.serviceName}. ` +
        `Available: ${availableVersions.join(', ')}`
      );
    }

    // Check if unsupported
    if (unsupportedVersions.includes(version)) {
      throw new Error(
        `Version ${version} is no longer supported. ` +
        `Please upgrade to ${this.versionConfig.defaultVersion}`
      );
    }

    // Check if deprecated
    if (deprecatedVersions.includes(version)) {
      response.deprecationWarning = {
        message: `Version ${version} is deprecated and will be removed on ${this.calculateSunsetDate(
          version
        ).toISOString()}`,
        suggestedVersion: this.versionConfig.defaultVersion,
        sunsunsetDate: this.calculateSunsetDate(version),
      };
    }

    // Cache result
    this.versionCache.set(version, response);
    return response;
  }

  /**
   * Transform request data from requested version to target version
   */
  transformRequest(data: any, fromVersion: ApiVersion, toVersion: ApiVersion): any {
    if (fromVersion === toVersion) return data;

    const transform = this.getTransform(fromVersion, toVersion);
    if (!transform) {
      console.warn(
        `No transform available from ${fromVersion} to ${toVersion} for ${this.versionConfig.serviceName}`
      );
      return data;
    }

    if (!transform.transformRequest) {
      return data;
    }

    return transform.transformRequest(data);
  }

  /**
   * Transform response data from target version back to requested version
   */
  transformResponse(data: any, fromVersion: ApiVersion, toVersion: ApiVersion): any {
    if (fromVersion === toVersion) return data;

    const transform = this.getTransform(fromVersion, toVersion);
    if (!transform) {
      console.warn(
        `No transform available from ${fromVersion} to ${toVersion} for ${this.versionConfig.serviceName}`
      );
      return data;
    }

    if (!transform.transformResponse) {
      return data;
    }

    return transform.transformResponse(data);
  }

  /**
   * Apply field name mappings (v1 field names → v2 field names)
   */
  mapFieldNames(data: any, transform: VersionTransform, reverse = false): any {
    if (!transform.fieldMappings) return data;

    const mappings = reverse
      ? Object.fromEntries(Object.entries(transform.fieldMappings).map(([k, v]) => [v, k]))
      : transform.fieldMappings;

    const mapped = { ...data };
    for (const [oldName, newName] of Object.entries(mappings)) {
      if (oldName in mapped) {
        mapped[newName] = mapped[oldName];
        delete mapped[oldName];
      }
    }
    return mapped;
  }

  /**
   * Get breaking changes for a version
   */
  getBreakingChanges(version: ApiVersion): string[] {
    return this.versionConfig.transforms && Object.values(this.versionConfig.transforms)
      .flatMap((t) => t.breakingChanges || [])
      .filter((change, idx, arr) => arr.indexOf(change) === idx) // Deduplicate
      || [];
  }

  /**
   * Check if version supports specific endpoint
   */
  isEndpointSupported(endpoint: string, version: ApiVersion): boolean {
    // Override in subclass or provide endpoint registry
    return true; // Default: all endpoints supported
  }

  /**
   * Normalize version string to canonical format
   * '1' → 'v1', '1.0' → 'v1', 'v1' → 'v1'
   */
  private normalizeVersion(version: string): ApiVersion {
    const match = version.match(/v?(\d+)/);
    if (!match) throw new Error(`Invalid version format: ${version}`);
    return `v${match[1]}` as ApiVersion;
  }

  /**
   * Get transform between versions
   */
  private getTransform(fromVersion: ApiVersion, toVersion: ApiVersion): VersionTransform | undefined {
    if (!this.versionConfig.transforms) return undefined;

    const key = `${fromVersion}→${toVersion}` as VersionTransformKey;
    return this.versionConfig.transforms[key];
  }

  /**
   * Validate configuration on initialization
   */
  private validateConfig(): void {
    if (!this.versionConfig.availableVersions.length) {
      throw new Error(
        `${this.versionConfig.serviceName}: Must specify at least one available version`
      );
    }

    if (!this.versionConfig.availableVersions.includes(this.versionConfig.defaultVersion)) {
      throw new Error(
        `${this.versionConfig.serviceName}: Default version must be in available versions`
      );
    }

    // Validate all deprecated versions are available
    const deprecated = this.versionConfig.deprecatedVersions || [];
    for (const version of deprecated) {
      if (!this.versionConfig.availableVersions.includes(version)) {
        throw new Error(
          `${this.versionConfig.serviceName}: Deprecated version ${version} not in available versions`
        );
      }
    }
  }

  /**
   * Calculate sunset date for deprecated version (6 months from now)
   */
  private calculateSunsetDate(version: ApiVersion): Date {
    const date = new Date();
    date.setMonth(date.getMonth() + 6);
    return date;
  }
}
