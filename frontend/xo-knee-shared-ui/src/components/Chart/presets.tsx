import React from 'react';
import {
  Card, CardContent, CardHeader, Divider, Box, Typography, Avatar, Stack, useTheme,
} from '@mui/material';
import { Chart } from './Chart';
import { useChart } from './useChart';

export type XoTone = 'primary' | 'success' | 'warning' | 'info' | 'error' | 'secondary';

// ---------------------------------------------------------------------------
// XoStatCard — KPI tile with accent icon, trend delta, and optional sparkline.
// ---------------------------------------------------------------------------
export interface XoStatCardProps {
  title: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  tone?: XoTone;
  trend?: number;
  trendLabel?: string;
  caption?: string;
  spark?: number[];
}

export const XoStatCard: React.FC<XoStatCardProps> = ({
  title, value, icon, tone = 'primary', trend, trendLabel = 'vs last period', caption, spark,
}) => {
  const theme = useTheme();
  const color = theme.palette[tone].main;
  const up = (trend ?? 0) >= 0;
  const trendColor = up ? theme.palette.success.main : theme.palette.error.main;

  const sparkOptions = useChart({
    chart: { sparkline: { enabled: true } },
    colors: [color],
    stroke: { width: 3 },
    tooltip: { enabled: false },
    legend: { show: false },
    grid: { padding: { top: 0, bottom: 0, left: 0, right: 0 } },
  });

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>{title}</Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.1, my: 0.5 }}>{value}</Typography>
            {trend !== undefined ? (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Box component="span" sx={{ color: trendColor, fontWeight: 700, fontSize: 13 }}>
                  {up ? '▲' : '▼'} {up ? '+' : ''}{trend}%
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{trendLabel}</Typography>
              </Stack>
            ) : caption ? (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{caption}</Typography>
            ) : null}
          </Box>
          {icon && (
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: (t) => (t.palette.mode === 'light' ? `${color}1F` : `${color}33`),
                color,
                width: 46,
                height: 46,
              }}
            >
              {icon}
            </Avatar>
          )}
        </Box>
        {spark && spark.length > 1 && (
          <Box sx={{ mt: 1, mx: -1, mb: -1 }}>
            <Chart type="area" height={48} series={[{ name: title, data: spark }]} options={sparkOptions} />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// ---------------------------------------------------------------------------
// XoChartCard — a titled card that frames any chart consistently.
// ---------------------------------------------------------------------------
export interface XoChartCardProps {
  title: string;
  subheader?: string;
  action?: React.ReactNode;
  height?: number;
  children: React.ReactNode;
  empty?: boolean;
  emptyText?: string;
}

export const XoChartCard: React.FC<XoChartCardProps> = ({
  title, subheader, action, children, empty, emptyText = 'No data yet',
}) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader title={title} subheader={subheader} action={action} />
    <Divider />
    <CardContent>
      {empty ? (
        <Box sx={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography variant="body2" color="text.secondary">{emptyText}</Typography>
        </Box>
      ) : children}
    </CardContent>
  </Card>
);

// ---------------------------------------------------------------------------
// XoDonut — labelled donut. Pass {label,value}[]; colors from theme by default.
// ---------------------------------------------------------------------------
export interface XoDatum { label: string; value: number; }

export const XoDonut: React.FC<{ data: XoDatum[]; height?: number; colors?: string[]; legend?: 'bottom' | 'right' }> = ({
  data, height = 300, colors, legend = 'bottom',
}) => {
  const options = useChart({
    labels: data.map((d) => d.label),
    stroke: { width: 0 },
    legend: { position: legend },
    ...(colors ? { colors } : {}),
  });
  return <Chart type="donut" height={height} series={data.map((d) => d.value)} options={options} />;
};

// ---------------------------------------------------------------------------
// XoRadial — single-value gauge (percent).
// ---------------------------------------------------------------------------
export const XoRadial: React.FC<{ value: number; label?: string; tone?: XoTone; height?: number }> = ({
  value, label = 'Progress', tone = 'success', height = 300,
}) => {
  const theme = useTheme();
  const options = useChart({
    labels: [label],
    colors: [theme.palette[tone].main],
    plotOptions: {
      radialBar: {
        hollow: { size: '60%' },
        dataLabels: { name: { offsetY: 10 }, value: { offsetY: -8, formatter: (v: number) => `${Math.round(v)}%` } },
      },
    },
  });
  return <Chart type="radialBar" height={height} series={[Math.max(0, Math.min(100, value))]} options={options} />;
};

// ---------------------------------------------------------------------------
// XoTrendArea — multi-series smooth area (categories on x).
// ---------------------------------------------------------------------------
export const XoTrendArea: React.FC<{
  categories: (string | number)[];
  series: { name: string; data: number[] }[];
  height?: number;
  colors?: string[];
}> = ({ categories, series, height = 320, colors }) => {
  const options = useChart({
    xaxis: { categories },
    legend: { position: 'top', horizontalAlign: 'right' },
    fill: { type: 'gradient' },
    ...(colors ? { colors } : {}),
  });
  return <Chart type="area" height={height} series={series} options={options} />;
};

// ---------------------------------------------------------------------------
// XoBar — vertical or horizontal bar with rounded corners.
// ---------------------------------------------------------------------------
export const XoBar: React.FC<{
  categories: (string | number)[];
  series: { name: string; data: number[] }[];
  height?: number;
  horizontal?: boolean;
  distributed?: boolean;
  colors?: string[];
  dataLabels?: boolean;
}> = ({ categories, series, height = 320, horizontal = false, distributed = false, colors, dataLabels = false }) => {
  const options = useChart({
    xaxis: { categories },
    plotOptions: { bar: { horizontal, distributed, borderRadius: 8, columnWidth: '46%', barHeight: '55%' } },
    dataLabels: { enabled: dataLabels },
    legend: { show: !distributed && series.length > 1 },
    grid: { xaxis: { lines: { show: horizontal } }, yaxis: { lines: { show: !horizontal } } },
    ...(colors ? { colors } : {}),
  });
  return <Chart type="bar" height={height} series={series} options={options} />;
};
