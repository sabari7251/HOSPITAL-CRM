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
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { adminApi, type UserResponse } from '../api/adminApi';
import {
  approvalsApi,
  type AdApprovalItem,
} from '../api/approvalsApi';
import {
  contentTasksApi,
  type ContentTaskRequest,
  type ContentTaskResponse,
  type ContentTaskStatus,
} from '../api/contentTasksApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip, crmTokens, type Tone } from '../components/crm';
import { AdApprovalsQueue } from '../components/approvals/AdApprovalsQueue';

function taskStatusTone(status: ContentTaskStatus): Tone {
  switch (status) {
    case 'APPROVED':
      return 'success';
    case 'SUBMITTED':
      return 'info';
    case 'IN_PROGRESS':
      return 'warning';
    case 'CHANGES_REQUESTED':
      return 'error';
    default:
      return 'neutral';
  }
}

export default function ManagerWorkflow() {
  const theme = useTheme();
  const t = crmTokens(theme);
  const [tab, setTab] = useState(0);
  const [tasks, setTasks] = useState<ContentTaskResponse[]>([]);
  const [adApprovals, setAdApprovals] = useState<AdApprovalItem[]>([]);
  const [contentManagers, setContentManagers] = useState<UserResponse[]>([]);
  const [selectedAssignee, setSelectedAssignee] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<ContentTaskRequest>({
    title: '',
    serviceName: '',
    campaignRequirement: '',
    instructions: '',
    assignedToUserId: '',
    assignedByName: 'Manager',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [taskList, cmUsers, adList] = await Promise.all([
        contentTasksApi.list(),
        adminApi.listUsers('CONTENT_MANAGER').catch(() => []),
        approvalsApi.listAdApprovals().catch(() => []),
      ]);
      setTasks(taskList);
      setContentManagers(cmUsers);
      setAdApprovals(adList);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load workflow tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredTasks = useMemo(
    () =>
      selectedAssignee === 'ALL'
        ? tasks
        : tasks.filter((t) => t.assignedToUserId === selectedAssignee),
    [tasks, selectedAssignee]
  );

  const handleAssignTask = async () => {
    if (!draft.title.trim() || !draft.instructions.trim()) return;
    try {
      const created = await contentTasksApi.create({
        ...draft,
        assignedToUserId: draft.assignedToUserId || undefined,
      });
      setTasks((prev) => [created, ...prev]);
      setDialogOpen(false);
      setDraft({
        title: '',
        serviceName: '',
        campaignRequirement: '',
        instructions: '',
        assignedToUserId: '',
        assignedByName: 'Manager',
      });
      setToast('Task assigned to Content Manager');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to assign task');
    }
  };

  const handleUpdateStatus = async (taskId: string, status: ContentTaskStatus) => {
    try {
      const updated = await contentTasksApi.updateStatus(taskId, status);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setToast(`Task marked ${status.replace('_', ' ')}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task status');
    }
  };

  const handleDelete = async (taskId: string) => {
    try {
      await contentTasksApi.remove(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setToast('Task deleted');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete task');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading manager workflow" />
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
        title="Manager Workflow & Approvals"
        subtitle="Assign content tasks and review & publish digital marketing ads"
        icon={<Briefcase size={22} />}
        primaryAction={{
          label: 'Assign Task',
          icon: <Plus size={16} />,
          onClick: () => setDialogOpen(true),
        }}
        kpis={[
          { label: 'Content Tasks', value: tasks.length, tone: 'primary', icon: <ClipboardList size={15} /> },
          { label: 'Content Managers', value: contentManagers.length, tone: 'info', icon: <Users size={15} /> },
          { label: 'Pending Ad Approvals', value: adApprovals.filter((a) => a.status === 'PENDING_APPROVAL').length, tone: 'warning', icon: <Clock size={15} /> },
          { label: 'Approved Ads', value: adApprovals.filter((a) => a.status === 'APPROVED').length, tone: 'success', icon: <CheckCircle2 size={15} /> },
        ]}
      />

      <Box sx={{ borderBottom: `1px solid ${t.border}`, mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label={`Content Tasks (${tasks.length})`} />
          <Tab label={`Ad Approvals (${adApprovals.filter((a) => a.status === 'PENDING_APPROVAL').length} pending)`} />
        </Tabs>
      </Box>

      {tab === 0 && (
      <SectionCard
        title="Assigned Content Manager Tasks"
        action={
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Filter by Content Manager</InputLabel>
            <Select
              label="Filter by Content Manager"
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
            >
              <MenuItem value="ALL">All Content Managers</MenuItem>
              {contentManagers.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.fullName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        }
      >
        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No content tasks assigned"
            description="Assign a campaign or content creation task to a Content Manager."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Task & Instructions</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Campaign / Requirement</TableCell>
                <TableCell>Content Manager</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTasks.map((task) => (
                <TableRow key={task.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {task.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {task.instructions}
                    </Typography>
                  </TableCell>
                  <TableCell>{task.serviceName || '—'}</TableCell>
                  <TableCell>{task.campaignRequirement || '—'}</TableCell>
                  <TableCell>{task.assignedToUserName || 'Unassigned'}</TableCell>
                  <TableCell>
                    <StatusChip label={task.status} tone={taskStatusTone(task.status)} />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'inline-flex', gap: 0.75, alignItems: 'center' }}>
                      {task.status === 'SUBMITTED' && (
                        <>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleUpdateStatus(task.id, 'APPROVED')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleUpdateStatus(task.id, 'CHANGES_REQUESTED')}
                          >
                            Request Changes
                          </Button>
                        </>
                      )}
                      <IconButton size="small" color="error" onClick={() => handleDelete(task.id)}>
                        <Trash2 size={15} />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>
      )}

      {tab === 1 && (
        <AdApprovalsQueue items={adApprovals} onRefresh={load} onToast={(m) => setToast(m)} />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Assign Task to Content Manager</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
          <FormControl size="small">
            <InputLabel>Content Manager</InputLabel>
            <Select
              label="Content Manager"
              value={draft.assignedToUserId || ''}
              onChange={(e) => setDraft((p) => ({ ...p, assignedToUserId: e.target.value }))}
            >
              <MenuItem value="">Unassigned</MenuItem>
              {contentManagers.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.fullName} ({u.email})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Service Name"
                placeholder="e.g., Eye Treatment"
                value={draft.serviceName || ''}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    serviceName: e.target.value,
                    title: p.title || (e.target.value ? `Create campaign for ${e.target.value}` : ''),
                  }))
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Campaign / Content Requirement"
                placeholder="e.g., Meta & Google Lead Ads"
                value={draft.campaignRequirement || ''}
                onChange={(e) => setDraft((p) => ({ ...p, campaignRequirement: e.target.value }))}
              />
            </Grid>
          </Grid>
          <TextField
            size="small"
            label="Task Title"
            placeholder="e.g., Create a campaign for Eye Treatment"
            value={draft.title}
            onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
            required
          />
          <TextField
            size="small"
            multiline
            rows={3}
            label="Instructions & Context"
            placeholder="Provide target audience, messaging, and deliverables..."
            value={draft.instructions}
            onChange={(e) => setDraft((p) => ({ ...p, instructions: e.target.value }))}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAssignTask}
            disabled={!draft.title.trim() || !draft.instructions.trim()}
          >
            <Send size={14} style={{ marginRight: 6 }} /> Assign Task
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
