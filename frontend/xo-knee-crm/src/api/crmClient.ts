/**
 * CRM API Client
 * Handles all communication with the backend CRM service
 */

// The CRM backend (xo-crm-service) mounts every resource under /api/v1/crm/*
// (leads, appointments, activities, ...). The endpoint paths below are relative
// to this base, so it must include the /crm segment. Override via env in prod.
const API_BASE_URL =
  (process.env.REACT_APP_CRM_API_BASE_URL as string) ||
  (process.env.REACT_APP_API_BASE_URL as string) ||
  'http://localhost:8094/api/v1/crm';

/** Read a non-httpOnly cookie value by name (used for the CSRF double-submit token). */
function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(
    new RegExp('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)')
  );
  return m ? decodeURIComponent(m[1]) : null;
}

const CSRF_COOKIE = 'XO_CSRF';
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'DELETE', 'PATCH']);

/**
 * API Request Configuration
 */
interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
}

/**
 * Response Types
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  primaryIssue: string;
  leadScore: number;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'UNQUALIFIED' | 'CONVERTED' | 'CLOSED';
  source: 'WHATSAPP' | 'WEBSITE' | 'PHONE' | 'EMAIL' | 'INSTAGRAM' | 'FACEBOOK' | 'REFERRAL' | 'WALK_IN' | 'YOUTUBE' | 'GOOGLE' | 'OTHER';
  createdAt: string;
  assignedToUserId?: string;
}

/**
 * Make API request with error handling
 */
async function apiRequest<T>(endpoint: string, config: RequestConfig = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const method = config.method || 'GET';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...config.headers,
  };
  // Platform auth is cookie-based (httpOnly XO_ACCESS + XO_CSRF). The backend
  // derives the tenant from the verified JWT (org_id) — never from a client
  // header — so we send credentials and the CSRF token on writes, and DO NOT
  // send the old spoofable X-Organization-Id.
  if (UNSAFE_METHODS.has(method)) {
    const csrf = readCookie(CSRF_COOKIE);
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const response = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    body: config.body ? JSON.stringify(config.body) : undefined,
  });

  if (!response.ok) {
    let message = `API Error: ${response.status}`;
    try {
      const error = await response.json();
      message = error.message || error.error || message;
    } catch {
      /* non-JSON error body */
    }
    throw new Error(message);
  }

  // 204 No Content (e.g. DELETE) has no body to parse.
  if (response.status === 204) return undefined as unknown as T;
  return response.json();
}

/**
 * Lead API Methods
 */
export const leadApi = {
  // Get all leads
  getAll: (page = 0, size = 20): Promise<PageResponse<Lead>> =>
    apiRequest(`/leads?page=${page}&size=${size}`),

  // Get lead by ID
  getById: (id: string): Promise<Lead> =>
    apiRequest(`/leads/${id}`),

  // Create new lead
  create: (data: any): Promise<Lead> =>
    apiRequest('/leads', {
      method: 'POST',
      body: data
    }),

  // Update lead
  update: (id: string, data: any): Promise<Lead> =>
    apiRequest(`/leads/${id}`, {
      method: 'PUT',
      body: data
    }),

  // Delete lead
  delete: (id: string): Promise<void> =>
    apiRequest(`/leads/${id}`, { method: 'DELETE' }),

  // Get leads by status
  getByStatus: (status: string, page = 0, size = 20): Promise<PageResponse<Lead>> =>
    apiRequest(`/leads/status/${status}?page=${page}&size=${size}`),

  // Search duplicates
  searchDuplicates: (phone: string, email?: string): Promise<Lead[]> =>
    apiRequest(`/leads/search/duplicates?phone=${phone}${email ? `&email=${email}` : ''}`),

  // Get high-value leads
  getHighValue: (page = 0, size = 20): Promise<PageResponse<Lead>> =>
    apiRequest(`/leads/analytics/high-value?page=${page}&size=${size}`),

  // Get at-risk leads
  getAtRisk: (page = 0, size = 20): Promise<PageResponse<Lead>> =>
    apiRequest(`/leads/analytics/at-risk?page=${page}&size=${size}`),

  // Convert lead to customer
  convert: (id: string): Promise<Lead> =>
    apiRequest(`/leads/${id}/convert`, { method: 'POST' }),

  // Assign lead to user
  assign: (id: string, userId: string): Promise<Lead> =>
    apiRequest(`/leads/${id}/assign/${userId}`, { method: 'POST' })
};

/**
 * Appointment API Methods
 */
export const appointmentApi = {
  // Get all appointments
  getAll: (page = 0, size = 20) =>
    apiRequest(`/appointments?page=${page}&size=${size}`),

  // Get appointment by ID
  getById: (id: string) =>
    apiRequest(`/appointments/${id}`),

  // Create new appointment
  create: (data: any) =>
    apiRequest('/appointments', {
      method: 'POST',
      body: data
    }),

  // Update appointment
  update: (id: string, data: any) =>
    apiRequest(`/appointments/${id}`, {
      method: 'PUT',
      body: data
    }),

  // Delete appointment
  delete: (id: string) =>
    apiRequest(`/appointments/${id}`, { method: 'DELETE' }),

  // Get appointments by lead
  getByLead: (leadId: string, page = 0, size = 20) =>
    apiRequest(`/appointments/lead/${leadId}?page=${page}&size=${size}`),

  // Get appointments by doctor
  getByDoctor: (doctorId: string, page = 0, size = 20) =>
    apiRequest(`/appointments/doctor/${doctorId}?page=${page}&size=${size}`),

  // Get appointments by status
  getByStatus: (status: string, page = 0, size = 20) =>
    apiRequest(`/appointments/status/${status}?page=${page}&size=${size}`),

  // Confirm appointment
  confirm: (id: string) =>
    apiRequest(`/appointments/${id}/confirm`, { method: 'POST' }),

  // Cancel appointment
  cancel: (id: string, reason?: string) =>
    apiRequest(`/appointments/${id}/cancel?reason=${reason || 'No reason provided'}`, {
      method: 'POST'
    }),

  // Complete appointment
  complete: (id: string, notes?: string) =>
    apiRequest(`/appointments/${id}/complete?outcomeNotes=${notes || ''}`, {
      method: 'POST'
    }),

  // Reschedule appointment
  reschedule: (id: string, newDate: string, newTime: string) =>
    apiRequest(`/appointments/${id}/reschedule?newDate=${newDate}&newTime=${newTime}`, {
      method: 'POST'
    }),

  // Get doctor availability
  getDoctorAvailability: (doctorId: string, date: string) =>
    apiRequest(`/appointments/doctor/${doctorId}/availability?date=${date}`),

  // Get upcoming appointments
  getUpcoming: (leadId: string) =>
    apiRequest(`/appointments/lead/${leadId}/upcoming`),

  // Get completed appointments
  getCompleted: (leadId: string) =>
    apiRequest(`/appointments/lead/${leadId}/completed`),

  // Set follow-up
  setFollowUp: (id: string, followUpDate: string) =>
    apiRequest(`/appointments/${id}/follow-up?followUpDate=${followUpDate}`, {
      method: 'POST'
    })
};

/**
 * Activity API Methods
 */
export const activityApi = {
  // Log new activity
  log: (data: any) =>
    apiRequest('/activities', {
      method: 'POST',
      body: data
    }),

  // Get activity by ID
  getById: (id: string) =>
    apiRequest(`/activities/${id}`),

  // Get activities by lead
  getByLead: (leadId: string, page = 0, size = 20) =>
    apiRequest(`/activities/lead/${leadId}?page=${page}&size=${size}`),

  // Get activities by appointment
  getByAppointment: (appointmentId: string, page = 0, size = 20) =>
    apiRequest(`/activities/appointment/${appointmentId}?page=${page}&size=${size}`),

  // Get activities by type
  getByType: (type: string, page = 0, size = 20) =>
    apiRequest(`/activities/type/${type}?page=${page}&size=${size}`),

  // Get activities by channel
  getByChannel: (channel: string, page = 0, size = 20) =>
    apiRequest(`/activities/channel/${channel}?page=${page}&size=${size}`),

  // Get call activities
  getCalls: (page = 0, size = 20) =>
    apiRequest(`/activities/calls?page=${page}&size=${size}`),

  // Get email activities
  getEmails: (page = 0, size = 20) =>
    apiRequest(`/activities/emails?page=${page}&size=${size}`),

  // Get WhatsApp activities
  getWhatsApp: (page = 0, size = 20) =>
    apiRequest(`/activities/whatsapp?page=${page}&size=${size}`),

  // Get activities by sentiment
  getBySentiment: (sentiment: string, page = 0, size = 20) =>
    apiRequest(`/activities/sentiment/${sentiment}?page=${page}&size=${size}`),

  // Get high-engagement activities
  getHighEngagement: (page = 0, size = 20) =>
    apiRequest(`/activities/engagement/high?page=${page}&size=${size}`),

  // Get positive sentiment activities
  getPositiveSentiment: (page = 0, size = 20) =>
    apiRequest(`/activities/sentiment/positive?page=${page}&size=${size}`),

  // Get negative sentiment activities
  getNegativeSentiment: (page = 0, size = 20) =>
    apiRequest(`/activities/sentiment/negative?page=${page}&size=${size}`),

  // Mark activity as viewed
  markViewed: (id: string, userId: string) =>
    apiRequest(`/activities/${id}/view`, {
      method: 'POST',
      headers: { 'X-User-Id': userId }
    }),

  // Get unviewed activities
  getUnviewed: (leadId: string) =>
    apiRequest(`/activities/lead/${leadId}/unviewed`),

  // Get activity statistics
  getStats: (days = 30) =>
    apiRequest(`/activities/analytics/stats?days=${days}`),

  // Get average call duration
  getAverageCallDuration: (days = 30) =>
    apiRequest(`/activities/analytics/call-duration?days=${days}`)
};

/**
 * ---------------------------------------------------------------------------
 * General-purpose CRM core (Phase 1 backend): contacts, companies, deals,
 * pipelines/stages, notes, tasks, tags. All tenant-scoped by the JWT on the
 * backend. Spring pages come back as PageResponse<T>.
 * ---------------------------------------------------------------------------
 */

export interface Contact {
  id: string;
  firstName: string;
  lastName?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  jobTitle?: string;
  companyId?: string;
  ownerUserId?: string;
  lifecycleStage?: string;
  contactScore?: number;
  source?: string;
  tags?: string;
  customFields?: string;
  createdAt?: string;
  lastActivityAt?: string;
}

export interface Company {
  id: string;
  name: string;
  industry?: string;
  type?: string;
  website?: string;
  phone?: string;
  email?: string;
  employeeCount?: number;
  annualRevenue?: number;
  description?: string;
  tags?: string[];
  ownerUserId?: string;
  createdAt?: string;
}

export interface Deal {
  id: string;
  name: string;
  pipelineId: string;
  stageId: string;
  contactId?: string;
  companyId?: string;
  ownerUserId?: string;
  amount?: number;
  currency?: string;
  status: 'OPEN' | 'WON' | 'LOST';
  probability?: number;
  expectedCloseDate?: string;
  health?: string;
  createdAt?: string;
}

export interface Stage {
  id: string;
  pipelineId: string;
  name: string;
  displayOrder: number;
  probability: number;
  stageType: 'OPEN' | 'WON' | 'LOST';
  color?: string;
}

export interface Pipeline {
  id: string;
  name: string;
  isDefault?: boolean;
  displayOrder: number;
  active: boolean;
}

export interface Note {
  id: string;
  entityType: string;
  entityId: string;
  body: string;
  pinned: boolean;
  createdAt?: string;
  createdBy?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type?: string;
  status: string;
  priority?: string;
  assigneeUserId?: string;
  dueAt?: string;
  entityType?: string;
  entityId?: string;
}

export const contactApi = {
  getAll: (page = 0, size = 20): Promise<PageResponse<Contact>> =>
    apiRequest(`/contacts?page=${page}&size=${size}`),
  getById: (id: string): Promise<Contact> => apiRequest(`/contacts/${id}`),
  create: (data: Partial<Contact>): Promise<Contact> =>
    apiRequest('/contacts', { method: 'POST', body: data }),
  update: (id: string, data: Partial<Contact>): Promise<Contact> =>
    apiRequest(`/contacts/${id}`, { method: 'PUT', body: data }),
  setLifecycle: (id: string, lifecycleStage: string): Promise<Contact> =>
    apiRequest(`/contacts/${id}/lifecycle`, { method: 'PATCH', body: { lifecycleStage } }),
  remove: (id: string): Promise<void> => apiRequest(`/contacts/${id}`, { method: 'DELETE' }),
};

export const companyApi = {
  getAll: (page = 0, size = 20): Promise<PageResponse<Company>> =>
    apiRequest(`/companies?page=${page}&size=${size}`),
  getById: (id: string): Promise<Company> => apiRequest(`/companies/${id}`),
  create: (data: Partial<Company>): Promise<Company> =>
    apiRequest('/companies', { method: 'POST', body: data }),
  update: (id: string, data: Partial<Company>): Promise<Company> =>
    apiRequest(`/companies/${id}`, { method: 'PUT', body: data }),
  remove: (id: string): Promise<void> => apiRequest(`/companies/${id}`, { method: 'DELETE' }),
};

export const dealApi = {
  getAll: (page = 0, size = 20): Promise<PageResponse<Deal>> =>
    apiRequest(`/deals?page=${page}&size=${size}`),
  getById: (id: string): Promise<Deal> => apiRequest(`/deals/${id}`),
  byPipeline: (pipelineId: string): Promise<Deal[]> =>
    apiRequest(`/deals/pipeline/${pipelineId}`),
  create: (data: Partial<Deal>): Promise<Deal> =>
    apiRequest('/deals', { method: 'POST', body: data }),
  update: (id: string, data: Partial<Deal>): Promise<Deal> =>
    apiRequest(`/deals/${id}`, { method: 'PUT', body: data }),
  moveStage: (id: string, stageId: string): Promise<Deal> =>
    apiRequest(`/deals/${id}/stage`, { method: 'PATCH', body: { stageId } }),
  remove: (id: string): Promise<void> => apiRequest(`/deals/${id}`, { method: 'DELETE' }),
};

export const pipelineApi = {
  getAll: (): Promise<Pipeline[]> => apiRequest('/pipelines'),
  getStages: (id: string): Promise<Stage[]> => apiRequest(`/pipelines/${id}/stages`),
  seedDefault: (): Promise<Pipeline> => apiRequest('/pipelines/seed-default', { method: 'POST' }),
  create: (data: Partial<Pipeline>): Promise<Pipeline> =>
    apiRequest('/pipelines', { method: 'POST', body: data }),
  addStage: (id: string, data: Partial<Stage>): Promise<Stage> =>
    apiRequest(`/pipelines/${id}/stages`, { method: 'POST', body: data }),
};

export const noteApi = {
  forEntity: (entityType: string, entityId: string): Promise<Note[]> =>
    apiRequest(`/notes?entityType=${entityType}&entityId=${entityId}`),
  create: (data: Partial<Note>): Promise<Note> =>
    apiRequest('/notes', { method: 'POST', body: data }),
  remove: (id: string): Promise<void> => apiRequest(`/notes/${id}`, { method: 'DELETE' }),
};

export const taskApi = {
  getAll: (page = 0, size = 20): Promise<PageResponse<Task>> =>
    apiRequest(`/tasks?page=${page}&size=${size}`),
  forEntity: (entityType: string, entityId: string): Promise<Task[]> =>
    apiRequest(`/tasks/entity?entityType=${entityType}&entityId=${entityId}`),
  create: (data: Partial<Task>): Promise<Task> =>
    apiRequest('/tasks', { method: 'POST', body: data }),
  update: (id: string, data: Partial<Task>): Promise<Task> =>
    apiRequest(`/tasks/${id}`, { method: 'PUT', body: data }),
  remove: (id: string): Promise<void> => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),
};

// ---------------------------------------------------------------------------
// Zoho-parity domain types (align with xo-crm-service entities)
// ---------------------------------------------------------------------------
export interface Tag {
  id: string;
  name: string;
  color?: string;
  entityType?: string;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  channel?: 'EMAIL' | 'WHATSAPP' | 'SMS' | 'SOCIAL' | 'ADS' | 'MULTI';
  status?: 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
  type?: string;
  templateId?: string;
  segmentId?: string;
  budget?: number;
  utmCampaign?: string;
  scheduledAt?: string;
  launchedAt?: string;
  completedAt?: string;
  memberCount?: number;
  sentCount?: number;
  openedCount?: number;
  clickedCount?: number;
  failedCount?: number;
  createdAt?: string;
}

export interface CampaignMember {
  id: string;
  campaignId: string;
  contactId?: string;
  leadId?: string;
  status?: string;
  name?: string;
  email?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  channel?: string;
  subject?: string;
  body?: string;
  active?: boolean;
}

export interface Segment {
  id: string;
  name: string;
  description?: string;
  entityType?: string;
  memberCount?: number;
}

export interface SavedView {
  id: string;
  name: string;
  entityType: string;
  filters?: any;
  columns?: string[];
  isDefault?: boolean;
}

// ---------------------------------------------------------------------------
// Campaigns / marketing
// ---------------------------------------------------------------------------
export const campaignApi = {
  getAll: (page = 0, size = 50): Promise<PageResponse<Campaign>> =>
    apiRequest(`/campaigns?page=${page}&size=${size}`),
  getById: (id: string): Promise<Campaign> => apiRequest(`/campaigns/${id}`),
  create: (data: Partial<Campaign>): Promise<Campaign> =>
    apiRequest('/campaigns', { method: 'POST', body: data }),
  update: (id: string, data: Partial<Campaign>): Promise<Campaign> =>
    apiRequest(`/campaigns/${id}`, { method: 'PUT', body: data }),
  remove: (id: string): Promise<void> => apiRequest(`/campaigns/${id}`, { method: 'DELETE' }),
  members: (id: string): Promise<CampaignMember[]> => apiRequest(`/campaigns/${id}/members`),
  addMembers: (id: string, body: any): Promise<any> =>
    apiRequest(`/campaigns/${id}/members`, { method: 'POST', body }),
  launch: (id: string): Promise<Campaign> =>
    apiRequest(`/campaigns/${id}/launch`, { method: 'POST' }),
};

// ---------------------------------------------------------------------------
// Analytics / reports (endpoints return flexible aggregate shapes)
// ---------------------------------------------------------------------------
export const analyticsApi = {
  sales: (): Promise<Record<string, any>> => apiRequest('/analytics/sales'),
  marketing: (): Promise<Record<string, any>> => apiRequest('/analytics/marketing'),
  deals: (): Promise<Record<string, any>> => apiRequest('/analytics/deals'),
  forecast: (): Promise<Record<string, any>> => apiRequest('/analytics/forecast'),
  scoring: (): Promise<Record<string, any>> => apiRequest('/analytics/scoring'),
};

// ---------------------------------------------------------------------------
// Tags / segments / saved views / templates / messages / import-export
// ---------------------------------------------------------------------------
export const tagApi = {
  getAll: (): Promise<Tag[]> => apiRequest('/tags'),
  create: (data: Partial<Tag>): Promise<Tag> => apiRequest('/tags', { method: 'POST', body: data }),
  remove: (id: string): Promise<void> => apiRequest(`/tags/${id}`, { method: 'DELETE' }),
};

export const segmentApi = {
  getAll: (): Promise<Segment[]> => apiRequest('/segments'),
  create: (data: Partial<Segment>): Promise<Segment> =>
    apiRequest('/segments', { method: 'POST', body: data }),
};

export const savedViewApi = {
  forEntity: (entityType: string): Promise<SavedView[]> =>
    apiRequest(`/saved-views?entityType=${entityType}`),
  create: (data: Partial<SavedView>): Promise<SavedView> =>
    apiRequest('/saved-views', { method: 'POST', body: data }),
  remove: (id: string): Promise<void> => apiRequest(`/saved-views/${id}`, { method: 'DELETE' }),
};

export const templateApi = {
  getAll: (): Promise<MessageTemplate[]> => apiRequest('/message-templates'),
  create: (data: Partial<MessageTemplate>): Promise<MessageTemplate> =>
    apiRequest('/message-templates', { method: 'POST', body: data }),
};

export const messageApi = {
  send: (body: any): Promise<any> => apiRequest('/messages', { method: 'POST', body }),
};

export const imexApi = {
  importContacts: (body: any): Promise<any> =>
    apiRequest('/imex/import/contacts', { method: 'POST', body }),
  exportUrl: (entityType: string): string => `${API_BASE_URL}/imex/export/${entityType}`,
};

export default {
  leadApi,
  appointmentApi,
  activityApi,
  contactApi,
  companyApi,
  dealApi,
  pipelineApi,
  noteApi,
  taskApi,
  campaignApi,
  analyticsApi,
  tagApi,
  segmentApi,
  savedViewApi,
  templateApi,
  messageApi,
  imexApi,
};
