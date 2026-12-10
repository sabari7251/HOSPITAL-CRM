/**
 * Component style overrides (ported from vui-kit-v2 / Minimal, adapted to XO).
 * Applied to BOTH brand variants so the polished component feel (rounded cards,
 * soft shadows, neutral table heads, unstyled-caps buttons) is consistent. The
 * colors come from the active palette, so each variant keeps its own identity.
 *
 * NOTE: XO's createTheme is NOT in MUI cssVariables mode, so we use concrete
 * palette values (theme.palette.*) rather than theme.vars.*.
 */

import React from 'react';
import type { Components, Theme } from '@mui/material/styles';
import SvgIcon from '@mui/material/SvgIcon';
import { hexAlpha } from './palette';

export function buildComponents(cardShadow: string): Components<Theme> {
  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: 'inherit' },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 700 },
        sizeLarge: { minHeight: 48 },
        containedInherit: ({ theme }) => ({
          color: theme.palette.common.white,
          backgroundColor: theme.palette.grey[800],
          '&:hover': {
            color: theme.palette.common.white,
            backgroundColor: theme.palette.grey[900],
          },
        }),
      },
    },

    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          zIndex: 0,
          position: 'relative',
          boxShadow: cardShadow,
          borderRadius: Number(theme.shape.borderRadius) * 2,
        }),
      },
    },

    MuiCardHeader: {
      defaultProps: {
        titleTypographyProps: { variant: 'h6' },
        subheaderTypographyProps: { variant: 'body2' },
      },
      styleOverrides: {
        root: ({ theme }) => ({ padding: theme.spacing(3, 3, 0) }),
      },
    },

    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: ({ theme }) => ({
          borderColor: hexAlpha(theme.palette.grey[500], 0.16),
        }),
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: ({ theme }) => ({
          borderColor: hexAlpha(theme.palette.grey[500], 0.2),
        }),
      },
    },

    MuiTableCell: {
      styleOverrides: {
        head: ({ theme }) => ({
          fontSize: '0.875rem',
          color: theme.palette.text.secondary,
          fontWeight: 600,
          backgroundColor:
            theme.palette.mode === 'light' ? theme.palette.grey[200] : theme.palette.grey[800],
        }),
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({ ...theme.typography.body2 }),
      },
    },

    MuiFormControlLabel: {
      styleOverrides: {
        label: ({ theme }) => ({ ...theme.typography.body2 }),
      },
    },

    MuiLink: {
      defaultProps: { underline: 'hover' },
    },

    MuiBackdrop: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: hexAlpha(theme.palette.grey[900], 0.8),
        }),
        invisible: { background: 'transparent' },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500 },
      },
    },

    MuiCheckbox: {
      defaultProps: {
        size: 'small',
        icon: (
          <SvgIcon>
            <path d="M17.9 2.318A5 5 0 0 1 22.895 7.1l.005.217v10a5 5 0 0 1-4.783 4.995l-.217.005h-10a5 5 0 0 1-4.995-4.783l-.005-.217v-10a5 5 0 0 1 4.783-4.996l.217-.004h10Zm-.5 1.5h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-9a4 4 0 0 0-4-4Z" />
          </SvgIcon>
        ),
        checkedIcon: (
          <SvgIcon>
            <path d="M17 2a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm-1.625 7.255-4.13 4.13-1.75-1.75a.881.881 0 0 0-1.24 0c-.34.34-.34.89 0 1.24l2.38 2.37c.17.17.39.25.61.25.23 0 .45-.08.62-.25l4.75-4.75c.34-.34.34-.89 0-1.24a.881.881 0 0 0-1.24 0Z" />
          </SvgIcon>
        ),
        indeterminateIcon: (
          <SvgIcon>
            <path d="M17,2 C19.7614,2 22,4.23858 22,7 L22,17 C22,19.7614 19.7614,22 17,22 L7,22 C4.23858,22 2,19.7614 2,17 L2,7 C2,4.23858 4.23858,2 7,2 Z M15,11 L9,11 C8.44772,11 8,11.4477 8,12 C8,12.5523 8.44772,13 9,13 L15,13 C15.5523,13 16,12.5523 16,12 C16,11.4477 15.5523,11 15,11 Z" />
          </SvgIcon>
        ),
      },
    },

    MuiRadio: {
      defaultProps: { size: 'small' },
    },

    MuiTooltip: {
      defaultProps: { arrow: true },
    },
  };
}
