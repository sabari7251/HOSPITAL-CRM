import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Drawer,
  Grid,
  IconButton,
  MenuItem,
  Snackbar,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  Contact as ContactIcon,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  Star,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  contactsApi,
  type Contact,
  type ContactRequest,
  type LifecycleStage,
} from '../api/contactsApi';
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

const LIFECYCLE_STAGES: LifecycleStage[] = ['LEAD', 'QUALIFIED', 'PATIENT', 'INACTIVE'];

const LIFECYCLE_TONE: Record<LifecycleStage, Tone> = {
  LEAD: 'info',
  QUALIFIED: 'warning',
  PATIENT: 'success',
  INACTIVE: 'neutral',
};

const emptyContact = (): ContactRequest => ({
  firstName: '',
  lastName: '',
  email: '',
  mobileNumber: '',
  preferredFacility: '',
  preferredLanguage: 'English',
  city: '',
  lifecycleStage: 'PATIENT',
});

const Contacts: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [rows, setRows] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('ALL');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState<ContactRequest>(emptyContact());
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await contactsApi.list({
        page,
        size: rowsPerPage,
        stage: tab === 'ALL' ? undefined : (tab as LifecycleStage),
        query: search.trim() || undefined,
      });
      setRows(res.content || []);
      setTotal(res.totalElements ?? (res.content?.length || 0));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, tab, search]);

  useEffect(() => {
    load();
  }, [load]);

  const kpis = useMemo(() => {
    const patients = rows.filter((c) => c.lifecycleStage === 'PATIENT').length;
    const qualified = rows.filter((c) => c.lifecycleStage === 'QUALIFIED').length;
    const fromLeads = rows.filter((c) => Boolean(c.convertedFromLeadId)).length;
    return [
      { label: 'Total contacts', value: total, tone: 'primary' as Tone, icon: <Users size={15} /> },
      { label: 'Patients', value: patients, tone: 'success' as Tone, icon: <UserCheck size={15} /> },
      { label: 'Qualified', value: qualified, tone: 'warning' as Tone, icon: <Star size={15} /> },
      { label: 'Converted from Leads', value: fromLeads, tone: 'info' as Tone, icon: <ContactIcon size={15} /> },
    ];
  }, [rows, total]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyContact());
    setDrawerOpen(true);
  };

  const openEdit = (c: Contact) => {
    setEditing(c);
    setForm({
      firstName: c.firstName,
      lastName: c.lastName || '',
      email: c.email || '',
      mobileNumber: c.mobileNumber,
      alternatePhone: c.alternatePhone || '',
      city: c.city || '',
      address: c.address || '',
      preferredLanguage: c.preferredLanguage || '',
      preferredFacility: c.preferredFacility || '',
      lifecycleStage: c.lifecycleStage,
      notesSummary: c.notesSummary || '',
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
        await contactsApi.update(editing.id, form);
        setToast('Contact updated');
      } else {
        await contactsApi.create(form);
        setToast('Contact created');
      }
      setDrawerOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save contact');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c: Contact) => {
    if (!window.confirm(`Delete ${c.firstName} ${c.lastName || ''}?`)) return;
    try {
      await contactsApi.remove(c.id);
      setToast('Contact deleted');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete contact');
    }
  };

  const columns: CrmColumn<Contact>[] = [
    {
      key: 'name',
      header: 'Contact / Patient',
      render: (c) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <OwnerAvatar name={`${c.firstName} ${c.lastName || ''}`} size={34} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {c.firstName} {c.lastName || ''}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {c.preferredFacility || c.city || 'Patient Contact'}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      key: 'contact',
      header: 'Phone & Email',
      render: (c) => (
        <Box>
          {c.mobileNumber && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Phone size={12} color={t.text.muted} />
              <Typography variant="caption">{c.mobileNumber}</Typography>
            </Box>
          )}
          {c.email && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Mail size={12} color={t.text.muted} />
              <Typography variant="caption" noWrap>{c.email}</Typography>
            </Box>
          )}
        </Box>
      ),
    },
    {
      key: 'lifecycle',
      header: 'Lifecycle Stage',
      render: (c) => (
        <StatusChip label={c.lifecycleStage} tone={LIFECYCLE_TONE[c.lifecycleStage] || 'neutral'} />
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (c) => <OwnerAvatar name={c.ownerUserName || undefined} size={26} showName />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: 120,
      render: (c) => (
        <Box onClick={(e) => e.stopPropagation()} sx={{ display: 'inline-flex', gap: 0.5 }}>
          <IconButton size="small" title="View 360" onClick={() => navigate(`../contacts/${c.id}`)}>
            <Eye size={16} />
          </IconButton>
          <IconButton size="small" title="Edit" onClick={() => openEdit(c)}>
            <Pencil size={16} />
          </IconButton>
          <IconButton size="small" title="Delete" color="error" onClick={() => remove(c)}>
            <Trash2 size={16} />
          </IconButton>
        </Box>
      ),
    },
  ];

  const tabs = [
    { label: 'All', value: 'ALL' },
    { label: 'Patients', value: 'PATIENT' },
    { label: 'Qualified', value: 'QUALIFIED' },
    { label: 'Leads', value: 'LEAD' },
    { label: 'Inactive', value: 'INACTIVE' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <KpiHeader
        title="Contacts"
        subtitle="Patients, end users, and converted leads"
        icon={<ContactIcon size={22} />}
        kpis={kpis}
        primaryAction={{ label: 'New Contact', icon: <Plus size={16} />, onClick: openCreate }}
      />

      <FilterToolbar
        tabs={tabs}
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

      <CrmDataGrid<Contact>
        rows={rows}
        columns={columns}
        getRowId={(c) => c.id}
        loading={loading}
        pagination={{
          page,
          rowsPerPage,
          total,
          onPageChange: setPage,
          onRowsPerPageChange: setRowsPerPage,
        }}
        onRowClick={(c) => navigate(`../contacts/${c.id}`)}
        emptyTitle="No contacts yet"
        emptyDescription="Add a patient contact or convert a qualified lead."
        emptyAction={<Button variant="contained" onClick={openCreate}>New Contact</Button>}
      />

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
          <Typography variant="h6" fontWeight={700}>
            {editing ? 'Edit Contact' : 'New Contact'}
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
              size="small"
              label="City"
              value={form.city || ''}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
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
          <Grid item xs={12}>
            <TextField
              fullWidth
              select
              size="small"
              label="Lifecycle Stage"
              value={form.lifecycleStage || 'PATIENT'}
              onChange={(e) => setForm({ ...form, lifecycleStage: e.target.value as LifecycleStage })}
            >
              {LIFECYCLE_STAGES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={2}
              label="Notes Summary"
              value={form.notesSummary || ''}
              onChange={(e) => setForm({ ...form, notesSummary: e.target.value })}
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 1.5, mt: 3, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Contact'}
          </Button>
        </Box>
      </Drawer>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
};

export default Contacts;
