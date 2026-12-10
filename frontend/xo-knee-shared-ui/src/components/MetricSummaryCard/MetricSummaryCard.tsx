import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

export interface MetricSummaryCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  valueColor?: string;
}

export function MetricSummaryCard({ label, value, subtext, valueColor = '#0f172a' }: MetricSummaryCardProps) {
  return (
    <Card sx={{ borderRadius: 2, boxShadow: 'none', border: '1px solid #e2e8f0', height: '100%' }}>
      <CardContent sx={{ pb: '16px !important', p: 2.5 }}>
        <Typography variant="body2" color="text.secondary" fontWeight={600} mb={1}>
          {label}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, color: valueColor }}>
          {value}
        </Typography>
        {subtext && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            {subtext}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}