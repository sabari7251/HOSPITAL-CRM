import React, { type ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import type { StatusTone } from '../../models/common';

export interface StatCardProps {
  label?: string;
  title?: string;
  value: string | number;
  subtitle?: ReactNode;
  /** Small trailing indicator, e.g. a sparkline, delta chip, or icon. */
  trailing?: ReactNode;
  tone?: StatusTone | 'primary' | 'critical' | string;
  icon?: ReactNode;
}

const toneConfig: Record<string, { color: string; backgroundColor: string; iconColor: string }> = {
  default: {
    color: 'var(--text-primary)',
    backgroundColor: 'rgba(15, 123, 108, 0.08)',
    iconColor: 'var(--brand-main)',
  },
  primary: {
    color: 'var(--text-primary)',
    backgroundColor: 'rgba(15, 123, 108, 0.08)',
    iconColor: 'var(--brand-main)',
  },
  success: {
    color: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    iconColor: '#10b981',
  },
  warning: {
    color: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    iconColor: '#f59e0b',
  },
  error: {
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    iconColor: '#ef4444',
  },
  critical: {
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    iconColor: '#ef4444',
  },
  info: {
    color: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    iconColor: '#3b82f6',
  },
};

/**
 * Professional metric card for dashboards with gradient background,
 * icon, and tone-based styling. Used for KPIs across all MFE dashboards.
 */
export function StatCard({ label, title, value, trailing, subtitle, tone = 'default', icon }: StatCardProps) {
  const displayLabel = label || title || '';
  const displayTrailing = trailing || subtitle;
  const config = toneConfig[tone] || toneConfig.default;

  return (
    <Card
      sx={{
        height: '100%',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)',
        background: `linear-gradient(135deg, ${config.backgroundColor} 0%, var(--surface) 100%)`,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          boxShadow: '0 12px 24px rgba(0, 0, 0, 0.08)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ pb: '16px !important' }}>
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.8125rem', flex: 1 }}
            >
              {displayLabel}
            </Typography>
            {icon && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: config.backgroundColor,
                  color: config.iconColor,
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
            )}
          </Stack>

          <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1}>
            <Typography
              variant="h3"
              sx={{
                color: config.color,
                fontWeight: 700,
                fontSize: '1.875rem',
                lineHeight: 1.2,
              }}
            >
              {value}
            </Typography>
            {displayTrailing && <Box sx={{ display: 'flex', alignItems: 'center' }}>{displayTrailing}</Box>}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
