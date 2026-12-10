import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import type { SxProps, Theme } from '@mui/material';

export interface PatientBannerMetadataItem {
  /** Stable key for the metadata cell. */
  id: string;
  /** Short upper-case label, e.g. `ENCOUNTER`. */
  label: React.ReactNode;
  /** Primary value. */
  value: React.ReactNode;
  /** Optional secondary line under the value. */
  subValue?: React.ReactNode;
  /** Renders the value in the accent colour (used for non-zero balances). */
  highlight?: boolean;
}

export interface PatientBannerProps {
  name: string;
  uhid: string;
  age?: number | string;
  gender?: string;
  /** Encounter/patient category, e.g. `General OPD`, `Senior Citizen`. */
  category?: React.ReactNode;
  /** Metadata cells rendered in the right-hand strip. */
  metadata?: PatientBannerMetadataItem[];
  /** Pills rendered under the patient identity (usually `HealthcarePill`s). */
  badges?: React.ReactNode[];
  /** Right-aligned action area (buttons, menus). */
  action?: React.ReactNode;
  sx?: SxProps<Theme>;
}

function initialsOf(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * PatientBanner — the canonical patient demographics header used at the top
 * of every billing / clinical workspace.
 *
 * Layout: identity block (avatar, name, UHID · age · gender, category, badges)
 * on the left, a metadata strip in the middle, and an optional action slot on
 * the right. Collapses to a stacked layout on small screens.
 */
export function PatientBanner({
  name,
  uhid,
  age,
  gender,
  category,
  metadata = [],
  badges,
  action,
  sx,
}: PatientBannerProps) {
  const identityLine = [uhid, age !== undefined && age !== null && age !== '' ? `${age} yrs` : null, gender]
    .filter(Boolean)
    .join(' · ');

  const visibleBadges = (badges ?? []).filter(Boolean);

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 2.25 },
        borderRadius: '16px',
        border: '1px solid #E2E8F0',
        backgroundColor: 'background.paper',
        ...sx,
      }}
    >
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={{ xs: 2, lg: 2.5 }}
        alignItems={{ xs: 'stretch', lg: 'center' }}
        divider={
          <Divider
            orientation="vertical"
            flexItem
            sx={{ display: { xs: 'none', lg: 'block' }, borderColor: '#E2E8F0' }}
          />
        }
      >
        {/* Identity */}
        <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ minWidth: 0, flexShrink: 0 }}>
          <Avatar
            sx={{
              width: 44,
              height: 44,
              bgcolor: '#E0F2FE',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: '0.9375rem',
            }}
          >
            {initialsOf(name)}
          </Avatar>

          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '1rem',
                lineHeight: 1.25,
                color: '#0F172A',
              }}
            >
              {name}
            </Typography>

            <Typography sx={{ fontSize: '0.75rem', color: '#64748B', lineHeight: 1.3 }}>
              {identityLine}
            </Typography>

            {(category || visibleBadges.length > 0) && (
              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ pt: 0.25 }}>
                {category ? (
                  <Typography
                    component="span"
                    sx={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      color: '#475569',
                      backgroundColor: '#F1F5F9',
                      border: '1px solid #E2E8F0',
                      borderRadius: '999px',
                      px: 0.875,
                      height: 22,
                      display: 'inline-flex',
                      alignItems: 'center',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {category}
                  </Typography>
                ) : null}
                {visibleBadges.map((badge, idx) => (
                  <React.Fragment key={idx}>{badge}</React.Fragment>
                ))}
              </Stack>
            )}
          </Stack>
        </Stack>

        {/* Metadata strip */}
        {metadata.length > 0 && (
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                md: `repeat(${Math.min(metadata.length, 4)}, minmax(0, 1fr))`,
              },
              gap: { xs: 1.5, md: 2 },
            }}
          >
            {metadata.map((item) => (
              <Stack key={item.id} spacing={0.25} sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    color: '#94A3B8',
                    textTransform: 'uppercase',
                    lineHeight: 1.3,
                  }}
                >
                  {item.label}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: item.highlight ? '#16A34A' : '#0F172A',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={typeof item.value === 'string' ? item.value : undefined}
                >
                  {item.value}
                </Typography>
                {item.subValue ? (
                  <Typography
                    sx={{
                      fontSize: '0.6875rem',
                      color: '#64748B',
                      lineHeight: 1.3,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={typeof item.subValue === 'string' ? item.subValue : undefined}
                  >
                    {item.subValue}
                  </Typography>
                ) : null}
              </Stack>
            ))}
          </Box>
        )}

        {/* Action slot */}
        {action ? (
          <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 1 }}>{action}</Box>
        ) : null}
      </Stack>
    </Paper>
  );
}

export default PatientBanner;
