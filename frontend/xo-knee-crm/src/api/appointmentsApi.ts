import { hospitalRequest, PageResponse } from './hospitalClient';

export interface AppointmentPatientRef {
  id: string;
  firstName?: string;
  lastName?: string;
}

export interface AppointmentItem {
  id: string;
  lead: AppointmentPatientRef;
  doctorId?: string;
  appointmentDate: string;
  appointmentTime: string;
  serviceType?: string;
  roomNumber?: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  confirmationStatus?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const appointmentsApi = {
  getAll: (page = 0, size = 20, organizationId?: string): Promise<PageResponse<AppointmentItem>> =>
    hospitalRequest(`/appointments?page=${page}&size=${size}`, { organizationId }),

  getById: (id: string, organizationId?: string): Promise<AppointmentItem> =>
    hospitalRequest(`/appointments/${id}`, { organizationId }),

  create: (data: Record<string, unknown>, organizationId?: string): Promise<AppointmentItem> =>
    hospitalRequest('/appointments', { method: 'POST', body: data, organizationId }),

  update: (id: string, data: Record<string, unknown>, organizationId?: string): Promise<AppointmentItem> =>
    hospitalRequest(`/appointments/${id}`, { method: 'PUT', body: data, organizationId }),

  delete: (id: string, organizationId?: string): Promise<void> =>
    hospitalRequest(`/appointments/${id}`, { method: 'DELETE', organizationId }),

  confirm: (id: string, organizationId?: string): Promise<AppointmentItem> =>
    hospitalRequest(`/appointments/${id}/confirm`, { method: 'POST', organizationId }),

  cancel: (id: string, reason?: string, organizationId?: string): Promise<AppointmentItem> =>
    hospitalRequest(
      `/appointments/${id}/cancel?reason=${encodeURIComponent(reason || 'No reason provided')}`,
      { method: 'POST', organizationId }
    ),

  complete: (id: string, notes?: string, organizationId?: string): Promise<AppointmentItem> =>
    hospitalRequest(
      `/appointments/${id}/complete?outcomeNotes=${encodeURIComponent(notes || '')}`,
      { method: 'POST', organizationId }
    ),

  reschedule: (
    id: string,
    newDate: string,
    newTime: string,
    organizationId?: string
  ): Promise<AppointmentItem> =>
    hospitalRequest(
      `/appointments/${id}/reschedule?newDate=${encodeURIComponent(newDate)}&newTime=${encodeURIComponent(newTime)}`,
      { method: 'POST', organizationId }
    ),
};
