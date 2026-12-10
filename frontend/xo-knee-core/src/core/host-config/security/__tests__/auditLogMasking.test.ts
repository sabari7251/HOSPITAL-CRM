/**
 * Audit Log Masking Tests
 * Tests for audit event masking and logging
 */

import {
  maskAuditEvent,
  createAuditEvent,
  logAuditEvent,
  getAuditEventBuffer,
  clearAuditEventBuffer,
  auditDataAccess,
  auditPatientDataAccess,
  auditAuthentication,
  auditAuthorization,
  auditConsentAction,
  initAuditLogMasking,
  updateAuditLogMaskingConfig,
  getAuditLogMaskingConfig,
  AuditEvent,
} from '../auditLogMasking';

describe('auditLogMasking', () => {
  beforeEach(() => {
    clearAuditEventBuffer();
    initAuditLogMasking({ maskPii: true, maskHealthcareData: true });
  });

  describe('maskAuditEvent', () => {
    it('should mask email in audit event', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'user_access',
        resource: 'patient_data',
        status: 'success',
        details: { email: 'user@example.com' },
      };

      const masked = maskAuditEvent(event);
      expect(String(masked.details)).not.toContain('user@');
    });

    it('should mask phone in audit event', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'patient_read',
        resource: 'patient',
        status: 'success',
        details: { phone: '123-456-7890' },
      };

      const masked = maskAuditEvent(event);
      expect(String(masked.details)).toContain('7890');
      expect(String(masked.details)).not.toContain('123-456');
    });

    it('should mask error messages', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'error',
        resource: 'system',
        status: 'failure',
        errorMessage: 'Access denied for user@example.com',
      };

      const masked = maskAuditEvent(event);
      expect(masked.errorMessage).not.toContain('user@');
    });

    it('should not mask non-PII fields', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'user_login',
        resource: 'auth',
        status: 'success',
      };

      const masked = maskAuditEvent(event);
      expect(masked.action).toBe('user_login');
      expect(masked.resource).toBe('auth');
    });

    it('should handle null details', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'action',
        resource: 'resource',
        status: 'success',
        details: undefined,
      };

      const masked = maskAuditEvent(event);
      expect(masked.details).toBeUndefined();
    });
  });

  describe('createAuditEvent', () => {
    it('should create audit event with defaults', () => {
      const event = createAuditEvent('action', 'resource');
      expect(event.action).toBe('action');
      expect(event.resource).toBe('resource');
      expect(event.status).toBe('success');
      expect(event.timestamp).toBeDefined();
    });

    it('should create audit event with details', () => {
      const event = createAuditEvent('action', 'resource', { key: 'value' });
      expect(event.details).toBeDefined();
    });

    it('should mask email in details during creation', () => {
      const event = createAuditEvent('action', 'resource', {
        email: 'user@example.com',
      });

      expect(String(event.details)).not.toContain('user@');
    });

    it('should set status', () => {
      const event = createAuditEvent('action', 'resource', {}, 'failure');
      expect(event.status).toBe('failure');
    });
  });

  describe('logAuditEvent', () => {
    it('should log audit event to buffer', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'action',
        resource: 'resource',
        status: 'success',
      };

      logAuditEvent(event);
      const buffer = getAuditEventBuffer();
      expect(buffer.length).toBe(1);
    });

    it('should log multiple events', () => {
      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'action1',
        resource: 'resource',
        status: 'success',
      });

      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'action2',
        resource: 'resource',
        status: 'success',
      });

      const buffer = getAuditEventBuffer();
      expect(buffer.length).toBe(2);
    });

    it('should maintain buffer size limit', () => {
      for (let i = 0; i < 150; i++) {
        logAuditEvent({
          timestamp: new Date().toISOString(),
          action: 'action',
          resource: 'resource',
          status: 'success',
        });
      }

      const buffer = getAuditEventBuffer();
      expect(buffer.length).toBeLessThanOrEqual(100);
    });
  });

  describe('getAuditEventBuffer', () => {
    it('should return recent events with limit', () => {
      for (let i = 0; i < 10; i++) {
        logAuditEvent({
          timestamp: new Date().toISOString(),
          action: `action${i}`,
          resource: 'resource',
          status: 'success',
        });
      }

      const buffer = getAuditEventBuffer(5);
      expect(buffer.length).toBe(5);
      expect(buffer[4].action).toBe('action9'); // Most recent
    });

    it('should return all events if buffer smaller than limit', () => {
      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'action',
        resource: 'resource',
        status: 'success',
      });

      const buffer = getAuditEventBuffer(100);
      expect(buffer.length).toBe(1);
    });
  });

  describe('clearAuditEventBuffer', () => {
    it('should clear audit buffer', () => {
      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'action',
        resource: 'resource',
        status: 'success',
      });

      clearAuditEventBuffer();
      expect(getAuditEventBuffer().length).toBe(0);
    });
  });

  describe('auditDataAccess', () => {
    it('should create data access audit event', () => {
      const event = auditDataAccess('patient', 'pat-123', 'read');
      expect(event.action).toBe('data_read');
      expect(event.resource).toBe('patient');
      expect(event.status).toBe('success');
    });

    it('should support different actions', () => {
      const read = auditDataAccess('patient', 'pat-123', 'read');
      const write = auditDataAccess('patient', 'pat-123', 'write');
      const del = auditDataAccess('patient', 'pat-123', 'delete');

      expect(read.action).toBe('data_read');
      expect(write.action).toBe('data_write');
      expect(del.action).toBe('data_delete');
    });

    it('should handle failure status', () => {
      const event = auditDataAccess('patient', 'pat-123', 'read', 'failure');
      expect(event.status).toBe('failure');
    });
  });

  describe('auditPatientDataAccess', () => {
    it('should create patient data access audit event', () => {
      const event = auditPatientDataAccess('PAT-123', 'read', 'medical_records');
      expect(event.action).toBe('patient_read');
      expect(event.resource).toBe('patient_data');
      expect(event.details?.dataType).toBe('medical_records');
    });

    it('should mask patient ID', () => {
      const event = auditPatientDataAccess('PAT-123-SENSITIVE', 'read', 'records');
      expect(String(event.details?.patientId)).not.toContain('SENSITIVE');
    });

    it('should support different actions', () => {
      const read = auditPatientDataAccess('PAT-123', 'read', 'records');
      const write = auditPatientDataAccess('PAT-123', 'write', 'records');
      const del = auditPatientDataAccess('PAT-123', 'delete', 'records');

      expect(read.action).toBe('patient_read');
      expect(write.action).toBe('patient_write');
      expect(del.action).toBe('patient_delete');
    });
  });

  describe('auditAuthentication', () => {
    it('should create authentication audit event', () => {
      const event = auditAuthentication('user-123', 'login');
      expect(event.action).toBe('login');
      expect(event.resource).toBe('authentication');
    });

    it('should support different authentication actions', () => {
      const login = auditAuthentication('user-123', 'login');
      const logout = auditAuthentication('user-123', 'logout');
      const failed = auditAuthentication('user-123', 'failed_login');

      expect(login.action).toBe('login');
      expect(logout.action).toBe('logout');
      expect(failed.action).toBe('failed_login');
    });

    it('should handle failed authentication', () => {
      const event = auditAuthentication('user-123', 'failed_login', 'failure');
      expect(event.status).toBe('failure');
    });
  });

  describe('auditAuthorization', () => {
    it('should create authorization allowed event', () => {
      const event = auditAuthorization('user-123', 'patient-data', true);
      expect(event.action).toBe('authorization_allowed');
      expect(event.status).toBe('success');
    });

    it('should create authorization denied event', () => {
      const event = auditAuthorization('user-123', 'patient-data', false);
      expect(event.action).toBe('authorization_denied');
      expect(event.status).toBe('failure');
    });
  });

  describe('auditConsentAction', () => {
    it('should create consent granted event', () => {
      const event = auditConsentAction('PAT-123', 'granted', 'data_access');
      expect(event.action).toBe('consent_granted');
      expect(event.resource).toBe('consent');
    });

    it('should create consent revoked event', () => {
      const event = auditConsentAction('PAT-123', 'revoked', 'data_access');
      expect(event.action).toBe('consent_revoked');
    });

    it('should create consent verified event', () => {
      const event = auditConsentAction('PAT-123', 'verified', 'data_access');
      expect(event.action).toBe('consent_verified');
    });

    it('should mask patient ID', () => {
      const event = auditConsentAction('PAT-SECRET', 'granted', 'access');
      expect(String(event.details?.patientId)).not.toContain('SECRET');
    });
  });

  describe('configuration', () => {
    it('should initialize with custom config', () => {
      initAuditLogMasking({ maskPii: false, maskHealthcareData: false });
      const config = getAuditLogMaskingConfig();
      expect(config.maskPii).toBe(false);
      expect(config.maskHealthcareData).toBe(false);
    });

    it('should update config', () => {
      updateAuditLogMaskingConfig({ maskPii: false });
      const config = getAuditLogMaskingConfig();
      expect(config.maskPii).toBe(false);
    });

    it('should get current config', () => {
      const config = getAuditLogMaskingConfig();
      expect(config).toBeDefined();
      expect(config.maskPii).toBeDefined();
      expect(config.maskHealthcareData).toBeDefined();
    });
  });

  describe('edge cases', () => {
    it('should handle null details', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: 'action',
        resource: 'resource',
        status: 'success',
        details: null as any,
      };

      const masked = maskAuditEvent(event);
      expect(masked.details).toBeDefined();
    });

    it('should handle empty strings', () => {
      const event: AuditEvent = {
        timestamp: new Date().toISOString(),
        action: '',
        resource: '',
        status: 'success',
      };

      logAuditEvent(event);
      expect(getAuditEventBuffer().length).toBe(1);
    });

    it('should handle very large details', () => {
      const largeDetails: any = {};
      for (let i = 0; i < 1000; i++) {
        largeDetails[`field${i}`] = `value${i}`;
      }

      const event = createAuditEvent('action', 'resource', largeDetails);
      logAuditEvent(event);
      expect(getAuditEventBuffer().length).toBe(1);
    });
  });

  describe('timestamp handling', () => {
    it('should include ISO timestamp', () => {
      const event = createAuditEvent('action', 'resource');
      expect(event.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('should maintain event order', () => {
      const timestamps: string[] = [];

      for (let i = 0; i < 5; i++) {
        const event = createAuditEvent('action', 'resource');
        logAuditEvent(event);
        timestamps.push(event.timestamp);
      }

      const buffer = getAuditEventBuffer();
      buffer.forEach((event, idx) => {
        expect(event.timestamp).toBe(timestamps[idx]);
      });
    });
  });

  describe('complex scenarios', () => {
    it('should handle mixed audit events', () => {
      auditAuthentication('user-1', 'login');
      auditDataAccess('patient', 'pat-1', 'read');
      auditConsentAction('pat-1', 'granted', 'access');
      auditPatientDataAccess('pat-1', 'write', 'records');

      const buffer = getAuditEventBuffer();
      expect(buffer.length).toBe(4);
      expect(buffer[0].action).toBe('login');
      expect(buffer[1].action).toBe('data_read');
      expect(buffer[2].action).toBe('consent_granted');
      expect(buffer[3].action).toBe('patient_write');
    });

    it('should mask PII across all event types', () => {
      auditPatientDataAccess('pat-secret-123', 'read', 'records');
      auditConsentAction('pat-secret-456', 'granted', 'access');

      const buffer = getAuditEventBuffer();
      const event1Str = JSON.stringify(buffer[0]);
      const event2Str = JSON.stringify(buffer[1]);

      expect(event1Str).not.toContain('secret-123');
      expect(event2Str).not.toContain('secret-456');
    });
  });
});
