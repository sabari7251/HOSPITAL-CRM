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
import { type ModuleGridCardData } from '../ModuleGridCard';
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
export declare const ModuleGrid: React.ForwardRefExoticComponent<ModuleGridProps & React.RefAttributes<HTMLDivElement>>;
export default ModuleGrid;
//# sourceMappingURL=ModuleGrid.d.ts.map