import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  LinearProgress,
  Chip,
  Alert,
  AlertTitle,
  Paper,
} from '@mui/material';

// ===== METRIC CARD COMPONENT =====

interface MetricCardProps {
  label: string;
  value: number;
  unit: string;
  rating?: 'good' | 'needs-improvement' | 'poor';
  thresholds?: { good: number; poor: number };
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  rating = 'good',
}) => {
  const getRatingColor = (r: string) => {
    switch (r) {
      case 'good':
        return 'success';
      case 'needs-improvement':
        return 'warning';
      case 'poor':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography color="textSecondary" variant="caption" gutterBottom>
          {label}
        </Typography>
        <Typography variant="h4" component="div">
          {value.toFixed(0)} <Typography component="span" variant="caption">{unit}</Typography>
        </Typography>
        <Chip
          label={rating}
          size="small"
          color={getRatingColor(rating) as any}
          sx={{ mt: 1 }}
        />
      </CardContent>
    </Card>
  );
};

export interface PerformanceDashboardProps {
  report?: any;
  vitals?: any;
  metrics?: any[];
  alerts?: any[];
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  report = { totalMetricsRecorded: 42, errorRatePercentage: 0.1, averageNavigationDuration: 180, webVitalsCount: 3 },
  vitals = { LCP: { value: 1200, rating: 'good' }, FID: { value: 12, rating: 'good' }, CLS: { value: 0.02, rating: 'good' } },
  metrics = [],
  alerts = [],
}) => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Performance Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <MetricCard
            label="Largest Contentful Paint (LCP)"
            value={vitals.LCP?.value ?? 1200}
            unit="ms"
            rating={vitals.LCP?.rating ?? 'good'}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <MetricCard
            label="First Input Delay (FID)"
            value={vitals.FID?.value ?? 12}
            unit="ms"
            rating={vitals.FID?.rating ?? 'good'}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <MetricCard
            label="Cumulative Layout Shift (CLS)"
            value={(vitals.CLS?.value ?? 0.02) * 1000}
            unit="score"
            rating={vitals.CLS?.rating ?? 'good'}
          />
        </Grid>
      </Grid>

      {alerts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {alerts.map((alert: any, i: number) => (
            <Alert key={i} severity="warning" sx={{ mb: 1 }}>
              <AlertTitle>Performance Alert</AlertTitle>
              {alert.message || JSON.stringify(alert)}
            </Alert>
          ))}
        </Box>
      )}

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Summary Report
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Total Metrics Tracked: {report.totalMetricsRecorded ?? 0}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Error Rate: {(report.errorRatePercentage ?? 0).toFixed(2)}%
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Average Navigation Duration: {(report.averageNavigationDuration ?? 0).toFixed(0)} ms
        </Typography>
      </Paper>
    </Box>
  );
};

export default PerformanceDashboard;
