import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Box, CircularProgress, Grid, Snackbar, TextField, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  DollarSign, Building2, User, Calendar, TrendingUp, Trophy, XCircle, CheckCircle,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  dealApi, pipelineApi, noteApi, taskApi, type Deal, type Stage, type Note, type Task,
} from '../api/crmClient';
import {
  RecordDetail, IdentityPanel, NotesFeed, SectionCard, StatusChip, EmptyState, crmTokens, type Tone,
} from '../components/crm';

const HEALTH_TONE: Record<string, Tone> = { GREEN: 'success', AMBER: 'warning', RED: 'error' };
const STATUS_TONE: Record<string, Tone> = { OPEN: 'info', WON: 'success', LOST: 'error' };

const inr = (n?: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

/** DealDetail — Record 360 for a deal: stage pipeline, details, notes, tasks. */
const DealDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [deal, setDeal] = useState<Deal | null>(null);
  const [stages, setStages] = useState<Stage[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await dealApi.getById(id);
      const [stg, n, tk] = await Promise.all([
        d.pipelineId ? pipelineApi.getStages(d.pipelineId).catch(() => []) : Promise.resolve([]),
        noteApi.forEntity('DEAL', id).catch(() => []),
        taskApi.forEntity('DEAL', id).catch(() => []),
      ]);
      setDeal(d);
      setStages([...(stg as Stage[])].sort((a, b) => a.displayOrder - b.displayOrder));
      setNotes(n as Note[]);
      setTasks(tk as Task[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load deal');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const moveStage = async (stageId: string) => {
    if (!deal || deal.stageId === stageId) return;
    setBusy(true);
    try {
      const updated = await dealApi.moveStage(deal.id, stageId);
      setDeal(updated);
      setToast('Stage updated');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to move stage');
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (status: 'WON' | 'LOST' | 'OPEN') => {
    if (!deal) return;
    setBusy(true);
    try {
      const updated = await dealApi.update(deal.id, { status });
      setDeal(updated);
      setToast(`Deal marked ${status}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update deal');
    } finally {
      setBusy(false);
    }
  };

  const addNote = async (body: string) => {
    const n = await noteApi.create({ entityType: 'DEAL', entityId: id, body });
    setNotes((prev) => [n, ...prev]);
  };
  const deleteNote = async (nid: string) => {
    await noteApi.remove(nid);
    setNotes((prev) => prev.filter((x) => x.id !== nid));
  };
  const addTask = async () => {
    if (!taskTitle.trim()) return;
    const tk = await taskApi.create({ title: taskTitle.trim(), entityType: 'DEAL', entityId: id });
    setTasks((prev) => [...prev, tk]);
    setTaskTitle('');
  };
  const toggleTask = async (task: Task) => {
    const next = task.status === 'DONE' ? 'OPEN' : 'DONE';
    const updated = await taskApi.update(task.id, { status: next });
    setTasks((prev) => prev.map((x) => (x.id === task.id ? updated : x)));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading deal" />
      </Box>
    );
  }
  if (!deal) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'Deal not found'}</Alert>
        <Button onClick={() => navigate('../deals')} sx={{ mt: 2 }}>Back to deals</Button>
      </Box>
    );
  }

  const currentStage = stages.find((s) => s.id === deal.stageId);

  const identityPanel = (
    <IdentityPanel
      name={deal.name}
      subtitle={inr(deal.amount)}
      status={{ label: deal.status || 'OPEN', tone: STATUS_TONE[deal.status || 'OPEN'] }}
      fields={[
        { icon: <DollarSign size={15} />, value: inr(deal.amount) },
        { icon: <TrendingUp size={15} />, value: currentStage ? `${currentStage.name} · ${currentStage.probability}%` : deal.stageId },
        { icon: <Calendar size={15} />, value: deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString() : 'No close date' },
        { icon: <Building2 size={15} />, value: deal.companyId ? `Company #${deal.companyId}` : undefined },
        { icon: <User size={15} />, value: deal.ownerUserId ? `Owner: ${deal.ownerUserId}` : 'Unassigned' },
      ]}
      blocks={deal.health ? [{ title: 'Health', content: <StatusChip label={deal.health} tone={HEALTH_TONE[deal.health] || 'neutral'} /> }] : undefined}
    />
  );

  const overviewTab = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <SectionCard title="Pipeline stage" dense>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          {stages.map((s) => {
            const active = s.id === deal.stageId;
            return (
              <Box
                key={s.id}
                onClick={() => moveStage(s.id)}
                sx={{
                  flex: 1,
                  minWidth: 90,
                  cursor: 'pointer',
                  px: 1.25,
                  py: 1,
                  borderRadius: `${t.radius.sm}px`,
                  border: `1px solid ${t.border}`,
                  bgcolor: active ? theme.palette.primary.main : 'transparent',
                  color: active ? '#fff' : 'text.primary',
                  textAlign: 'center',
                  fontSize: 12,
                  fontWeight: 600,
                  transition: `all ${t.motion.fast}`,
                }}
              >
                {s.name}
                <Typography sx={{ fontSize: 10, opacity: 0.75 }}>{s.probability}%</Typography>
              </Box>
            );
          })}
        </Box>
      </SectionCard>
      <SectionCard title="Details" dense>
        <Grid container spacing={2}>
          <DetailField label="Deal name" value={deal.name} />
          <DetailField label="Amount" value={inr(deal.amount)} />
          <DetailField label="Currency" value={deal.currency} />
          <DetailField label="Status" value={deal.status} />
          <DetailField label="Probability" value={deal.probability != null ? `${deal.probability}%` : currentStage ? `${currentStage.probability}%` : undefined} />
          <DetailField label="Health" value={deal.health} />
          <DetailField label="Expected close" value={deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString() : undefined} />
          <DetailField label="Created" value={deal.createdAt ? new Date(deal.createdAt).toLocaleString() : undefined} />
        </Grid>
      </SectionCard>
    </Box>
  );

  const tasksTab = (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField size="small" fullWidth placeholder="Add a task…" value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTask()} />
        <Button variant="contained" onClick={addTask} disabled={!taskTitle.trim()} sx={{ textTransform: 'none' }}>Add</Button>
      </Box>
      {tasks.length === 0 ? (
        <EmptyState icon={<CheckCircle size={22} />} title="No tasks yet" />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {tasks.map((task) => (
            <Box key={task.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.25, borderRadius: `${t.radius.sm}px`, border: `1px solid ${t.border}` }}>
              <Button size="small" onClick={() => toggleTask(task)}
                sx={{ textTransform: 'none', textDecoration: task.status === 'DONE' ? 'line-through' : 'none', color: 'text.primary' }}>
                {task.title}
              </Button>
              <StatusChip label={task.status} tone={task.status === 'DONE' ? 'success' : 'neutral'} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  const rightRail = (
    <SectionCard title="Deal health" icon={<TrendingUp size={16} />} dense>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <StatRow label="Amount" value={inr(deal.amount)} />
        <StatRow label="Stage" value={currentStage?.name || '—'} />
        <StatRow label="Probability" value={currentStage ? `${currentStage.probability}%` : '—'} />
        <StatRow label="Open tasks" value={String(tasks.filter((x) => x.status !== 'DONE').length)} />
      </Box>
    </SectionCard>
  );

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
      <RecordDetail
        title={deal.name}
        subtitle={<Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 700 }}>{inr(deal.amount)}</Typography>
          <StatusChip label={deal.status || 'OPEN'} tone={STATUS_TONE[deal.status || 'OPEN']} />
        </Box>}
        onBack={() => navigate('../deals')}
        primaryAction={deal.status !== 'WON' ? { label: busy ? 'Working…' : 'Mark Won', icon: <Trophy size={16} />, onClick: () => setStatus('WON') } : undefined}
        secondaryAction={deal.status !== 'LOST' ? { label: 'Mark Lost', icon: <XCircle size={16} />, onClick: () => setStatus('LOST') } : { label: 'Reopen', icon: <TrendingUp size={16} />, onClick: () => setStatus('OPEN') }}
        identityPanel={identityPanel}
        rightRail={rightRail}
        tabs={[
          { label: 'Overview', value: 'overview', content: overviewTab },
          { label: 'Notes', value: 'notes', count: notes.length, content: (
            <NotesFeed
              notes={notes.map((n) => ({ id: n.id, body: n.body, author: (n as any).createdBy, timestamp: n.createdAt }))}
              onAdd={addNote}
              onDelete={deleteNote}
            />
          ) },
          { label: 'Tasks', value: 'tasks', count: tasks.length, content: tasksTab },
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

export default DealDetail;
