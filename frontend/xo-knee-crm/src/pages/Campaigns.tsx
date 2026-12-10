import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Drawer, Grid, IconButton, MenuItem, Snackbar, TextField, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Plus, Megaphone, Send, Rocket, MousePointerClick, Eye, Pencil, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { campaignApi, type Campaign, type PageResponse } from '../api/crmClient';
import {
  KpiHeader, FilterToolbar, CrmDataGrid, StatusChip, type CrmColumn, type Tone,
} from '../components/crm';

const CHANNELS = ['EMAIL', 'WHATSAPP', 'SMS', 'SOCIAL', 'ADS', 'MULTI'];
const CHANNEL_TONE: Record<string, Tone> = {
  EMAIL: 'primary', WHATSAPP: 'success', SMS: 'info', SOCIAL: 'secondary', ADS: 'warning', MULTI: 'neutral',
};
const STATUS_TONE: Record<string, Tone> = {
  DRAFT: 'neutral', SCHEDULED: 'info', RUNNING: 'success', PAUSED: 'warning', COMPLETED: 'primary', CANCELLED: 'error',
};

const emptyCampaign = (): Partial<Campaign> => ({ name: '', channel: 'EMAIL', status: 'DRAFT', budget: undefined });

const openRate = (c: Campaign) => (c.sentCount ? Math.round(((c.openedCount || 0) / c.sentCount) * 100) : 0);

/** Campaigns — Zoho-grade marketing campaign list. */
const Campaigns: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState<Campaign[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('ALL');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [form, setForm] = useState<Partial<Campaign>>(emptyCampaign());
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res: PageResponse<Campaign> = await campaignApi.getAll(page, rowsPerPage);
      setRows(res.content || []);
      setTotal(res.totalElements ?? (res.content?.length || 0));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let list = rows;
    if (tab !== 'ALL') list = list.filter((c) => (c.status || '') === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => (c.name || '').toLowerCase().includes(q));
    }
    return list;
  }, [rows, search, tab]);

  const kpis = useMemo(() => {
    const running = rows.filter((c) => c.status === 'RUNNING').length;
    const completed = rows.filter((c) => c.status === 'COMPLETED').length;
    const withSent = rows.filter((c) => (c.sentCount || 0) > 0);
    const avgOpen = withSent.length ? Math.round(withSent.reduce((s, c) => s + openRate(c), 0) / withSent.length) : 0;
    return [
      { label: 'Total', value: total, tone: 'primary' as Tone, icon: <Megaphone size={15} /> },
      { label: 'Running', value: running, tone: 'success' as Tone, icon: <Rocket size={15} /> },
      { label: 'Completed', value: completed, tone: 'info' as Tone, icon: <Send size={15} /> },
      { label: 'Avg open rate', value: `${avgOpen}%`, tone: 'warning' as Tone, icon: <MousePointerClick size={15} /> },
    ];
  }, [rows, total]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCampaign());
    setDrawerOpen(true);
  };
  const openEdit = (c: Campaign) => {
    setEditing(c);
    setForm({ ...c });
    setDrawerOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await campaignApi.update(editing.id, form);
        setToast('Campaign updated');
      } else {
        await campaignApi.create(form);
        setToast('Campaign created');
      }
      setDrawerOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save campaign');
    } finally {
      setSaving(false);
    }
  };

  const launch = async (c: Campaign) => {
    try {
      await campaignApi.launch(c.id);
      setToast('Campaign launched');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to launch');
    }
  };

  const remove = async (c: Campaign) => {
    if (!window.confirm(`Delete ${c.name}?`)) return;
    try {
      await campaignApi.remove(c.id);
      setToast('Campaign deleted');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  const columns: CrmColumn<Campaign>[] = [
    {
      key: 'name',
      header: 'Campaign',
      sortValue: (c) => (c.name || '').toLowerCase(),
      render: (c) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 13.5 }} noWrap>{c.name}</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }} noWrap>{c.description || c.type || '—'}</Typography>
        </Box>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      width: 130,
      sortValue: (c) => c.channel || '',
      render: (c) => (c.channel ? <StatusChip label={c.channel} tone={CHANNEL_TONE[c.channel] || 'neutral'} dot={false} /> : <span>—</span>),
    },
    {
      key: 'status',
      header: 'Status',
      width: 140,
      sortValue: (c) => c.status || '',
      render: (c) => <StatusChip label={c.status || 'DRAFT'} tone={STATUS_TONE[c.status || 'DRAFT'] || 'neutral'} />,
    },
    {
      key: 'members',
      header: 'Members',
      width: 90,
      align: 'right',
      hideBelow: 1100,
      sortValue: (c) => c.memberCount || 0,
      render: (c) => <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{c.memberCount ?? 0}</Typography>,
    },
    {
      key: 'sent',
      header: 'Sent',
      width: 80,
      align: 'right',
      hideBelow: 1200,
      sortValue: (c) => c.sentCount || 0,
      render: (c) => <Typography sx={{ fontSize: 13 }}>{c.sentCount ?? 0}</Typography>,
    },
    {
      key: 'open',
      header: 'Open rate',
      width: 100,
      align: 'right',
      hideBelow: 1300,
      sortValue: (c) => openRate(c),
      render: (c) => <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{openRate(c)}%</Typography>,
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader
        title="Campaigns"
        subtitle="Reach your audience across every channel"
        icon={<Megaphone size={22} />}
        kpis={kpis}
        primaryAction={{ label: 'New Campaign', icon: <Plus size={16} />, onClick: openCreate }}
      />

      <FilterToolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Search campaigns…"
        tabs={[
          { label: 'All', value: 'ALL' },
          { label: 'Draft', value: 'DRAFT' },
          { label: 'Running', value: 'RUNNING' },
          { label: 'Completed', value: 'COMPLETED' },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        onSortClick={() => {}}
        onFilterClick={() => {}}
      />

      <CrmDataGrid<Campaign>
        rows={filtered}
        columns={columns}
        getRowId={(c) => c.id}
        loading={loading}
        onRowClick={(c) => navigate(`../campaigns/${c.id}`)}
        rowActions={[
          { label: 'View', icon: <Eye size={16} />, onClick: (c) => navigate(`../campaigns/${c.id}`) },
          { label: 'Edit', icon: <Pencil size={16} />, onClick: openEdit },
          { label: 'Launch', icon: <Rocket size={16} />, onClick: launch, hidden: (c) => c.status === 'RUNNING' || c.status === 'COMPLETED' },
          { label: 'Delete', icon: <Trash2 size={16} />, onClick: remove, tone: 'danger' },
        ]}
        pagination={{
          page, rowsPerPage, total,
          onPageChange: setPage,
          onRowsPerPageChange: (r) => { setRowsPerPage(r); setPage(0); },
        }}
        emptyTitle="No campaigns yet"
        emptyDescription="Create your first campaign to reach your audience."
        emptyIcon={<Megaphone size={22} />}
        emptyAction={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openCreate} sx={{ textTransform: 'none' }}>
            New Campaign
          </Button>
        }
      />

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 20 }}>{editing ? 'Edit campaign' : 'New campaign'}</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}><X size={18} /></IconButton>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField fullWidth label="Campaign name" value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline minRows={2} label="Description" value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Grid>
          <Grid item xs={6}>
            <TextField select fullWidth label="Channel" value={form.channel || 'EMAIL'}
              onChange={(e) => setForm({ ...form, channel: e.target.value as Campaign['channel'] })}>
              {CHANNELS.map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth type="number" label="Budget" value={form.budget ?? ''}
              onChange={(e) => setForm({ ...form, budget: e.target.value ? Number(e.target.value) : undefined })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Segment ID (optional)" value={form.segmentId || ''}
              onChange={(e) => setForm({ ...form, segmentId: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Template ID (optional)" value={form.templateId || ''}
              onChange={(e) => setForm({ ...form, templateId: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth type="datetime-local" label="Schedule" InputLabelProps={{ shrink: true }}
              value={form.scheduledAt ? form.scheduledAt.slice(0, 16) : ''}
              onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 4 }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving || !form.name} sx={{ textTransform: 'none' }}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create campaign'}
          </Button>
        </Box>
      </Drawer>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

export default Campaigns;
