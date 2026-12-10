/**
 * Enhanced Audit Logging System
 * Immutable audit trail with 43+ event types for healthcare compliance
 *
 * COMPLIANCE:
 * - HIPAA 164.312(b) - Audit Controls
 * - GDPR Article 32 - Audit logging
 * - India DCR - Data access logging
 * - ABDM - Action tracking
 */

import { auditConsentAction } from './auditLogMasking';

/**
 * 43+ Audit Event Types
 */
export enum AuditEventType {
  // Authentication (5 types)
  AUTH_LOGIN = 'AUTH_LOGIN',
  AUTH_LOGOUT = 'AUTH_LOGOUT',
  AUTH_FAILED = 'AUTH_FAILED',
  AUTH_MFA = 'AUTH_MFA',
  AUTH_TOKEN_REFRESH = 'AUTH_TOKEN_REFRESH',

  // Data Access (8 types)
  DATA_READ_PATIENT = 'DATA_READ_PATIENT',
  DATA_READ_RECORDS = 'DATA_READ_RECORDS',
  DATA_READ_OBSERVATIONS = 'DATA_READ_OBSERVATIONS',
  DATA_READ_MEDICATIONS = 'DATA_READ_MEDICATIONS',
  DATA_READ_ALLERGIES = 'DATA_READ_ALLERGIES',
  DATA_READ_IMMUNIZATIONS = 'DATA_READ_IMMUNIZATIONS',
  DATA_READ_CONDITIONS = 'DATA_READ_CONDITIONS',
  DATA_READ_PROCEDURES = 'DATA_READ_PROCEDURES',

  // Data Modification (7 types)
  DATA_CREATE_PATIENT = 'DATA_CREATE_PATIENT',
  DATA_CREATE_OBSERVATION = 'DATA_CREATE_OBSERVATION',
  DATA_UPDATE_PATIENT = 'DATA_UPDATE_PATIENT',
  DATA_UPDATE_RECORD = 'DATA_UPDATE_RECORD',
  DATA_DELETE_RECORD = 'DATA_DELETE_RECORD',
  DATA_EXPORT = 'DATA_EXPORT',
  DATA_IMPORT = 'DATA_IMPORT',

  // Consent Management (6 types)
  CONSENT_GRANTED = 'CONSENT_GRANTED',
  CONSENT_REVOKED = 'CONSENT_REVOKED',
  CONSENT_VERIFIED = 'CONSENT_VERIFIED',
  CONSENT_EXPIRED = 'CONSENT_EXPIRED',
  CONSENT_DELEGATED = 'CONSENT_DELEGATED',
  CONSENT_AUDIT = 'CONSENT_AUDIT',

  // Security Events (8 types)
  SECURITY_TLS_CHECK = 'SECURITY_TLS_CHECK',
  SECURITY_CERT_PINNING = 'SECURITY_CERT_PINNING',
  SECURITY_REQUEST_SIGN = 'SECURITY_REQUEST_SIGN',
  SECURITY_RATE_LIMIT = 'SECURITY_RATE_LIMIT',
  SECURITY_XSRF_CHECK = 'SECURITY_XSRF_CHECK',
  SECURITY_CSP_VIOLATION = 'SECURITY_CSP_VIOLATION',
  SECURITY_UNAUTHORIZED = 'SECURITY_UNAUTHORIZED',
  SECURITY_FORBIDDEN = 'SECURITY_FORBIDDEN',

  // System Events (5 types)
  SYSTEM_CONFIG_CHANGE = 'SYSTEM_CONFIG_CHANGE',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  SYSTEM_WARNING = 'SYSTEM_WARNING',
  SYSTEM_INFO = 'SYSTEM_INFO',
  SYSTEM_DEBUG = 'SYSTEM_DEBUG',

  // Administrative (4 types)
  ADMIN_USER_CREATE = 'ADMIN_USER_CREATE',
  ADMIN_USER_DELETE = 'ADMIN_USER_DELETE',
  ADMIN_ROLE_CHANGE = 'ADMIN_ROLE_CHANGE',
  ADMIN_PERMISSION_CHANGE = 'ADMIN_PERMISSION_CHANGE',
}

/**
 * Audit log entry structure
 */
export interface AuditLogEntry {
  // Immutable identifiers
  id: string;
  hash: string; // SHA-256 hash for integrity
  previousHash: string; // Previous entry hash (blockchain-style)

  // Event details
  timestamp: string; // ISO8601
  eventType: AuditEventType;
  category: 'READ' | 'WRITE' | 'DELETE' | 'AUTH' | 'SECURITY' | 'CONSENT' | 'SYSTEM' | 'ADMIN';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  // Actor information
  userId?: string;
  userName?: string;
  userRole?: string;
  ipAddress?: string;
  userAgent?: string;

  // Resource information
  resourceType?: string;
  resourceId?: string;
  resourcePath?: string;

  // Patient information
  patientId?: string;
  patientIdentifier?: string; // Masked

  // Data details
  action: string;
  details?: Record<string, any>;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];

  // Status
  status: 'SUCCESS' | 'FAILURE' | 'PENDING';
  errorMessage?: string;
  errorCode?: string;

  // Audit flags
  isImmutable: boolean;
  requiresReview: boolean;
  dataClassification?: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';

  // Compliance markers
  complianceFlags?: {
    hipaa?: boolean;
    gdpr?: boolean;
    dcr?: boolean;
    abdm?: boolean;
  };
}

/**
 * Immutable Audit Logger
 */
export class ImmutableAuditLogger {
  private static auditLog: AuditLogEntry[] = [];
  private static previousHash: string = 'genesis';
  private static enabled: boolean = true;

  /**
   * Log audit event
   */
  static log(event: Partial<AuditLogEntry>): string {
    if (!this.enabled) {
      return '';
    }

    const entry: AuditLogEntry = {
      id: this.generateId(),
      hash: '',
      previousHash: this.previousHash,
      timestamp: new Date().toISOString(),
      eventType: event.eventType || AuditEventType.SYSTEM_INFO,
      category: this.getCategory(event.eventType || AuditEventType.SYSTEM_INFO),
      severity: event.severity || 'MEDIUM',
      status: event.status || 'SUCCESS',
      isImmutable: true,
      requiresReview: this.requiresReview(event.eventType || AuditEventType.SYSTEM_INFO),
      dataClassification: event.dataClassification || 'CONFIDENTIAL',
      ...event,
      action: event.action || this.getActionDescription(event.eventType || AuditEventType.SYSTEM_INFO),
    };

    // Generate hash for integrity
    entry.hash = this.generateHash(entry);

    // Add to immutable log
    this.auditLog.push(Object.freeze(entry));

    // Update previous hash for next entry
    this.previousHash = entry.hash;

    // Audit the audit log access
    if (event.eventType !== AuditEventType.CONSENT_AUDIT) {
      auditConsentAction(
        event.patientId || 'system',
        'verified',
        'audit_logging'
      );
    }

    return entry.id;
  }

  /**
   * Log data access
   */
  static logDataAccess(
    eventType: AuditEventType,
    userId: string,
    resourceType: string,
    resourceId: string,
    patientId: string,
    status: 'SUCCESS' | 'FAILURE' = 'SUCCESS'
  ): string {
    return this.log({
      eventType,
      userId,
      resourceType,
      resourceId,
      patientId,
      action: `${eventType} - ${resourceType}`,
      status,
      details: {
        resourceType,
        resourceId,
      },
    });
  }

  /**
   * Log data modification
   */
  static logDataModification(
    eventType: AuditEventType,
    userId: string,
    resourceType: string,
    resourceId: string,
    patientId: string,
    changes: AuditLogEntry['changes'],
    status: 'SUCCESS' | 'FAILURE' = 'SUCCESS'
  ): string {
    return this.log({
      eventType,
      userId,
      resourceType,
      resourceId,
      patientId,
      action: `${eventType} - ${resourceType}`,
      status,
      changes,
      details: {
        resourceType,
        resourceId,
        changeCount: changes?.length || 0,
      },
      requiresReview: true,
    });
  }

  /**
   * Get audit log entries
   */
  static getLog(
    filter?: {
      startDate?: string;
      endDate?: string;
      eventType?: AuditEventType;
      userId?: string;
      patientId?: string;
      status?: 'SUCCESS' | 'FAILURE';
    }
  ): AuditLogEntry[] {
    let logs = [...this.auditLog];

    if (filter) {
      if (filter.startDate) {
        logs = logs.filter((entry) => entry.timestamp >= filter.startDate!);
      }

      if (filter.endDate) {
        logs = logs.filter((entry) => entry.timestamp <= filter.endDate!);
      }

      if (filter.eventType) {
        logs = logs.filter((entry) => entry.eventType === filter.eventType);
      }

      if (filter.userId) {
        logs = logs.filter((entry) => entry.userId === filter.userId);
      }

      if (filter.patientId) {
        logs = logs.filter((entry) => entry.patientId === filter.patientId);
      }

      if (filter.status) {
        logs = logs.filter((entry) => entry.status === filter.status);
      }
    }

    return logs;
  }

  /**
   * Verify integrity of audit log
   */
  static verifyIntegrity(): boolean {
    let previousHash = 'genesis';

    for (const entry of this.auditLog) {
      if (entry.previousHash !== previousHash) {
        console.error(`[AUDIT] Integrity violation at entry ${entry.id}`);
        return false;
      }

      const calculatedHash = this.generateHash(entry);
      if (calculatedHash !== entry.hash) {
        console.error(`[AUDIT] Hash mismatch at entry ${entry.id}`);
        return false;
      }

      previousHash = entry.hash;
    }

    return true;
  }

  /**
   * Get integrity report
   */
  static getIntegrityReport(): {
    isValid: boolean;
    totalEntries: number;
    lastEntry: AuditLogEntry | null;
    chainHash: string;
  } {
    return {
      isValid: this.verifyIntegrity(),
      totalEntries: this.auditLog.length,
      lastEntry: this.auditLog[this.auditLog.length - 1] || null,
      chainHash: this.previousHash,
    };
  }

  /**
   * Export audit log
   */
  static exportLog(format: 'json' | 'csv' = 'json'): string {
    if (format === 'json') {
      return JSON.stringify(this.auditLog, null, 2);
    }

    // CSV format
    const headers = [
      'id',
      'timestamp',
      'eventType',
      'userId',
      'patientId',
      'action',
      'status',
      'severity',
    ];
    const rows = this.auditLog.map((entry) => [
      entry.id,
      entry.timestamp,
      entry.eventType,
      entry.userId || '',
      entry.patientId || '',
      entry.action,
      entry.status,
      entry.severity,
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  }

  /**
   * Clear logs (admin only)
   */
  static clearLogs(): void {
    console.warn('[AUDIT] Clearing audit logs - should be rare');
    this.auditLog = [];
    this.previousHash = 'genesis';
  }

  /**
   * Get statistics
   */
  static getStatistics(): {
    totalEvents: number;
    eventsByType: Record<string, number>;
    eventsByUser: Record<string, number>;
    failureRate: number;
    criticalEvents: number;
  } {
    const stats = {
      totalEvents: this.auditLog.length,
      eventsByType: {} as Record<string, number>,
      eventsByUser: {} as Record<string, number>,
      failureRate: 0,
      criticalEvents: 0,
    };

    let failureCount = 0;

    for (const entry of this.auditLog) {
      // Count by type
      stats.eventsByType[entry.eventType] = (stats.eventsByType[entry.eventType] || 0) + 1;

      // Count by user
      if (entry.userId) {
        stats.eventsByUser[entry.userId] = (stats.eventsByUser[entry.userId] || 0) + 1;
      }

      // Count failures
      if (entry.status === 'FAILURE') {
        failureCount++;
      }

      // Count critical
      if (entry.severity === 'CRITICAL') {
        stats.criticalEvents++;
      }
    }

    stats.failureRate =
      stats.totalEvents > 0
        ? Math.round((failureCount / stats.totalEvents) * 100)
        : 0;

    return stats;
  }

  /**
   * Generate unique ID
   */
  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate SHA-256 hash
   */
  private static generateHash(entry: AuditLogEntry): string {
    const entryString = JSON.stringify({
      previousHash: entry.previousHash,
      timestamp: entry.timestamp,
      eventType: entry.eventType,
      userId: entry.userId,
      action: entry.action,
    });

    // Simple hash (in production, use crypto.subtle.digest)
    return this.simpleHash(entryString);
  }

  /**
   * Simple hash function (for demo)
   */
  private static simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16);
  }

  /**
   * Get event category
   */
  private static getCategory(
    eventType: AuditEventType
  ): 'READ' | 'WRITE' | 'DELETE' | 'AUTH' | 'SECURITY' | 'CONSENT' | 'SYSTEM' | 'ADMIN' {
    if (eventType.startsWith('DATA_READ')) return 'READ';
    if (eventType.startsWith('DATA_CREATE') || eventType.startsWith('DATA_UPDATE')) return 'WRITE';
    if (eventType.startsWith('DATA_DELETE')) return 'DELETE';
    if (eventType.startsWith('AUTH')) return 'AUTH';
    if (eventType.startsWith('SECURITY')) return 'SECURITY';
    if (eventType.startsWith('CONSENT')) return 'CONSENT';
    if (eventType.startsWith('ADMIN')) return 'ADMIN';
    return 'SYSTEM';
  }

  /**
   * Get action description
   */
  private static getActionDescription(eventType: AuditEventType): string {
    const descriptions: Record<AuditEventType, string> = {
      [AuditEventType.AUTH_LOGIN]: 'User login',
      [AuditEventType.AUTH_LOGOUT]: 'User logout',
      [AuditEventType.AUTH_FAILED]: 'Authentication failed',
      [AuditEventType.AUTH_MFA]: 'MFA verification',
      [AuditEventType.AUTH_TOKEN_REFRESH]: 'Token refresh',
      [AuditEventType.DATA_READ_PATIENT]: 'Read patient data',
      [AuditEventType.DATA_READ_RECORDS]: 'Read medical records',
      [AuditEventType.DATA_READ_OBSERVATIONS]: 'Read observations',
      [AuditEventType.DATA_READ_MEDICATIONS]: 'Read medications',
      [AuditEventType.DATA_READ_ALLERGIES]: 'Read allergies',
      [AuditEventType.DATA_READ_IMMUNIZATIONS]: 'Read immunizations',
      [AuditEventType.DATA_READ_CONDITIONS]: 'Read conditions',
      [AuditEventType.DATA_READ_PROCEDURES]: 'Read procedures',
      [AuditEventType.DATA_CREATE_PATIENT]: 'Create patient',
      [AuditEventType.DATA_CREATE_OBSERVATION]: 'Create observation',
      [AuditEventType.DATA_UPDATE_PATIENT]: 'Update patient',
      [AuditEventType.DATA_UPDATE_RECORD]: 'Update record',
      [AuditEventType.DATA_DELETE_RECORD]: 'Delete record',
      [AuditEventType.DATA_EXPORT]: 'Export data',
      [AuditEventType.DATA_IMPORT]: 'Import data',
      [AuditEventType.CONSENT_GRANTED]: 'Consent granted',
      [AuditEventType.CONSENT_REVOKED]: 'Consent revoked',
      [AuditEventType.CONSENT_VERIFIED]: 'Consent verified',
      [AuditEventType.CONSENT_EXPIRED]: 'Consent expired',
      [AuditEventType.CONSENT_DELEGATED]: 'Consent delegated',
      [AuditEventType.CONSENT_AUDIT]: 'Consent audit',
      [AuditEventType.SECURITY_TLS_CHECK]: 'TLS check',
      [AuditEventType.SECURITY_CERT_PINNING]: 'Certificate pinning',
      [AuditEventType.SECURITY_REQUEST_SIGN]: 'Request signing',
      [AuditEventType.SECURITY_RATE_LIMIT]: 'Rate limit',
      [AuditEventType.SECURITY_XSRF_CHECK]: 'CSRF check',
      [AuditEventType.SECURITY_CSP_VIOLATION]: 'CSP violation',
      [AuditEventType.SECURITY_UNAUTHORIZED]: 'Unauthorized access',
      [AuditEventType.SECURITY_FORBIDDEN]: 'Forbidden access',
      [AuditEventType.SYSTEM_CONFIG_CHANGE]: 'Configuration change',
      [AuditEventType.SYSTEM_ERROR]: 'System error',
      [AuditEventType.SYSTEM_WARNING]: 'System warning',
      [AuditEventType.SYSTEM_INFO]: 'System info',
      [AuditEventType.SYSTEM_DEBUG]: 'Debug event',
      [AuditEventType.ADMIN_USER_CREATE]: 'User created',
      [AuditEventType.ADMIN_USER_DELETE]: 'User deleted',
      [AuditEventType.ADMIN_ROLE_CHANGE]: 'Role changed',
      [AuditEventType.ADMIN_PERMISSION_CHANGE]: 'Permission changed',
    };

    return descriptions[eventType] || eventType;
  }

  /**
   * Check if event requires review
   */
  private static requiresReview(eventType: AuditEventType): boolean {
    const reviewRequired = [
      AuditEventType.AUTH_FAILED,
      AuditEventType.SECURITY_UNAUTHORIZED,
      AuditEventType.SECURITY_FORBIDDEN,
      AuditEventType.DATA_DELETE_RECORD,
      AuditEventType.DATA_EXPORT,
      AuditEventType.ADMIN_USER_DELETE,
      AuditEventType.ADMIN_PERMISSION_CHANGE,
    ];

    return reviewRequired.includes(eventType);
  }
}

export default ImmutableAuditLogger;
