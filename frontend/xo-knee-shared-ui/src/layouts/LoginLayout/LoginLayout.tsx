import React, { type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Logo } from '../../components/Logo';

export interface LoginLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

/**
 * Centered card-based layout for login/auth pages. Renders logo,
 * title, and children (form) inside a soft-rounded card on a
 * full-screen background. Used by Host /login route.
 */
export function LoginLayout({ children, title = 'Sign in', subtitle }: LoginLayoutProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--background-default)',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 400,
          borderRadius: 'var(--radius-lg)',
          p: 4,
        }}
      >
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Logo height={40} />
          </Box>

          <Stack spacing={0.5} sx={{ textAlign: 'center' }}>
            <Typography variant="h4">{title}</Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            )}
          </Stack>

          {children}
        </Stack>
      </Card>
    </Box>
  );
}
