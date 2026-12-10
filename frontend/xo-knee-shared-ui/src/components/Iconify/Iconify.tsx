import React from 'react';
import { Icon } from '@iconify/react';
import { Box, SxProps, Theme } from '@mui/material';

export interface IconifyProps {
  icon: string;
  width?: number;
  height?: number;
  sx?: SxProps<Theme>;
  [key: string]: any;
}

/**
 * Iconify Component
 * Wrapper around @iconify/react Icon component
 */
export const Iconify: React.FC<IconifyProps> = ({
  icon,
  width = 24,
  height = width,
  sx,
  ...other
}) => {
  return (
    <Box
      component={Icon}
      icon={icon}
      sx={{
        width,
        height,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...sx,
      }}
      {...other}
    />
  );
};

export default Iconify;
