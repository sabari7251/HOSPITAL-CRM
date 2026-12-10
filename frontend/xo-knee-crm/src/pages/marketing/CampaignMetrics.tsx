import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  BarChart3,
  DollarSign,
  Eye,
  MousePointerClick,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  computeCampaignTotals,
  defaultDateRange,
  formatMoney,
  marketingReportingApi,
  type CampaignCrmOverview,
  type CampaignDailyMetric,
  type MarketingProvider,
  type ReportingSyncStatus,
} from '../../api/marketingReportingApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip } from '../../components/crm';
import { MetricsTrendChart } from '../../components/marketing/MetricsTrendChart';

export default function CampaignMetrics() {
  const navigate = useNavigate();
  const initialRange = useMemo(() => defaultDateRange(30), []);

  const [from, setFrom] = useState(initialRange.from);
  const [to, setTo] = useState(initialRange.to);
  const [provider, setProvider] = useState<string>('ALL');

  const [overview, setOverview] = useState<CampaignCrmOverview[]>([]);
  const [daily, setDaily] = useState<CampaignDailyMetric[]>([]);
  const [syncStates, setSyncStates] = useState<ReportingSyncStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const prov = provider === 'ALL' ? undefined : (provider as MarketingProvider);
      const [ov, dm, ss] = await Promise.all([
        marketingReportingApi.getOverview(from, to, prov).catch(() => []),
        marketingReportingApi.getDailyMetrics(from, to).catch(() => []),
        marketingReportingApi.getSyncStatus().catch(() => []),
      ]);
      setOverview(ov);
      setDaily(prov ? dm.filter((d) => d.provider === prov) : dm);
      setSyncStates(ss);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load campaign metrics');
    } finally {
      setLoading(false);
    }
  }, [from, to, provider]);

  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(() => computeCampaignTotals(overview), [overview]);

  const handleSync = async () => {
    setSyncing(true);
    setError(null);
    try {
      const prov = provider === 'ALL' ? undefined : (provider as MarketingProvider);
      await marketingReportingApi.sync(from, to, prov);
      setToast('Ad reporting metrics synced');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to sync metrics');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading campaign metrics" />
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
        title="Campaign Metrics"
        subtitle="Platform ad spend & clicks alongside first-party CRM leads and patient conversions"
        icon={<BarChart3 size={22} />}
        secondaryActions={
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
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
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Provider</InputLabel>
              <Select label="Provider" value={provider} onChange={(e) => setProvider(e.target.value)}>
                <MenuItem value="ALL">All</MenuItem>
                <MenuItem value="GOOGLE">Google</MenuItem>
                <MenuItem value="META">Meta</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" onClick={handleSync} disabled={syncing}>
              <RefreshCw size={14} style={{ marginRight: 6 }} />
              {syncing ? 'Syncing...' : 'Sync Now'}
            </Button>
          </Box>
        }
        kpis={[
          { label: 'Total Spend', value: formatMoney(totals.spend), tone: 'primary', icon: <DollarSign size={15} /> },
          { label: 'Impressions / Clicks', value: `${totals.impressions.toLocaleString()} / ${totals.clicks.toLocaleString()}`, tone: 'info', icon: <MousePointerClick size={15} /> },
          { label: 'CRM Leads (CPL)', value: `${totals.crmLeads} (${formatMoney(totals.cpl)})`, tone: 'warning', icon: <Users size={15} /> },
          { label: 'Converted Patients', value: totals.convertedPatients, tone: 'success', icon: <UserCheck size={15} /> },
        ]}
      />

      <Box sx={{ mb: 3 }}>
        <MetricsTrendChart metrics={daily} />
      </Box>

      <SectionCard
        title="Campaign Performance & CRM Funnel"
        action={
          syncStates.length > 0 ? (
            <Typography variant="caption" color="text.secondary">
              Last sync: {syncStates[0].completedAt ? new Date(syncStates[0].completedAt).toLocaleString() : syncStates[0].status}
            </Typography>
          ) : undefined
        }
      >
        {overview.length === 0 ? (
          <EmptyState
            title="No campaign metrics yet"
            description="Connect Google or Meta Ads in Admin and click Sync Now to pull campaign performance."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Provider</TableCell>
                <TableCell>Campaign</TableCell>
                <TableCell align="right">Impressions</TableCell>
                <TableCell align="right">Clicks</TableCell>
                <TableCell align="right">Spend</TableCell>
                <TableCell align="right">CRM Leads</TableCell>
                <TableCell align="right">Qualified</TableCell>
                <TableCell align="right">Patients</TableCell>
                <TableCell align="right">CRM CPL</TableCell>
                <TableCell align="right">Drill-down</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {overview.map((row) => (
                <TableRow
                  key={`${row.provider}-${row.campaignId}`}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`../marketing/metrics/campaigns/${row.campaignId}`)}
                >
                  <TableCell>
                    <StatusChip label={row.provider} tone={row.provider === 'GOOGLE' ? 'info' : 'primary'} dot={false} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{row.campaignName || row.campaignId}</Typography>
                  </TableCell>
                  <TableCell align="right">{row.impressions.toLocaleString()}</TableCell>
                  <TableCell align="right">{row.clicks.toLocaleString()}</TableCell>
                  <TableCell align="right">{formatMoney(row.spend, row.currencyCode || 'INR')}</TableCell>
                  <TableCell align="right">{row.crmLeadsCaptured}</TableCell>
                  <TableCell align="right">{row.qualifiedLeads}</TableCell>
                  <TableCell align="right">{row.convertedPatients}</TableCell>
                  <TableCell align="right">{formatMoney(row.crmCostPerLead, row.currencyCode || 'INR')}</TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`../marketing/metrics/campaigns/${row.campaignId}`)}
                    >
                      <Eye size={14} style={{ marginRight: 4 }} /> Ad Sets
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
