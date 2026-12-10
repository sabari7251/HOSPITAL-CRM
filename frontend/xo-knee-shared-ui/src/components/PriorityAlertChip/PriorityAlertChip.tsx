import React from 'react';
import { Chip, ChipProps } from '@mui/material';

// We extend ChipProps so you can pass custom styles (like sx) when you call it
export interface PriorityAlertChipProps extends Omit<ChipProps, 'color'> {
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export function PriorityAlertChip({ priority, sx, ...rest }: PriorityAlertChipProps) {
  const styles = {
    CRITICAL: { bg: '#fee2e2', color: '#dc2626' },
    HIGH: { bg: '#fef3c7', color: '#d97706' },
    MEDIUM: { bg: '#e0e7ff', color: '#4f46e5' },
    LOW: { bg: '#f1f5f9', color: '#64748b' } // Slate/Gray for low priority alerts
  };

  const { bg, color } = styles[priority];

  return (
    <Chip 
      label={priority} 
      sx={{ 
        width: 90, 
        fontWeight: 700, 
        backgroundColor: bg, 
        color: color, 
        borderRadius: 2, 
        mr: 3,
        ...sx // This allows you to override width or margin on the fly
      }} 
      {...rest}
    />
  );
}