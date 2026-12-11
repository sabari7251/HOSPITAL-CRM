import { LoadingState } from '@xo-knee/shared';
import React, { Suspense, useState } from 'react';
import { Alert, Box, Button, Chip, useTheme } from '@mui/material';
import { LogOut, User as UserIcon } from 'lucide-react';
import { Routes, Route, Outlet, Navigate, useNavigate } from 'react-router-dom';
import {
  Dashboard, ListView, Create, Settings, Admin, ManagerWorkflow, ContentManagerTasks,
  MarketingCampaigns, CampaignDetailView, CreateAdFlow, CampaignMetrics, AdSetMetrics, AdMetrics,
  ModulePage, Leads, LeadDetail, Appointments,
  DealsBoard, DealDetail, Contacts, ContactDetail, Companies, CompanyDetail, Activities, Tasks,
  Campaigns, CampaignDetail, Reports, Services,
} from './pages';
import ErrorBoundary from './components/ErrorBoundary';
import { TomorrowAppointmentBanner } from './components/crm/TomorrowAppointmentBanner';
import { NotificationProvider } from './context/NotificationContext';
import { CrmAuthProvider, useCrmAuth } from './context/CrmAuthContext';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterAdminPage } from './pages/auth/RegisterAdminPage';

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

const RequirePage: React.FC<{ pageKey: string; children: React.ReactNode }> = ({ pageKey, children }) => {
  const { hasPageAccess, defaultRouteForUser } = useCrmAuth();
  const navigate = useNavigate();

  if (!hasPageAccess(pageKey)) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert
          severity="warning"
          action={
            <Button size="small" onClick={() => navigate(defaultRouteForUser())}>
              Go to Home
            </Button>
          }
        >
          You do not have permission to access this module.
        </Alert>
      </Box>
    );
  }
  return <>{children}</>;
};

function AppContentInner() {
  const theme = useTheme();
  const { user, loading, isAuthenticated, logout, defaultRouteForUser } = useCrmAuth();
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  if (loading) {
    return <LoadingFallback />;
  }

  if (!isAuthenticated || !user) {
    if (authMode === 'REGISTER') {
      return <RegisterAdminPage onBackToLogin={() => setAuthMode('LOGIN')} />;
    }
    return <LoginPage onSwitchToRegister={() => setAuthMode('REGISTER')} />;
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
      <Box
        sx={{
          px: 3,
          py: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 1.25,
        }}
      >
        <Chip
          icon={<UserIcon size={14} />}
          label={`${user.fullName} · ${user.department}`}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          startIcon={<LogOut size={14} />}
          onClick={logout}
          sx={{ textTransform: 'none' }}
        >
          Sign Out
        </Button>
      </Box>

      <TomorrowAppointmentBanner />
      <Routes>
        <Route path="dashboard" element={<RequirePage pageKey="dashboard"><Dashboard /></RequirePage>} />
        <Route path="contacts" element={<RequirePage pageKey="contacts"><Contacts /></RequirePage>} />
        <Route path="contacts/:id" element={<RequirePage pageKey="contacts"><ContactDetail /></RequirePage>} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<CompanyDetail />} />
        <Route path="deals" element={<DealsBoard />} />
        <Route path="deals/:id" element={<DealDetail />} />
        <Route path="leads" element={<RequirePage pageKey="leads"><Leads /></RequirePage>} />
        <Route path="leads/:id" element={<RequirePage pageKey="leads"><LeadDetail /></RequirePage>} />
        <Route path="appointments" element={<RequirePage pageKey="appointments"><Appointments /></RequirePage>} />
        <Route path="services" element={<RequirePage pageKey="services"><Services /></RequirePage>} />
        <Route path="activities" element={<RequirePage pageKey="activities"><Activities /></RequirePage>} />
        <Route path="tasks" element={<RequirePage pageKey="tasks"><Tasks /></RequirePage>} />
        <Route path="campaigns" element={<RequirePage pageKey="campaigns"><MarketingCampaigns /></RequirePage>} />
        <Route path="campaigns/create" element={<RequirePage pageKey="campaigns"><CreateAdFlow /></RequirePage>} />
        <Route path="campaigns/:provider/:campaignId" element={<RequirePage pageKey="campaigns"><CampaignDetailView /></RequirePage>} />
        <Route path="campaigns/:id" element={<RequirePage pageKey="campaigns"><CampaignDetail /></RequirePage>} />
        <Route path="marketing/metrics" element={<RequirePage pageKey="marketing-metrics"><CampaignMetrics /></RequirePage>} />
        <Route path="marketing/metrics/campaigns/:campaignId" element={<RequirePage pageKey="marketing-metrics"><AdSetMetrics /></RequirePage>} />
        <Route path="marketing/metrics/ad-sets/:adSetId" element={<RequirePage pageKey="marketing-metrics"><AdMetrics /></RequirePage>} />
        <Route path="reports" element={<RequirePage pageKey="reports"><Reports /></RequirePage>} />
        <Route path="list" element={<ListView />} />
        <Route path="create" element={<Create />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin" element={<RequirePage pageKey="admin"><Admin /></RequirePage>} />
        <Route path="manager-workflow" element={<RequirePage pageKey="manager-workflow"><ManagerWorkflow /></RequirePage>} />
        <Route path="content-tasks" element={<RequirePage pageKey="content-tasks"><ContentManagerTasks /></RequirePage>} />
        <Route path=":moduleId" element={<ModulePage />} />
        <Route path="*" element={<Navigate to={defaultRouteForUser()} replace />} />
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
      <CrmAuthProvider>
        <NotificationProvider>
          <Suspense fallback={<div>Loading...</div>}>
            <AppContentInner />
          </Suspense>
        </NotificationProvider>
      </CrmAuthProvider>
    </ErrorBoundary>
  );
}
