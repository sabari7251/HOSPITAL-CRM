import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Grid,
  IconButton,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  Eye,
  History,
  Mail,
  Pencil,
  Phone,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCrmAuth } from '../context/CrmAuthContext';
import { adminApi, type UserResponse } from '../api/adminApi';
import { leadsApi, type Lead, type LeadRequest, type LeadStageHistory, type LeadStatus } from '../api/leadsApi';
import {
  CrmDataGrid,
  FilterToolbar,
  KpiHeader,
  OwnerAvatar,
  StatusChip,
  crmTokens,
  type CrmColumn,
  type Tone,
} from '../components/crm';

const STATUS_TONE: Record<LeadStatus, Tone> = {
  NEW: 'warning',
  CONTACTED: 'info',
  QUALIFIED: 'success',
  UNQUALIFIED: 'error',
  CONVERTED: 'success',
  CLOSED: 'neutral',
};

const SOURCES = [
  'WHATSAPP',
  'WEBSITE',
  'GOOGLE',
  'META',
  'INSTAGRAM',
  'FACEBOOK',
  'PHONE',
  'EMAIL',
  'REFERRAL',
  'WALK_IN',
  'OTHER',
];

const CONTACT_METHODS = ['PHONE', 'WHATSAPP', 'EMAIL', 'SMS'];

const STATUS_TABS = [
  { label: 'All', value: 'ALL' },
  { label: 'New', value: 'NEW' },
  { label: 'Contacted', value: 'CONTACTED' },
  { label: 'Qualified', value: 'QUALIFIED' },
  { label: 'Converted', value: 'CONVERTED' },
];

const emptyLead = (): LeadRequest => ({
  firstName: '',
  lastName: '',
  mobileNumber: '',
  email: '',
  leadSource: 'WEBSITE',
  preferredContactMethod: 'PHONE',
  preferredLanguage: 'English',
  preferredFacility: '',
  preferredService: '',
  enquirySummary: '',
  leadStatus: 'NEW',
});

const Leads: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);
  const { user } = useCrmAuth();
  const isServiceDesk = user?.department === 'SERVICE_DESK';

  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [serviceDeskUsers, setServiceDeskUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [tab, setTab] = useState('ALL');
  const [search, setSearch] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [form, setForm] = useState<LeadRequest>(emptyLead());
  const [saving, setSaving] = useState(false);

  const [bulkAssignIds, setBulkAssignIds] = useState<string[]>([]);
  const [bulkAssignUserId, setBulkAssignUserId] = useState('');
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);

  const [lifecycleLead, setLifecycleLead] = useState<Lead | null>(null);
  const [lifecycleHistory, setLifecycleHistory] = useState<LeadStageHistory[]>([]);
  const [lifecycleLoading, setLifecycleLoading] = useState(false);

  const openLifecycle = async (l: Lead) => {
    setLifecycleLead(l);
    setLifecycleHistory([]);
    setLifecycleLoading(true);
    try {
      const hist = await leadsApi.listHistory(l.id);
      setLifecycleHistory([...hist].reverse());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load lead lifecycle');
    } finally {
      setLifecycleLoading(false);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, sdUsers] = await Promise.all([
        leadsApi.list({
          page,
          size: rowsPerPage,
          status: tab === 'ALL' ? undefined : (tab as LeadStatus),
          query: search.trim() || undefined,
        }),
        isServiceDesk ? Promise.resolve([]) : adminApi.listUsers('SERVICE_DESK').catch(() => []),
      ]);
      setLeads(res.content || []);
      setTotal(res.totalElements ?? (res.content?.length || 0));
      setServiceDeskUsers(sdUsers);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, tab, search]);

  useEffect(() => {
    load();
  }, [load]);

  const kpis = useMemo(() => {
    const active = leads.filter((l) => ['NEW', 'CONTACTED', 'QUALIFIED'].includes(l.leadStatus)).length;
    const converted = leads.filter((l) => l.leadStatus === 'CONVERTED').length;
    const assigned = leads.filter((l) => Boolean(l.assignedToUserId)).length;
    const rate = leads.length ? Math.round((converted / leads.length) * 100) : 0;
    return [
      { label: 'Total leads', value: total, tone: 'primary' as Tone, icon: <Users size={15} /> },
      { label: 'Active', value: active, tone: 'info' as Tone, icon: <Target size={15} /> },
      { label: 'Assigned', value: assigned, tone: 'warning' as Tone, icon: <TrendingUp size={15} /> },
      { label: 'Converted', value: `${converted} (${rate}%)`, tone: 'success' as Tone, icon: <UserCheck size={15} /> },
    ];
  }, [leads, total]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyLead());
    setDrawerOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditing(lead);
    setForm({
      firstName: lead.firstName,
      lastName: lead.lastName || '',
      mobileNumber: lead.mobileNumber,
      email: lead.email || '',
      leadSource: lead.leadSource || 'WEBSITE',
      preferredContactMethod: lead.preferredContactMethod || 'PHONE',
      preferredLanguage: lead.preferredLanguage || '',
      preferredFacility: lead.preferredFacility || '',
      preferredService: lead.preferredService || '',
      enquirySummary: lead.enquirySummary || '',
      leadStatus: lead.leadStatus,
      marketingPlatform: lead.marketingPlatform || undefined,
    });
    setDrawerOpen(true);
  };

  const save = async () => {
    if (!form.firstName.trim() || !form.mobileNumber.trim()) {
      setError('First name and mobile number are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await leadsApi.update(editing.id, form);
        setToast('Lead updated');
      } else {
        await leadsApi.create(form);
        setToast('Lead created');
      }
      setDrawerOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save lead');
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (leadId: string, userId: string) => {
    try {
      const updated = await leadsApi.assign(leadId, userId || null);
      setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setToast('Lead assigned');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to assign lead');
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkAssignIds.length || !bulkAssignUserId) return;
    try {
      await leadsApi.bulkAssign(bulkAssignIds, bulkAssignUserId);
      setToast(`Assigned ${bulkAssignIds.length} lead(s) to Service Desk`);
      setBulkAssignOpen(false);
      setBulkAssignIds([]);
      setBulkAssignUserId('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to bulk assign leads');
    }
  };

  const remove = async (lead: Lead) => {
    if (!window.confirm(`Delete ${lead.firstName} ${lead.lastName || ''}?`)) return;
    try {
      await leadsApi.remove(lead.id);
      setToast('Lead deleted');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete lead');
    }
  };

  const columns: CrmColumn<Lead>[] = [
    {
      key: 'name',
      header: 'Lead',
      render: (l) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <OwnerAvatar name={`${l.firstName} ${l.lastName || ''}`} size={34} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {l.firstName} {l.lastName || ''}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {l.enquirySummary || l.preferredFacility || 'General enquiry'}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (l) => (
        <Box>
          {l.mobileNumber && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Phone size={12} color={t.text.muted} />
              <Typography variant="caption">{l.mobileNumber}</Typography>
            </Box>
          )}
          {l.email && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Mail size={12} color={t.text.muted} />
              <Typography variant="caption" noWrap>{l.email}</Typography>
            </Box>
          )}
        </Box>
      ),
    },
    {
      key: 'preferredService',
      header: 'Preferred Service',
      render: (l) => (
        <Typography variant="body2" noWrap>
          {l.preferredService || '—'}
        </Typography>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (l) => (
        <StatusChip label={l.marketingPlatform || l.leadSource || 'DIRECT'} tone="neutral" dot={false} />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => <StatusChip label={l.leadStatus} tone={STATUS_TONE[l.leadStatus]} />,
    },
    {
      key: 'assigned',
      header: 'Service Desk',
      render: (l) =>
        isServiceDesk ? (
          <Typography variant="body2" noWrap>
            {l.assignedToUserName || 'Assigned'}
          </Typography>
        ) : (
          <TextField
            select
            size="small"
            value={l.assignedToUserId || ''}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleAssign(l.id, e.target.value)}
            sx={{ minWidth: 150 }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">Unassigned</MenuItem>
            {serviceDeskUsers.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.fullName}
              </MenuItem>
            ))}
          </TextField>
        ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: 175,
      render: (l) => (
        <Box onClick={(e) => e.stopPropagation()} sx={{ display: 'inline-flex', gap: 0.5 }}>
          <IconButton size="small" title="View Lifecycle" onClick={() => openLifecycle(l)}>
            <History size={16} />
          </IconButton>
          <IconButton size="small" title="View 360" onClick={() => navigate(`../leads/${l.id}`)}>
            <Eye size={16} />
          </IconButton>
          <IconButton size="small" title="Edit" onClick={() => openEdit(l)}>
            <Pencil size={16} />
          </IconButton>
          <IconButton size="small" title="Delete" color="error" onClick={() => remove(l)}>
            <Trash2 size={16} />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <KpiHeader
        title="Leads"
        subtitle="Capture, assign to Service Desk, track enquiries, and convert leads to patient contacts"
        icon={<Users size={22} />}
        kpis={kpis}
        primaryAction={{ label: 'New Lead', icon: <Plus size={16} />, onClick: openCreate }}
      />

      <FilterToolbar
        tabs={STATUS_TABS}
        activeTab={tab}
        onTabChange={(v) => {
          setTab(v);
          setPage(0);
        }}
        search={search}
        onSearch={(v) => {
          setSearch(v);
          setPage(0);
        }}
        searchPlaceholder="Search name, email, or mobile..."
      />

      <CrmDataGrid<Lead>
        rows={leads}
        columns={columns}
        getRowId={(l) => l.id}
        loading={loading}
        selectable={!isServiceDesk}
        bulkActions={
          isServiceDesk
            ? undefined
            : [
                {
                  label: 'Assign to Service Desk',
                  icon: <UserCheck size={15} />,
                  onClick: (selectedRows) => {
                    setBulkAssignIds(selectedRows.map((r) => r.id));
                    setBulkAssignOpen(true);
                  },
                },
              ]
        }
        pagination={{
          page,
          rowsPerPage,
          total,
          onPageChange: setPage,
          onRowsPerPageChange: setRowsPerPage,
        }}
        onRowClick={(l) => navigate(`../leads/${l.id}`)}
        emptyTitle="No leads yet"
        emptyDescription="Create your first lead or connect Google / Meta lead forms in Admin."
        emptyAction={<Button variant="contained" onClick={openCreate}>New Lead</Button>}
      />

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
          <Typography variant="h6" fontWeight={700}>
            {editing ? 'Edit Lead' : 'New Lead'}
          </Typography>
          <IconButton size="small" onClick={() => setDrawerOpen(false)}>
            <X size={18} />
          </IconButton>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="First name"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Last name"
              value={form.lastName || ''}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              label="Mobile Number"
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              label="Email"
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              select
              size="small"
              label="Source"
              value={form.leadSource || 'WEBSITE'}
              onChange={(e) => setForm({ ...form, leadSource: e.target.value })}
            >
              {SOURCES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s.replace('_', ' ')}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              select
              size="small"
              label="Preferred Contact"
              value={form.preferredContactMethod || 'PHONE'}
              onChange={(e) => setForm({ ...form, preferredContactMethod: e.target.value })}
            >
              {CONTACT_METHODS.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              label="Preferred Service"
              placeholder="e.g., Eye Treatment, Knee Replacement, Cardiology"
              value={form.preferredService || ''}
              onChange={(e) => setForm({ ...form, preferredService: e.target.value })}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Preferred Facility"
              value={form.preferredFacility || ''}
              onChange={(e) => setForm({ ...form, preferredFacility: e.target.value })}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Preferred Language"
              value={form.preferredLanguage || ''}
              onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={3}
              label="Enquiry Summary"
              value={form.enquirySummary || ''}
              onChange={(e) => setForm({ ...form, enquirySummary: e.target.value })}
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 1.5, mt: 3, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Lead'}
          </Button>
        </Box>
      </Drawer>

      <Dialog open={bulkAssignOpen} onClose={() => setBulkAssignOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Bulk Assign {bulkAssignIds.length} Lead(s)
        </DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            size="small"
            label="Service Desk Member"
            value={bulkAssignUserId}
            onChange={(e) => setBulkAssignUserId(e.target.value)}
            sx={{ mt: 1 }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>
              Select Service Desk member
            </MenuItem>
            {serviceDeskUsers.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.fullName} ({u.email})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setBulkAssignOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleBulkAssign} disabled={!bulkAssignUserId}>
            Assign Selected
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!lifecycleLead} onClose={() => setLifecycleLead(null)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Lead Lifecycle — {lifecycleLead ? `${lifecycleLead.firstName} ${lifecycleLead.lastName || ''}`.trim() : ''}
        </DialogTitle>
        <DialogContent dividers>
          {lifecycleLead && (
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                {(['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED'] as LeadStatus[]).map((st, idx) => (
                  <React.Fragment key={st}>
                    <Chip
                      label={st}
                      size="small"
                      color={lifecycleLead.leadStatus === st ? 'primary' : 'default'}
                      variant={lifecycleLead.leadStatus === st ? 'filled' : 'outlined'}
                    />
                    {idx < 3 && (
                      <Typography variant="caption" color="text.secondary">
                        →
                      </Typography>
                    )}
                  </React.Fragment>
                ))}
              </Stack>

              {lifecycleLoading ? (
                <Box sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
                  <CircularProgress size={24} />
                </Box>
              ) : lifecycleHistory.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No stage transitions recorded yet. Lead is currently in {lifecycleLead.leadStatus} stage.
                </Typography>
              ) : (
                <Stack spacing={1.25}>
                  {lifecycleHistory.map((h) => (
                    <Box
                      key={h.id}
                      sx={{
                        p: 1.5,
                        borderRadius: `${t.radius.sm}px`,
                        border: `1px solid ${t.border}`,
                        bgcolor: 'background.default',
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={700}>
                          {h.fromStatus} → {h.toStatus}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(h.createdAt).toLocaleString()} {h.changedBy ? `· ${h.changedBy}` : ''}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Reason:</strong> {h.reason}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setLifecycleLead(null)}>
            Close
          </Button>
          {lifecycleLead && (
            <Button
              variant="contained"
              onClick={() => {
                const targetId = lifecycleLead.id;
                setLifecycleLead(null);
                navigate(`../leads/${targetId}`);
              }}
            >
              Open Full Lead
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
};

export default Leads;
