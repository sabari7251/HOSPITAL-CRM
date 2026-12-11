import type { DashboardSummaryResponse } from '../api/dashboardApi';

const SOURCE_LABELS: Record<string, string> = {
  WHATSAPP: 'WhatsApp',
  WEBSITE: 'Website',
  PHONE: 'Phone',
  EMAIL: 'Email',
  INSTAGRAM: 'Instagram',
  FACEBOOK: 'Facebook',
  META: 'Meta',
  REFERRAL: 'Referral',
  WALK_IN: 'Walk-in',
  YOUTUBE: 'YouTube',
  GOOGLE: 'Google',
  DIRECT: 'Direct',
  OTHER: 'Other',
};

export function formatSourceLabel(raw: string): string {
  return SOURCE_LABELS[raw.toUpperCase()] || raw;
}

export function buildPipelineSeries(summary: DashboardSummaryResponse): number[] {
  const order = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED'];
  const map = new Map(summary.pipelineByStage.map((s) => [s.stage.toUpperCase(), s.count]));
  return order.map((st) => map.get(st) ?? 0);
}

export function buildTrendSeries(summary: DashboardSummaryResponse) {
  return [
    { name: 'New', data: summary.weeklyLeadTrend.newLeads },
    { name: 'Qualified', data: summary.weeklyLeadTrend.qualifiedLeads },
    { name: 'Converted', data: summary.weeklyLeadTrend.convertedLeads },
  ];
}
