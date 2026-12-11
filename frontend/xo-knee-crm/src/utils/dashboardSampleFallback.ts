import type { DashboardSummaryResponse } from '../api/dashboardApi';

/**
 * Preserved sample fallback data (kept separately so live Dashboard always uses DB values).
 */
export const DASHBOARD_SAMPLE_FALLBACK: DashboardSummaryResponse = {
  kpis: {
    totalLeads: 97,
    activeLeads: 88,
    convertedLeads: 9,
    conversionRate: 9,
    totalContacts: 9,
    upcomingAppointments: 9,
    tomorrowAppointments: 2,
    activeGoogleCampaigns: 2,
    activeMetaCampaigns: 2,
    pendingAdApprovals: 1,
    assignedContentTasks: 4,
    pendingContentTasks: 2,
    totalUsers: 6,
    openFailureQueries: 0,
  },
  pipelineByStage: [
    { stage: 'NEW', count: 42 },
    { stage: 'CONTACTED', count: 28 },
    { stage: 'QUALIFIED', count: 18 },
    { stage: 'CONVERTED', count: 9 },
  ],
  weeklyLeadTrend: {
    categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    newLeads: [45, 52, 48, 61],
    qualifiedLeads: [28, 35, 42, 38],
    convertedLeads: [8, 12, 15, 18],
  },
  leadsBySource: [
    { source: 'WHATSAPP', count: 45 },
    { source: 'WEBSITE', count: 25 },
    { source: 'PHONE', count: 18 },
    { source: 'REFERRAL', count: 12 },
  ],
  interactionsSummary: {
    callsToday: 12,
    emailsToday: 8,
    whatsAppToday: 19,
    totalToday: 39,
  },
  serviceDeskPerformance: [],
};
