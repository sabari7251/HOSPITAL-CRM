/**
 * @xo-knee/api-client/versioning
 * 
 * API versioning module for supporting multiple API versions simultaneously
 * 
 * Features:
 * - Multiple version support (v1, v2, v3, etc.)
 * - Automatic version negotiation (URL path, headers, query params)
 * - Request/response transformation between versions
 * - Deprecation warnings and lifecycle management
 * - Per-endpoint version availability
 * - Type-safe version handling
 * 
 * Usage:
 * ```typescript
 * import { VersionHandler, ApiVersion } from '@xo-knee/api-client/versioning';
 * 
 * const versionHandler = new VersionHandler({
 *   serviceName: 'HIS',
 *   baseUrl: 'http://localhost:3001/api',
 *   availableVersions: ['v1', 'v2', 'v3'],
 *   defaultVersion: 'v2',
 *   deprecatedVersions: ['v1'],
 * });
 * 
 * // Resolve version
 * const version = versionHandler.resolveVersion({
 *   pathVersion: 'v2',
 * });
 * 
 * // Validate and get metadata
 * const response = versionHandler.validateVersion(version);
 * if (response.deprecationWarning) {
 *   console.warn(response.deprecationWarning.message);
 * }
 * ```
 */

// Type exports
export type {
  ApiVersion,
  VersionConfig,
  ServiceVersionConfig,
  VersionRequest,
  VersionResponse,
  VersionTransform,
  VersionTransformKey,
  DeprecationWarning,
  EndpointVersionInfo,
  VersionedApiResponse,
  VersionMatrix,
  VersionNegotiation,
  VersionStats,
} from './types';

// Handler exports
export { VersionHandler } from './versionHandler';
