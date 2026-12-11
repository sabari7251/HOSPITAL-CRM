import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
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
import { Plus, CheckSquare, Clock, CircleCheck, X, Calendar, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { tasksApi, type CreateCrmTaskPayload } from '../api/tasksApi';
import type { CrmTask } from '../api/leadsApi';
import { adminApi, type UserResponse } from '../api/adminApi';
import { useCrmAuth } from '../context/CrmAuthContext';
import { KpiHeader, OwnerAvatar, StatusChip, crmTokens, type Tone } from '../components/crm';

const STATUSES = ['OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED'] as const;
const STATUS_LABEL: Record<string, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
  CANCELLED: 'Cancelled',
};
const STATUS_TONE: Record<string, Tone> = {
  OPEN: 'info',
  IN_PROGRESS: 'warning',
  DONE: 'success',
  CANCELLED: 'neutral',
};
const CHANNELS = ['CALL', 'EMAIL', 'WHATSAPP', 'MEETING', 'TODO'];

const nextStatus = (s: string): string =>
  s === 'OPEN' ? 'IN_PROGRESS' : s === 'IN_PROGRESS' ? 'DONE' : s;

const emptyTask = (): CreateCrmTaskPayload => ({
  title: '',
  channel: 'CALL',
  status: 'OPEN',
  dueAt: '',
  assignedToUserId: '',
});

/** Tasks — Kanban board for standalone tasks and lead follow-ups, scoped per Service Desk member. */
const Tasks: React.FC = () => {
  const theme = useTheme();
  const t = crmTokens(theme);
  const navigate = useNavigate();
  const { user } = useCrmAuth();
  const isServiceDesk = user?.department === 'SERVICE_DESK';

  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [teamUsers, setTeamUsers] = useState<UserResponse[]>([]);
  const [memberFilter, setMemberFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<CreateCrmTaskPayload>(emptyTask());
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [taskRes, usersRes] = await Promise.all([
        tasksApi.list({
          page: 0,
          size: 200,
          assignedToUserId: !isServiceDesk && memberFilter !== 'ALL' ? memberFilter : undefined,
        }),
        !isServiceDesk ? adminApi.listUsers().catch(() => []) : Promise.resolve([]),
      ]);
      setTasks(taskRes.content || []);
      setTeamUsers(usersRes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [isServiceDesk, memberFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const userNameMap = useMemo(() => {
    const map = new Map<string, string>();
    teamUsers.forEach((u) => map.set(u.id, u.fullName || u.email));
    if (user?.id) map.set(user.id, user.fullName || user.email);
    return map;
  }, [teamUsers, user]);

  const byStatus = useMemo(() => {
    const map: Record<string, CrmTask[]> = { OPEN: [], IN_PROGRESS: [], DONE: [], CANCELLED: [] };
    tasks.forEach((tk) => {
      const key = tk.status?.toUpperCase() || 'OPEN';
      (map[key] || (map[key] = [])).push(tk);
    });
    return map;
  }, [tasks]);

  const kpis = useMemo(() => {
    const overdue = tasks.filter(
      (tk) => tk.dueAt && tk.status !== 'DONE' && tk.status !== 'CANCELLED' && new Date(tk.dueAt) < new Date()
    ).length;
    return [
      { label: 'Open', value: byStatus.OPEN.length, tone: 'info' as Tone, icon: <CheckSquare size={15} /> },
      { label: 'In progress', value: byStatus.IN_PROGRESS.length, tone: 'warning' as Tone, icon: <Clock size={15} /> },
      { label: 'Done', value: byStatus.DONE.length, tone: 'success' as Tone, icon: <CircleCheck size={15} /> },
      { label: 'Overdue', value: overdue, tone: 'error' as Tone, icon: <Calendar size={15} /> },
    ];
  }, [tasks, byStatus]);

  const advance = async (tk: CrmTask) => {
    const next = nextStatus(tk.status);
    if (next === tk.status) return;
    try {
      const updated = await tasksApi.updateStatus(tk.id, next);
      setTasks((prev) => prev.map((x) => (x.id === tk.id ? updated : x)));
      setToast(`Task moved to ${STATUS_LABEL[next] || next}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task');
    }
  };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const payload: CreateCrmTaskPayload = {
        title: form.title.trim(),
        channel: form.channel || 'CALL',
        status: form.status || 'OPEN',
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : undefined,
        assignedToUserId: form.assignedToUserId || undefined,
      };
      const created = await tasksApi.create(payload);
      setTasks((prev) => [created, ...prev]);
      setDrawerOpen(false);
      setForm(emptyTask());
      setToast('Task created');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading tasks" />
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
        title="Tasks"
        subtitle={
          isServiceDesk
            ? 'Your assigned tasks and lead follow-ups'
            : 'All team tasks and lead follow-ups, by status'
        }
        icon={<CheckSquare size={22} />}
        kpis={kpis}
        primaryAction={{
          label: 'New Task',
          icon: <Plus size={16} />,
          onClick: () => {
            setForm(emptyTask());
            setDrawerOpen(true);
          },
        }}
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

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 2,
          pb: 2,
          alignItems: 'start',
        }}
      >
        {STATUSES.map((status) => {
          const col = byStatus[status] || [];
          return (
            <Box
              key={status}
              sx={{
                minWidth: 0,
                borderRadius: `${t.radius.lg}px`,
                border: `1px solid ${t.border}`,
                bgcolor: t.surface.sunken,
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '74vh',
              }}
            >
              <Box
                sx={{
                  p: 1.75,
                  borderBottom: `1px solid ${t.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <StatusChip label={STATUS_LABEL[status]} tone={STATUS_TONE[status]} />
                <Box
                  sx={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    px: 0.9,
                    borderRadius: 999,
                    bgcolor: t.surface.raised,
                    border: `1px solid ${t.border}`,
                    color: 'text.secondary',
                  }}
                >
                  {col.length}
                </Box>
              </Box>
              <Box sx={{ p: 1.25, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
                {col.map((tk) => {
                  const overdue =
                    tk.dueAt && tk.status !== 'DONE' && tk.status !== 'CANCELLED' && new Date(tk.dueAt) < new Date();
                  const assigneeLabel = tk.assignedToUserId
                    ? userNameMap.get(tk.assignedToUserId) || tk.assignedToUserId
                    : 'Unassigned';
                  const canLink = tk.entityType === 'LEAD' || tk.entityType === 'CONTACT';
                  return (
                    <Box
                      key={tk.id}
                      sx={{
                        p: 1.5,
                        borderRadius: `${t.radius.md}px`,
                        bgcolor: 'background.paper',
                        border: `1px solid ${t.border}`,
                        boxShadow: t.shadow.card,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: 13.5, minWidth: 0 }}>{tk.title}</Typography>
                        {tk.channel && <Chip label={tk.channel} size="small" variant="outlined" />}
                      </Box>
                      {canLink && (
                        <Chip
                          label={`View ${tk.entityType === 'LEAD' ? 'Lead' : 'Contact'}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                          onClick={() =>
                            navigate(tk.entityType === 'LEAD' ? `../leads/${tk.entityId}` : `../contacts/${tk.entityId}`)
                          }
                          sx={{ mt: 0.75, cursor: 'pointer' }}
                        />
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <OwnerAvatar name={assigneeLabel} size={24} />
                          <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 110 }}>
                            {assigneeLabel}
                          </Typography>
                          {tk.dueAt && (
                            <Typography
                              sx={{
                                fontSize: 11.5,
                                color: overdue ? 'error.main' : 'text.secondary',
                                fontWeight: overdue ? 700 : 500,
                              }}
                            >
                              {new Date(tk.dueAt).toLocaleDateString()}
                            </Typography>
                          )}
                        </Box>
                        {status !== 'DONE' && status !== 'CANCELLED' && (
                          <IconButton
                            size="small"
                            onClick={() => advance(tk)}
                            title={`Move to ${STATUS_LABEL[nextStatus(tk.status)]}`}
                          >
                            <ArrowRight size={16} />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                  );
                })}
                {col.length === 0 && (
                  <Box sx={{ py: 3, textAlign: 'center', color: 'text.disabled', fontSize: 12.5 }}>No tasks</Box>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, p: 3 } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 20 }}>New task</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}>
            <X size={18} />
          </IconButton>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              select
              fullWidth
              label="Channel"
              value={form.channel || 'CALL'}
              onChange={(e) => setForm({ ...form, channel: e.target.value })}
            >
              {CHANNELS.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              type="datetime-local"
              label="Due"
              InputLabelProps={{ shrink: true }}
              value={form.dueAt ? form.dueAt.slice(0, 16) : ''}
              onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
            />
          </Grid>
          {!isServiceDesk && teamUsers.length > 0 && (
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Assign to Team Member"
                value={form.assignedToUserId || ''}
                onChange={(e) => setForm({ ...form, assignedToUserId: e.target.value })}
              >
                <MenuItem value="">Assign to me</MenuItem>
                {teamUsers.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.fullName || u.email} ({u.department})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          )}
        </Grid>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 4 }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={save} disabled={saving || !form.title.trim()} sx={{ textTransform: 'none' }}>
            {saving ? 'Saving…' : 'Create task'}
          </Button>
        </Box>
      </Drawer>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

export default Tasks;
