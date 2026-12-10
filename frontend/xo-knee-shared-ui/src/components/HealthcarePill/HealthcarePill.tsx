import React from 'react';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material';

/**
 * Canonical pill tones used across the healthcare/ERP surfaces.
 *
 * `primary | success | warning | critical | neutral` is the canonical set.
 * `error | info | secondary | default` are accepted aliases so existing
 * call-sites (and generic `tone` props shared with StatusBadge) keep working.
 */
export type HealthcarePillTone =
  | 'primary'
  | 'success'
  | 'warning'
  | 'critical'
  | 'neutral'
  | 'error'
  | 'info'
  | 'secondary'
  | 'default';

export type HealthcarePillSize = 'small' | 'medium';

export interface HealthcarePillProps {
  /** Pill text. Optional when `children` is supplied. */
  label?: React.ReactNode;
  /** Alternative to `label` — `<HealthcarePill tone="primary">Text</HealthcarePill>`. */
  children?: React.ReactNode;
  /** Canonical tone prop. */
  variant?: HealthcarePillTone;
  /** Alias for `variant` (kept for call-sites that use the generic `tone` name). */
  tone?: HealthcarePillTone;
  size?: HealthcarePillSize;
  /** Optional leading icon (16px recommended). */
  icon?: React.ReactNode;
  onClick?: () => void;
  sx?: SxProps<Theme>;
}

type ToneStyle = { bg: string; color: string; border: string };

const TONE_STYLES: Record<string, ToneStyle> = {
  primary: { bg: '#E0F2FE', color: '#2563EB', border: '#BAE0FD' },
  info: { bg: '#E0F2FE', color: '#0284C7', border: '#BAE0FD' },
  success: { bg: '#DCFCE7', color: '#16A34A', border: '#BBF7D0' },
  warning: { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A' },
  critical: { bg: '#FFE4E6', color: '#E11D48', border: '#FECDD3' },
  error: { bg: '#FFE4E6', color: '#E11D48', border: '#FECDD3' },
  secondary: { bg: '#EDE9FE', color: '#6D28D9', border: '#DDD6FE' },
  neutral: { bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' },
  default: { bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' },
};

const SIZE_STYLES: Record<HealthcarePillSize, { fontSize: string; px: number; height: number }> = {
  small: { fontSize: '0.6875rem', px: 0.875, height: 22 },
  medium: { fontSize: '0.78125rem', px: 1.125, height: 26 },
};

/**
 * HealthcarePill — the canonical inline status/attribute pill for the
 * XO-Knee healthcare + ERP design system.
 *
 * Unlike `StatusBadge` (which always renders a status icon and is reserved
 * for lifecycle state), `HealthcarePill` is a compact, icon-optional tag used
 * for patient attributes, bill flags, payer categories and similar metadata.
 *
 * Accepts either `label` or `children`, and either `variant` or `tone`.
 */
export function HealthcarePill({
  label,
  children,
  variant,
  tone,
  size = 'small',
  icon,
  onClick,
  sx,
}: HealthcarePillProps) {
  const resolvedTone = variant ?? tone ?? 'neutral';
  const palette = TONE_STYLES[resolvedTone] ?? TONE_STYLES.neutral;
  const dims = SIZE_STYLES[size] ?? SIZE_STYLES.small;
  const content = label ?? children;

  return (
    <Box
      component="span"
      onClick={onClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        height: dims.height,
        px: dims.px,
        borderRadius: '999px',
        fontSize: dims.fontSize,
        fontWeight: 600,
        lineHeight: 1,
        letterSpacing: '0.01em',
        whiteSpace: 'nowrap',
        backgroundColor: palette.bg,
        color: palette.color,
        border: `1px solid ${palette.border}`,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        ...sx,
      }}
    >
      {icon ? (
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', fontSize: 0 }}>
          {icon}
        </Box>
      ) : null}
      {content}
    </Box>
  );
}

export default HealthcarePill;
