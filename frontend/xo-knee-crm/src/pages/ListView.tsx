import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Typography, useTheme } from '@mui/material';
import { Search as SearchIcon, Users, Contact as ContactIcon, Building2, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { leadApi, contactApi, companyApi, dealApi, type Lead, type Contact, type Company, type Deal } from '../api/crmClient';
import { KpiHeader, FilterToolbar, SectionCard, OwnerAvatar, StatusChip, EmptyState, crmTokens } from '../components/crm';

type ResultKind = 'lead' | 'contact' | 'company' | 'deal';
interface SearchResult {
  kind: ResultKind;
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
}

const KIND_META: Record<ResultKind, { icon: React.ReactNode; label: string; path: string }> = {
  lead: { icon: <Users size={16} />, label: 'Leads', path: 'leads' },
  contact: { icon: <ContactIcon size={16} />, label: 'Contacts', path: 'contacts' },
  company: { icon: <Building2 size={16} />, label: 'Companies', path: 'companies' },
  deal: { icon: <Briefcase size={16} />, label: 'Deals', path: 'deals' },
};

/**
 * ListView → Global Search. Searches across leads, contacts, companies and
 * deals in one place (client-side match over recent records) and links to each
 * record's 360. Replaces the old placeholder.
 */
export function ListView() {
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('ALL');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    (async () => {
      setLoading(true);
      try {
        const [l, c, co, d] = await Promise.all([
          leadApi.getAll(0, 500).catch(() => ({ content: [] } as any)),
          contactApi.getAll(0, 500).catch(() => ({ content: [] } as any)),
          companyApi.getAll(0, 500).catch(() => ({ content: [] } as any)),
          dealApi.getAll(0, 500).catch(() => ({ content: [] } as any)),
        ]);
        setLeads((l as any).content || []);
        setContacts((c as any).content || []);
        setCompanies((co as any).content || []);
        setDeals((d as any).content || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load records');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const results: SearchResult[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResult[] = [];
    const match = (...parts: (string | undefined)[]) => !q || parts.some((p) => (p || '').toLowerCase().includes(q));

    if (tab === 'ALL' || tab === 'lead')
      leads.forEach((l) => {
        if (match(l.firstName, l.lastName, l.email, l.phone))
          out.push({ kind: 'lead', id: l.id, title: `${l.firstName} ${l.lastName || ''}`.trim(), subtitle: l.email || l.phone, badge: l.status });
      });
    if (tab === 'ALL' || tab === 'contact')
      contacts.forEach((c) => {
        if (match(c.firstName, c.lastName, c.email, c.phone))
          out.push({ kind: 'contact', id: c.id, title: `${c.firstName} ${c.lastName || ''}`.trim(), subtitle: c.email || c.jobTitle, badge: c.lifecycleStage });
      });
    if (tab === 'ALL' || tab === 'company')
      companies.forEach((co) => {
        if (match(co.name, co.industry, co.email))
          out.push({ kind: 'company', id: co.id, title: co.name, subtitle: co.industry || co.email, badge: co.type });
      });
    if (tab === 'ALL' || tab === 'deal')
      deals.forEach((d) => {
        if (match(d.name))
          out.push({ kind: 'deal', id: d.id, title: d.name, subtitle: d.amount ? `₹${d.amount.toLocaleString()}` : undefined, badge: d.status });
      });

    return out.slice(0, 200);
  }, [query, tab, leads, contacts, companies, deals]);

  const kpis = [
    { label: 'Leads', value: leads.length, tone: 'warning' as const, icon: <Users size={15} /> },
    { label: 'Contacts', value: contacts.length, tone: 'primary' as const, icon: <ContactIcon size={15} /> },
    { label: 'Companies', value: companies.length, tone: 'info' as const, icon: <Building2 size={15} /> },
    { label: 'Deals', value: deals.length, tone: 'success' as const, icon: <Briefcase size={15} /> },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader title="Search" subtitle="Find anything across your CRM" icon={<SearchIcon size={22} />} kpis={kpis} />

      <FilterToolbar
        search={query}
        onSearch={setQuery}
        searchPlaceholder="Search leads, contacts, companies, deals…"
        tabs={[
          { label: 'All', value: 'ALL' },
          { label: 'Leads', value: 'lead' },
          { label: 'Contacts', value: 'contact' },
          { label: 'Companies', value: 'company' },
          { label: 'Deals', value: 'deal' },
        ]}
        activeTab={tab}
        onTabChange={setTab}
      />

      <SectionCard title={`${results.length} result${results.length === 1 ? '' : 's'}`} icon={<SearchIcon size={16} />}>
        {loading ? (
          <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>Loading…</Box>
        ) : results.length === 0 ? (
          <EmptyState icon={<SearchIcon size={22} />} title="No matches" description="Try a different search term." />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {results.map((r) => {
              const meta = KIND_META[r.kind];
              return (
                <Box
                  key={`${r.kind}-${r.id}`}
                  onClick={() => navigate(`../${meta.path}/${r.id}`)}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.25, borderRadius: `${t.radius.sm}px`, cursor: 'pointer', '&:hover': { bgcolor: t.surface.hover } }}
                >
                  <Box sx={{ color: 'text.secondary', display: 'flex' }}>{meta.icon}</Box>
                  <OwnerAvatar name={r.title} size={30} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: 13.5 }} noWrap>{r.title}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }} noWrap>{meta.label.slice(0, -1)} · {r.subtitle || '—'}</Typography>
                  </Box>
                  {r.badge && <StatusChip label={r.badge} tone="neutral" dot={false} />}
                </Box>
              );
            })}
          </Box>
        )}
      </SectionCard>
    </Box>
  );
}

export default ListView;
