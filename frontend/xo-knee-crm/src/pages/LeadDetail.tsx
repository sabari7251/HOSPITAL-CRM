import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  CheckCircle,
  Globe,
  History,
  Mail,
  MapPin,
  Phone,
  Plus,
  Stethoscope,
  Trash2,
  TrendingUp,
  User,
  UserCheck,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCrmAuth } from '../context/CrmAuthContext';
import { adminApi, type UserResponse } from '../api/adminApi';
import {
  leadsApi,
  type CrmNote,
  type CrmTask,
  type Lead,
  type LeadServiceItem,
  type LeadServiceItemRequest,
  type LeadStageHistory,
  type LeadStatus,
} from '../api/leadsApi';
import servicesData from '../data/services.json';
import type { HospitalService } from './Services';
import { appointmentsApi } from '../api/appointmentsApi';
import {
  EmptyState,
  IdentityPanel,
  NotesFeed,
  RecordDetail,
  SectionCard,
  StatusChip,
  Timeline,
  crmTokens,
  type TimelineEvent,
  type Tone,
} from '../components/crm';

const STATUS_TONE: Record<LeadStatus, Tone> = {
  NEW: 'warning',
  CONTACTED: 'info',
  QUALIFIED: 'success',
  UNQUALIFIED: 'error',
  CONVERTED: 'success',
  CLOSED: 'neutral',
};

const STATUS_FLOW: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED'];
const CHANNELS = ['CALL', 'WHATSAPP', 'EMAIL', 'IN_PERSON'];

const LeadDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);
  const { user } = useCrmAuth();

  const [lead, setLead] = useState<Lead | null>(null);
  const [services, setServices] = useState<LeadServiceItem[]>([]);
  const [history, setHistory] = useState<LeadStageHistory[]>([]);
  const [notes, setNotes] = useState<CrmNote[]>([]);
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [serviceDeskUsers, setServiceDeskUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [stageDialogTarget, setStageDialogTarget] = useState<LeadStatus | null>(null);
  const [stageReason, setStageReason] = useState('');
  const [apptOpen, setApptOpen] = useState(false);
  const [apptDoctorId, setApptDoctorId] = useState('dr-001');
  const [apptDate, setApptDate] = useState('');
  const [apptTime, setApptTime] = useState('');
  const [apptServiceType, setApptServiceType] = useState('Consultation');
  const [apptRoomNumber, setApptRoomNumber] = useState('');
  const [apptBusy, setApptBusy] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState('');

  const [serviceOpen, setServiceOpen] = useState(false);
  const [serviceDraft, setServiceDraft] = useState<LeadServiceItemRequest>({
    serviceName: '',
    category: 'Consultation',
    enquiryNotes: '',
    estimatedValue: undefined,
  });

  const [taskTitle, setTaskTitle] = useState('');
  const [taskChannel, setTaskChannel] = useState('CALL');
  const [taskDueAt, setTaskDueAt] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [l, svcs, hist, n, tk, sdUsers] = await Promise.all([
        leadsApi.getById(id),
        leadsApi.listServices(id).catch(() => []),
        leadsApi.listHistory(id).catch(() => []),
        leadsApi.listNotes(id).catch(() => []),
        leadsApi.listTasks(id).catch(() => []),
        adminApi.listUsers('SERVICE_DESK').catch(() => []),
      ]);
      setLead(l);
      setServices(svcs);
      setHistory(hist);
      setNotes(n);
      setTasks(tk);
      setServiceDeskUsers(sdUsers);
      setAssignUserId(l.assignedToUserId || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load lead');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const addNote = async (body: string) => {
    const n = await leadsApi.addNote(id, { body, channel: 'INTERNAL' });
    setNotes((prev) => [n, ...prev]);
  };

  const deleteNote = async (nid: string) => {
    await leadsApi.deleteNote(id, nid);
    setNotes((prev) => prev.filter((x) => x.id !== nid));
  };

  const addTask = async () => {
    if (!taskTitle.trim()) return;
    const dueIso = taskDueAt ? new Date(taskDueAt).toISOString() : undefined;
    const tk = await leadsApi.addTask(id, {
      title: taskTitle.trim(),
      channel: taskChannel,
      dueAt: dueIso,
      reminderAt: dueIso,
    });
    setTasks((prev) => [tk, ...prev]);
    setTaskTitle('');
    setTaskDueAt('');
    setToast('Follow-up reminder added');
  };

  const toggleTask = async (task: CrmTask) => {
    const next = task.status === 'DONE' ? 'OPEN' : 'DONE';
    const updated = await leadsApi.updateTaskStatus(id, task.id, next);
    setTasks((prev) => prev.map((x) => (x.id === task.id ? updated : x)));
  };

  const deleteTask = async (taskId: string) => {
    await leadsApi.deleteTask(id, taskId);
    setTasks((prev) => prev.filter((x) => x.id !== taskId));
  };

  const addService = async () => {
    if (!serviceDraft.serviceName.trim()) return;
    try {
      const created = await leadsApi.addService(id, serviceDraft);
      setServices((prev) => [created, ...prev]);
      setServiceOpen(false);
      setServiceDraft({ serviceId: undefined, serviceName: '', category: 'Consultation', enquiryNotes: '', estimatedValue: undefined });
      setToast('Service added to lead');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add service');
    }
  };

  const deleteService = async (serviceId: string) => {
    try {
      await leadsApi.deleteService(id, serviceId);
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove service');
    }
  };

  const openStageTransition = (target: LeadStatus) => {
    if (!lead) return;
    const currentIdx = STATUS_FLOW.indexOf(lead.leadStatus);
    const nextIdx = STATUS_FLOW.indexOf(target);
    if (currentIdx === -1 || nextIdx !== currentIdx + 1) {
      setError('Leads must progress sequentially: NEW → CONTACTED → QUALIFIED → CONVERTED.');
      return;
    }
    setStageReason('');
    setStageDialogTarget(target);
  };

  const confirmStageTransition = async () => {
    if (!lead || !stageDialogTarget || !stageReason.trim()) return;
    setBusy(true);
    try {
      const updated = await leadsApi.updateStatus(
        lead.id,
        stageDialogTarget,
        stageReason.trim(),
        user?.fullName || lead.assignedToUserName || 'Service Desk'
      );
      setLead(updated);
      const hist = await leadsApi.listHistory(lead.id).catch(() => []);
      setHistory(hist);
      const wasConverted = stageDialogTarget === 'CONVERTED';
      setStageDialogTarget(null);
      setStageReason('');
      setToast(
        wasConverted
          ? 'Lead converted to Patient Contact'
          : `Stage moved to ${stageDialogTarget}`
      );
      if (wasConverted) {
        setApptDate('');
        setApptTime('');
        setApptServiceType('Consultation');
        setApptRoomNumber('');
        setApptOpen(true);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update stage');
    } finally {
      setBusy(false);
    }
  };

  const submitAppointment = async () => {
    if (!lead || !apptDate || !apptTime) return;
    setApptBusy(true);
    try {
      await appointmentsApi.create({
        lead,
        doctorId: apptDoctorId.trim() || 'dr-001',
        appointmentDate: apptDate,
        appointmentTime: apptTime,
        serviceType: apptServiceType,
        roomNumber: apptRoomNumber.trim(),
        status: 'SCHEDULED',
        confirmationStatus: 'PENDING',
      });
      setApptOpen(false);
      setToast('Appointment scheduled successfully!');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to schedule appointment');
    } finally {
      setApptBusy(false);
    }
  };

  const doAssign = async () => {
    if (!lead) return;
    setBusy(true);
    try {
      const updated = await leadsApi.assign(lead.id, assignUserId || null);
      setLead(updated);
      setAssignOpen(false);
      setToast(updated.assignedToUserName ? `Assigned to ${updated.assignedToUserName}` : 'Unassigned');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to assign lead');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!lead || !window.confirm(`Delete ${lead.firstName} ${lead.lastName || ''}?`)) return;
    await leadsApi.remove(lead.id);
    navigate('../leads');
  };

  const timelineEvents: TimelineEvent[] = useMemo(() => {
    const evs: TimelineEvent[] = [];
    history.forEach((h) =>
      evs.push({
        id: `hist-${h.id}`,
        type: 'TASK',
        title: `Stage: ${h.fromStatus} → ${h.toStatus}`,
        description: `Reason: ${h.reason}${h.changedBy ? ` · By ${h.changedBy}` : ''}`,
        timestamp: h.createdAt,
        tone: h.toStatus === 'CONVERTED' ? 'success' : 'info',
      })
    );
    services.forEach((s) =>
      evs.push({
        id: `svc-${s.id}`,
        type: 'MEETING',
        title: `Service added: ${s.serviceName}`,
        description: s.enquiryNotes || s.category || undefined,
        timestamp: s.createdAt,
        tone: 'primary',
      })
    );
    tasks.forEach((tk) =>
      evs.push({
        id: `task-${tk.id}`,
        type: 'TASK',
        title: `${tk.channel} follow-up: ${tk.title}`,
        description: `Status: ${tk.status}`,
        timestamp: tk.createdAt,
        tone: tk.status === 'DONE' ? 'success' : 'warning',
      })
    );
    notes.forEach((n) =>
      evs.push({
        id: `note-${n.id}`,
        type: 'NOTE',
        title: n.authorName ? `Note by ${n.authorName}` : 'Note',
        description: n.body,
        timestamp: n.createdAt,
        tone: 'info',
      })
    );
    return evs.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
  }, [history, services, tasks, notes]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading lead" />
      </Box>
    );
  }

  if (!lead) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'Lead not found'}</Alert>
        <Button onClick={() => navigate('../leads')} sx={{ mt: 2 }}>
          Back to leads
        </Button>
      </Box>
    );
  }

  const fullName = `${lead.firstName} ${lead.lastName || ''}`.trim();

  const identityPanel = (
    <IdentityPanel
      name={fullName}
      subtitle={lead.preferredService || lead.enquirySummary || lead.preferredFacility || 'Patient Enquiry'}
      status={{ label: lead.leadStatus, tone: STATUS_TONE[lead.leadStatus] }}
      fields={[
        { icon: <Phone size={15} />, value: lead.mobileNumber, href: `tel:${lead.mobileNumber}` },
        { icon: <Mail size={15} />, value: lead.email || undefined, href: lead.email ? `mailto:${lead.email}` : undefined },
        { icon: <MapPin size={15} />, value: lead.preferredFacility || undefined },
        { icon: <Globe size={15} />, value: lead.marketingPlatform || lead.leadSource || undefined },
        { icon: <User size={15} />, value: lead.assignedToUserName ? `Service Desk: ${lead.assignedToUserName}` : 'Unassigned' },
      ]}
    />
  );

  const currentStageIdx = STATUS_FLOW.indexOf(lead.leadStatus);
  const nextStage = currentStageIdx >= 0 && currentStageIdx < STATUS_FLOW.length - 1
    ? STATUS_FLOW[currentStageIdx + 1]
    : null;

  const overviewTab = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <SectionCard
        title="Sequential Lead Lifecycle"
        action={
          nextStage ? (
            <Button size="small" variant="contained" onClick={() => openStageTransition(nextStage)}>
              Move to {nextStage}
            </Button>
          ) : (
            <StatusChip label="COMPLETED" tone="success" />
          )
        }
        dense
      >
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {STATUS_FLOW.map((s, i) => {
            const reached = currentStageIdx >= i;
            const isNext = s === nextStage;
            return (
              <Box
                key={s}
                onClick={() => isNext && openStageTransition(s)}
                sx={{
                  flex: 1,
                  minWidth: 96,
                  cursor: isNext ? 'pointer' : 'default',
                  px: 1.5,
                  py: 1,
                  borderRadius: `${t.radius.sm}px`,
                  border: `1px solid ${isNext ? theme.palette.primary.main : t.border}`,
                  bgcolor: lead.leadStatus === s ? theme.palette.primary.main : reached ? t.surface.selected : 'transparent',
                  color: lead.leadStatus === s ? '#fff' : isNext ? theme.palette.primary.main : 'text.secondary',
                  textAlign: 'center',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                {s}
              </Box>
            );
          })}
        </Box>
      </SectionCard>

      <SectionCard
        title="Required Services & Enquiries"
        action={
          <Button size="small" variant="outlined" onClick={() => setServiceOpen(true)}>
            <Plus size={14} style={{ marginRight: 4 }} /> Add Service
          </Button>
        }
        dense
      >
        {services.length === 0 ? (
          <EmptyState
            icon={<Stethoscope size={22} />}
            title="No services added"
            description="Add the hospital service or package this lead is enquiring about."
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {services.map((svc) => (
              <Box
                key={svc.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 1.25,
                  borderRadius: `${t.radius.sm}px`,
                  border: `1px solid ${t.border}`,
                }}
              >
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {svc.serviceName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {[svc.category, svc.enquiryNotes].filter(Boolean).join(' · ') || 'No notes'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <StatusChip label={svc.status} tone="info" />
                  <IconButton size="small" color="error" onClick={() => deleteService(svc.id)}>
                    <Trash2 size={14} />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </SectionCard>

      <SectionCard title="Enquiry & Attribution Details" dense>
        <Grid container spacing={2}>
          <DetailField label="First Name" value={lead.firstName} />
          <DetailField label="Last Name" value={lead.lastName || undefined} />
          <DetailField label="Mobile" value={lead.mobileNumber} />
          <DetailField label="Email" value={lead.email || undefined} />
          <DetailField label="Preferred Contact" value={lead.preferredContactMethod || undefined} />
          <DetailField label="Preferred Language" value={lead.preferredLanguage || undefined} />
          <DetailField label="Preferred Service" value={lead.preferredService || undefined} />
          <DetailField label="Preferred Facility" value={lead.preferredFacility || undefined} />
          <DetailField label="Source / Platform" value={lead.marketingPlatform || lead.leadSource || undefined} />
          <DetailField label="Campaign" value={lead.campaign || undefined} />
          <DetailField label="Appointment Date" value={lead.appointmentDate || undefined} />
          <DetailField label="Created" value={new Date(lead.createdAt).toLocaleString()} />
        </Grid>
      </SectionCard>
      <SectionCard title="Stage Transition History" icon={<History size={16} />} dense>
        {history.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No stage transitions recorded yet.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {history.map((h) => (
              <Box
                key={h.id}
                sx={{
                  p: 1.25,
                  borderRadius: `${t.radius.sm}px`,
                  border: `1px solid ${t.border}`,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {h.fromStatus} → {h.toStatus}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(h.createdAt).toLocaleString()}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Reason: {h.reason}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </SectionCard>
    </Box>
  );

  const tasksTab = (
    <Box>
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={5}>
          <TextField
            size="small"
            fullWidth
            placeholder="Follow-up or reminder..."
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            select
            size="small"
            fullWidth
            label="Channel"
            value={taskChannel}
            onChange={(e) => setTaskChannel(e.target.value)}
          >
            {CHANNELS.map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            size="small"
            fullWidth
            type="datetime-local"
            label="Reminder"
            InputLabelProps={{ shrink: true }}
            value={taskDueAt}
            onChange={(e) => setTaskDueAt(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={1}>
          <Button variant="contained" fullWidth onClick={addTask} disabled={!taskTitle.trim()}>
            Add
          </Button>
        </Grid>
      </Grid>

      {tasks.length === 0 ? (
        <EmptyState icon={<CheckCircle size={22} />} title="No follow-up tasks yet" />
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
              <Box>
                <Button
                  size="small"
                  onClick={() => toggleTask(task)}
                  sx={{
                    textTransform: 'none',
                    textDecoration: task.status === 'DONE' ? 'line-through' : 'none',
                    color: 'text.primary',
                    p: 0,
                  }}
                >
                  {task.title}
                </Button>
                <Typography variant="caption" display="block" color="text.secondary">
                  {task.channel} {task.dueAt ? `· Due ${new Date(task.dueAt).toLocaleString()}` : ''}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <StatusChip label={task.status} tone={task.status === 'DONE' ? 'success' : 'warning'} />
                <IconButton size="small" color="error" onClick={() => deleteTask(task.id)}>
                  <Trash2 size={14} />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      )}
      <SectionCard title="Stage Transition History" icon={<History size={16} />} dense>
        {history.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No stage transitions recorded yet.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {history.map((h) => (
              <Box
                key={h.id}
                sx={{
                  p: 1.25,
                  borderRadius: `${t.radius.sm}px`,
                  border: `1px solid ${t.border}`,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {h.fromStatus} → {h.toStatus}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(h.createdAt).toLocaleString()}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Reason: {h.reason}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </SectionCard>
    </Box>
  );

  const rightRail = (
    <>
      <SectionCard title="Quick stats" icon={<TrendingUp size={16} />} dense>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <StatRow label="Services" value={String(services.length)} />
          <StatRow label="Open follow-ups" value={String(tasks.filter((x) => x.status !== 'DONE').length)} />
          <StatRow label="Notes" value={String(notes.length)} />
          {lead.convertedContactId && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => navigate(`../contacts/${lead.convertedContactId}`)}
            >
              View Patient Contact
            </Button>
          )}
        </Box>
      </SectionCard>
      <SectionCard title="Service Desk Owner" icon={<UserCheck size={16} />} dense>
        <Typography sx={{ fontSize: 13.5, mb: user?.department === 'SERVICE_DESK' ? 0 : 1.5 }}>
          {lead.assignedToUserName ? `Assigned to ${lead.assignedToUserName}` : 'Not assigned yet.'}
        </Typography>
        {user?.department !== 'SERVICE_DESK' && (
          <Button fullWidth variant="outlined" size="small" onClick={() => setAssignOpen(true)}>
            {lead.assignedToUserId ? 'Reassign' : 'Assign Service Desk'}
          </Button>
        )}
      </SectionCard>
    </>
  );

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <RecordDetail
        title={fullName}
        subtitle={<StatusChip label={lead.leadStatus} tone={STATUS_TONE[lead.leadStatus]} />}
        onBack={() => navigate('../leads')}
        secondaryAction={
          user?.department === 'SERVICE_DESK'
            ? undefined
            : { label: 'Assign', icon: <UserCheck size={16} />, onClick: () => setAssignOpen(true) }
        }
        overflowActions={[
          { label: 'Delete lead', icon: <Trash2 size={15} />, onClick: remove, tone: 'danger' },
        ]}
        identityPanel={identityPanel}
        rightRail={rightRail}
        tabs={[
          { label: 'Overview', value: 'overview', content: overviewTab },
          {
            label: 'Timeline',
            value: 'timeline',
            count: timelineEvents.length,
            content: <Timeline events={timelineEvents} emptyText="No activity logged yet" />,
          },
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
          { label: 'Follow-ups', value: 'tasks', count: tasks.length, content: tasksTab },
        ]}
      />

      <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Assign Service Desk User</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            size="small"
            label="Service Desk Member"
            value={assignUserId}
            onChange={(e) => setAssignUserId(e.target.value)}
            sx={{ mt: 1 }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">Unassigned</MenuItem>
            {serviceDeskUsers.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.fullName} ({u.email})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={doAssign} disabled={busy}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={serviceOpen} onClose={() => setServiceOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add Service / Enquiry</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Select a service from available hospital services:
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 280, overflowY: 'auto', pr: 0.5 }}>
            {(servicesData as HospitalService[]).map((svc) => {
              const selected = serviceDraft.serviceId === svc.id;
              return (
                <Box
                  key={svc.id}
                  onClick={() =>
                    setServiceDraft((p) => ({
                      ...p,
                      serviceId: svc.id,
                      serviceName: svc.name,
                      category: svc.category,
                      estimatedValue: svc.price,
                    }))
                  }
                  sx={{
                    p: 1.5,
                    borderRadius: `${t.radius.sm}px`,
                    border: `1.5px solid ${selected ? theme.palette.primary.main : t.border}`,
                    bgcolor: selected ? theme.palette.action.selected : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1.5,
                    '&:hover': { borderColor: theme.palette.primary.main },
                  }}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      {svc.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {svc.category} · {svc.department} · {svc.duration}
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={700} color="primary.main" sx={{ whiteSpace: 'nowrap' }}>
                    ₹{svc.price.toLocaleString('en-IN')}
                  </Typography>
                </Box>
              );
            })}
          </Box>
          <TextField
            size="small"
            multiline
            rows={2}
            label="Enquiry Notes (optional)"
            value={serviceDraft.enquiryNotes || ''}
            onChange={(e) => setServiceDraft((p) => ({ ...p, enquiryNotes: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setServiceOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={addService} disabled={!serviceDraft.serviceName.trim()}>
            Add Service
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(stageDialogTarget)} onClose={() => setStageDialogTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Move Lead to {stageDialogTarget}
        </DialogTitle>
        <DialogContent sx={{ pt: '12px !important' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Transitioning from <strong>{lead.leadStatus}</strong> to <strong>{stageDialogTarget}</strong>.
            A reason is mandatory for audit and lead history tracking.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={3}
            size="small"
            label="Reason for stage change"
            placeholder="Enter call outcome, qualification notes, or conversion details..."
            value={stageReason}
            onChange={(e) => setStageReason(e.target.value)}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setStageDialogTarget(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={confirmStageTransition}
            disabled={!stageReason.trim() || busy}
          >
            {busy ? 'Saving...' : `Confirm ${stageDialogTarget}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Schedule New Appointment Dialog (shown after converting a lead) */}
      <Dialog open={apptOpen} onClose={() => !apptBusy && setApptOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Schedule New Appointment</DialogTitle>
        <DialogContent sx={{ pt: '12px !important' }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Patient"
                value={`${lead.firstName || ''} ${lead.lastName || ''}`.trim() || lead.email || lead.mobileNumber || ''}
                disabled
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Doctor ID"
                value={apptDoctorId}
                onChange={(e) => setApptDoctorId(e.target.value)}
                disabled={apptBusy}
                placeholder="e.g., dr-001"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Date"
                type="date"
                value={apptDate}
                onChange={(e) => setApptDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                disabled={apptBusy}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Time"
                type="time"
                value={apptTime}
                onChange={(e) => setApptTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                disabled={apptBusy}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small" disabled={apptBusy}>
                <InputLabel>Service Type</InputLabel>
                <Select
                  value={apptServiceType}
                  onChange={(e) => setApptServiceType(e.target.value)}
                  label="Service Type"
                >
                  <MenuItem value="Consultation">Consultation</MenuItem>
                  <MenuItem value="Follow-up">Follow-up</MenuItem>
                  <MenuItem value="Diagnostic">Diagnostic</MenuItem>
                  <MenuItem value="Surgery">Surgery</MenuItem>
                  <MenuItem value="Physiotherapy">Physiotherapy</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Room Number"
                value={apptRoomNumber}
                onChange={(e) => setApptRoomNumber(e.target.value)}
                disabled={apptBusy}
                placeholder="e.g., A-201"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setApptOpen(false)} disabled={apptBusy}>
            Skip for now
          </Button>
          <Button
            variant="contained"
            onClick={submitAppointment}
            disabled={!apptDate || !apptTime || apptBusy}
          >
            {apptBusy ? 'Scheduling...' : 'Schedule Appointment'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
      <SectionCard title="Stage Transition History" icon={<History size={16} />} dense>
        {history.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No stage transitions recorded yet.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {history.map((h) => (
              <Box
                key={h.id}
                sx={{
                  p: 1.25,
                  borderRadius: `${t.radius.sm}px`,
                  border: `1px solid ${t.border}`,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {h.fromStatus} → {h.toStatus}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(h.createdAt).toLocaleString()}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Reason: {h.reason}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </SectionCard>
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

const StatRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{value}</Typography>
  </Box>
);

export default LeadDetail;
