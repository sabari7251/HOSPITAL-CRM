import React, { type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

/**
 * Standard "no data" state. Every list/table page must render this
 * when a query resolves with zero items, per the page design
 * philosophy in development-plan.md section 5.
 */
export function EmptyState({
  title = 'Nothing here yet',
  description = 'There is no data to show right now.',
  icon,
  action,
}: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        py: 8,
        px: 3,
        color: 'text.secondary',
      }}
    >
      <Box sx={{ mb: 2, color: 'text.disabled', display: 'flex' }}>
        {icon ?? <InboxOutlinedIcon sx={{ fontSize: 48 }} />}
      </Box>
      <Typography variant="h4" sx={{ color: 'text.primary', mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ maxWidth: 360, mb: action ? 2 : 0 }}>
        {description}
      </Typography>
      {action}
    </Box>
  );
}
