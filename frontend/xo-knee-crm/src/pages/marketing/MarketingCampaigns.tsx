import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Snackbar,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import { BarChart3, Megaphone, Pause, Play, Plus, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  marketingCampaignsApi,
  type GoogleCampaign,
  type MetaCampaign,
} from '../../api/marketingCampaignsApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip, crmTokens } from '../../components/crm';
import { LeadFormsPanel } from '../../components/marketing/LeadFormsPanel';

export default function MarketingCampaigns() {
  const theme = useTheme();
  const t = crmTokens(theme);
  const navigate = useNavigate();

  const [tab, setTab] = useState(0);
  const [googleCampaigns, setGoogleCampaigns] = useState<GoogleCampaign[]>([]);
  const [metaCampaigns, setMetaCampaigns] = useState<MetaCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [gRes, mRes] = await Promise.all([
        marketingCampaignsApi.listGoogleCampaigns(0, 50).catch(() => ({ content: [] })),
        marketingCampaignsApi.listMetaCampaigns().catch(() => []),
      ]);
      setGoogleCampaigns(gRes.content || []);
      setMetaCampaigns(mRes || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleGoogleStatus = async (c: GoogleCampaign) => {
    try {
      const updated =
        c.status === 'ENABLED'
          ? await marketingCampaignsApi.pauseGoogleCampaign(c.id)
          : await marketingCampaignsApi.enableGoogleCampaign(c.id);
      setGoogleCampaigns((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setToast(`Google campaign ${updated.status}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update Google campaign');
    }
  };

  const toggleMetaStatus = async (c: MetaCampaign) => {
    try {
      const next = c.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
      const updated = await marketingCampaignsApi.updateMetaCampaignStatus(c.id, next);
      setMetaCampaigns((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setToast(`Meta campaign ${next}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update Meta campaign');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading campaigns" />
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
        title="Ad Campaigns"
        subtitle="Manage Google Ads & Meta Ads campaigns and launch new advertisements"
        icon={<Megaphone size={22} />}
        primaryAction={{
          label: 'Create Ad Campaign',
          icon: <Plus size={16} />,
          onClick: () => navigate('../campaigns/create'),
        }}
        secondaryActions={
          <Button variant="outlined" onClick={() => navigate('../marketing/metrics')}>
            <BarChart3 size={15} style={{ marginRight: 6 }} /> View Ad Metrics
          </Button>
        }
        kpis={[
          { label: 'Google Campaigns', value: googleCampaigns.length, tone: 'info' },
          { label: 'Meta Campaigns', value: metaCampaigns.length, tone: 'primary' },
          {
            label: 'Active Google',
            value: googleCampaigns.filter((c) => c.status === 'ENABLED').length,
            tone: 'success',
          },
          {
            label: 'Active Meta',
            value: metaCampaigns.filter((c) => c.status === 'ACTIVE').length,
            tone: 'success',
          },
        ]}
      />

      <Box sx={{ borderBottom: `1px solid ${t.border}`, mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label={`Google Ads (${googleCampaigns.length})`} />
          <Tab label={`Meta Ads (${metaCampaigns.length})`} />
          <Tab label="Lead Forms" />
        </Tabs>
      </Box>

      {tab === 0 && (
        <SectionCard
          title="Google Ads Campaigns"
          action={
            <Button
              size="small"
              variant="outlined"
              onClick={async () => {
                try {
                  const synced = await marketingCampaignsApi.syncGoogleCampaigns();
                  setGoogleCampaigns(synced);
                  setToast(`Synced ${synced.length} Google campaign(s)`);
                } catch (e) {
                  setError(e instanceof Error ? e.message : 'Failed to sync Google campaigns');
                }
              }}
            >
              <RefreshCw size={14} style={{ marginRight: 6 }} /> Sync Google
            </Button>
          }
        >
          {googleCampaigns.length === 0 ? (
            <EmptyState
              title="No Google Ads campaigns"
              description="Use the Google Ads wizard to configure a budget, campaign, ad group, and search ad."
            />
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Campaign Name</TableCell>
                  <TableCell>Channel</TableCell>
                  <TableCell>Bidding</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {googleCampaigns.map((c) => (
                  <TableRow
                    key={c.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`../campaigns/google/${c.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {c.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{c.advertisingChannelType}</TableCell>
                    <TableCell>{c.biddingStrategyType}</TableCell>
                    <TableCell>
                      <StatusChip label={c.status} tone={c.status === 'ENABLED' ? 'success' : 'warning'} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: 'inline-flex', gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => toggleGoogleStatus(c)}>
                          {c.status === 'ENABLED' ? <Pause size={14} /> : <Play size={14} />}
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => navigate(`../marketing/metrics/campaigns/${c.id}`)}
                        >
                          Metrics
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </SectionCard>
      )}

      {tab === 1 && (
        <SectionCard
          title="Meta Ads Campaigns"
          action={
            <Button
              size="small"
              variant="outlined"
              onClick={async () => {
                try {
                  const synced = await marketingCampaignsApi.syncMetaCampaigns();
                  setMetaCampaigns(synced);
                  setToast(`Synced ${synced.length} Meta campaign(s)`);
                } catch (e) {
                  setError(e instanceof Error ? e.message : 'Failed to sync Meta campaigns');
                }
              }}
            >
              <RefreshCw size={14} style={{ marginRight: 6 }} /> Sync Meta
            </Button>
          }
        >
          {metaCampaigns.length === 0 ? (
            <EmptyState
              title="No Meta Ads campaigns"
              description="Use the Meta Ads wizard to create a campaign, ad set, creative, and lead form."
            />
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Campaign Name</TableCell>
                  <TableCell>Objective</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {metaCampaigns.map((c) => (
                  <TableRow
                    key={c.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`../campaigns/meta/${c.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {c.campaignName || c.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{c.objective || 'OUTCOME_LEADS'}</TableCell>
                    <TableCell>
                      <StatusChip label={c.status || 'PAUSED'} tone={c.status === 'ACTIVE' ? 'success' : 'warning'} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: 'inline-flex', gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => toggleMetaStatus(c)}>
                          {c.status === 'ACTIVE' ? <Pause size={14} /> : <Play size={14} />}
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => navigate(`../marketing/metrics/campaigns/${c.id}`)}
                        >
                          Metrics
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </SectionCard>
      )}

      {tab === 2 && <LeadFormsPanel />}

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
