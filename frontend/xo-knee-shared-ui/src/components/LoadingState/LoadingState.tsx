import React from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';

export interface LoadingStateProps {
  /** 'table' renders skeleton rows; 'spinner' renders a centered spinner. */
  variant?: 'table' | 'spinner' | 'card';
  rows?: number;
}

/**
 * Standard loading state. Prefer 'table' variant for list/table pages
 * (skeleton rows communicate structure while data loads) and 'spinner'
 * for smaller/inline regions.
 */
export function LoadingState({ variant = 'spinner', rows = 5 }: LoadingStateProps) {
  if (variant === 'table') {
    return (
      <Stack spacing={1.5} sx={{ py: 1 }}>
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} variant="rounded" height={48} sx={{ borderRadius: 'var(--radius-md)' }} />
        ))}
      </Stack>
    );
  }

  if (variant === 'card') {
    return (
      <Stack spacing={1.5}>
        <Skeleton variant="rounded" height={24} width="40%" />
        <Skeleton variant="rounded" height={16} width="70%" />
        <Skeleton variant="rounded" height={16} width="55%" />
      </Stack>
    );
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
      <CircularProgress size={32} />
    </Box>
  );
}
