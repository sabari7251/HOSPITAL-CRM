import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Snackbar, useTheme } from '@mui/material';
import { Activity as ActivityIcon, Phone, Mail, MessageCircle, Smile } from 'lucide-react';
import { activityApi } from '../api/crmClient';
import {
  KpiHeader, FilterToolbar, Timeline, SectionCard, crmTokens, type TimelineEvent, type Tone,
} from '../components/crm';

type Filter = 'ALL' | 'CALL' | 'EMAIL' | 'WHATSAPP' | 'POSITIVE';

const asArray = (res: any): any[] => (res?.content as any[]) || (Array.isArray(res) ? res : []);

/**
 * Activities — a unified activity feed (calls, emails, WhatsApp, meetings) with
 * sentiment. The backend has no single "all activities" endpoint, so we merge
 * the channel feeds; a filter switches to a single channel/sentiment feed.
 */
const Activities: React.FC = () => {
  const theme = useTheme();
  const t = crmTokens(theme);

  const [items, setItems] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (filter === 'ALL') {
        const [calls, emails, wa, s] = await Promise.all([
          activityApi.getCalls(0, 50).catch(() => ({ content: [] })),
          activityApi.getEmails(0, 50).catch(() => ({ content: [] })),
          activityApi.getWhatsApp(0, 50).catch(() => ({ content: [] })),
          activityApi.getStats(30).catch(() => ({})),
        ]);
        const merged = [...asArray(calls), ...asArray(emails), ...asArray(wa)];
        setItems(merged);
        setStats(s || {});
      } else {
        const res =
          filter === 'CALL' ? await activityApi.getCalls(0, 100)
          : filter === 'EMAIL' ? await activityApi.getEmails(0, 100)
          : filter === 'WHATSAPP' ? await activityApi.getWhatsApp(0, 100)
          : await activityApi.getPositiveSentiment(0, 100);
        setItems(asArray(res));
        const s = await activityApi.getStats(30).catch(() => ({}));
        setStats(s || {});
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load activities');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const events: TimelineEvent[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((a) => {
        if (!q) return true;
        return (
          (a.subject || '').toLowerCase().includes(q) ||
          (a.description || '').toLowerCase().includes(q) ||
          (a.outcome || '').toLowerCase().includes(q)
        );
      })
      .map((a) => {
        const sentimentTone: Tone | undefined =
          a.sentiment === 'POSITIVE' ? 'success' : a.sentiment === 'NEGATIVE' ? 'error' : undefined;
        return {
          id: a.id,
          type: (a.type || 'NOTE') as TimelineEvent['type'],
          title: a.subject || a.type || 'Activity',
          description: [a.description, a.outcome, a.sentiment ? `Sentiment: ${a.sentiment}` : null]
            .filter(Boolean)
            .join(' · '),
          actor: a.createdBy,
          timestamp: a.createdAt || a.activityDate,
          tone: sentimentTone,
        } as TimelineEvent;
      })
      .sort((x, y) => (y.timestamp || '').localeCompare(x.timestamp || ''));
  }, [items, search]);

  const kpis = useMemo(
    () => [
      { label: 'Calls (30d)', value: stats.callCount ?? 0, tone: 'info' as Tone, icon: <Phone size={15} /> },
      { label: 'Emails (30d)', value: stats.emailCount ?? 0, tone: 'primary' as Tone, icon: <Mail size={15} /> },
      { label: 'WhatsApp (30d)', value: stats.whatsappCount ?? 0, tone: 'success' as Tone, icon: <MessageCircle size={15} /> },
      { label: 'Total (30d)', value: stats.totalCount ?? (stats.callCount || 0) + (stats.emailCount || 0) + (stats.whatsappCount || 0), tone: 'warning' as Tone, icon: <Smile size={15} /> },
    ],
    [stats],
  );

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader title="Activities" subtitle="Every touchpoint across your customers" icon={<ActivityIcon size={22} />} kpis={kpis} />

      <FilterToolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Search activities…"
        tabs={[
          { label: 'All', value: 'ALL' },
          { label: 'Calls', value: 'CALL' },
          { label: 'Emails', value: 'EMAIL' },
          { label: 'WhatsApp', value: 'WHATSAPP' },
          { label: 'Positive', value: 'POSITIVE' },
        ]}
        activeTab={filter}
        onTabChange={(v) => setFilter(v as Filter)}
      />

      <SectionCard title="Activity feed" icon={<ActivityIcon size={16} />}>
        {loading ? (
          <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>Loading…</Box>
        ) : (
          <Timeline events={events} emptyText="No activities recorded yet" />
        )}
      </SectionCard>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

export default Activities;
