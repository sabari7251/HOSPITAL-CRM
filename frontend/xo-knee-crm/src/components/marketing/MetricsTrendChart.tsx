import React, { useMemo } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CampaignDailyMetric } from '../../api/marketingReportingApi';
import { EmptyState, SectionCard } from '../crm';

interface MetricsTrendChartProps {
  metrics: CampaignDailyMetric[];
  title?: string;
}

export const MetricsTrendChart: React.FC<MetricsTrendChartProps> = ({
  metrics,
  title = 'Daily Spend & Clicks Trend',
}) => {
  const theme = useTheme();

  const chartData = useMemo(() => {
    const byDate = new Map<
      string,
      { date: string; spend: number; clicks: number; conversions: number }
    >();
    for (const m of metrics) {
      const existing = byDate.get(m.metricDate) || {
        date: m.metricDate,
        spend: 0,
        clicks: 0,
        conversions: 0,
      };
      existing.spend += Number(m.spend || 0);
      existing.clicks += Number(m.clicks || 0);
      existing.conversions += Number(m.conversions || 0);
      byDate.set(m.metricDate, existing);
    }
    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [metrics]);

  return (
    <SectionCard title={title}>
      {chartData.length === 0 ? (
        <EmptyState
          title="No daily trend data"
          description="Sync reporting metrics from Google or Meta to view daily performance trends."
        />
      ) : (
        <Box sx={{ width: '100%', height: 280, fontFamily: theme.typography.fontFamily }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: theme.palette.text.secondary, fontFamily: theme.typography.fontFamily }}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: theme.palette.text.secondary, fontFamily: theme.typography.fontFamily }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: theme.palette.text.secondary, fontFamily: theme.typography.fontFamily }}
              />
              <Tooltip
                contentStyle={{
                  fontFamily: theme.typography.fontFamily,
                  fontSize: 12,
                  borderRadius: 8,
                }}
              />
              <Legend wrapperStyle={{ fontFamily: theme.typography.fontFamily, fontSize: 12 }} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="spend"
                name="Spend"
                stroke={theme.palette.primary.main}
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="clicks"
                name="Clicks"
                stroke={theme.palette.success.main}
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="conversions"
                name="Conversions"
                stroke={theme.palette.warning.main}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
          <Typography variant="caption" color="text.secondary">
            Aggregated across {chartData.length} day(s)
          </Typography>
        </Box>
      )}
    </SectionCard>
  );
};
