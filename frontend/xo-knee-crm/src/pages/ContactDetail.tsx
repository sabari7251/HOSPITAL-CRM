import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  IconButton,
  Snackbar,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  ArrowRightLeft,
  CheckCircle,
  Mail,
  MapPin,
  Phone,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  contactsApi,
  type Contact,
  type LifecycleStage,
} from '../api/contactsApi';
import type { CrmNote, CrmTask } from '../api/leadsApi';
import {
  EmptyState,
  IdentityPanel,
  NotesFeed,
  RecordDetail,
  SectionCard,
  StatusChip,
  crmTokens,
  type Tone,
} from '../components/crm';

const LIFECYCLE_STAGES: LifecycleStage[] = ['LEAD', 'QUALIFIED', 'PATIENT', 'INACTIVE'];

const LIFECYCLE_TONE: Record<LifecycleStage, Tone> = {
  LEAD: 'info',
  QUALIFIED: 'warning',
  PATIENT: 'success',
  INACTIVE: 'neutral',
};

const ContactDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [contact, setContact] = useState<Contact | null>(null);
  const [notes, setNotes] = useState<CrmNote[]>([]);
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, n, tk] = await Promise.all([
        contactsApi.getById(id),
        contactsApi.listNotes(id).catch(() => []),
        contactsApi.listTasks(id).catch(() => []),
      ]);
      setContact(c);
      setNotes(n);
      setTasks(tk);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load contact');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const addNote = async (body: string) => {
    const n = await contactsApi.addNote(id, { body, channel: 'INTERNAL' });
    setNotes((prev) => [n, ...prev]);
  };

  const deleteNote = async (nid: string) => {
    await contactsApi.deleteNote(id, nid);
    setNotes((prev) => prev.filter((x) => x.id !== nid));
  };

  const addTask = async () => {
    if (!taskTitle.trim()) return;
    const tk = await contactsApi.addTask(id, { title: taskTitle.trim(), channel: 'CALL' });
    setTasks((prev) => [tk, ...prev]);
    setTaskTitle('');
  };

  const toggleTask = async (task: CrmTask) => {
    const next = task.status === 'DONE' ? 'OPEN' : 'DONE';
    const updated = await contactsApi.updateTaskStatus(id, task.id, next);
    setTasks((prev) => prev.map((x) => (x.id === task.id ? updated : x)));
  };

  const deleteTask = async (taskId: string) => {
    await contactsApi.deleteTask(id, taskId);
    setTasks((prev) => prev.filter((x) => x.id !== taskId));
  };

  const setLifecycle = async (stage: LifecycleStage) => {
    if (!contact) return;
    try {
      const updated = await contactsApi.updateLifecycle(contact.id, stage);
      setContact(updated);
      setToast(`Lifecycle stage updated to ${stage}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update lifecycle');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading contact" />
      </Box>
    );
  }

  if (!contact) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'Contact not found'}</Alert>
        <Button onClick={() => navigate('../contacts')} sx={{ mt: 2 }}>
          Back to contacts
        </Button>
      </Box>
    );
  }

  const fullName = `${contact.firstName} ${contact.lastName || ''}`.trim();

  const identityPanel = (
    <IdentityPanel
      name={fullName}
      subtitle={contact.preferredFacility || contact.city || 'Patient Contact'}
      status={{ label: contact.lifecycleStage, tone: LIFECYCLE_TONE[contact.lifecycleStage] || 'neutral' }}
      fields={[
        { icon: <Phone size={15} />, value: contact.mobileNumber, href: `tel:${contact.mobileNumber}` },
        { icon: <Mail size={15} />, value: contact.email || undefined, href: contact.email ? `mailto:${contact.email}` : undefined },
        { icon: <MapPin size={15} />, value: [contact.city, contact.preferredFacility].filter(Boolean).join(' · ') || undefined },
        { icon: <UserCheck size={15} />, value: contact.ownerUserName ? `Owner: ${contact.ownerUserName}` : 'Unassigned' },
      ]}
    />
  );

  const overviewTab = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <SectionCard title="Lifecycle Stage" dense>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {LIFECYCLE_STAGES.map((s) => (
            <Box
              key={s}
              onClick={() => setLifecycle(s)}
              sx={{
                px: 1.5,
                py: 0.75,
                borderRadius: `${t.radius.sm}px`,
                cursor: 'pointer',
                border: `1px solid ${t.border}`,
                bgcolor: contact.lifecycleStage === s ? theme.palette.primary.main : 'transparent',
                color: contact.lifecycleStage === s ? '#fff' : 'text.primary',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              {s}
            </Box>
          ))}
        </Box>
      </SectionCard>

      <SectionCard title="Patient / Contact Details" dense>
        <Grid container spacing={2}>
          <DetailField label="First Name" value={contact.firstName} />
          <DetailField label="Last Name" value={contact.lastName || undefined} />
          <DetailField label="Mobile" value={contact.mobileNumber} />
          <DetailField label="Email" value={contact.email || undefined} />
          <DetailField label="City" value={contact.city || undefined} />
          <DetailField label="Preferred Facility" value={contact.preferredFacility || undefined} />
          <DetailField label="Preferred Language" value={contact.preferredLanguage || undefined} />
          <DetailField label="Created" value={new Date(contact.createdAt).toLocaleString()} />
        </Grid>
      </SectionCard>
    </Box>
  );

  const tasksTab = (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Add a follow-up task..."
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
        />
        <Button variant="contained" onClick={addTask} disabled={!taskTitle.trim()}>
          Add
        </Button>
      </Box>
      {tasks.length === 0 ? (
        <EmptyState icon={<CheckCircle size={22} />} title="No tasks yet" />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {tasks.map((task) => (
            <Box
              key={task.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1.25,
                borderRadius: `${t.radius.sm}px`,
                border: `1px solid ${t.border}`,
              }}
            >
              <Button
                size="small"
                onClick={() => toggleTask(task)}
                sx={{
                  textTransform: 'none',
                  textDecoration: task.status === 'DONE' ? 'line-through' : 'none',
                  color: 'text.primary',
                }}
              >
                {task.title}
              </Button>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <StatusChip label={task.status} tone={task.status === 'DONE' ? 'success' : 'neutral'} />
                <IconButton size="small" color="error" onClick={() => deleteTask(task.id)}>
                  <Trash2 size={14} />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  const rightRail = contact.convertedFromLeadId ? (
    <SectionCard title="Lead Origin" icon={<ArrowRightLeft size={16} />} dense>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        This contact was converted from a CRM lead.
      </Typography>
      <Button
        fullWidth
        size="small"
        variant="outlined"
        onClick={() => navigate(`../leads/${contact.convertedFromLeadId}`)}
      >
        View Originating Lead
      </Button>
    </SectionCard>
  ) : undefined;

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <RecordDetail
        title={fullName}
        subtitle={<StatusChip label={contact.lifecycleStage} tone={LIFECYCLE_TONE[contact.lifecycleStage] || 'neutral'} />}
        onBack={() => navigate('../contacts')}
        identityPanel={identityPanel}
        rightRail={rightRail}
        tabs={[
          { label: 'Overview', value: 'overview', content: overviewTab },
          {
            label: 'Notes',
            value: 'notes',
            count: notes.length,
            content: (
              <NotesFeed
                notes={notes.map((n) => ({
                  id: n.id,
                  body: n.body,
                  author: n.authorName || undefined,
                  timestamp: n.createdAt,
                }))}
                onAdd={addNote}
                onDelete={deleteNote}
              />
            ),
          },
          { label: 'Tasks', value: 'tasks', count: tasks.length, content: tasksTab },
        ]}
      />
      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

const DetailField: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <Grid item xs={6}>
    <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography sx={{ fontSize: 13.5, mt: 0.25, wordBreak: 'break-word' }}>{value || '—'}</Typography>
  </Grid>
);

export default ContactDetail;
