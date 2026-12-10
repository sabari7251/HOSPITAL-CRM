import { UserAvatar } from '@xo-knee/shared';
/**
 * IdentityPanel — the left column of the Record 360. A gradient header with a
 * large avatar + name + status pill, a list of contact fields (icon + value),
 * an optional score ring, and arbitrary stacked info blocks. Theme-driven.
 */
import React from 'react';
import { Avatar, Box, Divider, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material';
import { crmTokens, initials, stringToColor } from './tokens';
import { StatusChip, ScoreRing } from './primitives';
import type { Tone } from './tokens';

export interface IdentityField {
  icon: React.ReactNode;
  label?: string;
  value?: React.ReactNode;
  href?: string;
}

export interface IdentityBlock {
  title: string;
  content: React.ReactNode;
}

export interface IdentityPanelProps {
  name: string;
  subtitle?: string;
  status?: { label: string; tone?: Tone };
  score?: number;
  fields?: IdentityField[];
  blocks?: IdentityBlock[];
  avatarUrl?: string;
}

export const IdentityPanel: React.FC<IdentityPanelProps> = ({
  name,
  subtitle,
  status,
  score,
  fields,
  blocks,
  avatarUrl,
}) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  const color = stringToColor(name);

  return (
    <Box
      sx={{
        borderRadius: `${t.radius.lg}px`,
        border: `1px solid ${t.border}`,
        bgcolor: 'background.paper',
        boxShadow: t.shadow.card,
        overflow: 'hidden',
      }}
    >
      {/* Gradient header */}
      <Box
        sx={{
          height: 68,
          background: `linear-gradient(135deg, ${alpha(color, 0.9)}, ${alpha(theme.palette.primary.main, 0.85)})`,
        }}
      />
      <Box sx={{ px: 2.25, pb: 2.25, mt: '-34px' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Avatar
            src={avatarUrl}
            sx={{
              width: 68,
              height: 68,
              fontSize: 26,
              fontWeight: 800,
              color: '#fff',
              border: `3px solid ${theme.palette.background.paper}`,
              background: `linear-gradient(135deg, ${color}, ${color}cc)`,
            }}
          >
            {initials(name)}
          </Avatar>
          {score !== undefined && <ScoreRing value={score} size={44} label="Score" />}
        </Box>

        <Typography sx={{ fontWeight: 800, fontSize: 18, mt: 1.25, letterSpacing: -0.3 }}>{name}</Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {subtitle}
          </Typography>
        )}
        {status && (
          <Box sx={{ mt: 1 }}>
            <StatusChip label={status.label} tone={status.tone} size="medium" />
          </Box>
        )}

        {!!fields?.length && (
          <>
            <Divider sx={{ my: 2, borderColor: t.border }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {fields.map((f, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  <Box sx={{ color: 'text.secondary', display: 'flex', flexShrink: 0 }}>{f.icon}</Box>
                  {f.href ? (
                    <Typography
                      component="a"
                      href={f.href}
                      sx={{ fontSize: 13.5, color: 'primary.main', textDecoration: 'none', wordBreak: 'break-word', '&:hover': { textDecoration: 'underline' } }}
                    >
                      {f.value || '—'}
                    </Typography>
                  ) : (
                    <Typography sx={{ fontSize: 13.5, wordBreak: 'break-word' }}>{f.value || '—'}</Typography>
                  )}
                </Box>
              ))}
            </Box>
          </>
        )}

        {blocks?.map((b, i) => (
          <Box key={i} sx={{ mt: 2 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', color: 'text.secondary', mb: 0.75 }}>
              {b.title}
            </Typography>
            <Box sx={{ fontSize: 13.5 }}>{b.content}</Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default IdentityPanel;
