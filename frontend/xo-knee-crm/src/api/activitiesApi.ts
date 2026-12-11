import { hospitalRequest } from './hospitalClient';

export interface ActivityItem {
  id: string;
  type: 'CALL' | 'EMAIL' | 'WHATSAPP' | 'NOTE' | 'STAGE_CHANGE' | 'TASK_DONE' | string;
  channel?: string;
  title: string;
  description?: string | null;
  entityType?: string;
  entityId?: string;
  entityName?: string | null;
  actorName?: string | null;
  createdAt: string;
}

export const activitiesApi = {
  list: (
    params: { userId?: string; type?: string; limit?: number } = {},
    organizationId?: string
  ): Promise<ActivityItem[]> => {
    const qs = new URLSearchParams();
    if (params.userId) qs.set('userId', params.userId);
    if (params.type && params.type !== 'ALL') qs.set('type', params.type);
    if (params.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return hospitalRequest(`/activities${query ? `?${query}` : ''}`, { organizationId });
  },
};
