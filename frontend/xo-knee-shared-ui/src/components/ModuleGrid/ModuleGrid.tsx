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
import { ModuleGridCard, type ModuleGridCardData } from '../ModuleGridCard';

export interface ModuleGridProps {
  /**
   * Array of module card data
   */
  modules: ModuleGridCardData[];

  /**
   * Callback when a module card is clicked
   */
  onModuleClick?: (module: ModuleGridCardData) => void;

  /**
   * Optional container sx props
   */
  sx?: any;

  /**
   * Optional spacing between cards (default: 3)
   */
  spacing?: number;
}

/**
 * Module Grid Component
 * 
 * Renders module cards in a responsive grid with proper spacing and layout.
 */
export const ModuleGrid = React.forwardRef<HTMLDivElement, ModuleGridProps>(
  ({ modules, onModuleClick, sx, spacing = 3 }, ref) => {
    return (
      <Box ref={ref} sx={sx}>
        <Grid container spacing={spacing}>
          {modules.map((module) => (
            <Grid
              item
              xs={12}  // Mobile: 1 column
              sm={6}   // Tablet: 2 columns
              md={4}   // Desktop: 3 columns
              lg={3}   // Large: 4 columns
              key={module.id}
            >
              <ModuleGridCard
                module={module}
                onClick={() => onModuleClick?.(module)}
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }
);

ModuleGrid.displayName = 'ModuleGrid';

export default ModuleGrid;
