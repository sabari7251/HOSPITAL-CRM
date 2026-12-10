import { create } from 'zustand';

/**
 * CRM State Store using Zustand
 * Manages global application state for leads, appointments, and activities
 */

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  primaryIssue: string;
  leadScore: number;
  status: string;
  source: string;
  createdAt: string;
}

interface Appointment {
  id: string;
  leadId: string;
  leadName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: string;
  confirmationStatus: string;
  room: string;
  serviceType: string;
}

interface Activity {
  id: string;
  leadId: string;
  type: string;
  channel: string;
  subject: string;
  description: string;
  sentiment: string;
  engagementLevel: string;
  contactedDate: string;
}

interface DashboardMetrics {
  totalLeads: number;
  activeLeads: number;
  convertedLeads: number;
  upcomingAppointments: number;
  callsToday: number;
  emailsToday: number;
  whatsAppToday: number;
  averageLeadScore: number;
}

interface CRMStore {
  // Leads
  leads: Lead[];
  selectedLead: Lead | null;
  setLeads: (leads: Lead[]) => void;
  setSelectedLead: (lead: Lead | null) => void;
  addLead: (lead: Lead) => void;
  updateLead: (lead: Lead) => void;
  deleteLead: (id: string) => void;

  // Appointments
  appointments: Appointment[];
  selectedAppointment: Appointment | null;
  setAppointments: (appointments: Appointment[]) => void;
  setSelectedAppointment: (appointment: Appointment | null) => void;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (appointment: Appointment) => void;
  deleteAppointment: (id: string) => void;

  // Activities
  activities: Activity[];
  setActivities: (activities: Activity[]) => void;
  addActivity: (activity: Activity) => void;

  // Metrics
  metrics: DashboardMetrics | null;
  setMetrics: (metrics: DashboardMetrics) => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  successMessage: string | null;
  setSuccessMessage: (message: string | null) => void;

  // Filters
  filters: {
    leadStatus: string[];
    leadScore: { min: number; max: number };
    appointmentStatus: string[];
    dateRange: { from: string; to: string };
  };
  setFilters: (filters: any) => void;

  // Pagination
  pagination: {
    page: number;
    pageSize: number;
  };
  setPagination: (pagination: { page: number; pageSize: number }) => void;

  // Search
  searchTerm: string;
  setSearchTerm: (term: string) => void;

  // Reset all state
  reset: () => void;
}

const initialMetrics: DashboardMetrics = {
  totalLeads: 0,
  activeLeads: 0,
  convertedLeads: 0,
  upcomingAppointments: 0,
  callsToday: 0,
  emailsToday: 0,
  whatsAppToday: 0,
  averageLeadScore: 0
};

const initialFilters = {
  leadStatus: [],
  leadScore: { min: 0, max: 100 },
  appointmentStatus: [],
  dateRange: { from: '', to: '' }
};

const initialPagination = {
  page: 0,
  pageSize: 20
};

export const useCRMStore = create<CRMStore>((set) => ({
  // Leads
  leads: [],
  selectedLead: null,
  setLeads: (leads) => set({ leads }),
  setSelectedLead: (lead) => set({ selectedLead: lead }),
  addLead: (lead) =>
    set((state) => ({
      leads: [...state.leads, lead],
      successMessage: 'Lead created successfully'
    })),
  updateLead: (lead) =>
    set((state) => ({
      leads: state.leads.map((l) => (l.id === lead.id ? lead : l)),
      successMessage: 'Lead updated successfully'
    })),
  deleteLead: (id) =>
    set((state) => ({
      leads: state.leads.filter((l) => l.id !== id),
      successMessage: 'Lead deleted successfully'
    })),

  // Appointments
  appointments: [],
  selectedAppointment: null,
  setAppointments: (appointments) => set({ appointments }),
  setSelectedAppointment: (appointment) => set({ selectedAppointment: appointment }),
  addAppointment: (appointment) =>
    set((state) => ({
      appointments: [...state.appointments, appointment],
      successMessage: 'Appointment scheduled successfully'
    })),
  updateAppointment: (appointment) =>
    set((state) => ({
      appointments: state.appointments.map((a) => (a.id === appointment.id ? appointment : a)),
      successMessage: 'Appointment updated successfully'
    })),
  deleteAppointment: (id) =>
    set((state) => ({
      appointments: state.appointments.filter((a) => a.id !== id),
      successMessage: 'Appointment cancelled successfully'
    })),

  // Activities
  activities: [],
  setActivities: (activities) => set({ activities }),
  addActivity: (activity) =>
    set((state) => ({
      activities: [...state.activities, activity],
      successMessage: 'Activity logged successfully'
    })),

  // Metrics
  metrics: initialMetrics,
  setMetrics: (metrics: any) => set({ metrics }),

  // UI State
  isLoading: false,
  setIsLoading: (loading: boolean) => set({ isLoading: loading }),
  error: null,
  setError: (error: string | null) => set({ error }),
  successMessage: null,
  setSuccessMessage: (message: string | null) => set({ successMessage: message }),

  // Filters
  filters: initialFilters,
  setFilters: (filters: any) => set({ filters }),

  // Pagination
  pagination: initialPagination,
  setPagination: (pagination: any) => set({ pagination }),

  // Search
  searchTerm: '',
  setSearchTerm: (term: string) => set({ searchTerm: term }),

  // Reset
  reset: () =>
    set({
      leads: [],
      selectedLead: null,
      appointments: [],
      selectedAppointment: null,
      activities: [],
      metrics: initialMetrics,
      isLoading: false,
      error: null,
      successMessage: null,
      filters: initialFilters,
      pagination: initialPagination,
      searchTerm: ''
    })
}));

export default useCRMStore;
