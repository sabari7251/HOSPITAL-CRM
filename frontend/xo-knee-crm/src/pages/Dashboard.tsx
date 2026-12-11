import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import {
  Activity as ActivityIcon,
  AlertCircle,
  Calendar,
  ClipboardList,
  Mail,
  Megaphone,
  MessageCircle,
  Phone,
  Plus,
  UserCheck,
  Users,
} from 'lucide-react';
import { Chart, useChart, XoStatCard as StatCard } from '@xo-knee/shared-ui';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, type DashboardSummaryResponse } from '../api/dashboardApi';
import { useCrmAuth } from '../context/CrmAuthContext';
import {
  buildPipelineSeries,
  buildTrendSeries,
  formatSourceLabel,
} from '../utils/dashboardHelpers';

const ACCESSIBLE_PAGES = [
  { key: 'leads', label: 'Leads', path: '../leads' },
  { key: 'contacts', label: 'Contacts', path: '../contacts' },
  { key: 'appointments', label: 'Appointments', path: '../appointments' },
  { key: 'activities', label: 'Activities', path: '../activities' },
  { key: 'tasks', label: 'Tasks', path: '../tasks' },
  { key: 'campaigns', label: 'Ad Campaigns', path: '../campaigns' },
  { key: 'marketing-metrics', label: 'Ad Metrics', path: '../marketing/metrics' },
  { key: 'manager-workflow', label: 'Manager Workflow & Approvals', path: '../manager-workflow' },
  { key: 'content-tasks', label: 'Content Tasks', path: '../content-tasks' },
  { key: 'admin', label: 'Admin Console', path: '../admin' },
  { key: 'reports', label: 'Reports', path: '../reports' },
];

const EMPTY_SUMMARY: DashboardSummaryResponse = {
  kpis: {
    totalLeads: 0,
    activeLeads: 0,
    convertedLeads: 0,
    conversionRate: 0,
    totalContacts: 0,
    upcomingAppointments: 0,
    tomorrowAppointments: 0,
    activeGoogleCampaigns: 0,
    activeMetaCampaigns: 0,
    pendingAdApprovals: 0,
    assignedContentTasks: 0,
    pendingContentTasks: 0,
    totalUsers: 0,
    openFailureQueries: 0,
  },
  pipelineByStage: [
    { stage: 'NEW', count: 0 },
    { stage: 'CONTACTED', count: 0 },
    { stage: 'QUALIFIED', count: 0 },
    { stage: 'CONVERTED', count: 0 },
  ],
  weeklyLeadTrend: {
    categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    newLeads: [0, 0, 0, 0],
    qualifiedLeads: [0, 0, 0, 0],
    convertedLeads: [0, 0, 0, 0],
  },
  leadsBySource: [],
  interactionsSummary: {
    callsToday: 0,
    emailsToday: 0,
    whatsAppToday: 0,
    totalToday: 0,
  },
  serviceDeskPerformance: [],
};

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, hasPageAccess } = useCrmAuth();

  const [summary, setSummary] = useState<DashboardSummaryResponse>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    dashboardApi
      .getSummary()
      .then((data) => {
        if (alive) setSummary(data);
      })
      .catch((err) => {
        if (alive) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard summary');
          setSummary(EMPTY_SUMMARY);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const pipelineCounts = useMemo(() => buildPipelineSeries(summary), [summary]);
  const trendSeries = useMemo(() => buildTrendSeries(summary), [summary]);
  const sourceEntries = useMemo(
    () => summary.leadsBySource.map((s) => ({ label: formatSourceLabel(s.source), value: s.count })),
    [summary.leadsBySource]
  );

  const pipelineOptions = useChart({
    chart: { stacked: false },
    xaxis: { categories: ['New', 'Contacted', 'Qualified', 'Converted'] },
    plotOptions: { bar: { horizontal: true, borderRadius: 6, barHeight: '55%', distributed: true } },
    colors: [theme.palette.info.main, theme.palette.primary.main, theme.palette.warning.main, theme.palette.success.main],
    legend: { show: false },
    dataLabels: { enabled: true },
    grid: { strokeDashArray: 3, borderColor: theme.palette.divider, xaxis: { lines: { show: true } } },
    tooltip: { y: { formatter: (v: number) => `${v} leads` } },
  });

  const trendOptions = useChart({
    xaxis: { categories: summary.weeklyLeadTrend.categories },
    stroke: { width: [3, 3, 3], curve: 'smooth' },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0 } },
    legend: { show: true, position: 'top', horizontalAlign: 'right' },
    colors: [theme.palette.info.main, theme.palette.warning.main, theme.palette.success.main],
  });

  const sourceOptions = useChart({
    labels: sourceEntries.map((s) => s.label),
    stroke: { width: 0 },
    legend: { position: 'right', fontSize: '12px' },
    plotOptions: { pie: { donut: { size: '70%' } } },
  });

  const conversionOptions = useChart({
    labels: ['Conversion'],
    colors: [theme.palette.success.main],
    plotOptions: {
      radialBar: {
        hollow: { size: '62%' },
        dataLabels: { name: { offsetY: 8 }, value: { offsetY: -8, formatter: (v: number) => `${v}%` } },
      },
    },
  });

  const activityItems = [
    { label: 'Calls', value: summary.interactionsSummary.callsToday, icon: <Phone size={18} />, tone: theme.palette.primary.main },
    { label: 'Emails', value: summary.interactionsSummary.emailsToday, icon: <Mail size={18} />, tone: theme.palette.error.main },
    { label: 'WhatsApp', value: summary.interactionsSummary.whatsAppToday, icon: <MessageCircle size={18} />, tone: theme.palette.success.main },
    {
      label: 'Total interactions',
      value: summary.interactionsSummary.totalToday,
      icon: <ActivityIcon size={18} />,
      tone: theme.palette.warning.main,
    },
  ];

  const accessibleLinks = ACCESSIBLE_PAGES.filter((p) => hasPageAccess(p.key));
  const showLeadMetrics = hasPageAccess('leads');
  const showMarketingMetrics = hasPageAccess('campaigns') || hasPageAccess('content-tasks') || hasPageAccess('manager-workflow');
  const { kpis } = summary;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading dashboard" />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, width: '100%' }}>
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.25 }}>
            Your Accessible Workspace ({user?.department?.replace(/_/g, ' ') || 'CRM'})
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {accessibleLinks.map((item) => (
              <Chip
                key={item.key}
                label={item.label}
                color="primary"
                variant="outlined"
                onClick={() => navigate(item.path)}
                sx={{ cursor: 'pointer', fontWeight: 600 }}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} icon={<AlertCircle size={20} />} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Header */}
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>CRM Dashboard</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Live metrics from your Hospital CRM database
          </Typography>
        </Box>
        {showLeadMetrics && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => navigate('../leads')}>
            Manage Leads
          </Button>
        )}
      </Stack>

      {/* Role-Aware KPI Row */}
      <Grid container spacing={2.5} sx={{ mb: 2 }}>
        {showLeadMetrics && (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard title="Total Leads" value={kpis.totalLeads.toLocaleString()} tone="primary" icon={<Users size={22} />} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard title="Active Leads" value={kpis.activeLeads.toLocaleString()} tone="info" icon={<ActivityIcon size={22} />} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard title="Converted Leads" value={kpis.convertedLeads.toLocaleString()} tone="success" icon={<UserCheck size={22} />} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard title="Upcoming Appts" value={kpis.upcomingAppointments.toLocaleString()} tone="warning" icon={<Calendar size={22} />} />
            </Grid>
          </>
        )}

        {showMarketingMetrics && (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Active Campaigns"
                value={(kpis.activeGoogleCampaigns + kpis.activeMetaCampaigns).toLocaleString()}
                tone="primary"
                icon={<Megaphone size={22} />}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Pending Ad Approvals"
                value={kpis.pendingAdApprovals.toLocaleString()}
                tone="warning"
                icon={<AlertCircle size={22} />}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Content Tasks"
                value={kpis.assignedContentTasks.toLocaleString()}
                tone="info"
                icon={<ClipboardList size={22} />}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Pending Tasks"
                value={kpis.pendingContentTasks.toLocaleString()}
                tone="warning"
                icon={<ClipboardList size={22} />}
              />
            </Grid>
          </>
        )}
      </Grid>

      {showLeadMetrics && (
        <>
          {/* Charts row 1 */}
          <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} md={8}>
              <Card sx={{ height: '100%' }}>
                <CardHeader title="Leads Pipeline" subheader="New → Qualified → Converted (last 4 weeks)" />
                <Divider />
                <CardContent>
                  <Chart type="area" height={320} series={trendSeries} options={trendOptions} />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardHeader title="Conversion" subheader="Leads → patients" />
                <Divider />
                <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Chart type="radialBar" height={260} series={[kpis.conversionRate]} options={conversionOptions} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {kpis.convertedLeads} of {kpis.totalLeads} leads converted
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Charts row 2 */}
          <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} md={5}>
              <Card sx={{ height: '100%' }}>
                <CardHeader title="Pipeline by Stage" subheader="Current lead distribution" />
                <Divider />
                <CardContent>
                  <Chart type="bar" height={300} series={[{ name: 'Leads', data: pipelineCounts }]} options={pipelineOptions} />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardHeader title="Lead Sources" subheader="Where leads come from" />
                <Divider />
                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {sourceEntries.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 8 }}>
                      No leads recorded yet.
                    </Typography>
                  ) : (
                    <Chart type="donut" height={290} series={sourceEntries.map((s) => s.value)} options={sourceOptions} />
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card sx={{ height: '100%' }}>
                <CardHeader title="Today" subheader="Logged interactions" />
                <Divider />
                <List disablePadding>
                  {activityItems.map((it, idx) => (
                    <React.Fragment key={it.label}>
                      {idx > 0 && <Divider component="li" />}
                      <ListItem sx={{ py: 1.5 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: `${it.tone}22`, color: it.tone, width: 38, height: 38 }}>
                            {it.icon}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={it.label}
                          primaryTypographyProps={{ fontSize: 13.5, fontWeight: 500 }}
                        />
                        <Typography sx={{ fontWeight: 700, fontSize: 16 }}>{it.value}</Typography>
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              </Card>
            </Grid>
          </Grid>
        </>
      )}

      {summary.serviceDeskPerformance.length > 0 && (
        <Card sx={{ mt: 2.5 }}>
          <CardHeader title="Service Desk Lead Performance" subheader="Individual assigned & converted lead counts" />
          <Divider />
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Service Desk Member</TableCell>
                <TableCell align="right">Assigned Leads</TableCell>
                <TableCell align="right">Converted Leads</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {summary.serviceDeskPerformance.map((row) => (
                <TableRow key={row.userId} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{row.fullName}</TableCell>
                  <TableCell align="right">{row.assignedCount}</TableCell>
                  <TableCell align="right">{row.convertedCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </Box>
  );
};

export default Dashboard;
