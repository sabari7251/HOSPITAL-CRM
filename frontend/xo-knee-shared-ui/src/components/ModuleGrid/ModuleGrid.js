import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Module Grid Component
 *
 * Displays healthcare ERP modules in a responsive grid layout.
 * Features:
 * - 4 columns on desktop, 2 on tablet, 1 on mobile
 * - Data-driven rendering from configuration
 * - Consistent spacing and alignment
 * - Responsive MUI Grid
 */
import React from 'react';
import { Grid, Box } from '@mui/material';
import { ModuleGridCard } from '../ModuleGridCard';
/**
 * Module Grid Component
 *
 * Renders module cards in a responsive grid with proper spacing and layout.
 */
export const ModuleGrid = React.forwardRef(({ modules, onModuleClick, sx, spacing = 3 }, ref) => {
    return (_jsx(Box, { ref: ref, sx: sx, children: _jsx(Grid, { container: true, spacing: spacing, children: modules.map((module) => (_jsx(Grid, { item: true, xs: 12, sm: 6, md: 4, lg: 3, children: _jsx(ModuleGridCard, { module: module, onClick: () => onModuleClick?.(module) }) }, module.id))) }) }));
});
ModuleGrid.displayName = 'ModuleGrid';
export default ModuleGrid;
//# sourceMappingURL=ModuleGrid.js.map