import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ASSET_PATHS } from '../../models/assets';

export interface LogoProps {
  /** Compact renders just the mark; full renders mark + wordmark. */
  variant?: 'full' | 'mark';
  height?: number;
}

/**
 * Renders the product logo (public/assets/logo/xolabslogo.png).
 * Falls back to a text wordmark ("XO Knee OS") in the brand color
 * if the image fails to load.
 */
export function Logo({ variant = 'full', height = 28 }: LogoProps) {
  const [failed, setFailed] = React.useState(false);
  const src = ASSET_PATHS.logo.light;

  if (failed) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box
          sx={{
            width: height,
            height,
            borderRadius: '999px',
            backgroundColor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography sx={{ color: 'primary.contrastText', fontWeight: 700, fontSize: height * 0.55 }}>
            X
          </Typography>
        </Box>
        {variant === 'full' && (
          <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}>
            XO Knee OS
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box
        component="img"
        src={src}
        alt="XO Knee OS"
        onError={() => setFailed(true)}
        sx={{ height, display: 'block' }}
      />
      {variant === 'full' && null /* logo file already includes wordmark */}
    </Box>
  );
}
