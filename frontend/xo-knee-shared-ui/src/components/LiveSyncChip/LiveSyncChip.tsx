import React from 'react';
import { Chip, ChipProps } from '@mui/material';

// Inherits all standard Material UI Chip props
export interface LiveSyncChipProps extends ChipProps {
  label?: string; // Optional: defaults to 'LIVE SYNC'
}

export function LiveSyncChip({ label = "LIVE SYNC", sx, ...rest }: LiveSyncChipProps) {
  return (
    <Chip 
      label={label} 
      sx={{ 
        fontWeight: 700, 
        backgroundColor: '#e6f4ea', 
        color: '#1e8e3e',
        borderRadius: 1.5,
        fontSize: '0.75rem',
        px: 1,
        ...sx
      }} 
      {...rest}
    />
  );
}