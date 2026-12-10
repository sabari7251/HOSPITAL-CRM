import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Dashboard Page Component
 *
 * Complete healthcare ERP dashboard page with:
 * - Header with welcome message and customize button
 * - Module grid with all healthcare ERP modules
 * - Responsive layout
 * - Light/dark theme support
 */
import React from 'react';
import { Box, Container, useTheme } from '@mui/material';
import { DashboardHeader } from '../DashboardHeader';
import { ModuleGrid } from '../ModuleGrid';
/**
 * Dashboard Page Component
 *
 * Integrates header, module grid, and welcome message.
 * Used as the main home page of the Healthcare ERP application.
 */
export const DashboardPage = React.forwardRef(({ userName = 'Manickavel', subtitle = "Here's what's happening in your healthcare organization today.", modules, onModuleClick, onSortAZ, onSortZA, currentSort = 'none', sx, }, ref) => {
    const theme = useTheme();
    return (_jsx(Box, { ref: ref, sx: {
            width: '100%',
            minHeight: '100%',
            backgroundColor: theme.palette.background.default,
            ...sx,
        }, children: _jsx(Container, { maxWidth: "xl", disableGutters: true, sx: { width: '100%' }, children: _jsxs(Box, { sx: { py: { xs: 3, sm: 4, md: 5 }, px: { xs: 2, sm: 3, md: 4 } }, children: [_jsx(DashboardHeader, { userName: userName, subtitle: subtitle, onSortAZ: onSortAZ, onSortZA: onSortZA, currentSort: currentSort }), _jsx(ModuleGrid, { modules: modules, onModuleClick: onModuleClick, spacing: 3 })] }) }) }));
});
DashboardPage.displayName = 'DashboardPage';
export default DashboardPage;
//# sourceMappingURL=DashboardPage.js.map