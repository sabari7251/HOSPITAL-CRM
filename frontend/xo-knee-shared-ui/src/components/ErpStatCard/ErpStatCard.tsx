import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material';

export type ErpStatCardVariant = 'compact' | 'graphic' | 'auto';

export interface ErpStatCardTrend {
  value?: string; // e.g. "↑ 12%", "4 new"
  caption?: string; // e.g. "vs. last month"
  direction?: 'up' | 'down' | 'neutral';
  tone?: 'success' | 'error' | 'warning' | 'info' | 'default';
}

export interface ErpStatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  tone?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'default';
  trend?: ErpStatCardTrend | string;
  caption?: React.ReactNode;
  trailing?: React.ReactNode;
  /**
   * Layout display mode:
   * - 'compact': Icon + Full Metric Stack (Image 1 - optimal for sidebar open)
   * - 'graphic': Icon + Metric Stack + Level-up 44px 5-bar sparkline (Image 2)
   * - 'auto' (default): Automatically reveals sparkline ONLY when card width >= 280px (sidebar closed)
   */
  variant?: ErpStatCardVariant;
  /** Optional custom 5-bar heights (numbers 0-100) for the sparkline */
  sparklineData?: number[];
  onClick?: () => void;
  sx?: SxProps<Theme>;
}

const toneStyles: Record<
  string,
  {
    cardBg: string;
    border: string;
    bg: string;
    color: string;
    trendColor: string;
    sparklineColor: string;
    sparklineFadedColor: string;
  }
> = {
  success: {
    cardBg: '#F0FDF4', // Light emerald tint
    border: '#DCFCE7',
    bg: '#DCFCE7',
    color: '#16A34A',
    trendColor: '#16A34A',
    sparklineColor: '#10B981',
    sparklineFadedColor: 'rgba(16, 185, 129, 0.25)',
  },
  error: {
    cardBg: '#FFF1F2', // Light rose tint
    border: '#FFE4E6',
    bg: '#FFE4E6',
    color: '#E11D48',
    trendColor: '#E11D48',
    sparklineColor: '#EF4444',
    sparklineFadedColor: 'rgba(239, 68, 68, 0.25)',
  },
  info: {
    cardBg: '#F0F9FF', // Light sky tint
    border: '#E0F2FE',
    bg: '#E0F2FE',
    color: '#0284C7',
    trendColor: '#16A34A',
    sparklineColor: '#0EA5E9',
    sparklineFadedColor: 'rgba(14, 165, 233, 0.25)',
  },
  primary: {
    cardBg: '#F0F9FF',
    border: '#E0F2FE',
    bg: '#E0F2FE',
    color: '#2563EB',
    trendColor: '#16A34A',
    sparklineColor: '#3B82F6',
    sparklineFadedColor: 'rgba(59, 130, 246, 0.25)',
  },
  warning: {
    cardBg: '#FFFBEB', // Light amber tint
    border: '#FEF3C7',
    bg: '#FEF3C7',
    color: '#D97706',
    trendColor: '#D97706',
    sparklineColor: '#F59E0B',
    sparklineFadedColor: 'rgba(245, 158, 11, 0.25)',
  },
  default: {
    cardBg: '#FFFFFF',
    border: '#E2E8F0',
    bg: '#F1F5F9',
    color: '#475569',
    trendColor: '#64748B',
    sparklineColor: '#94A3B8',
    sparklineFadedColor: 'rgba(148, 163, 184, 0.25)',
  },
};

/**
 * ErpStatCard - Adaptive Canonical KPI Metric Card matching ERP design specs.
 *
 * Full-text & Sparkline Level-Up guarantee:
 * - When sidebar is OPEN (< 280px): Renders clean Image 1 compact layout with full, unchopped text & values.
 * - When sidebar is CLOSED (>= 280px): Reveals the right-aligned 44px 5-bar mini sparkline, leveled-up with the metric value.
 */
export function ErpStatCard({
  title,
  value,
  icon,
  tone = 'default',
  trend,
  caption,
  trailing,
  variant = 'auto',
  sparklineData,
  onClick,
  sx,
}: ErpStatCardProps) {
  const currentTone = toneStyles[tone] || toneStyles.default;

  const trendObj: ErpStatCardTrend | null =
    typeof trend === 'string'
      ? { value: trend, caption: 'vs. last month', tone: tone === 'error' ? 'error' : 'success' }
      : trend || null;

  // Default 5-bar ascending or descending sparkline pattern
  const defaultBars =
    trendObj?.tone === 'error' || (typeof trend === 'string' && trend.includes('↓'))
      ? [95, 75, 55, 38, 20]
      : [22, 42, 62, 82, 100];

  const bars = sparklineData && sparklineData.length >= 5 ? sparklineData.slice(0, 5) : defaultBars;

  return (
    <Card
      onClick={onClick}
      sx={{
        height: '100%',
        borderRadius: '16px',
        border: `1px solid ${currentTone.border}`,
        backgroundColor: currentTone.cardBg,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        containerType: 'inline-size',
        containerName: 'erp-stat-card',
        '&:hover': {
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.06)',
          transform: onClick ? 'translateY(-2px)' : 'none',
        },
        ...sx,
      }}
    >
      <CardContent sx={{ p: '14px 16px !important', height: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '100%',
            gap: 1.25,
          }}
        >
          {/* Left Column: Icon + Full Metric Stack */}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, flex: 1, minWidth: 0 }}>
            {icon && (
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  backgroundColor: currentTone.bg,
                  color: currentTone.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  mt: 0.25,
                }}
              >
                {icon}
              </Box>
            )}

            <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
              {/* Title - Fully visible with no chopping */}
              <Typography
                variant="body2"
                sx={{
                  color: '#475569',
                  fontWeight: 500,
                  fontSize: '0.8125rem',
                  lineHeight: 1.25,
                  whiteSpace: 'nowrap',
                }}
              >
                {title}
              </Typography>

              {/* Large Value - Fully visible bold number */}
              <Typography
                variant="h4"
                sx={{
                  color: '#0F172A',
                  fontWeight: 700,
                  fontSize: { xs: '1.3rem', sm: '1.5rem' },
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                {value}
              </Typography>

              {/* Trend Delta + Caption */}
              {trendObj ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    flexWrap: 'nowrap',
                    pt: 0.25,
                  }}
                >
                  {trendObj.value && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: trendObj.tone
                          ? toneStyles[trendObj.tone]?.trendColor || currentTone.trendColor
                          : currentTone.trendColor,
                        fontWeight: 600,
                        fontSize: '0.78125rem',
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {trendObj.value}
                    </Typography>
                  )}
                  {trendObj.caption && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: '#64748B',
                        fontSize: '0.75rem',
                        fontWeight: 400,
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {trendObj.caption}
                    </Typography>
                  )}
                </Box>
              ) : caption ? (
                <Typography
                  variant="caption"
                  sx={{
                    color: '#64748B',
                    fontSize: '0.75rem',
                    fontWeight: 400,
                    pt: 0.25,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {caption}
                </Typography>
              ) : null}
            </Stack>
          </Box>

          {/* Right Column: Trailing / Level-Up 44px Mini Bar Sparkline (Revealed dynamically when sidebar closes / width >= 280px) */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              justifyContent: 'center',
              height: '100%',
              flexShrink: 0,
            }}
          >
            {trailing}

            {/* Level-Up Mini 5-bar sparkline visual indicator (44px height, 4.5px bar width, centered vertically) */}
            <Box
              className="erp-stat-sparkline"
              sx={{
                display:
                  variant === 'compact'
                    ? 'none'
                    : variant === 'graphic'
                    ? 'flex'
                    : 'none',
                alignItems: 'flex-end',
                gap: '3.5px',
                height: 44,
                alignSelf: 'center',
                my: 'auto',
                // CSS Container Query: Hidden when sidebar is OPEN (< 280px), Shown when sidebar is CLOSED (>= 280px)
                ...(variant === 'auto'
                  ? {
                      '@container erp-stat-card (min-width: 280px)': {
                        display: 'flex !important',
                      },
                      '@container erp-stat-card (max-width: 279px)': {
                        display: 'none !important',
                      },
                    }
                  : {}),
              }}
            >
              {bars.map((heightPercent, idx) => (
                <Box
                  key={idx}
                  sx={{
                    width: 4.5,
                    height: `${Math.max(15, Math.min(100, heightPercent))}%`,
                    borderRadius: '3px 3px 0 0',
                    backgroundColor:
                      idx === bars.length - 1
                        ? currentTone.sparklineColor
                        : idx === 0
                        ? currentTone.sparklineFadedColor
                        : currentTone.sparklineColor,
                    opacity: 0.4 + (idx / (bars.length - 1)) * 0.6,
                    transition: 'height 0.3s ease',
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default ErpStatCard;
