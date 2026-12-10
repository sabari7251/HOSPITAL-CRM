import { UserAvatar } from '@xo-knee/shared';
/**
 * CRM primitives — small, reusable, theme-driven building blocks used across
 * every CRM page. Keeping them here guarantees a single, consistent visual
 * language (the "world-class" bar): soft chips, gradient avatars, score rings,
 * and framed section cards.
 */
import React from 'react';
import { Avatar, Box, Chip, Tooltip, Typography, useTheme } from '@mui/material';
import { crmTokens, initials, stringToColor, toneColor, type Tone } from './tokens';

/* ---------------------------------------------------------------- StatusChip */

export interface StatusChipProps {
  label: string;
  tone?: Tone;
  size?: 'small' | 'medium';
  dot?: boolean;
}

/** A soft-tinted status pill (Zoho-style) — tinted bg, colored text, optional dot. */
export const StatusChip: React.FC<StatusChipProps> = ({ label, tone = 'neutral', size = 'small', dot = true }) => {
  const theme = useTheme();
  const c = toneColor(theme, tone);
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: size === 'small' ? 1 : 1.25,
        height: size === 'small' ? 22 : 26,
        borderRadius: 999,
        bgcolor: c.soft,
        color: c.main,
        fontSize: size === 'small' ? 11.5 : 12.5,
        fontWeight: 600,
        letterSpacing: 0.2,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        textTransform: 'capitalize',
      }}
    >
      {dot && <Box component="span" sx={{ width: 6, height: 6, borderRadius: 999, bgcolor: c.main }} />}
      {label.replace(/_/g, ' ').toLowerCase()}
    </Box>
  );
};

/* --------------------------------------------------------------- OwnerAvatar */

export interface OwnerAvatarProps {
  name?: string;
  size?: number;
  showName?: boolean;
}

/** Deterministic gradient avatar with initials; optional trailing name. */
export const OwnerAvatar: React.FC<OwnerAvatarProps> = ({ name, size = 28, showName = false }) => {
  const display = name || 'Unassigned';
  const color = stringToColor(display);
  const avatar = (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        fontWeight: 700,
        color: '#fff',
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
      }}
    >
      {initials(name)}
    </Avatar>
  );
  if (!showName) return <Tooltip title={display}>{avatar}</Tooltip>;
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      {avatar}
      <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
        {display}
      </Typography>
    </Box>
  );
};

/* ----------------------------------------------------------------- ScoreRing */

export interface ScoreRingProps {
  value: number; // 0-100
  size?: number;
  label?: string;
}

/** Compact conic-gradient score ring — green/amber/red by value. */
export const ScoreRing: React.FC<ScoreRingProps> = ({ value, size = 40, label }) => {
  const theme = useTheme();
  const v = Math.max(0, Math.min(100, value || 0));
  const color = v >= 75 ? theme.palette.success.main : v >= 50 ? theme.palette.warning.main : theme.palette.error.main;
  const track = theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(16,24,40,0.08)';
  return (
    <Tooltip title={label ? `${label}: ${v}` : `Score ${v}/100`}>
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: `conic-gradient(${color} ${v * 3.6}deg, ${track} 0deg)`,
        }}
      >
        <Box
          sx={{
            width: size - 8,
            height: size - 8,
            borderRadius: '50%',
            bgcolor: 'background.paper',
            display: 'grid',
            placeItems: 'center',
            fontSize: size * 0.28,
            fontWeight: 700,
            color,
          }}
        >
          {v}
        </Box>
      </Box>
    </Tooltip>
  );
};

/* --------------------------------------------------------------- SectionCard */

export interface SectionCardProps {
  title?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  dense?: boolean;
  children: React.ReactNode;
  sx?: any;
}

/** A framed, soft-shadow content card with an optional header row. */
export const SectionCard: React.FC<SectionCardProps> = ({ title, action, icon, dense, children, sx }) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  return (
    <Box
      sx={{
        borderRadius: `${t.radius.lg}px`,
        border: `1px solid ${t.border}`,
        bgcolor: 'background.paper',
        boxShadow: t.shadow.card,
        overflow: 'hidden',
        ...sx,
      }}
    >
      {(title || action) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.25,
            py: 1.5,
            borderBottom: `1px solid ${t.border}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {icon && <Box sx={{ display: 'flex', color: 'text.secondary' }}>{icon}</Box>}
            <Typography sx={{ fontWeight: 700, fontSize: 14.5 }}>{title}</Typography>
          </Box>
          {action}
        </Box>
      )}
      <Box sx={{ p: dense ? 1.5 : 2.25 }}>{children}</Box>
    </Box>
  );
};

/* ----------------------------------------------------------------- EmptyState */

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  return (
    <Box sx={{ textAlign: 'center', py: 6, px: 3 }}>
      {icon && (
        <Box
          sx={{
            width: 56,
            height: 56,
            mx: 'auto',
            mb: 2,
            borderRadius: `${t.radius.lg}px`,
            display: 'grid',
            placeItems: 'center',
            bgcolor: t.surface.sunken,
            color: 'text.secondary',
          }}
        >
          {icon}
        </Box>
      )}
      <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{title}</Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 360, mx: 'auto' }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Box>
  );
};
