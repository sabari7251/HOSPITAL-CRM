import { LoadingState } from '@xo-knee/shared';
import React, { Suspense } from 'react';
import { Box, CircularProgress, useTheme } from '@mui/material';
import { useBoot } from '@xo-knee/core';
import { Routes, Route, Outlet } from 'react-router-dom';
import {
  Dashboard, ListView, Create, Settings, Admin, ManagerWorkflow, ContentManagerTasks,
  MarketingCampaigns, CampaignDetailView, CreateAdFlow, CampaignMetrics, AdSetMetrics, AdMetrics,
  ModulePage, Leads, LeadDetail, Appointments,
  DealsBoard, DealDetail, Contacts, ContactDetail, Companies, CompanyDetail, Activities, Tasks,
  Campaigns, CampaignDetail, Reports,
} from './pages';
import ErrorBoundary from './components/ErrorBoundary';
import { TomorrowAppointmentBanner } from './components/crm/TomorrowAppointmentBanner';
import { NotificationProvider } from './context/NotificationContext';

// Loading component for Suspense fallback
const LoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '200px',
    }}
  >
    <LoadingState variant="spinner" />
  </Box>
);

function AppContentInner() {
  const theme = useTheme();
  const { profile } = useBoot();

  if (!profile || !profile.id) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <p>Not authenticated. Please log in through the host app.</p>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        backgroundColor: theme.palette.background.default,
        fontFamily: theme.typography.fontFamily,
      }}
    >
      <TomorrowAppointmentBanner />
      <Routes>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="contacts/:id" element={<ContactDetail />} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<CompanyDetail />} />
        <Route path="deals" element={<DealsBoard />} />
        <Route path="deals/:id" element={<DealDetail />} />
        <Route path="leads" element={<Leads />} />
        <Route path="leads/:id" element={<LeadDetail />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="activities" element={<Activities />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="campaigns" element={<MarketingCampaigns />} />
        <Route path="campaigns/create" element={<CreateAdFlow />} />
        <Route path="campaigns/:provider/:campaignId" element={<CampaignDetailView />} />
        <Route path="campaigns/:id" element={<CampaignDetail />} />
        <Route path="marketing/metrics" element={<CampaignMetrics />} />
        <Route path="marketing/metrics/campaigns/:campaignId" element={<AdSetMetrics />} />
        <Route path="marketing/metrics/ad-sets/:adSetId" element={<AdMetrics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="list" element={<ListView />} />
        <Route path="create" element={<Create />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin" element={<Admin />} />
        <Route path="manager-workflow" element={<ManagerWorkflow />} />
        <Route path="content-tasks" element={<ContentManagerTasks />} />
        <Route path=":moduleId" element={<ModulePage />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>

      <Suspense fallback={<LoadingFallback />}>
        <Outlet />
      </Suspense>
    </Box>
  );
}

export default function AppContent() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <Suspense fallback={<div>Loading...</div>}>
          <AppContentInner />
        </Suspense>
      </NotificationProvider>
    </ErrorBoundary>
  );
}
