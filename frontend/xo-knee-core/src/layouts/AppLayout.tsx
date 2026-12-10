/**
 * AppLayout Component (Unified Application Layout Shell)
 *
 * Persistent application shell featuring:
 * - Fixed Header (top, 80px tall)
 * - Fixed DynamicHealthcareSidebar (left, position: fixed)
 * - Scrollable main content area rendering child routes via <Outlet /> or custom children.
 *
 * Automatically detects sidebar context (super-admin, module-admin, tenant-admin, module-user)
 * and active module from URL route parameters.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, Drawer, useMediaQuery, useTheme } from '@mui/material';
import { Header } from '@xo-knee/shared';
import type { HeaderNotification } from '@xo-knee/shared';
import DynamicHealthcareSidebar from '../components/DynamicHealthcareSidebar';
import { useNotifications } from '../hooks/useNotifications';
import { useModuleAccess } from '../hooks/useModuleAccess';
import { moduleIdFromPathname, orgCodeFromPathname } from '../utils/routes';

const SIDEBAR_WIDTH = 276;
const SIDEBAR_WIDTH_COLLAPSED = 72;
const HEADER_HEIGHT_DESKTOP = 80;
const HEADER_HEIGHT_MOBILE = 64;

/** Compact relative time helper for notification timestamps */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return 'just now';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min} min ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

/** Determine sidebar context from pathname and user role */
function getSidebarContext(pathname: string, role: string | undefined): string | undefined {
  const isTenantPath =
    pathname.includes('/clients') ||
    pathname.includes('/settings') ||
    pathname.includes('/onboarding');
  if (isTenantPath) return 'tenant-admin';

  const isAdminPath =
    pathname.includes('/modules') ||
    pathname.includes('/admin-manage') ||
    pathname.includes('/user-manage') ||
    pathname.includes('/requests') ||
    pathname.includes('/my-requests') ||
    pathname.includes('/request-access') ||
    pathname.includes('/xo-knee-');

  if (isAdminPath) {
    if (role === 'SUPER_ADMIN') return 'super-admin';
    if (role === 'MODULE_ADMIN') return 'module-admin';
    if (role === 'MODULE_USER') return 'module-user';
    return 'super-admin';
  }

  if (role === 'MODULE_ADMIN') return 'module-admin';
  if (role === 'MODULE_USER') return 'module-user';
  if (role === 'SUPER_ADMIN') return 'super-admin';
  return 'tenant-admin';
}

export interface AppLayoutProps {
  /** Explicit context filter override for sidebar (e.g. tenant-admin, super-admin) */
  sidebarContext?: string;
  /** Explicit module ID override */
  moduleId?: string;
  /** Explicit module base path override */
  moduleBase?: string;
  /** Explicit org code override */
  orgCode?: string;
  /** Set to false to render header-only layout without sidebar */
  showSidebar?: boolean;
  /** Optional custom children (if not using React Router Outlet) */
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  sidebarContext: sidebarContextProp,
  moduleId: moduleIdProp,
  moduleBase: moduleBaseProp,
  orgCode: orgCodeProp,
  showSidebar = true,
  children,
}) => {
  const theme = useTheme();
  const location = useLocation();
  const { role } = useModuleAccess();

  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Derive route parameters dynamically if not explicitly passed
  const derivedModuleId = useMemo(
    () => moduleIdProp ?? moduleIdFromPathname(location.pathname) ?? undefined,
    [moduleIdProp, location.pathname]
  );
  const derivedOrgCode = useMemo(
    () => orgCodeProp ?? orgCodeFromPathname(location.pathname) ?? undefined,
    [orgCodeProp, location.pathname]
  );
  const derivedModuleBase = useMemo(
    () =>
      moduleBaseProp ??
      (derivedModuleId && derivedOrgCode ? `/${derivedOrgCode}/xo-knee-${derivedModuleId}` : undefined),
    [moduleBaseProp, derivedModuleId, derivedOrgCode]
  );
  const derivedSidebarContext = useMemo(
    () => sidebarContextProp ?? getSidebarContext(location.pathname, role),
    [sidebarContextProp, location.pathname, role]
  );

  // Calculate dynamic header height and sidebar width offset
  const headerHeight = isMobile ? HEADER_HEIGHT_MOBILE : HEADER_HEIGHT_DESKTOP;
  const currentSidebarWidth = sidebarCollapsed
    ? SIDEBAR_WIDTH_COLLAPSED
    : SIDEBAR_WIDTH;
  const contentOffset = showSidebar && !isMobile ? currentSidebarWidth : 0;

  const handleThemeToggle = useCallback(() => {
    const setMode = (window as any).__themeSetMode;
    if (setMode) {
      setMode(theme.palette.mode === 'dark' ? 'light' : 'dark');
    }
  }, [theme.palette.mode]);

  // DB-backed notifications for the header bell
  const { notifications, markAllRead, markRead, dismiss, dismissAll } = useNotifications();
  const headerNotifications: HeaderNotification[] = useMemo(
    () =>
      notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        read: n.read,
        time: relativeTime(n.created_at),
        severity: n.severity,
        actionUrl: n.action_url,
      })),
    [notifications]
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: 'background.default',
      }}
    >
      {/* Fixed Header */}
      <Header
        onMenuClick={() => setMobileDrawerOpen((prev) => !prev)}
        onThemeToggle={handleThemeToggle}
        isDarkMode={theme.palette.mode === 'dark'}
        sidebarWidth={contentOffset}
        notifications={headerNotifications}
        onMarkAllRead={markAllRead}
        onDismiss={dismiss}
        onDismissAll={dismissAll}
        onMarkRead={markRead}
      />

      {/* Desktop Permanent Sidebar */}
      {showSidebar && !isMobile && (
        <DynamicHealthcareSidebar
          context={derivedSidebarContext}
          moduleId={derivedModuleId}
          moduleBase={derivedModuleBase}
          orgCode={derivedOrgCode}
          variant="permanent"
          onCollapseChange={setSidebarCollapsed}
        />
      )}

      {/* Mobile Drawer Sidebar */}
      {showSidebar && isMobile && (
        <Drawer
          anchor="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
        >
          <DynamicHealthcareSidebar
            context={derivedSidebarContext}
            moduleId={derivedModuleId}
            moduleBase={derivedModuleBase}
            orgCode={derivedOrgCode}
            variant="temporary"
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
          />
        </Drawer>
      )}

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          ml: `${contentOffset}px`,
          mt: `${headerHeight}px`,
          minHeight: `calc(100vh - ${headerHeight}px)`,
          p: { xs: 1.5, sm: 2, md: 2.5 },
          backgroundColor: 'background.default',
          transition: theme.transitions.create(['margin-left', 'margin-top']),
        }}
      >
        {children ?? <Outlet />}
      </Box>
    </Box>
  );
};

export default AppLayout;
