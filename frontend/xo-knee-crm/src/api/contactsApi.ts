import { hospitalRequest, type PageResponse } from './hospitalClient';
import type { CrmNote, CrmTask } from './leadsApi';

export type LifecycleStage = 'LEAD' | 'QUALIFIED' | 'PATIENT' | 'INACTIVE';

export interface Contact {
  id: string;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
  mobileNumber: string;
  alternatePhone?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: string | null;
  city?: string | null;
  preferredLanguage?: string | null;
  preferredFacility?: string | null;
  lifecycleStage: LifecycleStage;
  ownerUserId?: string | null;
  ownerUserName?: string | null;
  convertedFromLeadId?: string | null;
  notesSummary?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactRequest {
  firstName: string;
  lastName?: string;
  email?: string;
  mobileNumber: string;
  alternatePhone?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  city?: string;
  preferredLanguage?: string;
  preferredFacility?: string;
  lifecycleStage?: LifecycleStage;
  ownerUserId?: string;
  notesSummary?: string;
}

export const contactsApi = {
  list: (
    params: { page?: number; size?: number; stage?: LifecycleStage; query?: string } = {},
    organizationId?: string
  ): Promise<PageResponse<Contact>> => {
    const qs = new URLSearchParams();
    qs.set('page', String(params.page ?? 0));
    qs.set('size', String(params.size ?? 20));
    if (params.stage) qs.set('stage', params.stage);
    if (params.query) qs.set('query', params.query);
    return hospitalRequest(`/contacts?${qs.toString()}`, { organizationId });
  },

  getById: (id: string, organizationId?: string): Promise<Contact> =>
    hospitalRequest(`/contacts/${id}`, { organizationId }),

  create: (data: ContactRequest, organizationId?: string): Promise<Contact> =>
    hospitalRequest('/contacts', { method: 'POST', body: data, organizationId }),

  update: (id: string, data: ContactRequest, organizationId?: string): Promise<Contact> =>
    hospitalRequest(`/contacts/${id}`, { method: 'PUT', body: data, organizationId }),

  updateLifecycle: (id: string, lifecycleStage: LifecycleStage, organizationId?: string): Promise<Contact> =>
    hospitalRequest(`/contacts/${id}/lifecycle`, {
      method: 'PATCH',
      body: { lifecycleStage },
      organizationId,
    }),

  remove: (id: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/contacts/${id}`, { method: 'DELETE', organizationId }),

  // Notes
  listNotes: (contactId: string, organizationId?: string): Promise<CrmNote[]> =>
    hospitalRequest(`/contacts/${contactId}/notes`, { organizationId }),

  addNote: (
    contactId: string,
    data: { body: string; channel?: string; authorName?: string },
    organizationId?: string
  ): Promise<CrmNote> =>
    hospitalRequest(`/contacts/${contactId}/notes`, { method: 'POST', body: data, organizationId }),

  deleteNote: (contactId: string, noteId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/contacts/${contactId}/notes/${noteId}`, { method: 'DELETE', organizationId }),

  // Follow-up Tasks
  listTasks: (contactId: string, organizationId?: string): Promise<CrmTask[]> =>
    hospitalRequest(`/contacts/${contactId}/tasks`, { organizationId }),

  addTask: (
    contactId: string,
    data: { title: string; channel?: string; dueAt?: string; reminderAt?: string },
    organizationId?: string
  ): Promise<CrmTask> =>
    hospitalRequest(`/contacts/${contactId}/tasks`, { method: 'POST', body: data, organizationId }),

  updateTaskStatus: (
    contactId: string,
    taskId: string,
    status: string,
    organizationId?: string
  ): Promise<CrmTask> =>
    hospitalRequest(`/contacts/${contactId}/tasks/${taskId}?status=${encodeURIComponent(status)}`, {
      method: 'PATCH',
      organizationId,
    }),

  deleteTask: (contactId: string, taskId: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/contacts/${contactId}/tasks/${taskId}`, { method: 'DELETE', organizationId }),
};
