import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Drawer, Grid, IconButton, MenuItem, Snackbar, TextField, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  Plus, Building2, Globe, Mail, Phone, Users, DollarSign, Eye, Pencil, Trash2, X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { companyApi, type Company, type PageResponse } from '../api/crmClient';
import {
  KpiHeader, FilterToolbar, CrmDataGrid, StatusChip, OwnerAvatar, type CrmColumn, type Tone,
} from '../components/crm';

const TYPES = ['CUSTOMER', 'PROSPECT', 'PARTNER', 'REFERRER', 'INSURER', 'VENDOR'];
const TYPE_TONE: Record<string, Tone> = {
  CUSTOMER: 'success', PROSPECT: 'info', PARTNER: 'primary', REFERRER: 'secondary',
  INSURER: 'warning', VENDOR: 'neutral',
};

const emptyCompany = (): Partial<Company> => ({ name: '', industry: '', type: 'PROSPECT', website: '', phone: '', email: '' });

const fmtRevenue = (n?: number) => {
  if (!n) return '—';
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(0)}K`;
  return `₹${n}`;
};

/** Companies (Accounts) — the organizations your contacts and deals belong to. */
const Companies: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState<Company[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('ALL');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [form, setForm] = useState<Partial<Company>>(emptyCompany());
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res: PageResponse<Company> = await companyApi.getAll(page, rowsPerPage);
      setRows(res.content || []);
      setTotal(res.totalElements ?? (res.content?.length || 0));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let list = rows;
    if (tab !== 'ALL') list = list.filter((c) => (c.type || '') === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(q) ||
          (c.industry || '').toLowerCase().includes(q) ||
          (c.email || '').toLowerCase().includes(q),
      );
    }
    return list;
  }, [rows, search, tab]);

  const kpis = useMemo(() => {
    const customers = rows.filter((c) => c.type === 'CUSTOMER').length;
    const prospects = rows.filter((c) => c.type === 'PROSPECT').length;
    const revenue = rows.reduce((s, c) => s + (c.annualRevenue || 0), 0);
    return [
      { label: 'Total accounts', value: total, tone: 'primary' as Tone, icon: <Building2 size={15} /> },
      { label: 'Customers', value: customers, tone: 'success' as Tone, icon: <Users size={15} /> },
      { label: 'Prospects', value: prospects, tone: 'info' as Tone, icon: <Building2 size={15} /> },
      { label: 'Total revenue', value: fmtRevenue(revenue), tone: 'warning' as Tone, icon: <DollarSign size={15} /> },
    ];
  }, [rows, total]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCompany());
    setDrawerOpen(true);
  };
  const openEdit = (c: Company) => {
    setEditing(c);
    setForm({ ...c });
    setDrawerOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await companyApi.update(editing.id, form);
        setToast('Company updated');
      } else {
        await companyApi.create(form);
        setToast('Company created');
      }
      setDrawerOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save company');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c: Company) => {
    if (!window.confirm(`Delete ${c.name}?`)) return;
    try {
      await companyApi.remove(c.id);
      setToast('Company deleted');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete company');
    }
  };

  const bulkDelete = async (list: Company[]) => {
    if (!window.confirm(`Delete ${list.length} companies?`)) return;
    await Promise.allSettled(list.map((c) => companyApi.remove(c.id)));
    setToast(`${list.length} companies deleted`);
    await load();
  };

  const columns: CrmColumn<Company>[] = [
    {
      key: 'name',
      header: 'Company',
      sortValue: (c) => (c.name || '').toLowerCase(),
      render: (c) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 13.5 }} noWrap>{c.name}</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }} noWrap>{c.industry || '—'}</Typography>
        </Box>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      hideBelow: 900,
      render: (c) => (
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
            <Globe size={13} />
            <Typography sx={{ fontSize: 12.5 }} noWrap>{c.website || '—'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
            <Mail size={13} />
            <Typography sx={{ fontSize: 12.5 }} noWrap>{c.email || '—'}</Typography>
          </Box>
        </Box>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      width: 140,
      sortValue: (c) => c.type || '',
      render: (c) => (c.type ? <StatusChip label={c.type} tone={TYPE_TONE[c.type] || 'neutral'} /> : <Typography sx={{ color: 'text.disabled' }}>—</Typography>),
    },
    {
      key: 'revenue',
      header: 'Revenue',
      width: 120,
      align: 'right',
      hideBelow: 1100,
      sortValue: (c) => c.annualRevenue || 0,
      render: (c) => <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{fmtRevenue(c.annualRevenue)}</Typography>,
    },
    {
      key: 'owner',
      header: 'Owner',
      width: 80,
      align: 'center',
      hideBelow: 1300,
      render: (c) => <OwnerAvatar name={c.ownerUserId} size={28} />,
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader
        title="Companies"
        subtitle="Accounts across your book of business"
        icon={<Building2 size={22} />}
        kpis={kpis}
        primaryAction={{ label: 'New Company', icon: <Plus size={16} />, onClick: openCreate }}
      />

      <FilterToolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Search companies by name, industry, or email…"
        tabs={[
          { label: 'All', value: 'ALL' },
          { label: 'Customers', value: 'CUSTOMER' },
          { label: 'Prospects', value: 'PROSPECT' },
          { label: 'Partners', value: 'PARTNER' },
          { label: 'Vendors', value: 'VENDOR' },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        onSortClick={() => {}}
        onFilterClick={() => {}}
      />

      <CrmDataGrid<Company>
        rows={filtered}
        columns={columns}
        getRowId={(c) => c.id}
        loading={loading}
        onRowClick={(c) => navigate(`../companies/${c.id}`)}
        rowActions={[
          { label: 'View', icon: <Eye size={16} />, onClick: (c) => navigate(`../companies/${c.id}`) },
          { label: 'Edit', icon: <Pencil size={16} />, onClick: openEdit },
          { label: 'Delete', icon: <Trash2 size={16} />, onClick: remove, tone: 'danger' },
        ]}
        bulkActions={[{ label: 'Delete', icon: <Trash2 size={18} />, onClick: bulkDelete, tone: 'danger' }]}
        pagination={{
          page,
          rowsPerPage,
          total,
          onPageChange: setPage,
          onRowsPerPageChange: (r) => {
            setRowsPerPage(r);
            setPage(0);
          },
        }}
        emptyTitle="No companies yet"
        emptyDescription="Add your first account to organize contacts and deals."
        emptyIcon={<Building2 size={22} />}
        emptyAction={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openCreate} sx={{ textTransform: 'none' }}>
            New Company
          </Button>
        }
      />

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 20 }}>{editing ? 'Edit company' : 'New company'}</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}><X size={18} /></IconButton>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField fullWidth label="Company name" value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth label="Industry" value={form.industry || ''}
              onChange={(e) => setForm({ ...form, industry: e.target.value })} />
          </Grid>
          <Grid item xs={6}>
            <TextField select fullWidth label="Type" value={form.type || 'PROSPECT'}
              onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TYPES.map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Website" value={form.website || ''}
              onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth label="Email" type="email" value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth label="Phone" value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth type="number" label="Employees" value={form.employeeCount ?? ''}
              onChange={(e) => setForm({ ...form, employeeCount: e.target.value ? Number(e.target.value) : undefined })} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth type="number" label="Annual revenue" value={form.annualRevenue ?? ''}
              onChange={(e) => setForm({ ...form, annualRevenue: e.target.value ? Number(e.target.value) : undefined })} />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 4 }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving || !form.name} sx={{ textTransform: 'none' }}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create company'}
          </Button>
        </Box>
      </Drawer>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

export default Companies;
