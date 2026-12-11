import { hospitalRequest, PageResponse } from './hospitalClient';
import type { CrmTask } from './leadsApi';

export interface CreateCrmTaskPayload {
  title: string;
  channel?: string;
  dueAt?: string;
  reminderAt?: string;
  status?: string;
  assignedToUserId?: string;
}

export const tasksApi = {
  list: (
    params: { assignedToUserId?: string; status?: string; page?: number; size?: number } = {},
    organizationId?: string
  ): Promise<PageResponse<CrmTask>> => {
    const qs = new URLSearchParams();
    qs.set('page', String(params.page ?? 0));
    qs.set('size', String(params.size ?? 100));
    if (params.assignedToUserId) qs.set('assignedToUserId', params.assignedToUserId);
    if (params.status) qs.set('status', params.status);
    return hospitalRequest(`/tasks?${qs.toString()}`, { organizationId });
  },

  create: (data: CreateCrmTaskPayload, organizationId?: string): Promise<CrmTask> =>
    hospitalRequest('/tasks', { method: 'POST', body: data, organizationId }),

  updateStatus: (taskId: string, status: string, organizationId?: string): Promise<CrmTask> =>
    hospitalRequest(`/tasks/${taskId}/status?status=${encodeURIComponent(status)}`, {
      method: 'PATCH',
      organizationId,
    }),

  delete: (taskId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/tasks/${taskId}`, { method: 'DELETE', organizationId }),
};
