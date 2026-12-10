/**
 * Consent UI Component
 * Displays current consent status and allows revocation
 *
 * COMPLIANCE:
 * - HIPAA 164.304 - Consent audit trail
 * - GDPR Article 21 - Right to withdraw consent
 */

import React, { useState, useEffect } from 'react';

export interface ConsentStatus {
  isConsented: boolean;
  consentType: string;
  dataTypes?: string[];
  grantedAt?: string | Date;
  expiresAt?: string | Date;
  lastVerifiedAt?: string | Date;
}

export interface ConsentUIProps {
  consentStatus: ConsentStatus | null;
  isLoading?: boolean;
  error?: string;
  onRevoke?: () => Promise<void>;
  showDetails?: boolean;
  compact?: boolean;
}

interface ConsentUIState {
  isRevoking: boolean;
  revokeError: string | null;
  revokeSuccess: boolean;
}

export const ConsentUI: React.FC<ConsentUIProps> = ({
  consentStatus,
  isLoading = false,
  error,
  onRevoke,
  showDetails = true,
  compact = false,
}) => {
  const [state, setState] = useState<ConsentUIState>({
    isRevoking: false,
    revokeError: null,
    revokeSuccess: false,
  });

  useEffect(() => {
    if (state.revokeSuccess) {
      const timer = setTimeout(() => {
        setState((prev) => ({ ...prev, revokeSuccess: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state.revokeSuccess]);

  const handleRevoke = async () => {
    if (!onRevoke) return;

    setState((prev) => ({ ...prev, isRevoking: true, revokeError: null }));
    try {
      await onRevoke();
      setState((prev) => ({ ...prev, revokeSuccess: true }));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to revoke consent';
      setState((prev) => ({ ...prev, revokeError: errorMsg }));
    } finally {
      setState((prev) => ({ ...prev, isRevoking: false }));
    }
  };

  if (!consentStatus) {
    return (
      <div
        style={{
          padding: compact ? '12px' : '16px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffc107',
          borderRadius: '4px',
          fontSize: compact ? '13px' : '14px',
          color: '#856404',
        }}
      >
        No consent granted
      </div>
    );
  }

  if (compact) {
    return (
      <div
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          padding: '12px',
          backgroundColor: consentStatus.isConsented ? '#e8f5e9' : '#ffebee',
          border: `1px solid ${consentStatus.isConsented ? '#81c784' : '#ef5350'}`,
          borderRadius: '4px',
          fontSize: '13px',
        }}
      >
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: consentStatus.isConsented ? '#4caf50' : '#f44336',
          }}
        />
        <span style={{ flex: 1, color: consentStatus.isConsented ? '#1b5e20' : '#b71c1c' }}>
          {consentStatus.isConsented ? 'Consent Granted' : 'Consent Not Granted'}
          {consentStatus.expiresAt && (
            <span style={{ marginLeft: '8px', fontSize: '12px', opacity: 0.7 }}>
              (Expires: {new Date(consentStatus.expiresAt).toLocaleDateString()})
            </span>
          )}
        </span>
        {consentStatus.isConsented && onRevoke && (
          <button
            onClick={handleRevoke}
            disabled={state.isRevoking}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              backgroundColor: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '3px',
              cursor: state.isRevoking ? 'not-allowed' : 'pointer',
              opacity: state.isRevoking ? 0.6 : 1,
            }}
          >
            {state.isRevoking ? 'Revoking...' : 'Revoke'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '16px',
        backgroundColor: '#f9f9f9',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <div
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: consentStatus.isConsented ? '#4caf50' : '#f44336',
          }}
        />
        <h3
          style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: '600',
            color: consentStatus.isConsented ? '#1b5e20' : '#b71c1c',
          }}
        >
          {consentStatus.isConsented ? 'Consent Granted' : 'Consent Not Granted'}
        </h3>
      </div>

      {showDetails && (
        <div
          style={{
            backgroundColor: 'white',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '16px',
            fontSize: '13px',
            lineHeight: '1.6',
            color: '#555',
          }}
        >
          <p style={{ marginTop: 0 }}>
            <strong>Consent Type:</strong> {consentStatus.consentType.replace(/_/g, ' ')}
          </p>

          {consentStatus.dataTypes && consentStatus.dataTypes.length > 0 && (
            <div>
              <strong>Data Types:</strong>
              <ul style={{ margin: '4px 0 0 0', paddingLeft: '20px' }}>
                {consentStatus.dataTypes.map((type, idx) => (
                  <li key={idx}>{type}</li>
                ))}
              </ul>
            </div>
          )}

          {consentStatus.grantedAt && (
            <p>
              <strong>Granted:</strong> {new Date(consentStatus.grantedAt).toLocaleDateString()}
            </p>
          )}

          {consentStatus.expiresAt && (
            <p>
              <strong>Expires:</strong> {new Date(consentStatus.expiresAt).toLocaleDateString()}
            </p>
          )}

          {consentStatus.lastVerifiedAt && (
            <p style={{ marginBottom: 0 }}>
              <strong>Last Verified:</strong>{' '}
              {new Date(consentStatus.lastVerifiedAt).toLocaleString()}
            </p>
          )}
        </div>
      )}

      {isLoading && (
        <div style={{ color: '#666', fontSize: '13px', marginBottom: '12px' }}>
          Loading consent information...
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '12px',
            fontSize: '13px',
            border: '1px solid #ef5350',
          }}
        >
          {error}
        </div>
      )}

      {state.revokeError && (
        <div
          style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '12px',
            fontSize: '13px',
            border: '1px solid #ef5350',
          }}
        >
          Failed to revoke consent: {state.revokeError}
        </div>
      )}

      {state.revokeSuccess && (
        <div
          style={{
            backgroundColor: '#e8f5e9',
            color: '#1b5e20',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '12px',
            fontSize: '13px',
            border: '1px solid #81c784',
          }}
        >
          Consent revoked successfully
        </div>
      )}

      {consentStatus.isConsented && onRevoke && (
        <button
          onClick={handleRevoke}
          disabled={state.isRevoking || isLoading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: state.isRevoking || isLoading ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            opacity: state.isRevoking || isLoading ? 0.6 : 1,
          }}
        >
          {state.isRevoking ? 'Revoking Consent...' : 'Revoke Consent'}
        </button>
      )}

      {!consentStatus.isConsented && (
        <div
          style={{
            padding: '10px',
            backgroundColor: '#fff3cd',
            border: '1px solid #ffc107',
            borderRadius: '4px',
            textAlign: 'center',
            fontSize: '13px',
            color: '#856404',
          }}
        >
          Consent is required to access this data
        </div>
      )}
    </div>
  );
};

export const ConsentStatusBadge: React.FC<{
  consentStatus: ConsentStatus | null;
  compact?: boolean;
}> = ({ consentStatus, compact = true }) => {
  if (!consentStatus) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 8px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffc107',
          borderRadius: '3px',
          fontSize: '12px',
          color: '#856404',
        }}
      >
        ⚠️ No Consent
      </span>
    );
  }

  if (!consentStatus.isConsented) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 8px',
          backgroundColor: '#ffebee',
          border: '1px solid #ef5350',
          borderRadius: '3px',
          fontSize: '12px',
          color: '#b71c1c',
        }}
      >
        ✗ Consent Denied
      </span>
    );
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 8px',
        backgroundColor: '#e8f5e9',
        border: '1px solid #81c784',
        borderRadius: '3px',
        fontSize: '12px',
        color: '#1b5e20',
      }}
    >
      ✓ Consent Granted
    </span>
  );
};

export default ConsentUI;
