/**
 * Audit Log Masking Utility
 * Masks PII/PHI before sending audit events to backend
 * Ensures audit trails comply with privacy regulations
 *
 * COMPLIANCE:
 * - HIPAA 164.312(b) - Audit Controls (mask PII in audit logs)
 * - GDPR Article 32 - Audit log confidentiality
 * - India DCR - Patient data protection in logs
 */

import { maskText, maskObject, maskObjectFields, maskHealthcareData } from './maskingUtils';

export interface AuditEvent {
  timestamp: string;
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  status: 'success' | 'failure';
  details?: Record<string, any>;
  errorMessage?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface AuditLogMaskingConfig {
  maskPii: boolean; // Mask PII in audit logs
  maskHealthcareData: boolean; // Mask healthcare-specific data
  maskDetails: boolean; // Mask details field
  maskErrorMessages: boolean; // Mask error messages
  allowedFields?: string[]; // Fields that can be logged unmasked
}

const DEFAULT_CONFIG: AuditLogMaskingConfig = {
  maskPii: true,
  maskHealthcareData: true,
  maskDetails: true,
  maskErrorMessages: true,
  allowedFields: ['timestamp', 'userId', 'action', 'resource', 'status', 'ipAddress'],
};

let currentConfig = { ...DEFAULT_CONFIG };

// Local audit log buffer before sending to backend
const auditLogBuffer: AuditEvent[] = [];
const BUFFER_SIZE = 100;

/**
 * Mask audit event for logging
 * @param event - Audit event to mask
 * @param config - Configuration options
 * @returns Masked audit event
 */
export function maskAuditEvent(
  event: AuditEvent,
  config?: Partial<AuditLogMaskingConfig>
): AuditEvent {
  const finalConfig = { ...currentConfig, ...config };

  const masked: AuditEvent = {
    ...event,
  };

  // Mask details
  if (finalConfig.maskDetails && event.details) {
    if (finalConfig.maskHealthcareData) {
      masked.details = maskHealthcareData(event.details);
    } else {
      masked.details = maskObjectFields(event.details, [/^(patient|person|email|phone|ssn)/i]);
    }
  }

  // Mask error messages
  if (finalConfig.maskErrorMessages && event.errorMessage) {
    masked.errorMessage = maskText(event.errorMessage);
  }

  return masked;
}

/**
 * Create audit event with automatic masking
 * @param action - Action being audited
 * @param resource - Resource being accessed
 * @param details - Additional details
 * @param status - Action status
 * @returns Masked audit event
 */
export function createAuditEvent(
  action: string,
  resource: string,
  details?: Record<string, any>,
  status: 'success' | 'failure' = 'success'
): AuditEvent {
  const event: AuditEvent = {
    timestamp: new Date().toISOString(),
    action,
    resource,
    status,
    details,
    userId: getCurrentUserId(),
    ipAddress: getCurrentIpAddress(),
  };

  return maskAuditEvent(event);
}

/**
 * Log audit event (local buffer)
 * @param event - Audit event
 */
export function logAuditEvent(event: AuditEvent): void {
  const maskedEvent = maskAuditEvent(event);

  auditLogBuffer.push(maskedEvent);

  // Keep buffer size manageable
  if (auditLogBuffer.length > BUFFER_SIZE) {
    // Remove oldest events
    auditLogBuffer.splice(0, auditLogBuffer.length - BUFFER_SIZE);
  }
}

/**
 * Get audit events from local buffer
 * @param limit - Maximum number of events to return
 * @returns Array of audit events
 */
export function getAuditEventBuffer(limit: number = 50): AuditEvent[] {
  return auditLogBuffer.slice(-limit);
}

/**
 * Clear audit log buffer
 */
export function clearAuditEventBuffer(): void {
  auditLogBuffer.length = 0;
}

/**
 * Send audit events to backend
 * @param events - Events to send (or use buffer)
 * @param endpoint - Backend endpoint
 * @returns Promise
 */
export async function sendAuditEventsToBackend(
  events?: AuditEvent[],
  endpoint: string = '/api/v1/audit/logs'
): Promise<void> {
  const eventsToSend = events || getAuditEventBuffer();

  if (eventsToSend.length === 0) {
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        events: eventsToSend,
        sentAt: new Date().toISOString(),
      }),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to send audit logs: ${response.status}`);
    }

    // Clear buffer after successful send (if using default buffer)
    if (!events) {
      clearAuditEventBuffer();
    }
  } catch (error) {
    console.error('[AUDIT] Failed to send audit events:', error);
    // Keep events in buffer for retry
  }
}

/**
 * Create audit event for data access
 * @param resource - Resource being accessed
 * @param resourceId - Resource ID
 * @param action - Action type
 * @param status - Success/failure
 * @returns Audit event
 */
export function auditDataAccess(
  resource: string,
  resourceId: string,
  action: 'read' | 'write' | 'delete' = 'read',
  status: 'success' | 'failure' = 'success'
): AuditEvent {
  return createAuditEvent(`data_${action}`, resource, { resourceId }, status);
}

/**
 * Create audit event for patient data access
 * @param patientId - Patient ID
 * @param action - Action type
 * @param dataType - Type of data accessed
 * @param status - Success/failure
 * @returns Audit event
 */
export function auditPatientDataAccess(
  patientId: string,
  action: 'read' | 'write' | 'delete',
  dataType: string,
  status: 'success' | 'failure' = 'success'
): AuditEvent {
  return createAuditEvent(`patient_${action}`, 'patient_data', {
    patientId: maskText(patientId),
    dataType,
  }, status);
}

/**
 * Create audit event for authentication
 * @param userId - User ID
 * @param action - Action type (login, logout, failed_login)
 * @param status - Success/failure
 * @returns Audit event
 */
export function auditAuthentication(
  userId: string,
  action: 'login' | 'logout' | 'failed_login',
  status: 'success' | 'failure' = 'success'
): AuditEvent {
  return createAuditEvent(action, 'authentication', { userId }, status);
}

/**
 * Create audit event for authorization
 * @param userId - User ID
 * @param resource - Resource being accessed
 * @param allowed - Whether access was allowed
 * @returns Audit event
 */
export function auditAuthorization(
  userId: string,
  resource: string,
  allowed: boolean
): AuditEvent {
  return createAuditEvent(
    allowed ? 'authorization_allowed' : 'authorization_denied',
    resource,
    { userId },
    allowed ? 'success' : 'failure'
  );
}

/**
 * Create audit event for consent action
 * @param patientId - Patient ID
 * @param action - Action type
 * @param consentType - Type of consent
 * @param status - Success/failure
 * @returns Audit event
 */
export function auditConsentAction(
  patientId: string,
  action: 'granted' | 'revoked' | 'verified',
  consentType: string,
  status: 'success' | 'failure' = 'success'
): AuditEvent {
  return createAuditEvent(`consent_${action}`, 'consent', {
    patientId: maskText(patientId),
    consentType,
  }, status);
}

/**
 * Initialize audit log masking
 * @param config - Configuration options
 */
export function initAuditLogMasking(config?: Partial<AuditLogMaskingConfig>): void {
  currentConfig = { ...DEFAULT_CONFIG, ...config };
}

/**
 * Update audit log masking config
 */
export function updateAuditLogMaskingConfig(config: Partial<AuditLogMaskingConfig>): void {
  currentConfig = { ...currentConfig, ...config };
}

/**
 * Get current audit log masking config
 */
export function getAuditLogMaskingConfig(): AuditLogMaskingConfig {
  return { ...currentConfig };
}

/**
 * Get current user ID (placeholder - implement in your auth provider)
 */
function getCurrentUserId(): string | undefined {
  // TODO: Get from auth context
  return undefined;
}

/**
 * Get current IP address (placeholder - implement on backend)
 */
function getCurrentIpAddress(): string | undefined {
  // IP address typically comes from backend
  return undefined;
}

/**
 * Hook for sending audit logs periodically
 * Call this in useEffect to start periodic sync
 */
export function useAuditLogSync(intervalMs: number = 60000, endpoint?: string) {
  const intervalId = setInterval(() => {
    sendAuditEventsToBackend(undefined, endpoint);
  }, intervalMs);

  return () => clearInterval(intervalId);
}

export default {
  maskAuditEvent,
  createAuditEvent,
  logAuditEvent,
  getAuditEventBuffer,
  clearAuditEventBuffer,
  sendAuditEventsToBackend,
  auditDataAccess,
  auditPatientDataAccess,
  auditAuthentication,
  auditAuthorization,
  auditConsentAction,
  initAuditLogMasking,
  updateAuditLogMaskingConfig,
  getAuditLogMaskingConfig,
  useAuditLogSync,
};
