import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import { ArrowLeft, DollarSign, FileText, MousePointerClick, TrendingUp } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  defaultDateRange,
  formatMoney,
  marketingReportingApi,
  type AdMetricSummary,
} from '../../api/marketingReportingApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip } from '../../components/crm';

export default function AdMetrics() {
  const { adSetId = '' } = useParams();
  const navigate = useNavigate();
  const initialRange = useMemo(() => defaultDateRange(30), []);

  const [from, setFrom] = useState(initialRange.from);
  const [to, setTo] = useState(initialRange.to);
  const [rows, setRows] = useState<AdMetricSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await marketingReportingApi.getAdMetrics(from, to, adSetId || undefined);
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load Ad metrics');
    } finally {
      setLoading(false);
    }
  }, [adSetId, from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(() => {
    const impressions = rows.reduce((s, r) => s + r.impressions, 0);
    const clicks = rows.reduce((s, r) => s + r.clicks, 0);
    const spend = rows.reduce((s, r) => s + Number(r.spend || 0), 0);
    const conversions = rows.reduce((s, r) => s + Number(r.conversions || 0), 0);
    return { impressions, clicks, spend, conversions };
  }, [rows]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading ad metrics" />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <KpiHeader
        title="Ad Creative Metrics"
        subtitle={adSetId ? `Ad Set / Ad Group ID: ${adSetId}` : 'All Advertisements'}
        icon={<FileText size={22} />}
        secondaryActions={
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              size="small"
              type="date"
              label="From"
              InputLabelProps={{ shrink: true }}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
            <TextField
              size="small"
              type="date"
              label="To"
              InputLabelProps={{ shrink: true }}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
            <Button variant="outlined" onClick={() => navigate(-1)}>
              <ArrowLeft size={15} style={{ marginRight: 6 }} /> Back
            </Button>
          </Box>
        }
        kpis={[
          { label: 'Ads', value: rows.length, tone: 'primary', icon: <FileText size={15} /> },
          { label: 'Total Spend', value: formatMoney(totals.spend), tone: 'warning', icon: <DollarSign size={15} /> },
          { label: 'Clicks', value: totals.clicks.toLocaleString(), tone: 'info', icon: <MousePointerClick size={15} /> },
          { label: 'Conversions', value: totals.conversions, tone: 'success', icon: <TrendingUp size={15} /> },
        ]}
      />

      <SectionCard title="Advertisement Performance">
        {rows.length === 0 ? (
          <EmptyState
            title="No ad-level metrics found"
            description="Individual advertisement metrics will appear here once synced."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Provider</TableCell>
                <TableCell>Ad Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Impressions</TableCell>
                <TableCell align="right">Clicks</TableCell>
                <TableCell align="right">CTR</TableCell>
                <TableCell align="right">CPC</TableCell>
                <TableCell align="right">Spend</TableCell>
                <TableCell align="right">Conversions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={`${r.provider}-${r.adId}`} hover>
                  <TableCell>
                    <StatusChip label={r.provider} tone={r.provider === 'GOOGLE' ? 'info' : 'primary'} dot={false} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{r.adName || r.adId}</Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip label={r.status || 'ACTIVE'} tone={r.status === 'PAUSED' ? 'warning' : 'success'} />
                  </TableCell>
                  <TableCell align="right">{r.impressions.toLocaleString()}</TableCell>
                  <TableCell align="right">{r.clicks.toLocaleString()}</TableCell>
                  <TableCell align="right">{Number(r.ctr || 0).toFixed(2)}%</TableCell>
                  <TableCell align="right">{formatMoney(r.cpc, r.currencyCode || 'INR')}</TableCell>
                  <TableCell align="right">{formatMoney(r.spend, r.currencyCode || 'INR')}</TableCell>
                  <TableCell align="right">{Number(r.conversions || 0)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>
    </Box>
  );
}
