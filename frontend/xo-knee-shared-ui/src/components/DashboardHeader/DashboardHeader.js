import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Dashboard Header Component
 *
 * Displays welcome message and optional controls for module welcome pages.
 * Features:
 * - Title / Personalized greeting with user name (enable/disableable)
 * - Subtitle with contextual information (enable/disableable)
 * - Optional sort controls (enable/disable via `showSort`)
 * - Optional custom actions slot
 * - Responsive layout
 * - Light/dark theme support
 */
import React from 'react';
import { Box, Typography, useTheme, Stack } from '@mui/material';
import { Button } from '../Button/Button';
import { ArrowUp, ArrowDown } from 'lucide-react';
/**
 * Dashboard Header Component
 *
 * Standard welcome page header across all module pages.
 * Props can be conditionally enabled or hidden/disabled cleanly via boolean flags (`showSort`, `showSubtitle`, etc.).
 */
export const DashboardHeader = React.forwardRef(({ title, userName = 'Manickavel', subtitle = "Here's what's happening in your healthcare organization today.", showUserName = true, showSubtitle = true, showSort = false, onSortAZ, onSortZA, currentSort = 'none', actions, sx, }, ref) => {
    const theme = useTheme();
    const displayTitle = title ?? (showUserName ? `Welcome back, ${userName}!` : 'Welcome to Healthcare ERP');
    const shouldRenderSort = showSort || (showSort !== false && (onSortAZ || onSortZA));
    return (_jsxs(Box, { ref: ref, sx: {
            display: 'flex',
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 3, sm: 2 },
            mb: 4,
            ...sx,
        }, children: [_jsxs(Box, { sx: { flex: 1, minWidth: 0 }, children: [_jsx(Typography, { variant: "h3", sx: {
                            fontSize: { xs: '24px', sm: '26px', md: '28px' },
                            fontWeight: 700,
                            color: theme.palette.text.primary,
                            mb: showSubtitle && subtitle ? 0.75 : 0,
                            lineHeight: 1.2,
                            wordBreak: 'break-word',
                        }, children: displayTitle }), showSubtitle && subtitle && (_jsx(Typography, { variant: "body1", sx: {
                            fontSize: '15px',
                            fontWeight: 400,
                            color: theme.palette.text.secondary,
                            lineHeight: 1.5,
                            maxWidth: '640px',
                        }, children: subtitle }))] }), (actions || shouldRenderSort) && (_jsxs(Stack, { direction: "row", spacing: 1.5, alignItems: "center", sx: {
                    width: { xs: '100%', sm: 'auto' },
                    display: 'flex',
                    ml: { xs: 0, sm: 2, md: 3 },
                }, children: [actions, shouldRenderSort && (_jsxs(Stack, { direction: "row", spacing: 1, children: [_jsx(Button, { onClick: onSortAZ, startIcon: _jsx(ArrowUp, { size: 16, strokeWidth: 1.8 }), variant: currentSort === 'asc' ? 'contained' : 'outlined', size: "small", sx: {
                                    px: 2,
                                    borderRadius: 1,
                                    backgroundColor: currentSort === 'asc' ? theme.palette.primary.main : 'transparent',
                                    borderColor: theme.palette.divider,
                                    color: currentSort === 'asc' ? '#FFFFFF' : theme.palette.text.primary,
                                    fontWeight: 500,
                                    fontSize: '13px',
                                    textTransform: 'none',
                                    transition: theme.transitions.create(['all']),
                                    '&:hover': {
                                        backgroundColor: currentSort === 'asc'
                                            ? theme.palette.primary.dark
                                            : theme.palette.action.hover,
                                    },
                                }, children: "A-Z" }), _jsx(Button, { onClick: onSortZA, startIcon: _jsx(ArrowDown, { size: 16, strokeWidth: 1.8 }), variant: currentSort === 'desc' ? 'contained' : 'outlined', size: "small", sx: {
                                    px: 2,
                                    borderRadius: 1,
                                    backgroundColor: currentSort === 'desc' ? theme.palette.primary.main : 'transparent',
                                    borderColor: theme.palette.divider,
                                    color: currentSort === 'desc' ? '#FFFFFF' : theme.palette.text.primary,
                                    fontWeight: 500,
                                    fontSize: '13px',
                                    textTransform: 'none',
                                    transition: theme.transitions.create(['all']),
                                    '&:hover': {
                                        backgroundColor: currentSort === 'desc'
                                            ? theme.palette.primary.dark
                                            : theme.palette.action.hover,
                                    },
                                }, children: "Z-A" })] }))] }))] }));
});
DashboardHeader.displayName = 'DashboardHeader';
export default DashboardHeader;
//# sourceMappingURL=DashboardHeader.js.map