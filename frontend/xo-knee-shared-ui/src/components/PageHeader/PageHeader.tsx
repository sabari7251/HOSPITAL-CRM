import React, { type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export interface PageHeaderProps {
  title: string;
  description?: string;
  /** Usually a <Button variant="contained">, but any node works. */
  primaryAction?: ReactNode;
  /** Secondary buttons rendered to the left of primaryAction. */
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
}

/**
 * Standard header used at the top of every page in every MFE:
 * title + description + primary action, per the page design
 * philosophy in development-plan.md section 5.
 */
export function PageHeader({ title, description, primaryAction, actions, breadcrumbs }: PageHeaderProps) {
  return (
    <Box sx={{ mb: 3 }}>
      {breadcrumbs && <Box sx={{ mb: 1 }}>{breadcrumbs}</Box>}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
      >
        <Box>
          <Typography variant="h2" sx={{ color: 'text.primary' }}>
            {title}
          </Typography>
          {description && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {description}
            </Typography>
          )}
        </Box>
        {(actions || primaryAction) && (
          <Stack direction="row" spacing={1.5} alignItems="center" flexShrink={0}>
            {actions}
            {primaryAction}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
