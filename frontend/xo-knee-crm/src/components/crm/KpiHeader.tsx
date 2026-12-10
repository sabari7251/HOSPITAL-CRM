/**
 * KpiHeader — the page hero used at the top of CRM list pages. A title/subtitle
 * block with primary/secondary actions, plus an optional row of compact KPI
 * tiles (label, value, trend delta, tiny sparkline color accent). Theme-driven.
 */
import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { crmTokens, toneColor, type Tone } from './tokens';

export interface Kpi {
  label: string;
  value: React.ReactNode;
  delta?: number; // % change; sign drives up/down styling
  tone?: Tone;
  icon?: React.ReactNode;
}

export interface KpiHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  primaryAction?: { label: string; icon?: React.ReactNode; onClick: () => void };
  secondaryActions?: React.ReactNode;
  kpis?: Kpi[];
}

export const KpiHeader: React.FC<KpiHeaderProps> = ({
  title,
  subtitle,
  icon,
  primaryAction,
  secondaryActions,
  kpis,
}) => {
  const theme = useTheme();
  const t = crmTokens(theme);

  return (
    <Box sx={{ mb: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: kpis?.length ? 2.5 : 0,
          backgroundColor: 'transparent',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: `${t.radius.md}px`,
                display: 'grid',
                placeItems: 'center',
                bgcolor: toneColor(theme, 'primary').soft,
                color: 'primary.main',
              }}
            >
              {icon}
            </Box>
          )}
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 24, lineHeight: 1.1, letterSpacing: -0.4 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          {secondaryActions}
          {primaryAction && (
            <Button
              variant="contained"
              startIcon={primaryAction.icon}
              onClick={primaryAction.onClick}
              sx={{
                borderRadius: `${t.radius.sm}px`,
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: 'none',
                px: 2.5,
                py: 1,
                height: 'auto',
                minHeight: 40,
                whiteSpace: 'nowrap',
              }}
            >
              {primaryAction.label}
            </Button>
          )}
        </Box>
      </Box>

      {!!kpis?.length && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', md: `repeat(${Math.min(kpis.length, 5)}, 1fr)` },
            gap: 1.5,
          }}
        >
          {kpis.map((k) => {
            const c = toneColor(theme, k.tone || 'primary');
            const up = (k.delta ?? 0) >= 0;
            return (
              <Box
                key={k.label}
                sx={{
                  p: 1.75,
                  borderRadius: `${t.radius.lg}px`,
                  border: `1px solid ${t.border}`,
                  bgcolor: 'background.paper',
                  boxShadow: t.shadow.card,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: `transform ${t.motion.base}, box-shadow ${t.motion.base}`,
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: t.shadow.hover },
                }}
              >
                <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, bgcolor: c.main }} />
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>{k.label}</Typography>
                  {k.icon && (
                    <Box sx={{ color: c.main, display: 'flex', bgcolor: c.soft, borderRadius: 1, p: 0.4 }}>{k.icon}</Box>
                  )}
                </Box>
                <Typography sx={{ fontWeight: 800, fontSize: 26, mt: 0.5, letterSpacing: -0.6 }}>{k.value}</Typography>
                {k.delta !== undefined && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.25,
                        color: up ? 'success.main' : 'error.main',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      {Math.abs(k.delta)}%
                    </Box>
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>vs last period</Typography>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default KpiHeader;
