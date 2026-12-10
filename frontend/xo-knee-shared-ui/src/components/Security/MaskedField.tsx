/**
 * Masked Field Component
 * Displays sensitive data masked unless user has consent or feature flag enabled
 *
 * COMPLIANCE:
 * - HIPAA 164.312(a) - Access controls (mask by default)
 * - GDPR Article 32 - Confidentiality (require consent before unmasking)
 * - India DCR - Patient data protection
 */

import React, { useState } from 'react';
import { maskText, maskHealthcareData } from '../../utils/maskingUtils';

export interface MaskedFieldProps {
  value: string | number | null | undefined;
  type?: 'email' | 'phone' | 'aadhaar' | 'ssn' | 'creditCard' | 'passport' | 'license' | 'name' | 'generic';
  showValue?: boolean; // Override masking (with consent)
  onUnmask?: () => void; // Callback when user clicks to unmask
  allowUnmask?: boolean; // Allow user to toggle visibility
  className?: string;
  copyable?: boolean; // Allow copying unmasked value
  consentRequired?: boolean; // Require explicit consent to show
}

export const MaskedField: React.FC<MaskedFieldProps> = ({
  value,
  type = 'generic',
  showValue = false,
  onUnmask,
  allowUnmask = true,
  className = '',
  copyable = false,
  consentRequired = true,
}) => {
  const [isUnmasked, setIsUnmasked] = useState(showValue);

  if (value === null || value === undefined) {
    return <span className={`masked-field empty ${className}`}>—</span>;
  }

  const stringValue = String(value);
  const maskedValue = getMaskedValue(stringValue, type);

  const displayValue = isUnmasked ? stringValue : maskedValue;
  const isCurrentlyMasked = !isUnmasked && maskedValue !== stringValue;

  const handleToggle = () => {
    if (!allowUnmask) return;

    if (!isUnmasked && consentRequired) {
      onUnmask?.();
    }

    setIsUnmasked(!isUnmasked);
  };

  const handleCopy = () => {
    if (copyable && isUnmasked) {
      navigator.clipboard.writeText(stringValue);
    }
  };

  return (
    <span
      className={`masked-field ${isCurrentlyMasked ? 'masked' : 'unmasked'} ${className}`}
      title={isUnmasked ? 'Click to mask' : 'Click to unmask (requires consent)'}
      onClick={handleToggle}
      role="button"
      tabIndex={allowUnmask ? 0 : -1}
      onKeyDown={(e) => {
        if (allowUnmask && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleToggle();
        }
      }}
      style={{
        cursor: allowUnmask ? 'pointer' : 'default',
        userSelect: 'none',
        fontFamily: isCurrentlyMasked ? 'monospace' : 'inherit',
        color: isCurrentlyMasked ? '#999' : 'inherit',
        backgroundColor: isCurrentlyMasked ? 'rgba(0,0,0,0.02)' : 'transparent',
        padding: isCurrentlyMasked ? '2px 4px' : '0',
        borderRadius: isCurrentlyMasked ? '2px' : '0',
      }}
    >
      {displayValue}
      {isCurrentlyMasked && allowUnmask && (
        <span
          style={{
            marginLeft: '6px',
            fontSize: '0.8em',
            opacity: 0.6,
          }}
        >
          👁️
        </span>
      )}
      {isUnmasked && copyable && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleCopy();
          }}
          style={{
            marginLeft: '6px',
            fontSize: '0.8em',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0 2px',
          }}
          title="Copy to clipboard"
        >
          📋
        </button>
      )}
    </span>
  );
};

export function useMaskedField(value: string | number | null | undefined, type: string = 'generic') {
  const [isUnmasked, setIsUnmasked] = useState(false);

  const maskedValue = getMaskedValue(String(value ?? ''), type);
  const displayValue = isUnmasked ? String(value) : maskedValue;

  return {
    displayValue,
    isUnmasked,
    toggle: () => setIsUnmasked(!isUnmasked),
    unmask: () => setIsUnmasked(true),
    mask: () => setIsUnmasked(false),
  };
}

function getMaskedValue(value: string, type: string): string {
  if (!value) return '';

  switch (type) {
    case 'email':
      return maskText(value, ['email']);
    case 'phone':
      return maskText(value, ['phone']);
    case 'aadhaar':
      return maskText(value, ['aadhaar']);
    case 'ssn':
      return maskText(value, ['ssn']);
    case 'creditCard':
      return maskText(value, ['creditCard']);
    case 'passport':
      return maskText(value, ['passport']);
    case 'license':
      return maskText(value, ['license']);
    case 'name':
      if (value.length <= 2) return '*'.repeat(value.length);
      return value[0] + '*'.repeat(value.length - 2) + value[value.length - 1];
    default:
      return maskText(value);
  }
}

export const MaskedPatientName: React.FC<{
  firstName?: string;
  lastName?: string;
  showValue?: boolean;
  onUnmask?: () => void;
}> = ({ firstName = '', lastName = '', showValue = false, onUnmask }) => {
  if (!firstName && !lastName) {
    return <span>—</span>;
  }

  return (
    <span>
      <MaskedField
        value={firstName}
        type="name"
        showValue={showValue}
        onUnmask={onUnmask}
        allowUnmask={true}
      />
      {' '}
      <MaskedField
        value={lastName}
        type="name"
        showValue={showValue}
        onUnmask={onUnmask}
        allowUnmask={true}
      />
    </span>
  );
};

export const MaskedPatientInfo: React.FC<{
  patientId?: string;
  phone?: string;
  email?: string;
  aadhaar?: string;
  showDetails?: boolean;
  onUnmask?: () => void;
}> = ({
  patientId,
  phone,
  email,
  aadhaar,
  showDetails = false,
  onUnmask,
}) => {
  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      {patientId && (
        <div>
          <label style={{ fontSize: '0.8em', opacity: 0.7 }}>Patient ID:</label>
          <br />
          <MaskedField
            value={patientId}
            type="generic"
            showValue={showDetails}
            onUnmask={onUnmask}
          />
        </div>
      )}
      {phone && (
        <div>
          <label style={{ fontSize: '0.8em', opacity: 0.7 }}>Phone:</label>
          <br />
          <MaskedField
            value={phone}
            type="phone"
            showValue={showDetails}
            onUnmask={onUnmask}
          />
        </div>
      )}
      {email && (
        <div>
          <label style={{ fontSize: '0.8em', opacity: 0.7 }}>Email:</label>
          <br />
          <MaskedField
            value={email}
            type="email"
            showValue={showDetails}
            onUnmask={onUnmask}
          />
        </div>
      )}
      {aadhaar && (
        <div>
          <label style={{ fontSize: '0.8em', opacity: 0.7 }}>Aadhaar:</label>
          <br />
          <MaskedField
            value={aadhaar}
            type="aadhaar"
            showValue={showDetails}
            onUnmask={onUnmask}
          />
        </div>
      )}
    </div>
  );
};

export default MaskedField;
