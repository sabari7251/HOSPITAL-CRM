/**
 * Dashboard Page Component
 * 
 * Complete healthcare ERP dashboard page with:
 * - Header with welcome message and customize button
 * - Module grid with all healthcare ERP modules
 * - Responsive layout
 * - Light/dark theme support
 */

import React from 'react';
import { Box, Container, useTheme } from '@mui/material';
import { DashboardHeader } from '../DashboardHeader';
import { ModuleGrid } from '../ModuleGrid';
import type { ModuleGridCardData } from '../ModuleGridCard';

export interface DashboardPageProps {
  /**
   * User's first name for personalized greeting
   */
  userName?: string;

  /**
   * Subtitle text
   */
  subtitle?: string;

  /**
   * Array of module cards to display
   */
  modules: ModuleGridCardData[];

  /**
   * Callback when a module card is clicked
   */
  onModuleClick?: (module: ModuleGridCardData) => void;

  /**
   * Callback when A-Z sort is clicked
   */
  onSortAZ?: () => void;

  /**
   * Callback when Z-A sort is clicked
   */
  onSortZA?: () => void;

  /**
   * Current sort direction
   */
  currentSort?: 'asc' | 'desc' | 'none';

  /**
   * Optional container sx props
   */
  sx?: any;
}

/**
 * Dashboard Page Component
 * 
 * Integrates header, module grid, and welcome message.
 * Used as the main home page of the Healthcare ERP application.
 */
export const DashboardPage = React.forwardRef<HTMLDivElement, DashboardPageProps>(
  (
    {
      userName = 'Manickavel',
      subtitle = "Here's what's happening in your healthcare organization today.",
      modules,
      onModuleClick,
      onSortAZ,
      onSortZA,
      currentSort = 'none',
      sx,
    },
    ref
  ) => {
    const theme = useTheme();

    return (
      <Box
        ref={ref}
        sx={{
          width: '100%',
          minHeight: '100%',
          backgroundColor: theme.palette.background.default,
          ...sx,
        }}
      >
        <Container maxWidth="xl" disableGutters sx={{ width: '100%' }}>
          <Box sx={{ py: { xs: 3, sm: 4, md: 5 }, px: { xs: 2, sm: 3, md: 4 } }}>
            {/* Dashboard Header */}
            <DashboardHeader
              userName={userName}
              subtitle={subtitle}
              onSortAZ={onSortAZ}
              onSortZA={onSortZA}
              currentSort={currentSort}
            />

            {/* Module Grid */}
            <ModuleGrid
              modules={modules}
              onModuleClick={onModuleClick}
              spacing={3}
            />
          </Box>
        </Container>
      </Box>
    );
  }
);

DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
