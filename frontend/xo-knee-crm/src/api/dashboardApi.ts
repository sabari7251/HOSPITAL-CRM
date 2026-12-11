import { hospitalRequest } from './hospitalClient';

export interface DashboardSummaryResponse {
  kpis: {
    totalLeads: number;
    activeLeads: number;
    convertedLeads: number;
    conversionRate: number;
    totalContacts: number;
    upcomingAppointments: number;
    tomorrowAppointments: number;
    activeGoogleCampaigns: number;
    activeMetaCampaigns: number;
    pendingAdApprovals: number;
    assignedContentTasks: number;
    pendingContentTasks: number;
    totalUsers: number;
    openFailureQueries: number;
  };
  pipelineByStage: { stage: string; count: number }[];
  weeklyLeadTrend: {
    categories: string[];
    newLeads: number[];
    qualifiedLeads: number[];
    convertedLeads: number[];
  };
  leadsBySource: { source: string; count: number }[];
  interactionsSummary: {
    callsToday: number;
    emailsToday: number;
    whatsAppToday: number;
    totalToday: number;
  };
  serviceDeskPerformance: {
    userId: string;
    fullName: string;
    assignedCount: number;
    convertedCount: number;
  }[];
}

export const dashboardApi = {
  getSummary: (): Promise<DashboardSummaryResponse> =>
    hospitalRequest('/dashboard/summary'),
};
