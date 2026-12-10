/**
 * Module Card Component
 * Displays a single module tile with icon, title, and description
 * Reusable across the application for module discovery and navigation
 *
 * @example
 * ```tsx
 * <ModuleCard
 *   module={moduleInfo}
 *   onClick={() => navigate(moduleInfo.basePath)}
 * />
 * ```
 */
import React from 'react';
import type { ModuleInfo } from '../types/module.types';
export interface ModuleCardProps {
    /**
     * Module configuration object
     */
    module: ModuleInfo;
    /**
     * Callback when card is clicked
     */
    onClick: () => void;
    /**
     * Optional custom styling for the card
     */
    sx?: any;
    /**
     * Optional icon size override (default: 40)
     */
    iconSize?: number;
    /**
     * Optional card height override
     */
    height?: string | number;
    /**
     * Optional - show/hide description
     */
    showDescription?: boolean;
    /**
     * Optional custom hover effect
     */
    disableHover?: boolean;
}
/**
 * ModuleCard Component
 *
 * Features:
 * - Displays module icon, title, and description
 * - Hover animation (lift effect with shadow)
 * - Responsive design
 * - Customizable styling
 * - Color-coded by module
 * - Tooltip support
 *
 * @example
 * ```tsx
 * import { ModuleCard, getEnabledModules } from '@xo-knee/shared';
 *
 * function ModuleList() {
 *   const modules = getEnabledModules();
 *   return (
 *     <Grid container spacing={3}>
 *       {modules.map(module => (
 *         <Grid item xs={12} sm={6} md={4} key={module.id}>
 *           <ModuleCard
 *             module={module}
 *             onClick={() => navigate(module.basePath)}
 *           />
 *         </Grid>
 *       ))}
 *     </Grid>
 *   );
 * }
 * ```
 */
export declare const ModuleCard: React.FC<ModuleCardProps>;
export default ModuleCard;
//# sourceMappingURL=ModuleCard.d.ts.map