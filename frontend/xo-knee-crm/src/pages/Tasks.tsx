import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, Drawer, Grid, IconButton, MenuItem, Snackbar, TextField, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Plus, CheckSquare, Clock, CircleCheck, X, Calendar, ArrowRight } from 'lucide-react';
import { taskApi, type Task, type PageResponse } from '../api/crmClient';
import { KpiHeader, OwnerAvatar, StatusChip, crmTokens, type Tone } from '../components/crm';

const STATUSES: Task['status'][] = ['OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED'];
const STATUS_LABEL: Record<string, string> = { OPEN: 'Open', IN_PROGRESS: 'In progress', DONE: 'Done', CANCELLED: 'Cancelled' };
const STATUS_TONE: Record<string, Tone> = { OPEN: 'info', IN_PROGRESS: 'warning', DONE: 'success', CANCELLED: 'neutral' };
const PRIORITY_TONE: Record<string, Tone> = { LOW: 'neutral', MEDIUM: 'info', HIGH: 'warning', URGENT: 'error' };
const TYPES = ['TODO', 'CALL', 'EMAIL', 'FOLLOW_UP', 'MEETING'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const nextStatus = (s: Task['status']): Task['status'] =>
  s === 'OPEN' ? 'IN_PROGRESS' : s === 'IN_PROGRESS' ? 'DONE' : s;

const emptyTask = (): Partial<Task> => ({ title: '', type: 'TODO', status: 'OPEN', priority: 'MEDIUM' });

/** Tasks — global task board grouped by status (kanban), Zoho-grade. */
const Tasks: React.FC = () => {
  const theme = useTheme();
  const t = crmTokens(theme);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<Partial<Task>>(emptyTask());
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res: PageResponse<Task> = await taskApi.getAll(0, 200);
      setTasks(res.content || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const byStatus = useMemo(() => {
    const map: Record<string, Task[]> = { OPEN: [], IN_PROGRESS: [], DONE: [], CANCELLED: [] };
    tasks.forEach((tk) => {
      (map[tk.status] || (map[tk.status] = [])).push(tk);
    });
    return map;
  }, [tasks]);

  const kpis = useMemo(() => {
    const overdue = tasks.filter((tk) => tk.dueAt && tk.status !== 'DONE' && new Date(tk.dueAt) < new Date()).length;
    return [
      { label: 'Open', value: byStatus.OPEN.length, tone: 'info' as Tone, icon: <CheckSquare size={15} /> },
      { label: 'In progress', value: byStatus.IN_PROGRESS.length, tone: 'warning' as Tone, icon: <Clock size={15} /> },
      { label: 'Done', value: byStatus.DONE.length, tone: 'success' as Tone, icon: <CircleCheck size={15} /> },
      { label: 'Overdue', value: overdue, tone: 'error' as Tone, icon: <Calendar size={15} /> },
    ];
  }, [tasks, byStatus]);

  const advance = async (tk: Task) => {
    const next = nextStatus(tk.status);
    if (next === tk.status) return;
    try {
      const updated = await taskApi.update(tk.id, { status: next });
      setTasks((prev) => prev.map((x) => (x.id === tk.id ? updated : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task');
    }
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const created = await taskApi.create(form);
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
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader
        title="Tasks"
        subtitle="Everything on your plate, by status"
        icon={<CheckSquare size={22} />}
        kpis={kpis}
        primaryAction={{ label: 'New Task', icon: <Plus size={16} />, onClick: () => { setForm(emptyTask()); setDrawerOpen(true); } }}
      />

      <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2, alignItems: 'flex-start' }}>
        {STATUSES.map((status) => {
          const col = byStatus[status] || [];
          return (
            <Box
              key={status}
              sx={{
                minWidth: 300, width: 300,
                borderRadius: `${t.radius.lg}px`,
                border: `1px solid ${t.border}`,
                bgcolor: t.surface.sunken,
                display: 'flex', flexDirection: 'column', maxHeight: '74vh',
              }}
            >
              <Box sx={{ p: 1.75, borderBottom: `1px solid ${t.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <StatusChip label={STATUS_LABEL[status]} tone={STATUS_TONE[status]} />
                <Box sx={{ fontSize: 11.5, fontWeight: 700, px: 0.9, borderRadius: 999, bgcolor: t.surface.raised, border: `1px solid ${t.border}`, color: 'text.secondary' }}>
                  {col.length}
                </Box>
              </Box>
              <Box sx={{ p: 1.25, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
                {col.map((tk) => {
                  const overdue = tk.dueAt && tk.status !== 'DONE' && new Date(tk.dueAt) < new Date();
                  return (
                    <Box
                      key={tk.id}
                      sx={{
                        p: 1.5, borderRadius: `${t.radius.md}px`, bgcolor: 'background.paper',
                        border: `1px solid ${t.border}`, boxShadow: t.shadow.card,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: 13.5, minWidth: 0 }}>{tk.title}</Typography>
                        {tk.priority && <StatusChip label={tk.priority} tone={PRIORITY_TONE[tk.priority] || 'neutral'} dot={false} />}
                      </Box>
                      {tk.description && (
                        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>{tk.description}</Typography>
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <OwnerAvatar name={tk.assigneeUserId} size={24} />
                          {tk.dueAt && (
                            <Typography sx={{ fontSize: 11.5, color: overdue ? 'error.main' : 'text.secondary', fontWeight: overdue ? 700 : 500 }}>
                              {new Date(tk.dueAt).toLocaleDateString()}
                            </Typography>
                          )}
                        </Box>
                        {status !== 'DONE' && status !== 'CANCELLED' && (
                          <IconButton size="small" onClick={() => advance(tk)} title={`Move to ${STATUS_LABEL[nextStatus(tk.status)]}`}>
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

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, p: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 20 }}>New task</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}><X size={18} /></IconButton>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField fullWidth label="Title" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline minRows={2} label="Description" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Grid>
          <Grid item xs={6}>
            <TextField select fullWidth label="Type" value={form.type || 'TODO'} onChange={(e) => setForm({ ...form, type: e.target.value as Task['type'] })}>
              {TYPES.map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField select fullWidth label="Priority" value={form.priority || 'MEDIUM'} onChange={(e) => setForm({ ...form, priority: e.target.value as Task['priority'] })}>
              {PRIORITIES.map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth type="datetime-local" label="Due" InputLabelProps={{ shrink: true }}
              value={form.dueAt ? form.dueAt.slice(0, 16) : ''} onChange={(e) => setForm({ ...form, dueAt: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Assignee user ID" value={form.assigneeUserId || ''} onChange={(e) => setForm({ ...form, assigneeUserId: e.target.value })} />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 4 }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving || !form.title} sx={{ textTransform: 'none' }}>
            {saving ? 'Saving…' : 'Create task'}
          </Button>
        </Box>
      </Drawer>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

export default Tasks;
