import { hospitalRequest } from './hospitalClient';

export type MarketingProvider = 'GOOGLE' | 'META';

export interface CampaignCrmOverview {
  provider: string;
  accountId: string;
  campaignId: string;
  campaignName: string;
  currencyCode?: string | null;
  impressions: number;
  clicks: number;
  spend: number;
  platformConversions?: number | null;
  metaLeadActions?: number | null;
  crmLeadsCaptured: number;
  qualifiedLeads: number;
  convertedPatients: number;
  crmCostPerLead?: number | null;
  qualifiedLeadRate?: number | null;
  leadToPatientRate?: number | null;
  crmRevenueRecorded?: number | null;
}

export interface CampaignDailyMetric {
  id: string;
  provider: MarketingProvider;
  accountId: string;
  campaignId: string;
  campaignName?: string | null;
  metricDate: string;
  currencyCode?: string | null;
  impressions: number;
  clicks: number;
  spend: number;
  conversions?: number | null;
}

export interface AdSetMetricSummary {
  provider: string;
  accountId: string;
  campaignId: string;
  adSetId: string;
  adSetName?: string | null;
  status?: string | null;
  currencyCode?: string | null;
  impressions: number;
  clicks: number;
  spend: number;
  conversions?: number | null;
  ctr?: number | null;
  cpc?: number | null;
}

export interface AdMetricSummary {
  provider: string;
  accountId: string;
  campaignId: string;
  adSetId: string;
  adId: string;
  adName?: string | null;
  status?: string | null;
  currencyCode?: string | null;
  impressions: number;
  clicks: number;
  spend: number;
  conversions?: number | null;
  ctr?: number | null;
  cpc?: number | null;
}

export interface ReportingSyncStatus {
  provider: string;
  accountId: string;
  status: string;
  rangeStart: string;
  rangeEnd: string;
  recordsSynced: number;
  completedAt?: string | null;
  errorMessage?: string | null;
}

export const marketingReportingApi = {
  getOverview: (from: string, to: string, provider?: MarketingProvider): Promise<CampaignCrmOverview[]> => {
    const qs = new URLSearchParams({ from, to });
    if (provider) qs.set('provider', provider);
    return hospitalRequest(`/marketing/reporting/overview?${qs.toString()}`);
  },

  getDailyMetrics: (from: string, to: string): Promise<CampaignDailyMetric[]> =>
    hospitalRequest(`/marketing/reporting/metrics?from=${from}&to=${to}`),

  getAdSetMetrics: (from: string, to: string, campaignId?: string): Promise<AdSetMetricSummary[]> => {
    const qs = new URLSearchParams({ from, to });
    if (campaignId) qs.set('campaignId', campaignId);
    return hospitalRequest(`/marketing/reporting/ad-sets?${qs.toString()}`);
  },

  getAdMetrics: (from: string, to: string, adSetId?: string): Promise<AdMetricSummary[]> => {
    const qs = new URLSearchParams({ from, to });
    if (adSetId) qs.set('adSetId', adSetId);
    return hospitalRequest(`/marketing/reporting/ads?${qs.toString()}`);
  },

  sync: (from: string, to: string, provider?: MarketingProvider): Promise<ReportingSyncStatus[]> =>
    hospitalRequest('/marketing/reporting/sync', {
      method: 'POST',
      body: { provider: provider || null, from, to },
    }),

  getSyncStatus: (): Promise<ReportingSyncStatus[]> =>
    hospitalRequest('/marketing/reporting/sync-status'),
};

// ── Pure helpers ──────────────────────────────────────────────────────────────

export function defaultDateRange(days = 30): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - days);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function formatMoney(amount?: number | null, currency = 'INR'): string {
  const val = Number(amount || 0);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 2,
    }).format(val);
  } catch {
    return `${currency} ${val.toFixed(2)}`;
  }
}

export function computeCampaignTotals(rows: CampaignCrmOverview[]) {
  const impressions = rows.reduce((s, r) => s + (r.impressions || 0), 0);
  const clicks = rows.reduce((s, r) => s + (r.clicks || 0), 0);
  const spend = rows.reduce((s, r) => s + Number(r.spend || 0), 0);
  const crmLeads = rows.reduce((s, r) => s + (r.crmLeadsCaptured || 0), 0);
  const qualifiedLeads = rows.reduce((s, r) => s + (r.qualifiedLeads || 0), 0);
  const convertedPatients = rows.reduce((s, r) => s + (r.convertedPatients || 0), 0);
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const cpl = crmLeads > 0 ? spend / crmLeads : 0;
  return { impressions, clicks, spend, crmLeads, qualifiedLeads, convertedPatients, ctr, cpl };
}
