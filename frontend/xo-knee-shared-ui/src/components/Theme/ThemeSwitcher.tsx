import React, { useState } from 'react';
import {
  IconButton, Popover, Box, Typography, ToggleButton, ToggleButtonGroup, Tooltip, Divider,
} from '@mui/material';
import { useThemeController, type ThemeVariant } from '@xo-knee/host-config/theme/ThemeController';

/**
 * ThemeSwitcher — a compact visual control (icon button + popover) to switch the brand
 * variant (XO / Minimal) and light/dark mode. Drop it in the header/toolbar.
 */
export const ThemeSwitcher: React.FC<{ size?: 'small' | 'medium' }> = ({ size = 'medium' }) => {
  const { variant, mode, setVariant, setMode } = useThemeController();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  return (
    <>
      <Tooltip title="Theme settings">
        <IconButton
          size={size}
          onClick={(e) => setAnchorEl(e.currentTarget)}
          aria-label="Theme settings"
          sx={{ color: 'text.secondary' }}
        >
          <Box
            component="span"
            sx={(t) => ({
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${t.palette.primary.main} 50%, ${t.palette.secondary.main} 50%)`,
              boxShadow: '0 0 0 1px rgba(0,0,0,0.1)',
            })}
          />
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { p: 2, width: 260 } } }}
      >
        <Typography variant="subtitle2" sx={{ mb: 1 }}>Appearance</Typography>

        <Typography variant="caption" color="text.secondary">Brand theme</Typography>
        <ToggleButtonGroup
          fullWidth exclusive size="small" value={variant}
          onChange={(_, v: ThemeVariant | null) => v && setVariant(v)}
          sx={{ mt: 0.5, mb: 2 }}
        >
          <ToggleButton value="xo">XO</ToggleButton>
          <ToggleButton value="minimal">Minimal</ToggleButton>
        </ToggleButtonGroup>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="caption" color="text.secondary">Mode</Typography>
        <ToggleButtonGroup
          fullWidth exclusive size="small" value={mode}
          onChange={(_, m: 'light' | 'dark' | null) => m && setMode(m)}
          sx={{ mt: 0.5 }}
        >
          <ToggleButton value="light">Light</ToggleButton>
          <ToggleButton value="dark">Dark</ToggleButton>
        </ToggleButtonGroup>
      </Popover>
    </>
  );
};

export default ThemeSwitcher;
