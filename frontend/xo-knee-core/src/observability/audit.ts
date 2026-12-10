/**
 * Business & Security Audit Logging
 */

export interface AuditRecord {
  action: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  timestamp?: number;
}

export class AuditLogger {
  private records: AuditRecord[] = [];

  public record(payload: AuditRecord): void {
    const recordWithTime: AuditRecord = {
      ...payload,
      timestamp: payload.timestamp || Date.now(),
    };
    this.records.push(recordWithTime);
    if (process.env.NODE_ENV !== 'production') {
      console.log('[Audit]', recordWithTime);
    }
  }

  public getRecords(): AuditRecord[] {
    return [...this.records];
  }
}

export const audit = new AuditLogger();
