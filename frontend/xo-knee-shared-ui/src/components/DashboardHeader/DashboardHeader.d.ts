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
import React, { type ReactNode } from 'react';
export interface DashboardHeaderProps {
    /**
     * Optional custom title override. Defaults to "Welcome back, {userName}!"
     */
    title?: string;
    /**
     * User's first name for personalized greeting
     */
    userName?: string;
    /**
     * Subtitle text
     */
    subtitle?: string;
    /**
     * Enable/disable personalized username in greeting (default: true)
     */
    showUserName?: boolean;
    /**
     * Enable/disable subtitle text (default: true)
     */
    showSubtitle?: boolean;
    /**
     * Enable/disable sort buttons (default: false)
     */
    showSort?: boolean;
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
     * Optional custom action buttons rendered on the right side
     */
    actions?: ReactNode;
    /**
     * Custom sx props for the container
     */
    sx?: any;
}
/**
 * Dashboard Header Component
 *
 * Standard welcome page header across all module pages.
 * Props can be conditionally enabled or hidden/disabled cleanly via boolean flags (`showSort`, `showSubtitle`, etc.).
 */
export declare const DashboardHeader: React.ForwardRefExoticComponent<DashboardHeaderProps & React.RefAttributes<HTMLDivElement>>;
export default DashboardHeader;
//# sourceMappingURL=DashboardHeader.d.ts.map