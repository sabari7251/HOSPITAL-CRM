import React from 'react';
import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

export interface ButtonProps extends Omit<MuiButtonProps, 'disabled'> {
  /**
   * Disable the button. In addition to blocking clicks, this applies a clear
   * visual "disabled" treatment (muted background, dimmed text, not-allowed
   * cursor) so it reads as unavailable at a glance — not just slightly greyed.
   */
  disabled?: boolean;
  /**
   * Show a spinner and disable the button while an action is in flight.
   * Treated as disabled for interaction.
   */
  loading?: boolean;
}

/**
 * Button — the design-system button used across the app and MFEs.
 *
 * Wraps MUI Button so every button shares the same look, including a strong,
 * obvious disabled state (MUI's default disabled styling is easy to miss).
 * Pass `disabled` wherever a button should be unavailable (e.g. a Save button
 * with no unsaved changes); pass `loading` for in-flight actions.
 */
export function Button({
  disabled = false,
  loading = false,
  startIcon,
  children,
  sx,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <MuiButton
      {...rest}
      disabled={isDisabled}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : startIcon}
      sx={{
        borderRadius: 'var(--radius-md)',
        textTransform: 'none',
        fontWeight: 600,
        // Strong, obvious disabled treatment (applies to any variant).
        '&.Mui-disabled': {
          opacity: 0.6,
          cursor: 'not-allowed',
          pointerEvents: 'auto', // keep not-allowed cursor visible on hover
          color: 'var(--text-disabled, rgba(0,0,0,0.38))',
          backgroundColor:
            rest.variant === 'contained'
              ? 'var(--surface-hover, rgba(0,0,0,0.08))'
              : 'transparent',
          borderColor: rest.variant === 'outlined' ? 'var(--border)' : undefined,
          boxShadow: 'none',
        },
        ...sx,
      }}
    >
      {children}
    </MuiButton>
  );
}
