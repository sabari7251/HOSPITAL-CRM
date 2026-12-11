import { hospitalRequest, type PageResponse } from './hospitalClient';
import type { Contact } from './contactsApi';

export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'QUALIFIED'
  | 'UNQUALIFIED'
  | 'CONVERTED'
  | 'CLOSED';

export interface Lead {
  id: string;
  firstName: string;
  lastName?: string | null;
  leadType?: string | null;
  email?: string | null;
  mobileNumber: string;
  preferredContactMethod?: string | null;
  preferredLanguage?: string | null;
  preferredFacility?: string | null;
  preferredService?: string | null;
  enquirySummary?: string | null;
  leadSource?: string | null;
  campaign?: string | null;
  referralDetails?: string | null;
  leadStatus: LeadStatus;
  marketingPlatform?: string | null;
  platformLeadId?: string | null;
  campaignId?: string | null;
  conversionValue?: number | null;
  assignedToUserId?: string | null;
  assignedToUserName?: string | null;
  convertedContactId?: string | null;
  convertedAt?: string | null;
  appointmentDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadRequest {
  firstName: string;
  lastName?: string;
  leadType?: string;
  email?: string;
  mobileNumber: string;
  preferredContactMethod?: string;
  preferredLanguage?: string;
  preferredFacility?: string;
  preferredService?: string;
  enquirySummary?: string;
  leadSource?: string;
  campaign?: string;
  referralDetails?: string;
  leadStatus?: LeadStatus;
  marketingPlatform?: string;
}

export interface LeadServiceItem {
  id: string;
  leadId: string;
  serviceId?: string | null;
  serviceName: string;
  category?: string | null;
  enquiryNotes?: string | null;
  estimatedValue?: number | null;
  status: string;
  addedByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadServiceItemRequest {
  serviceId?: string;
  serviceName: string;
  category?: string;
  enquiryNotes?: string;
  estimatedValue?: number;
  status?: string;
}

export interface CrmNote {
  id: string;
  entityType: string;
  entityId: string;
  channel: string;
  body: string;
  authorName?: string | null;
  createdAt: string;
}

export interface LeadStageHistory {
  id: string;
  leadId: string;
  fromStatus: LeadStatus;
  toStatus: LeadStatus;
  reason: string;
  changedBy?: string | null;
  createdAt: string;
}

export interface CrmTask {
  id: string;
  entityType: string;
  entityId: string;
  title: string;
  channel: string;
  dueAt?: string | null;
  reminderAt?: string | null;
  status: string;
  assignedToUserId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const leadsApi = {
  list: (
    params: { page?: number; size?: number; status?: LeadStatus; query?: string } = {},
    organizationId?: string
  ): Promise<PageResponse<Lead>> => {
    const qs = new URLSearchParams();
    qs.set('page', String(params.page ?? 0));
    qs.set('size', String(params.size ?? 20));
    if (params.status) qs.set('status', params.status);
    if (params.query) qs.set('query', params.query);
    return hospitalRequest(`/leads?${qs.toString()}`, { organizationId });
  },

  getById: (id: string, organizationId?: string): Promise<Lead> =>
    hospitalRequest(`/leads/${id}`, { organizationId }),

  create: (data: LeadRequest, organizationId?: string): Promise<Lead> =>
    hospitalRequest('/leads', { method: 'POST', body: data, organizationId }),

  update: (id: string, data: LeadRequest, organizationId?: string): Promise<Lead> =>
    hospitalRequest(`/leads/${id}`, { method: 'PUT', body: data, organizationId }),

  remove: (id: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/leads/${id}`, { method: 'DELETE', organizationId }),

  assign: (id: string, assignedToUserId: string | null, organizationId?: string): Promise<Lead> =>
    hospitalRequest(`/leads/${id}/assign`, {
      method: 'PATCH',
      body: { assignedToUserId },
      organizationId,
    }),

  bulkAssign: (
    leadIds: string[],
    assignedToUserId: string | null,
    organizationId?: string
  ): Promise<Lead[]> =>
    hospitalRequest('/leads/bulk-assign', {
      method: 'POST',
      body: { leadIds, assignedToUserId },
      organizationId,
    }),

  updateStatus: (
    id: string,
    leadStatus: LeadStatus,
    reason: string,
    changedBy?: string,
    appointmentDate?: string,
    organizationId?: string
  ): Promise<Lead> =>
    hospitalRequest(`/leads/${id}/status`, {
      method: 'PATCH',
      body: { leadStatus, reason, changedBy, appointmentDate },
      organizationId,
    }),

  listTomorrowAppointments: (organizationId?: string): Promise<Lead[]> =>
    hospitalRequest('/leads/reminders/tomorrow', { organizationId }),

  listHistory: (leadId: string, organizationId?: string): Promise<LeadStageHistory[]> =>
    hospitalRequest(`/leads/${leadId}/history`, { organizationId }),

  convert: (id: string, organizationId?: string): Promise<Contact> =>
    hospitalRequest(`/leads/${id}/convert`, { method: 'POST', organizationId }),

  // Services / Enquiries
  listServices: (leadId: string, organizationId?: string): Promise<LeadServiceItem[]> =>
    hospitalRequest(`/leads/${leadId}/services`, { organizationId }),

  addService: (
    leadId: string,
    data: LeadServiceItemRequest,
    organizationId?: string
  ): Promise<LeadServiceItem> =>
    hospitalRequest(`/leads/${leadId}/services`, { method: 'POST', body: data, organizationId }),

  deleteService: (leadId: string, serviceId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/leads/${leadId}/services/${serviceId}`, { method: 'DELETE', organizationId }),

  // Notes
  listNotes: (leadId: string, organizationId?: string): Promise<CrmNote[]> =>
    hospitalRequest(`/leads/${leadId}/notes`, { organizationId }),

  addNote: (
    leadId: string,
    data: { body: string; channel?: string; authorName?: string },
    organizationId?: string
  ): Promise<CrmNote> =>
    hospitalRequest(`/leads/${leadId}/notes`, { method: 'POST', body: data, organizationId }),

  deleteNote: (leadId: string, noteId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/leads/${leadId}/notes/${noteId}`, { method: 'DELETE', organizationId }),

  // Follow-up Tasks & Reminders
  listTasks: (leadId: string, organizationId?: string): Promise<CrmTask[]> =>
    hospitalRequest(`/leads/${leadId}/tasks`, { organizationId }),

  addTask: (
    leadId: string,
    data: { title: string; channel?: string; dueAt?: string; reminderAt?: string },
    organizationId?: string
  ): Promise<CrmTask> =>
    hospitalRequest(`/leads/${leadId}/tasks`, { method: 'POST', body: data, organizationId }),

  updateTaskStatus: (
    leadId: string,
    taskId: string,
    status: string,
    organizationId?: string
  ): Promise<CrmTask> =>
    hospitalRequest(`/leads/${leadId}/tasks/${taskId}?status=${encodeURIComponent(status)}`, {
      method: 'PATCH',
      organizationId,
    }),

  deleteTask: (leadId: string, taskId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/leads/${leadId}/tasks/${taskId}`, { method: 'DELETE', organizationId }),
};
