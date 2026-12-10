import { createTheme } from '@mui/material/styles';
import { typography, customTypography } from '../typography';
/**
 * Palette reads CSS custom properties (see styles/css/colors.css) so that
 * toggling `document.documentElement.dataset.theme` between 'light' and
 * 'dark' re-colors the whole app — Host and every MFE consuming this
 * theme — without needing to recreate the theme object or re-render.
 *
 * mode is still passed to MUI so components that branch on
 * theme.palette.mode (rare, but some MUI internals do) behave correctly.
 */
function buildPalette(mode) {
    return {
        mode,
        primary: {
            main: 'var(--brand-main)',
            light: 'var(--brand-light)',
            dark: 'var(--brand-dark)',
            contrastText: 'var(--brand-contrast-text)',
        },
        secondary: {
            main: 'var(--secondary-main)',
            light: 'var(--secondary-light)',
            dark: 'var(--secondary-dark)',
            contrastText: 'var(--secondary-contrast-text)',
        },
        success: {
            main: 'var(--success-main)',
            light: 'var(--success-light)',
            dark: 'var(--success-dark)',
            contrastText: 'var(--success-contrast-text)',
        },
        warning: {
            main: 'var(--warning-main)',
            light: 'var(--warning-light)',
            dark: 'var(--warning-dark)',
            contrastText: 'var(--warning-contrast-text)',
        },
        error: {
            main: 'var(--error-main)',
            light: 'var(--error-light)',
            dark: 'var(--error-dark)',
            contrastText: 'var(--error-contrast-text)',
        },
        info: {
            main: 'var(--info-main)',
            light: 'var(--info-light)',
            dark: 'var(--info-dark)',
            contrastText: 'var(--info-contrast-text)',
        },
        divider: 'var(--divider)',
        background: {
            default: 'var(--background-default)',
            paper: 'var(--background-paper)',
        },
        text: {
            primary: 'var(--text-primary)',
            secondary: 'var(--text-secondary)',
            disabled: 'var(--text-disabled)',
        },
    };
}
/**
 * Builds the shared MUI theme. Called once by <Host /> (in boots/) and
 * passed down via ThemeProvider. MFEs never call this themselves —
 * they consume the theme object provided by the Host through context/props.
 *
 * mode only affects palette.mode metadata; actual colors come from CSS
 * variables which are toggled separately (see hooks/useThemeMode.ts).
 */
export function buildTheme(mode = 'light') {
    return createTheme({
        palette: buildPalette(mode),
        typography: {
            ...typography,
        },
        shape: {
            borderRadius: 6,
        },
        spacing: 8,
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    body: {
                        backgroundColor: 'var(--background-default)',
                    },
                },
            },
            MuiButtonBase: {
                defaultProps: {
                    disableRipple: false,
                },
            },
            MuiButton: {
                defaultProps: {
                    disableElevation: true,
                },
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: 'var(--radius-md)',
                    },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                    },
                },
            },
            MuiCard: {
                defaultProps: {
                    variant: 'outlined',
                },
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-lg)',
                        borderColor: 'var(--border)',
                        boxShadow: 'none',
                    },
                },
            },
            MuiAppBar: {
                defaultProps: {
                    color: 'default',
                    elevation: 0,
                },
                styleOverrides: {
                    root: {
                        backgroundColor: 'var(--background-paper)',
                        borderBottom: '1px solid var(--divider)',
                    },
                },
            },
            MuiDrawer: {
                styleOverrides: {
                    paper: {
                        backgroundColor: 'var(--background-paper)',
                        borderRight: '1px solid var(--divider)',
                    },
                },
            },
            MuiTextField: {
                defaultProps: {
                    variant: 'outlined',
                    size: 'small',
                },
            },
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-md)',
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        fontWeight: 500,
                    },
                },
            },
            MuiTableCell: {
                styleOverrides: {
                    root: {
                        borderColor: 'var(--divider)',
                    },
                },
            },
            MuiDialog: {
                styleOverrides: {
                    paper: {
                        borderRadius: 'var(--radius-lg)',
                    },
                },
            },
            MuiTooltip: {
                defaultProps: {
                    arrow: true,
                },
            },
        },
    });
}
/** Non-MUI-variant extra typography, attached separately (see styles/typography.ts). */
export { customTypography };
//# sourceMappingURL=buildTheme.js.map