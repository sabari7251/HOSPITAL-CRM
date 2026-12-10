export enum AuditEventType {
  SYSTEM_INFO = 'SYSTEM_INFO',
  AUTH_LOGIN = 'AUTH_LOGIN',
  AUTH_LOGOUT = 'AUTH_LOGOUT',
  DATA_ACCESS = 'DATA_ACCESS',
  DATA_MODIFY = 'DATA_MODIFY',
  SECURITY_ALERT = 'SECURITY_ALERT',
}

export interface AuditLogEntry {
  id?: string;
  timestamp: string | number | Date;
  eventType: AuditEventType | string;
  action: string;
  status: 'SUCCESS' | 'FAILURE' | string;
  userId?: string;
  severity?: 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
  details?: Record<string, unknown>;
  complianceMarkers?: string[];
}

const logs: AuditLogEntry[] = [];

export const ImmutableAuditLogger = {
  getLog(): AuditLogEntry[] {
    return logs;
  },
  getStatistics() {
    return {
      totalEvents: logs.length,
      successCount: logs.filter((e) => e.status === 'SUCCESS').length,
      failureCount: logs.filter((e) => e.status === 'FAILURE').length,
    };
  },
  log(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
    const newEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    logs.push(newEntry);
    return newEntry;
  },
};
