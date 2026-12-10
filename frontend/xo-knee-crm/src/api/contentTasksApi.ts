import { hospitalRequest } from './hospitalClient';

export type ContentTaskStatus =
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'CHANGES_REQUESTED';

export interface ContentTaskResponse {
  id: string;
  title: string;
  serviceName?: string | null;
  campaignRequirement?: string | null;
  instructions: string;
  assignedToUserId?: string | null;
  assignedToUserName?: string | null;
  assignedByName?: string | null;
  status: ContentTaskStatus;
  dueAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentTaskRequest {
  title: string;
  serviceName?: string;
  campaignRequirement?: string;
  instructions: string;
  assignedToUserId?: string;
  assignedByName?: string;
  dueAt?: string;
}

export const contentTasksApi = {
  list: (
    params: { assignedToUserId?: string; status?: ContentTaskStatus } = {},
    organizationId?: string
  ): Promise<ContentTaskResponse[]> => {
    const qs = new URLSearchParams();
    if (params.assignedToUserId) qs.set('assignedToUserId', params.assignedToUserId);
    if (params.status) qs.set('status', params.status);
    const q = qs.toString();
    return hospitalRequest(q ? `/content-tasks?${q}` : '/content-tasks', { organizationId });
  },

  create: (data: ContentTaskRequest, organizationId?: string): Promise<ContentTaskResponse> =>
    hospitalRequest('/content-tasks', { method: 'POST', body: data, organizationId }),

  updateStatus: (
    taskId: string,
    status: ContentTaskStatus,
    organizationId?: string
  ): Promise<ContentTaskResponse> =>
    hospitalRequest(`/content-tasks/${taskId}/status`, {
      method: 'PATCH',
      body: { status },
      organizationId,
    }),

  remove: (taskId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/content-tasks/${taskId}`, { method: 'DELETE', organizationId }),
};
