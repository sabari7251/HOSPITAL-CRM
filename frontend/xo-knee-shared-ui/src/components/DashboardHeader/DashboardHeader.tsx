/**
 * Dashboard Header Component
 * 
 * Displays welcome message and optional controls for module welcome pages.
 * Features:
 * - Title / Personalized greeting with user name (enable/disableable)
 * - Subtitle with contextual information (enable/disableable)
 * - Optional sort controls (enable/disable via `showSort`)
 * - Optional custom actions slot
 * - Responsive layout
 * - Light/dark theme support
 */

import React, { type ReactNode } from 'react';
import { Box, Typography, useTheme, Stack } from '@mui/material';
import { Button } from '../Button/Button';
import { ArrowUp, ArrowDown } from 'lucide-react';

export interface DashboardHeaderProps {
  /**
   * Optional custom title override. Defaults to "Welcome back, {userName}!"
   */
  title?: string;

  /**
   * User's first name for personalized greeting
   */
  userName?: string;

  /**
   * Subtitle text
   */
  subtitle?: string;

  /**
   * Enable/disable personalized username in greeting (default: true)
   */
  showUserName?: boolean;

  /**
   * Enable/disable subtitle text (default: true)
   */
  showSubtitle?: boolean;

  /**
   * Enable/disable sort buttons (default: false)
   */
  showSort?: boolean;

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
   * Optional custom action buttons rendered on the right side
   */
  actions?: ReactNode;

  /**
   * Custom sx props for the container
   */
  sx?: any;
}

/**
 * Dashboard Header Component
 * 
 * Standard welcome page header across all module pages.
 * Props can be conditionally enabled or hidden/disabled cleanly via boolean flags (`showSort`, `showSubtitle`, etc.).
 */
export const DashboardHeader = React.forwardRef<HTMLDivElement, DashboardHeaderProps>(
  (
    {
      title,
      userName = 'Manickavel',
      subtitle = "Here's what's happening in your healthcare organization today.",
      showUserName = true,
      showSubtitle = true,
      showSort = false,
      onSortAZ,
      onSortZA,
      currentSort = 'none',
      actions,
      sx,
    },
    ref
  ) => {
    const theme = useTheme();

    const displayTitle = title ?? (showUserName ? `Welcome back, ${userName}!` : 'Welcome to Healthcare ERP');
    const shouldRenderSort = showSort || (showSort !== false && (onSortAZ || onSortZA));

    return (
      <Box
        ref={ref}
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 3, sm: 2 },
          mb: 4,
          ...sx,
        }}
      >
        {/* Left Section - Greeting & Title */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: '24px', sm: '26px', md: '28px' },
              fontWeight: 700,
              color: theme.palette.text.primary,
              mb: showSubtitle && subtitle ? 0.75 : 0,
              lineHeight: 1.2,
              wordBreak: 'break-word',
            }}
          >
            {displayTitle}
          </Typography>
          {showSubtitle && subtitle && (
            <Typography
              variant="body1"
              sx={{
                fontSize: '15px',
                fontWeight: 400,
                color: theme.palette.text.secondary,
                lineHeight: 1.5,
                maxWidth: '640px',
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {/* Right Section - Custom Actions & Optional Sort Controls */}
        {(actions || shouldRenderSort) && (
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{
              width: { xs: '100%', sm: 'auto' },
              display: 'flex',
              ml: { xs: 0, sm: 2, md: 3 },
            }}
          >
            {actions}

            {shouldRenderSort && (
              <Stack direction="row" spacing={1}>
                <Button
                  onClick={onSortAZ}
                  startIcon={<ArrowUp size={16} strokeWidth={1.8} />}
                  variant={currentSort === 'asc' ? 'contained' : 'outlined'}
                  size="small"
                  sx={{
                    px: 2,
                    borderRadius: 1,
                    backgroundColor: currentSort === 'asc' ? theme.palette.primary.main : 'transparent',
                    borderColor: theme.palette.divider,
                    color: currentSort === 'asc' ? '#FFFFFF' : theme.palette.text.primary,
                    fontWeight: 500,
                    fontSize: '13px',
                    textTransform: 'none',
                    transition: theme.transitions.create(['all']),
                    '&:hover': {
                      backgroundColor: currentSort === 'asc' 
                        ? theme.palette.primary.dark 
                        : theme.palette.action.hover,
                    },
                  }}
                >
                  A-Z
                </Button>

                <Button
                  onClick={onSortZA}
                  startIcon={<ArrowDown size={16} strokeWidth={1.8} />}
                  variant={currentSort === 'desc' ? 'contained' : 'outlined'}
                  size="small"
                  sx={{
                    px: 2,
                    borderRadius: 1,
                    backgroundColor: currentSort === 'desc' ? theme.palette.primary.main : 'transparent',
                    borderColor: theme.palette.divider,
                    color: currentSort === 'desc' ? '#FFFFFF' : theme.palette.text.primary,
                    fontWeight: 500,
                    fontSize: '13px',
                    textTransform: 'none',
                    transition: theme.transitions.create(['all']),
                    '&:hover': {
                      backgroundColor: currentSort === 'desc' 
                        ? theme.palette.primary.dark 
                        : theme.palette.action.hover,
                    },
                  }}
                >
                  Z-A
                </Button>
              </Stack>
            )}
          </Stack>
        )}
      </Box>
    );
  }
);

DashboardHeader.displayName = 'DashboardHeader';

export default DashboardHeader;
