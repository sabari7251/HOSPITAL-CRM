import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Box, CircularProgress, Grid, Snackbar, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Megaphone, Send, MousePointerClick, Rocket, Users, Calendar, DollarSign, Mail } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { XoChartCard, XoBar, XoDonut } from '@xo-knee/shared-ui';
import { campaignApi, noteApi, type Campaign, type CampaignMember, type Note } from '../api/crmClient';
import {
  RecordDetail, IdentityPanel, NotesFeed, SectionCard, StatusChip, OwnerAvatar, EmptyState,
  crmTokens, type Tone,
} from '../components/crm';

const CHANNEL_TONE: Record<string, Tone> = {
  EMAIL: 'primary', WHATSAPP: 'success', SMS: 'info', SOCIAL: 'secondary', ADS: 'warning', MULTI: 'neutral',
};
const STATUS_TONE: Record<string, Tone> = {
  DRAFT: 'neutral', SCHEDULED: 'info', RUNNING: 'success', PAUSED: 'warning', COMPLETED: 'primary', CANCELLED: 'error',
};

/** CampaignDetail — Record 360 for a campaign: performance charts, members, notes. */
const CampaignDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, m, n] = await Promise.all([
        campaignApi.getById(id),
        campaignApi.members(id).catch(() => []),
        noteApi.forEntity('CAMPAIGN', id).catch(() => []),
      ]);
      setCampaign(c);
      setMembers((m as CampaignMember[]) || []);
      setNotes(n as Note[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load campaign');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const launch = async () => {
    if (!campaign) return;
    setBusy(true);
    try {
      const updated = await campaignApi.launch(campaign.id);
      setCampaign(updated);
      setToast('Campaign launched');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to launch');
    } finally {
      setBusy(false);
    }
  };

  const addNote = async (body: string) => {
    const n = await noteApi.create({ entityType: 'CAMPAIGN', entityId: id, body });
    setNotes((prev) => [n, ...prev]);
  };
  const deleteNote = async (nid: string) => {
    await noteApi.remove(nid);
    setNotes((prev) => prev.filter((x) => x.id !== nid));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading campaign" />
      </Box>
    );
  }
  if (!campaign) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'Campaign not found'}</Alert>
        <Button onClick={() => navigate('../campaigns')} sx={{ mt: 2 }}>Back to campaigns</Button>
      </Box>
    );
  }

  const sent = campaign.sentCount || 0;
  const opened = campaign.openedCount || 0;
  const clicked = campaign.clickedCount || 0;
  const failed = campaign.failedCount || 0;
  const openRate = sent ? Math.round((opened / sent) * 100) : 0;
  const clickRate = sent ? Math.round((clicked / sent) * 100) : 0;
  const canLaunch = campaign.status !== 'RUNNING' && campaign.status !== 'COMPLETED';

  const identityPanel = (
    <IdentityPanel
      name={campaign.name}
      subtitle={campaign.type}
      status={{ label: campaign.status || 'DRAFT', tone: STATUS_TONE[campaign.status || 'DRAFT'] || 'neutral' }}
      fields={[
        { icon: <Mail size={15} />, value: campaign.channel },
        { icon: <Users size={15} />, value: `${campaign.memberCount ?? members.length} members` },
        { icon: <DollarSign size={15} />, value: campaign.budget != null ? `Budget ${campaign.budget}` : undefined },
        { icon: <Calendar size={15} />, value: campaign.scheduledAt ? new Date(campaign.scheduledAt).toLocaleString() : 'Not scheduled' },
      ]}
    />
  );

  const overviewTab = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Grid container spacing={1.5}>
        <PerfTile label="Sent" value={sent} tone="primary" />
        <PerfTile label="Opened" value={opened} tone="success" />
        <PerfTile label="Clicked" value={clicked} tone="info" />
        <PerfTile label="Failed" value={failed} tone="error" />
      </Grid>

      <XoChartCard title="Funnel" subheader={`Open rate ${openRate}% · Click rate ${clickRate}%`} height={260} empty={sent === 0} emptyText="No sends yet">
        <XoBar
          categories={['Sent', 'Opened', 'Clicked', 'Failed']}
          series={[{ name: 'Count', data: [sent, opened, clicked, failed] }]}
          horizontal
          distributed
          dataLabels
          height={240}
        />
      </XoChartCard>

      {sent > 0 && (
        <XoChartCard title="Delivery breakdown" height={260}>
          <XoDonut
            data={[
              { label: 'Opened', value: opened },
              { label: 'Clicked', value: clicked },
              { label: 'Delivered (no action)', value: Math.max(sent - opened - failed, 0) },
              { label: 'Failed', value: failed },
            ]}
            height={240}
          />
        </XoChartCard>
      )}
    </Box>
  );

  const membersTab =
    members.length === 0 ? (
      <EmptyState icon={<Users size={22} />} title="No members yet" description="Add contacts or a segment to this campaign." />
    ) : (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {members.map((m) => (
          <Box key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.25, borderRadius: `${t.radius.sm}px`, border: `1px solid ${t.border}` }}>
            <OwnerAvatar name={m.name || m.email} size={30} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 13.5 }} noWrap>{m.name || m.email || m.contactId || m.leadId || 'Member'}</Typography>
              {m.email && <Typography sx={{ fontSize: 12, color: 'text.secondary' }} noWrap>{m.email}</Typography>}
            </Box>
            {m.status && <StatusChip label={m.status} tone="info" />}
          </Box>
        ))}
      </Box>
    );

  const rightRail = (
    <SectionCard title="Performance" icon={<MousePointerClick size={16} />} dense>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <StatRow label="Members" value={String(campaign.memberCount ?? members.length)} />
        <StatRow label="Sent" value={String(sent)} />
        <StatRow label="Open rate" value={`${openRate}%`} />
        <StatRow label="Click rate" value={`${clickRate}%`} />
      </Box>
    </SectionCard>
  );

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
      <RecordDetail
        title={campaign.name}
        subtitle={<Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {campaign.channel && <StatusChip label={campaign.channel} tone={CHANNEL_TONE[campaign.channel] || 'neutral'} dot={false} />}
          <StatusChip label={campaign.status || 'DRAFT'} tone={STATUS_TONE[campaign.status || 'DRAFT'] || 'neutral'} />
        </Box>}
        onBack={() => navigate('../campaigns')}
        primaryAction={canLaunch ? { label: busy ? 'Launching…' : 'Launch', icon: <Rocket size={16} />, onClick: launch } : undefined}
        identityPanel={identityPanel}
        rightRail={rightRail}
        tabs={[
          { label: 'Overview', value: 'overview', content: overviewTab },
          { label: 'Members', value: 'members', count: members.length, content: membersTab },
          { label: 'Notes', value: 'notes', count: notes.length, content: (
            <NotesFeed
              notes={notes.map((n) => ({ id: n.id, body: n.body, author: (n as any).createdBy, timestamp: n.createdAt }))}
              onAdd={addNote}
              onDelete={deleteNote}
            />
          ) },
        ]}
      />
      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

const PerfTile: React.FC<{ label: string; value: number; tone: Tone }> = ({ label, value, tone }) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  return (
    <Grid item xs={6} sm={3}>
      <Box sx={{ p: 1.5, borderRadius: `${t.radius.md}px`, border: `1px solid ${t.border}`, textAlign: 'center' }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, color: 'text.secondary' }}>{label}</Typography>
        <Typography sx={{ fontSize: 22, fontWeight: 800, mt: 0.25 }}>{value.toLocaleString()}</Typography>
      </Box>
    </Grid>
  );
};

const StatRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{value}</Typography>
  </Box>
);

export default CampaignDetail;
