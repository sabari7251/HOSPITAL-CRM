import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, MenuItem, Snackbar, TextField } from '@mui/material';
import { Activity as ActivityIcon, Phone, Mail, MessageCircle, CheckCircle2 } from 'lucide-react';
import { activitiesApi, type ActivityItem } from '../api/activitiesApi';
import { adminApi, type UserResponse } from '../api/adminApi';
import { useCrmAuth } from '../context/CrmAuthContext';
import {
  KpiHeader,
  FilterToolbar,
  Timeline,
  SectionCard,
  type TimelineEvent,
  type Tone,
} from '../components/crm';

type Filter = 'ALL' | 'CALL' | 'EMAIL' | 'WHATSAPP' | 'NOTE' | 'STAGE_CHANGE' | 'TASK_DONE';

/**
 * Activities — unified activity feed (calls, emails, WhatsApp, stage transitions, completed follow-ups)
 * scoped per Service Desk member, with a team-member filter for Admins and Managers.
 */
const Activities: React.FC = () => {
  const { user } = useCrmAuth();
  const isServiceDesk = user?.department === 'SERVICE_DESK';

  const [items, setItems] = useState<ActivityItem[]>([]);
  const [teamUsers, setTeamUsers] = useState<UserResponse[]>([]);
  const [memberFilter, setMemberFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [activityList, usersRes] = await Promise.all([
        activitiesApi.list({
          type: filter,
          userId: !isServiceDesk && memberFilter !== 'ALL' ? memberFilter : undefined,
          limit: 150,
        }),
        !isServiceDesk ? adminApi.listUsers().catch(() => []) : Promise.resolve([]),
      ]);
      setItems(activityList || []);
      setTeamUsers(usersRes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load activities');
    } finally {
      setLoading(false);
    }
  }, [filter, isServiceDesk, memberFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const events: TimelineEvent[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((a) => {
        if (!q) return true;
        return (
          (a.title || '').toLowerCase().includes(q) ||
          (a.description || '').toLowerCase().includes(q) ||
          (a.entityName || '').toLowerCase().includes(q) ||
          (a.actorName || '').toLowerCase().includes(q)
        );
      })
      .map((a) => {
        const tone: Tone | undefined =
          a.type === 'TASK_DONE' ? 'success' : a.type === 'STAGE_CHANGE' ? 'info' : undefined;
        const timelineType: TimelineEvent['type'] =
          a.type === 'CALL' || a.type === 'EMAIL' || a.type === 'WHATSAPP'
            ? a.type
            : a.type === 'STAGE_CHANGE'
            ? 'STAGE'
            : a.type === 'TASK_DONE'
            ? 'TASK'
            : 'NOTE';
        const entityLabel = a.entityName ? `${a.entityType === 'CONTACT' ? 'Contact' : 'Lead'}: ${a.entityName}` : '';
        return {
          id: a.id,
          type: timelineType,
          title: entityLabel ? `${a.title || a.type || 'Activity'} — ${entityLabel}` : a.title || a.type || 'Activity',
          description: a.description || undefined,
          actor: a.actorName || undefined,
          timestamp: a.createdAt,
          tone,
        } as TimelineEvent;
      });
  }, [items, search]);

  const kpis = useMemo(() => {
    const calls = items.filter((i) => i.type === 'CALL').length;
    const emailsAndWa = items.filter((i) => i.type === 'EMAIL' || i.type === 'WHATSAPP').length;
    const stageOrTasks = items.filter((i) => i.type === 'STAGE_CHANGE' || i.type === 'TASK_DONE').length;
    return [
      { label: 'Calls', value: calls, tone: 'info' as Tone, icon: <Phone size={15} /> },
      { label: 'Emails & WhatsApp', value: emailsAndWa, tone: 'primary' as Tone, icon: <Mail size={15} /> },
      { label: 'Stages & Tasks', value: stageOrTasks, tone: 'success' as Tone, icon: <CheckCircle2 size={15} /> },
      { label: 'Total', value: items.length, tone: 'warning' as Tone, icon: <MessageCircle size={15} /> },
    ];
  }, [items]);

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <KpiHeader
        title="Activities"
        subtitle={
          isServiceDesk
            ? 'Your logged calls, messages, stage changes, and completed tasks'
            : 'Every touchpoint across your team and customers'
        }
        icon={<ActivityIcon size={22} />}
        kpis={kpis}
      />

      {!isServiceDesk && teamUsers.length > 0 && (
        <Box sx={{ mb: 2, maxWidth: 280 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Filter by Team Member"
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
          >
            <MenuItem value="ALL">All Team Members</MenuItem>
            {teamUsers.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.fullName || u.email} ({u.department})
              </MenuItem>
            ))}
          </TextField>
        </Box>
      )}

      <FilterToolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Search activities…"
        tabs={[
          { label: 'All', value: 'ALL' },
          { label: 'Calls', value: 'CALL' },
          { label: 'Emails', value: 'EMAIL' },
          { label: 'WhatsApp', value: 'WHATSAPP' },
          { label: 'Notes', value: 'NOTE' },
          { label: 'Stage Changes', value: 'STAGE_CHANGE' },
          { label: 'Completed Tasks', value: 'TASK_DONE' },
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
