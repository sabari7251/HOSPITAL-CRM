/**
 * AppLayout Component (Unified Application Layout Shell)
 *
 * Persistent application shell featuring:
 * - Fixed Header (top)
 * - Fixed DynamicHealthcareSidebar (left)
 * - Scrollable main content area rendering child routes via <Outlet /> or custom children.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, Drawer, useMediaQuery, useTheme } from '@mui/material';
import { Header, type HeaderNotification } from '../Header';
import { DynamicHealthcareSidebar, type SidebarItem } from '../../components/DynamicHealthcareSidebar';

const SIDEBAR_WIDTH = 276;
const SIDEBAR_WIDTH_COLLAPSED = 72;
const HEADER_HEIGHT_DESKTOP = 80;
const HEADER_HEIGHT_MOBILE = 64;

export interface AppLayoutProps {
  sidebarContext?: string;
  moduleId?: string;
  moduleBase?: string;
  orgCode?: string;
  showSidebar?: boolean;
  sidebarItems?: SidebarItem[];
  notifications?: HeaderNotification[];
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  onDismissAll?: () => void;
  onMarkRead?: (id: string) => void;
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  sidebarContext: sidebarContextProp,
  moduleId: moduleIdProp,
  moduleBase: moduleBaseProp,
  orgCode: orgCodeProp,
  showSidebar = true,
  sidebarItems = [],
  notifications = [],
  onMarkAllRead,
  onDismiss,
  onDismissAll,
  onMarkRead,
  children,
}) => {
  const theme = useTheme();
  const location = useLocation();

  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const headerHeight = isMobile ? HEADER_HEIGHT_MOBILE : HEADER_HEIGHT_DESKTOP;
  const currentSidebarWidth = sidebarCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH;
  const contentOffset = showSidebar && !isMobile ? currentSidebarWidth : 0;

  const handleThemeToggle = useCallback(() => {
    const setMode = (window as any).__themeSetMode;
    if (setMode) {
      setMode(theme.palette.mode === 'dark' ? 'light' : 'dark');
    }
  }, [theme.palette.mode]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: 'background.default',
      }}
    >
      <Header
        onMenuClick={() => setMobileDrawerOpen((prev) => !prev)}
        onThemeToggle={handleThemeToggle}
        isDarkMode={theme.palette.mode === 'dark'}
        sidebarWidth={contentOffset}
        notifications={notifications}
        onMarkAllRead={onMarkAllRead}
        onDismiss={onDismiss}
        onDismissAll={onDismissAll}
        onMarkRead={onMarkRead}
      />

      {showSidebar && !isMobile && (
        <DynamicHealthcareSidebar
          context={sidebarContextProp}
          moduleId={moduleIdProp}
          moduleBase={moduleBaseProp}
          orgCode={orgCodeProp}
          sidebarItems={sidebarItems}
          variant="permanent"
          onCollapseChange={setSidebarCollapsed}
        />
      )}

      {showSidebar && isMobile && (
        <Drawer
          anchor="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
        >
          <DynamicHealthcareSidebar
            context={sidebarContextProp}
            moduleId={moduleIdProp}
            moduleBase={moduleBaseProp}
            orgCode={orgCodeProp}
            sidebarItems={sidebarItems}
            variant="temporary"
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
          />
        </Drawer>
      )}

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
