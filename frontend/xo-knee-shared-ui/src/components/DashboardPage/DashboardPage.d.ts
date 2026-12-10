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
import type { ModuleGridCardData } from '../ModuleGridCard';
export interface DashboardPageProps {
    /**
     * User's first name for personalized greeting
     */
    userName?: string;
    /**
     * Subtitle text
     */
    subtitle?: string;
    /**
     * Array of module cards to display
     */
    modules: ModuleGridCardData[];
    /**
     * Callback when a module card is clicked
     */
    onModuleClick?: (module: ModuleGridCardData) => void;
    /**
     * Callback when A-Z sort is clicked
     */
    onSortAZ?: () => void;
    /**
     * Callback when Z-A sort is clicked
     */
    onSortZA?: () => void;
    /**
     * Current sort direction
     */
    currentSort?: 'asc' | 'desc' | 'none';
    /**
     * Optional container sx props
     */
    sx?: any;
}
/**
 * Dashboard Page Component
 *
 * Integrates header, module grid, and welcome message.
 * Used as the main home page of the Healthcare ERP application.
 */
export declare const DashboardPage: React.ForwardRefExoticComponent<DashboardPageProps & React.RefAttributes<HTMLDivElement>>;
export default DashboardPage;
//# sourceMappingURL=DashboardPage.d.ts.map