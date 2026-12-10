import { LoadingState } from '@xo-knee/shared';
import React from 'react';
import { Box, CircularProgress, Typography, Backdrop } from '@mui/material';

interface LoadingOverlayProps {
  open: boolean;
  message?: string;
}

/**
 * Loading Overlay Component
 * Displays a full-screen loading overlay with spinner
 */
const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ open, message = 'Loading...' }) => {
  return (
    <Backdrop
      sx={{ 
        color: '#fff', 
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
      }}
      open={open}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2
        }}
      >
        <CircularProgress color="inherit" />
        {message && (
          <Typography variant="body1" sx={{ color: '#fff' }}>
            {message}
          </Typography>
        )}
      </Box>
    </Backdrop>
  );
};

export default LoadingOverlay;
