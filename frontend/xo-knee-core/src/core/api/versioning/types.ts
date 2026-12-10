/**
 * @xo-knee/api-client/versioning/types
 * 
 * TypeScript types for API versioning system
 */

/**
 * API version format: v1, v2, v3, etc.
 * Use semantic versioning in backend, expose as vN in API
 */
export type ApiVersion = 'v1' | 'v2' | 'v3' | 'v4' | 'v5';

/**
 * Version configuration for a service
 */
export interface VersionConfig {
  // Available versions for this service
  availableVersions: ApiVersion[];

  // Current default version (used if not specified)
  defaultVersion: ApiVersion;

  // Deprecated versions (still work, but warn)
  deprecatedVersions?: ApiVersion[];

  // Unsupported versions (reject with error)
  unsupportedVersions?: ApiVersion[];

  // Custom transforms between versions
  transforms?: Partial<Record<VersionTransformKey, VersionTransform>>;
}

/**
 * Service-specific version configuration
 */
export interface ServiceVersionConfig extends VersionConfig {
  serviceName: string;
  baseUrl: string;
}

/**
 * Version transform key: v1→v2, v2→v3, etc.
 */
export type VersionTransformKey = `${ApiVersion}→${ApiVersion}`;

/**
 * Version request - sources for determining version
 */
export interface VersionRequest {
  // Explicit version requested in options
  requestedVersion?: ApiVersion;

  // Version from URL path (/api/v2/...)
  pathVersion?: ApiVersion;

  // Version from header (Accept-Version: 2.0)
  headerVersion?: ApiVersion;

  // Version from query param (?api_version=2)
  queryVersion?: ApiVersion;
}

/**
 * Version response - version used and metadata
 */
export interface VersionResponse {
  // Actual version that will be used
  apiVersion: ApiVersion;

  // Deprecation warning if version is deprecated
  deprecationWarning?: DeprecationWarning;

  // Breaking changes in this version (informational)
  breakingChanges?: string[];
}

/**
 * Deprecation warning details
 */
export interface DeprecationWarning {
  message: string;
  suggestedVersion: ApiVersion;
  sunsunsetDate?: Date;
  migrationGuide?: string;
}

/**
 * Transform function between versions
 */
export interface VersionTransform {
  // Transform request body from old to new version
  transformRequest?: (data: any) => any;

  // Transform response from new to old version
  transformResponse?: (data: any) => any;

  // Field name mappings (old → new)
  fieldMappings?: Record<string, string>;

  // Breaking changes description
  breakingChanges?: string[];

  // Migration help text
  migrationGuide?: string;
}

/**
 * Endpoint availability per version
 */
export interface EndpointVersionInfo {
  endpoint: string;
  availableIn: ApiVersion[];
  removedIn?: ApiVersion;
  addedIn?: ApiVersion;
}

/**
 * API response with version information
 */
export interface VersionedApiResponse<T = any> {
  data: T;
  version: ApiVersion;
  deprecationWarning?: DeprecationWarning;
  timestamp: Date;
}

/**
 * Version compatibility matrix
 */
export interface VersionMatrix {
  service: string;
  versions: Record<ApiVersion, VersionMatrixEntry>;
}

export interface VersionMatrixEntry {
  released: Date;
  deprecated?: Date;
  sunsetDate?: Date;
  status: 'active' | 'deprecated' | 'unsupported';
  breaking: string[];
  newFeatures: string[];
}

/**
 * Version statistics for monitoring
 */
export interface VersionStats {
  version: ApiVersion;
  requestCount: number;
  errorCount: number;
  averageResponseTime: number;
  deprecationWarningCount: number;
  lastUsed: Date;
}

/**
 * Version negotiation result
 */
export interface VersionNegotiation {
  requested?: ApiVersion;
  resolved: ApiVersion;
  sources: {
    path?: ApiVersion;
    header?: ApiVersion;
    query?: ApiVersion;
    default?: ApiVersion;
  };
  priority: 'explicit' | 'path' | 'header' | 'query' | 'default';
}
