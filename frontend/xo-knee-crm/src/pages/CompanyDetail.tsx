import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Box, CircularProgress, Grid, Snackbar, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Globe, Mail, Phone, Users, DollarSign, Building2, Briefcase } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  companyApi, contactApi, dealApi, noteApi, type Company, type Contact, type Deal, type Note,
} from '../api/crmClient';
import {
  RecordDetail, IdentityPanel, NotesFeed, SectionCard, StatusChip, OwnerAvatar, EmptyState,
  crmTokens, type Tone,
} from '../components/crm';

const TYPE_TONE: Record<string, Tone> = {
  CUSTOMER: 'success', PROSPECT: 'info', PARTNER: 'primary', REFERRER: 'secondary',
  INSURER: 'warning', VENDOR: 'neutral',
};

const fmtRevenue = (n?: number) => {
  if (!n) return '—';
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(0)}K`;
  return `₹${n}`;
};

/** CompanyDetail — the Record 360 for an account: contacts, deals, notes. */
const CompanyDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [company, setCompany] = useState<Company | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, contactsRes, dealsRes, n] = await Promise.all([
        companyApi.getById(id),
        contactApi.getAll(0, 200).catch(() => ({ content: [] } as any)),
        dealApi.getAll(0, 200).catch(() => ({ content: [] } as any)),
        noteApi.forEntity('COMPANY', id).catch(() => []),
      ]);
      setCompany(c);
      setContacts(((contactsRes.content as Contact[]) || []).filter((x) => x.companyId === id));
      setDeals(((dealsRes.content as Deal[]) || []).filter((x) => x.companyId === id));
      setNotes(n as Note[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load company');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const addNote = async (body: string) => {
    const n = await noteApi.create({ entityType: 'COMPANY', entityId: id, body });
    setNotes((prev) => [n, ...prev]);
  };
  const deleteNote = async (nid: string) => {
    await noteApi.remove(nid);
    setNotes((prev) => prev.filter((x) => x.id !== nid));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading company" />
      </Box>
    );
  }
  if (!company) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'Company not found'}</Alert>
        <Button onClick={() => navigate('../companies')} sx={{ mt: 2 }}>Back to companies</Button>
      </Box>
    );
  }

  const identityPanel = (
    <IdentityPanel
      name={company.name}
      subtitle={company.industry}
      status={company.type ? { label: company.type, tone: TYPE_TONE[company.type] || 'neutral' } : undefined}
      fields={[
        { icon: <Globe size={15} />, value: company.website, href: company.website ? (company.website.startsWith('http') ? company.website : `https://${company.website}`) : undefined },
        { icon: <Mail size={15} />, value: company.email, href: company.email ? `mailto:${company.email}` : undefined },
        { icon: <Phone size={15} />, value: company.phone, href: company.phone ? `tel:${company.phone}` : undefined },
        { icon: <Users size={15} />, value: company.employeeCount ? `${company.employeeCount} employees` : undefined },
        { icon: <DollarSign size={15} />, value: fmtRevenue(company.annualRevenue) },
      ]}
    />
  );

  const overviewTab = (
    <SectionCard title="Details" dense>
      <Grid container spacing={2}>
        <DetailField label="Name" value={company.name} />
        <DetailField label="Industry" value={company.industry} />
        <DetailField label="Type" value={company.type} />
        <DetailField label="Website" value={company.website} />
        <DetailField label="Email" value={company.email} />
        <DetailField label="Phone" value={company.phone} />
        <DetailField label="Employees" value={company.employeeCount ? String(company.employeeCount) : undefined} />
        <DetailField label="Annual revenue" value={fmtRevenue(company.annualRevenue)} />
      </Grid>
    </SectionCard>
  );

  const contactsTab =
    contacts.length === 0 ? (
      <EmptyState icon={<Users size={22} />} title="No contacts linked" description="Contacts assigned to this company will appear here." />
    ) : (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {contacts.map((c) => (
          <Box
            key={c.id}
            onClick={() => navigate(`../contacts/${c.id}`)}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.25, borderRadius: `${t.radius.sm}px`, border: `1px solid ${t.border}`, cursor: 'pointer', '&:hover': { bgcolor: t.surface.hover } }}
          >
            <OwnerAvatar name={`${c.firstName} ${c.lastName || ''}`} size={32} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 13.5 }} noWrap>{c.firstName} {c.lastName}</Typography>
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }} noWrap>{c.jobTitle || c.email || '—'}</Typography>
            </Box>
            <StatusChip label={c.lifecycleStage || 'LEAD'} tone="info" />
          </Box>
        ))}
      </Box>
    );

  const dealsTab =
    deals.length === 0 ? (
      <EmptyState icon={<Briefcase size={22} />} title="No deals yet" description="Deals for this company will appear here." />
    ) : (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {deals.map((d) => (
          <Box
            key={d.id}
            onClick={() => navigate(`../deals/${d.id}`)}
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, p: 1.25, borderRadius: `${t.radius.sm}px`, border: `1px solid ${t.border}`, cursor: 'pointer', '&:hover': { bgcolor: t.surface.hover } }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 13.5 }} noWrap>{d.name}</Typography>
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{d.currency || '₹'} {(d.amount ?? 0).toLocaleString()}</Typography>
            </Box>
            <StatusChip label={d.status || 'OPEN'} tone={d.status === 'WON' ? 'success' : d.status === 'LOST' ? 'error' : 'info'} />
          </Box>
        ))}
      </Box>
    );

  const rightRail = (
    <SectionCard title="Summary" icon={<Building2 size={16} />} dense>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <StatRow label="Contacts" value={String(contacts.length)} />
        <StatRow label="Deals" value={String(deals.length)} />
        <StatRow label="Open deals" value={String(deals.filter((d) => d.status === 'OPEN').length)} />
        <StatRow label="Won value" value={fmtRevenue(deals.filter((d) => d.status === 'WON').reduce((s, d) => s + (d.amount || 0), 0))} />
      </Box>
    </SectionCard>
  );

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
      <RecordDetail
        title={company.name}
        subtitle={company.type ? <StatusChip label={company.type} tone={TYPE_TONE[company.type] || 'neutral'} /> : company.industry}
        onBack={() => navigate('../companies')}
        primaryAction={company.website ? { label: 'Visit site', icon: <Globe size={16} />, onClick: () => window.open(company.website!.startsWith('http') ? company.website! : `https://${company.website}`, '_blank') } : undefined}
        secondaryAction={company.email ? { label: 'Email', icon: <Mail size={16} />, onClick: () => { window.location.href = `mailto:${company.email}`; } } : undefined}
        identityPanel={identityPanel}
        rightRail={rightRail}
        tabs={[
          { label: 'Overview', value: 'overview', content: overviewTab },
          { label: 'Contacts', value: 'contacts', count: contacts.length, content: contactsTab },
          { label: 'Deals', value: 'deals', count: deals.length, content: dealsTab },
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

const DetailField: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <Grid item xs={6}>
    <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontSize: 13.5, mt: 0.25, wordBreak: 'break-word' }}>{value || '—'}</Typography>
  </Grid>
);

const StatRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{value}</Typography>
  </Box>
);

export default CompanyDetail;
