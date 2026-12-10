import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Grid } from '@mui/material';
import { BarChart3, TrendingUp, Trophy, Target, DollarSign } from 'lucide-react';
import { XoChartCard, XoBar, XoDonut, XoRadial } from '@xo-knee/shared-ui';
import {
  analyticsApi, leadApi, dealApi, pipelineApi, type Lead, type Deal, type Stage,
} from '../api/crmClient';
import { KpiHeader } from '../components/crm';

const SOURCE_LABELS: Record<string, string> = {
  WHATSAPP: 'WhatsApp', WEBSITE: 'Website', PHONE: 'Phone', EMAIL: 'Email', INSTAGRAM: 'Instagram',
  FACEBOOK: 'Facebook', REFERRAL: 'Referral', WALK_IN: 'Walk-in', YOUTUBE: 'YouTube', GOOGLE: 'Google', OTHER: 'Other',
};
const LEAD_FLOW: Lead['status'][] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED'];
const inr = (n: number) => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);

/**
 * Reports — Zoho-grade analytics. We call the backend analytics endpoints where
 * available, but ALSO compute reliable client-side aggregates from leads/deals/
 * pipelines so every chart renders meaningfully regardless of the (flexible)
 * analytics response shapes. All charts are @xo-knee/core XO charts (themed).
 */
const Reports: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [forecast, setForecast] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [leadsRes, pls, fc] = await Promise.all([
          leadApi.getAll(0, 1000).catch(() => ({ content: [] } as any)),
          pipelineApi.getAll().catch(() => []),
          analyticsApi.forecast().catch(() => ({})),
        ]);
        const leadsArr: Lead[] = (leadsRes as any).content || [];
        let stagesArr: Stage[] = [];
        let dealsArr: Deal[] = [];
        const def = (pls as any[]).find((p) => p.isDefault) || (pls as any[])[0];
        if (def) {
          const [stg, dls] = await Promise.all([
            pipelineApi.getStages(def.id).catch(() => []),
            dealApi.byPipeline(def.id).catch(() => []),
          ]);
          stagesArr = [...(stg as Stage[])].sort((a, b) => a.displayOrder - b.displayOrder);
          dealsArr = dls as Deal[];
        }
        if (!alive) return;
        setLeads(leadsArr);
        setStages(stagesArr);
        setDeals(dealsArr);
        setForecast((fc as any) || {});
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : 'Failed to load analytics');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // ---- client-side aggregates (guaranteed) ----
  const leadFunnel = useMemo(() => {
    const counts = LEAD_FLOW.map((s) => leads.filter((l) => l.status === s).length);
    return { categories: LEAD_FLOW as unknown as string[], data: counts };
  }, [leads]);

  const sourceDonut = useMemo(() => {
    const map: Record<string, number> = {};
    leads.forEach((l) => {
      const k = SOURCE_LABELS[l.source] || l.source || 'Other';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [leads]);

  const revenueByStage = useMemo(() => {
    const cats = stages.map((s) => s.name);
    const data = stages.map((s) => deals.filter((d) => d.stageId === s.id).reduce((sum, d) => sum + (d.amount || 0), 0));
    return { categories: cats, data };
  }, [stages, deals]);

  const winLoss = useMemo(() => {
    const won = deals.filter((d) => d.status === 'WON').length;
    const lost = deals.filter((d) => d.status === 'LOST').length;
    const open = deals.filter((d) => !d.status || d.status === 'OPEN').length;
    return { won, lost, open, winRate: won + lost ? Math.round((won / (won + lost)) * 100) : 0 };
  }, [deals]);

  const scoreDist = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0]; // 0-20,21-40,41-60,61-80,81-100
    leads.forEach((l) => {
      const s = l.leadScore || 0;
      const i = Math.min(4, Math.floor(s / 20.0001));
      buckets[i] += 1;
    });
    return buckets;
  }, [leads]);

  const totals = useMemo(() => {
    const pipelineValue = deals.filter((d) => !d.status || d.status === 'OPEN').reduce((s, d) => s + (d.amount || 0), 0);
    const wonValue = deals.filter((d) => d.status === 'WON').reduce((s, d) => s + (d.amount || 0), 0);
    const forecastValue = Number(forecast.expected ?? forecast.forecast ?? forecast.total ?? 0) || pipelineValue * (winLoss.winRate / 100 || 0.3);
    return { pipelineValue, wonValue, forecastValue };
  }, [deals, forecast, winLoss]);

  const kpis = [
    { label: 'Pipeline value', value: `₹${inr(totals.pipelineValue)}`, tone: 'primary' as const, icon: <DollarSign size={15} /> },
    { label: 'Won value', value: `₹${inr(totals.wonValue)}`, tone: 'success' as const, icon: <Trophy size={15} /> },
    { label: 'Win rate', value: `${winLoss.winRate}%`, tone: 'info' as const, icon: <Target size={15} /> },
    { label: 'Forecast', value: `₹${inr(totals.forecastValue)}`, tone: 'warning' as const, icon: <TrendingUp size={15} /> },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader title="Reports & Analytics" subtitle="Sales performance across your pipeline" icon={<BarChart3 size={22} />} kpis={kpis} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <XoChartCard title="Lead funnel" subheader="Leads by stage" height={320} empty={!loading && leads.length === 0} emptyText="No leads yet">
            <XoBar
              categories={leadFunnel.categories}
              series={[{ name: 'Leads', data: leadFunnel.data }]}
              horizontal
              distributed
              dataLabels
              height={300}
            />
          </XoChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <XoChartCard title="Lead sources" subheader="Where your leads come from" height={320} empty={!loading && sourceDonut.length === 0} emptyText="No leads yet">
            <XoDonut data={sourceDonut} height={300} legend="right" />
          </XoChartCard>
        </Grid>

        <Grid item xs={12} md={8}>
          <XoChartCard title="Revenue by stage" subheader="Open pipeline value per stage" height={320} empty={!loading && revenueByStage.categories.length === 0} emptyText="No pipeline configured">
            <XoBar
              categories={revenueByStage.categories}
              series={[{ name: 'Value', data: revenueByStage.data }]}
              dataLabels
              height={300}
            />
          </XoChartCard>
        </Grid>

        <Grid item xs={12} md={4}>
          <XoChartCard title="Win rate" subheader={`${winLoss.won} won · ${winLoss.lost} lost`} height={320}>
            <XoRadial value={winLoss.winRate} label="Win rate" tone="success" height={300} />
          </XoChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <XoChartCard title="Deal status" subheader="Open vs won vs lost" height={320} empty={!loading && deals.length === 0} emptyText="No deals yet">
            <XoDonut
              data={[
                { label: 'Open', value: winLoss.open },
                { label: 'Won', value: winLoss.won },
                { label: 'Lost', value: winLoss.lost },
              ]}
              height={300}
            />
          </XoChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <XoChartCard title="Lead score distribution" subheader="Scores bucketed 0–100" height={320} empty={!loading && leads.length === 0} emptyText="No leads yet">
            <XoBar
              categories={['0–20', '21–40', '41–60', '61–80', '81–100']}
              series={[{ name: 'Leads', data: scoreDist }]}
              distributed
              dataLabels
              height={300}
            />
          </XoChartCard>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
