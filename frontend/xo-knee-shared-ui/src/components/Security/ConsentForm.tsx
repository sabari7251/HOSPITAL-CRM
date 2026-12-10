/**
 * Consent Form Component
 * Displays consent request and collects patient agreement
 *
 * COMPLIANCE:
 * - HIPAA 164.304 - Documented patient authorization
 * - GDPR Articles 7 - Explicit consent with affirmative action
 * - ABDM - Consent gateway integration
 */

import React, { useState } from 'react';

export interface ConsentFormProps {
  patientName?: string;
  consentType: 'data_access' | 'data_share' | 'treatment' | 'payment' | 'research';
  dataTypes?: string[];
  recipientName?: string;
  description?: string;
  expirationDays?: number;
  onAccept: () => Promise<void>;
  onReject?: () => void;
  isLoading?: boolean;
  error?: string;
  showDetails?: boolean;
}

const ConsentDescriptions: Record<string, { title: string; description: string }> = {
  data_access: {
    title: 'Data Access Consent',
    description:
      'You are allowing authorized healthcare providers to access your medical records for treatment and care coordination.',
  },
  data_share: {
    title: 'Data Sharing Consent',
    description:
      'You are allowing your medical data to be shared with other healthcare providers as specified.',
  },
  treatment: {
    title: 'Treatment Consent',
    description:
      'You are consenting to the proposed medical treatment as discussed with your healthcare provider.',
  },
  payment: {
    title: 'Payment Authorization',
    description:
      'You are authorizing payment processing for healthcare services rendered.',
  },
  research: {
    title: 'Research Participation',
    description:
      'You are volunteering to participate in medical research. Your data will be de-identified and used for research purposes.',
  },
};

export const ConsentForm: React.FC<ConsentFormProps> = ({
  patientName = 'You',
  consentType,
  dataTypes = [],
  recipientName,
  description,
  expirationDays = 365,
  onAccept,
  onReject,
  isLoading = false,
  error,
  showDetails = true,
}) => {
  const [isAccepted, setIsAccepted] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);

  const consentInfo = ConsentDescriptions[consentType] || ConsentDescriptions.data_access;

  const handleAccept = async () => {
    if (!isAccepted) {
      setAcceptError('Please read and accept the consent terms');
      return;
    }

    setAcceptError(null);
    try {
      await onAccept();
    } catch (err) {
      setAcceptError(err instanceof Error ? err.message : 'Failed to process consent');
    }
  };

  return (
    <div
      style={{
        maxWidth: '600px',
        margin: '0 auto',
        padding: '24px',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: '8px', fontSize: '20px', fontWeight: '600' }}>
        {consentInfo.title}
      </h2>
      <p style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
        {description || consentInfo.description}
      </p>

      {showDetails && (
        <div
          style={{
            backgroundColor: '#fff',
            padding: '16px',
            borderRadius: '6px',
            marginBottom: '20px',
            border: '1px solid #f0f0f0',
          }}
        >
          <h3 style={{ marginTop: 0, fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>
            Consent Details
          </h3>

          <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#555' }}>
            <p>
              <strong>Patient:</strong> {patientName}
            </p>

            {recipientName && (
              <p>
                <strong>Shared With:</strong> {recipientName}
              </p>
            )}

            {dataTypes.length > 0 && (
              <div>
                <strong>Data Types:</strong>
                <ul style={{ marginTop: '4px', paddingLeft: '20px', marginBottom: '8px' }}>
                  {dataTypes.map((dataType, idx) => (
                    <li key={idx}>{dataType}</li>
                  ))}
                </ul>
              </div>
            )}

            <p>
              <strong>Valid For:</strong> {expirationDays} days
            </p>

            <p style={{ marginBottom: 0, fontSize: '12px', color: '#999' }}>
              <strong>Consent Type:</strong> {consentType.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
      )}

      <div
        style={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '6px',
          marginBottom: '20px',
          border: '1px solid #f0f0f0',
          maxHeight: '200px',
          overflowY: 'auto',
          fontSize: '13px',
          lineHeight: '1.6',
          color: '#555',
        }}
      >
        <h4 style={{ marginTop: 0, marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
          Terms & Conditions
        </h4>

        <p>
          I hereby give my consent for {patientName} medical records and health information to be
          accessed and used as described above.
        </p>

        <p>
          I understand that:
          <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
            <li>My health information will be kept confidential</li>
            <li>I can revoke this consent at any time</li>
            <li>This consent is valid for {expirationDays} days from today</li>
            <li>Unauthorized access to my information is prohibited by law</li>
          </ul>
        </p>

        <p>
          I certify that I have read and understood the above information and am authorizing the
          access as described.
        </p>
      </div>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '8px' }}>
        <input
          type="checkbox"
          id="accept-consent"
          checked={isAccepted}
          onChange={(e) => {
            setIsAccepted(e.target.checked);
            setAcceptError(null);
          }}
          style={{ marginTop: '2px', cursor: 'pointer' }}
        />
        <label
          htmlFor="accept-consent"
          style={{ fontSize: '14px', cursor: 'pointer', userSelect: 'none' }}
        >
          I have read and agree to the terms above
        </label>
      </div>

      {acceptError && (
        <div
          style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '16px',
            fontSize: '13px',
            border: '1px solid #ef5350',
          }}
        >
          {acceptError}
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '16px',
            fontSize: '13px',
            border: '1px solid #ef5350',
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button
          onClick={onReject}
          disabled={isLoading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#f5f5f5',
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            opacity: isLoading ? 0.6 : 1,
          }}
        >
          Reject
        </button>

        <button
          onClick={handleAccept}
          disabled={!isAccepted || isLoading}
          style={{
            padding: '10px 24px',
            backgroundColor: isAccepted && !isLoading ? '#4caf50' : '#ccc',
            border: 'none',
            borderRadius: '4px',
            cursor: isAccepted && !isLoading ? 'pointer' : 'not-allowed',
            fontSize: '14px',
            fontWeight: '600',
            color: 'white',
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? 'Processing...' : 'Accept & Continue'}
        </button>
      </div>

      <p style={{ marginTop: '16px', fontSize: '12px', color: '#999', textAlign: 'center' }}>
        Your consent is encrypted and securely stored. You can revoke it anytime from your
        account settings.
      </p>
    </div>
  );
};

export default ConsentForm;
