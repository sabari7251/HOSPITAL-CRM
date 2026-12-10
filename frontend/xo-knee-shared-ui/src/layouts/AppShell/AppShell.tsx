import React, { type ReactNode } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { Header, type HeaderProps } from '../Header';

export interface AppShellProps {
  children: ReactNode;
  headerProps: HeaderProps;
}

const HEADER_HEIGHT = 64;

/**
 * Professional ERP layout: fixed Header and main content area.
 * For layouts that need sidebar, use HealthcareSidebar component directly.
 */
export function AppShell({ children, headerProps }: AppShellProps) {
  const theme = useTheme();

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', flexDirection: 'column' }}>
      {/* Fixed Header */}
      <Header {...headerProps} />

      {/* Scrollable Main Content */}
      <Box
        component="main"
        sx={{
          flex: 1,
          overflowY: 'auto',
          backgroundColor: 'var(--background-default)',
          p: 3,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
