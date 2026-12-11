import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Snackbar,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Bell, CheckCircle2, ClipboardList, Play, Send } from 'lucide-react';
import {
  contentTasksApi,
  type ContentTaskResponse,
  type ContentTaskStatus,
} from '../api/contentTasksApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip, crmTokens, type Tone } from '../components/crm';
import { useCrmAuth } from '../context/CrmAuthContext';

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

export default function ContentManagerTasks() {
  const theme = useTheme();
  const t = crmTokens(theme);
  const { user } = useCrmAuth();

  const [tasks, setTasks] = useState<ContentTaskResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const taskList = await contentTasksApi.list(user?.id ? { assignedToUserId: user.id } : undefined);
      setTasks(taskList);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load assigned tasks');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const visibleTasks = tasks;

  const newNotificationsCount = useMemo(
    () => visibleTasks.filter((task) => task.status === 'ASSIGNED' || task.status === 'CHANGES_REQUESTED').length,
    [visibleTasks]
  );

  const handleStatusChange = async (taskId: string, status: ContentTaskStatus) => {
    try {
      const updated = await contentTasksApi.updateStatus(taskId, status);
      setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setToast(`Task updated to ${status.replace('_', ' ')}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading content tasks" />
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
        title="Content Manager Tasks"
        subtitle="View manager-assigned campaigns, instructions, and task notifications"
        icon={<ClipboardList size={22} />}
        kpis={[
          { label: 'New Notifications', value: newNotificationsCount, tone: newNotificationsCount > 0 ? 'warning' : 'info', icon: <Bell size={15} /> },
          { label: 'In Progress', value: visibleTasks.filter((x) => x.status === 'IN_PROGRESS').length, tone: 'primary', icon: <Play size={15} /> },
          { label: 'Submitted', value: visibleTasks.filter((x) => x.status === 'SUBMITTED').length, tone: 'info', icon: <Send size={15} /> },
          { label: 'Approved', value: visibleTasks.filter((x) => x.status === 'APPROVED').length, tone: 'success', icon: <CheckCircle2 size={15} /> },
        ]}
      />

      {newNotificationsCount > 0 && (
        <Alert severity="info" icon={<Bell size={18} />} sx={{ mb: 2.5 }}>
          You have {newNotificationsCount} new or updated task notification(s) from the Manager.
        </Alert>
      )}

      <SectionCard title="My Assigned Content & Campaign Tasks">
        {visibleTasks.length === 0 ? (
          <EmptyState
            title="No tasks assigned"
            description="Tasks assigned by your Manager will appear here as notifications."
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {visibleTasks.map((task) => (
              <Box
                key={task.id}
                sx={{
                  p: 2,
                  borderRadius: `${t.radius.md}px`,
                  border: `1px solid ${t.border}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ flex: 1, minWidth: 260 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {task.title}
                    </Typography>
                    <StatusChip label={task.status} tone={taskStatusTone(task.status)} />
                    {task.serviceName && (
                      <StatusChip label={task.serviceName} tone="info" dot={false} />
                    )}
                  </Box>
                  {task.campaignRequirement && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                      Requirement: {task.campaignRequirement}
                    </Typography>
                  )}
                  <Typography variant="body2" sx={{ mb: 0.75 }}>
                    {task.instructions}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Assigned to {task.assignedToUserName || 'Team'} · By {task.assignedByName || 'Manager'} ·{' '}
                    {new Date(task.createdAt).toLocaleString()}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  {(task.status === 'ASSIGNED' || task.status === 'CHANGES_REQUESTED') && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleStatusChange(task.id, 'IN_PROGRESS')}
                    >
                      <Play size={14} style={{ marginRight: 4 }} /> Start Work
                    </Button>
                  )}
                  {(task.status === 'ASSIGNED' ||
                    task.status === 'IN_PROGRESS' ||
                    task.status === 'CHANGES_REQUESTED') && (
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => handleStatusChange(task.id, 'SUBMITTED')}
                    >
                      <Send size={14} style={{ marginRight: 4 }} /> Submit for Approval
                    </Button>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </SectionCard>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
