import React from 'react';
import Chip from '@mui/material/Chip';
import CircleIcon from '@mui/icons-material/Circle';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import type { StatusTone } from '../../models/common';

export interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  /** Alias for `tone`, for call-sites that spell the colour as `color`. */
  color?: StatusTone;
  /**
   * Render a plain coloured dot instead of the status glyph. Use only where the
   * surrounding label already states the status in words.
   */
  dot?: boolean;
  size?: 'small' | 'medium';
}

const toneConfig: Record<StatusTone, { color: string; bg: string; Icon: typeof CircleIcon }> = {
  default: { color: 'var(--text-secondary)', bg: 'var(--surface-hover)', Icon: CircleIcon },
  success: { color: 'var(--success-dark)', bg: 'rgba(46, 125, 50, 0.12)', Icon: CheckCircleIcon },
  warning: { color: 'var(--warning-dark)', bg: 'rgba(185, 137, 0, 0.14)', Icon: WarningIcon },
  error: { color: 'var(--error-dark)', bg: 'rgba(198, 40, 40, 0.12)', Icon: ErrorIcon },
  info: { color: 'var(--info-dark)', bg: 'rgba(2, 119, 189, 0.12)', Icon: InfoIcon },
};

/**
 * Status is always communicated via label + icon, never color alone
 * (accessibility requirement from the design system spec). Use this
 * for any patient/appointment/order/ticket status across all MFEs
 * instead of ad-hoc colored Chips.
 */
export function StatusBadge({
  label,
  tone,
  color: colorProp,
  dot = false,
  size = 'small',
}: StatusBadgeProps) {
  const resolvedTone = tone ?? colorProp ?? 'default';
  const { color, bg, Icon } = toneConfig[resolvedTone] ?? toneConfig.default;
  const glyphSize = size === 'small' ? 14 : 16;
  return (
    <Chip
      size={size}
      icon={
        dot ? (
          <CircleIcon sx={{ fontSize: glyphSize * 0.55, color: `${color} !important` }} />
        ) : (
          <Icon sx={{ fontSize: glyphSize, color: `${color} !important` }} />
        )
      }
      label={label}
      sx={{
        color,
        backgroundColor: bg,
        fontWeight: 600,
        border: 'none',
      }}
    />
  );
}
