/**
 * Audit Dashboard Component
 * Real-time audit visualization, filtering, export, compliance reporting
 *
 * COMPLIANCE:
 * - HIPAA 164.312(b) - Audit controls
 * - GDPR Article 5 - Data integrity and confidentiality
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ImmutableAuditLogger,
  type AuditLogEntry as AuditEvent,
  AuditEventType,
} from '@xo-knee/host-config/security/auditLogger';

interface AuditDashboardProps {
  refreshInterval?: number; // ms
  maxEvents?: number;
  enableRealtime?: boolean;
  complianceStandards?: Array<'HIPAA' | 'GDPR' | 'ABDM' | 'DCR'>;
}

interface FilterState {
  eventType: string;
  status: string;
  severity: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  searchText: string;
  userId: string;
}

interface ExportOptions {
  format: 'csv' | 'json' | 'pdf';
  includeData: boolean;
  compliance: boolean;
}

/**
 * Audit Dashboard Component
 */
export const AuditDashboard: React.FC<AuditDashboardProps> = ({
  refreshInterval = 5000,
  maxEvents = 1000,
  enableRealtime = true,
  complianceStandards = ['HIPAA', 'GDPR', 'ABDM'],
}) => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [filter, setFilter] = useState<FilterState>({
    eventType: '',
    status: '',
    severity: '',
    dateRange: {
      start: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      end: new Date(),
    },
    searchText: '',
    userId: '',
  });
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [statistics, setStatistics] = useState<any>(null);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const allEvents = ImmutableAuditLogger.getLog() || [];
      const filtered = allEvents.slice(-maxEvents);

      setEvents(filtered);

      const stats = ImmutableAuditLogger.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load audit events:', error);
    } finally {
      setIsLoading(false);
    }
  }, [maxEvents]);

  useEffect(() => {
    loadEvents();

    if (!enableRealtime) return;

    const interval = setInterval(() => {
      loadEvents();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [loadEvents, enableRealtime, refreshInterval]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (filter.eventType && event.eventType !== filter.eventType) {
        return false;
      }
      if (filter.status && event.status !== filter.status) {
        return false;
      }
      if (filter.severity && event.severity !== filter.severity) {
        return false;
      }
      const eventDate = new Date(event.timestamp);
      if (eventDate < filter.dateRange.start || eventDate > filter.dateRange.end) {
        return false;
      }
      if (filter.searchText) {
        const searchLower = filter.searchText.toLowerCase();
        const searchableText = `${event.action} ${event.details ? JSON.stringify(event.details) : ''}`.toLowerCase();
        if (!searchableText.includes(searchLower)) {
          return false;
        }
      }
      if (filter.userId && event.userId !== filter.userId) {
        return false;
      }

      return true;
    });
  }, [events, filter]);

  const handleFilterChange = (newFilter: Partial<FilterState>) => {
    setFilter((prev) => ({ ...prev, ...newFilter }));
  };

  const handleSelectEvent = (eventId: string) => {
    const newSelection = new Set(selectedEvents);
    if (newSelection.has(eventId)) {
      newSelection.delete(eventId);
    } else {
      newSelection.add(eventId);
    }
    setSelectedEvents(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedEvents.size === filteredEvents.length) {
      setSelectedEvents(new Set());
    } else {
      setSelectedEvents(new Set(filteredEvents.map((e) => e.id || '')));
    }
  };

  const exportEvents = (options: ExportOptions) => {
    const exportData = selectedEvents.size > 0 
      ? filteredEvents.filter((e) => selectedEvents.has(e.id || ''))
      : filteredEvents;

    let content: string;
    let filename: string;
    let mimeType: string;

    switch (options.format) {
      case 'csv':
        content = generateCSV(exportData);
        filename = `audit-log-${new Date().toISOString()}.csv`;
        mimeType = 'text/csv';
        break;

      case 'json':
        content = JSON.stringify(exportData, null, 2);
        filename = `audit-log-${new Date().toISOString()}.json`;
        mimeType = 'application/json';
        break;

      case 'pdf':
        content = generatePDF(exportData);
        filename = `audit-log-${new Date().toISOString()}.pdf`;
        mimeType = 'application/pdf';
        break;

      default:
        throw new Error(`Unsupported format: ${options.format}`);
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);

    ImmutableAuditLogger.log({
      eventType: AuditEventType.SYSTEM_INFO,
      action: `Audit logs exported as ${options.format}`,
      status: 'SUCCESS',
      details: {
        format: options.format,
        count: exportData.length,
      },
    });
  };

  const generateCSV = (data: AuditEvent[]): string => {
    const headers = ['Timestamp', 'Event Type', 'Action', 'Status', 'User ID', 'Severity'];
    const rows = data.map((event) => [
      new Date(event.timestamp).toISOString(),
      event.eventType,
      event.action,
      event.status,
      event.userId || 'N/A',
      event.severity || 'INFO',
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    return csv;
  };

  const generatePDF = (data: AuditEvent[]): string => {
    return `AUDIT LOG EXPORT\n\nGenerated: ${new Date().toISOString()}\nTotal Events: ${data.length}\n\n${data.map((e) => `${e.timestamp}: ${e.action}`).join('\n')}`;
  };

  const getComplianceReport = (): any => {
    const report: any = {};

    for (const standard of complianceStandards) {
      const flagKey = standard.toLowerCase() as keyof NonNullable<AuditEvent['complianceFlags']>;
      const relevantEvents = events.filter((e) => Boolean(e.complianceFlags?.[flagKey]));
      const failureCount = relevantEvents.filter((e) => e.status === 'FAILURE').length;
      const successCount = relevantEvents.filter((e) => e.status === 'SUCCESS').length;

      report[standard] = {
        totalEvents: relevantEvents.length,
        successCount,
        failureCount,
        complianceRate: relevantEvents.length > 0 ? ((successCount / relevantEvents.length) * 100).toFixed(2) + '%' : 'N/A',
        lastEventTime: relevantEvents.length > 0 ? new Date(relevantEvents[relevantEvents.length - 1].timestamp).toISOString() : 'N/A',
      };
    }

    return report;
  };

  const complianceReport = getComplianceReport();

  return (
    <div className="audit-dashboard">
      <style>{`
        .audit-dashboard {
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: #f5f5f5;
          min-height: 100vh;
        }
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .dashboard-title {
          font-size: 28px;
          font-weight: 600;
          color: #333;
        }
        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 20px;
        }
        .stat-card {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .stat-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 600;
          color: #333;
        }
        .stat-color-success { color: #27ae60; }
        .stat-color-failure { color: #e74c3c; }
        .stat-color-warning { color: #f39c12; }
        .filter-section {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          margin-bottom: 20px;
        }
        .filter-title {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 15px;
          color: #333;
        }
        .filter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 15px;
        }
        .filter-input {
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
          font-family: inherit;
        }
        .filter-input:focus {
          outline: none;
          border-color: #3498db;
          box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
        }
        .events-section {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .events-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #eee;
        }
        .events-title {
          font-size: 18px;
          font-weight: 600;
          color: #333;
        }
        .events-count {
          font-size: 14px;
          color: #999;
        }
        .events-table {
          width: 100%;
          border-collapse: collapse;
        }
        .events-table th {
          background: #f9f9f9;
          padding: 15px;
          text-align: left;
          font-weight: 600;
          color: #666;
          font-size: 12px;
          text-transform: uppercase;
          border-bottom: 1px solid #eee;
        }
        .events-table td {
          padding: 15px;
          border-bottom: 1px solid #eee;
          font-size: 14px;
        }
        .events-table tr:hover {
          background: #f9f9f9;
        }
        .event-type {
          font-weight: 600;
          color: #3498db;
        }
        .status-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .status-success {
          background: #d5f4e6;
          color: #27ae60;
        }
        .status-failure {
          background: #fadbd8;
          color: #e74c3c;
        }
        .severity-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .severity-low {
          background: #d5f4e6;
          color: #27ae60;
        }
        .severity-medium {
          background: #fef5e7;
          color: #f39c12;
        }
        .severity-high {
          background: #fadbd8;
          color: #e74c3c;
        }
        .severity-critical {
          background: #ebdef0;
          color: #8e44ad;
        }
        .export-section {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }
        .button {
          padding: 10px 20px;
          border: none;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }
        .button-primary {
          background: #3498db;
          color: white;
        }
        .button-primary:hover {
          background: #2980b9;
        }
        .button-secondary {
          background: #ecf0f1;
          color: #333;
        }
        .button-secondary:hover {
          background: #bdc3c7;
        }
        .compliance-section {
          margin-top: 20px;
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .compliance-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 15px;
          color: #333;
        }
        .compliance-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
        }
        .compliance-card {
          border: 1px solid #ddd;
          padding: 15px;
          border-radius: 4px;
        }
        .compliance-standard {
          font-weight: 600;
          margin-bottom: 10px;
          color: #333;
        }
        .compliance-stat {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          margin-bottom: 5px;
          color: #666;
        }
        .compliance-rate {
          font-weight: 600;
          color: #27ae60;
        }
        .loading {
          text-align: center;
          padding: 40px;
          color: #999;
        }
        .no-data {
          text-align: center;
          padding: 40px;
          color: #999;
        }
        .checkbox {
          margin-right: 10px;
          cursor: pointer;
        }
      `}</style>

      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Audit Dashboard</h1>
        <button className="button button-primary" onClick={() => loadEvents()}>
          {isLoading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* Statistics */}
      {statistics && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-label">Total Events</div>
            <div className="stat-value">{statistics.totalEvents}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Success Events</div>
            <div className="stat-value stat-color-success">{statistics.successEvents}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Failed Events</div>
            <div className="stat-value stat-color-failure">{statistics.failureEvents}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Critical Events</div>
            <div className="stat-value stat-color-warning">{statistics.criticalEvents}</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filter-section">
        <div className="filter-title">Filters</div>
        <div className="filter-grid">
          <input
            type="text"
            className="filter-input"
            placeholder="Search action..."
            value={filter.searchText}
            onChange={(e) => handleFilterChange({ searchText: e.target.value })}
          />
          <select
            className="filter-input"
            value={filter.eventType}
            onChange={(e) => handleFilterChange({ eventType: e.target.value })}
          >
            <option value="">All Event Types</option>
            <option value="DATA_READ_PATIENT">Data Read</option>
            <option value="DATA_CREATE_PATIENT">Data Create</option>
            <option value="DATA_UPDATE_PATIENT">Data Update</option>
            <option value="AUTH_LOGIN">Login</option>
            <option value="SECURITY_TLS_CHECK">TLS Check</option>
          </select>
          <select
            className="filter-input"
            value={filter.status}
            onChange={(e) => handleFilterChange({ status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="SUCCESS">Success</option>
            <option value="FAILURE">Failure</option>
          </select>
          <select
            className="filter-input"
            value={filter.severity}
            onChange={(e) => handleFilterChange({ severity: e.target.value })}
          >
            <option value="">All Severities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="events-section">
        <div className="events-header">
          <div>
            <div className="events-title">Audit Events</div>
            <div className="events-count">{filteredEvents.length} events</div>
          </div>
          <div className="export-section">
            <button className="button button-secondary" onClick={() => exportEvents({ format: 'csv', includeData: true, compliance: false })}>
              Export CSV
            </button>
            <button className="button button-secondary" onClick={() => exportEvents({ format: 'json', includeData: true, compliance: false })}>
              Export JSON
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="loading">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="no-data">No events found</div>
        ) : (
          <table className="events-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={selectedEvents.size === filteredEvents.length && filteredEvents.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Timestamp</th>
                <th>Event Type</th>
                <th>Action</th>
                <th>Status</th>
                <th>Severity</th>
                <th>User</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.slice(0, 100).map((event) => (
                <tr key={event.id}>
                  <td>
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={selectedEvents.has(event.id || '')}
                      onChange={() => handleSelectEvent(event.id || '')}
                    />
                  </td>
                  <td>{new Date(event.timestamp).toLocaleString()}</td>
                  <td className="event-type">{event.eventType}</td>
                  <td>{event.action}</td>
                  <td>
                    <span className={`status-badge status-${event.status.toLowerCase()}`}>
                      {event.status}
                    </span>
                  </td>
                  <td>
                    <span className={`severity-badge severity-${event.severity?.toLowerCase() || 'info'}`}>
                      {event.severity || 'INFO'}
                    </span>
                  </td>
                  <td>{event.userId || 'System'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Compliance Report */}
      <div className="compliance-section">
        <div className="compliance-title">Compliance Report</div>
        <div className="compliance-grid">
          {Object.entries(complianceReport).map(([standard, data]: [string, any]) => (
            <div key={standard} className="compliance-card">
              <div className="compliance-standard">{standard}</div>
              <div className="compliance-stat">
                <span>Total Events:</span>
                <span>{data.totalEvents}</span>
              </div>
              <div className="compliance-stat">
                <span>Success:</span>
                <span className="stat-color-success">{data.successCount}</span>
              </div>
              <div className="compliance-stat">
                <span>Failed:</span>
                <span className="stat-color-failure">{data.failureCount}</span>
              </div>
              <div className="compliance-stat">
                <span>Rate:</span>
                <span className="compliance-rate">{data.complianceRate}</span>
              </div>
              <div className="compliance-stat">
                <span>Last Event:</span>
                <span>{data.lastEventTime === 'N/A' ? 'N/A' : new Date(data.lastEventTime).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AuditDashboard;
