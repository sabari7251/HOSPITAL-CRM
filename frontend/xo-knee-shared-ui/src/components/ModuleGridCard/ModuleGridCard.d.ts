/**
 * Module Grid Card Component
 *
 * Healthcare ERP module launcher card with:
 * - Soft pastel icon containers (color-coded by module)
 * - Module title and description
 * - Arrow icon for interaction cue
 * - Hover animations (lift effect)
 * - Responsive sizing
 * - Lucide icons throughout
 */
import React from 'react';
export interface ModuleGridCardData {
    /**
     * Unique module identifier
     */
    id: string;
    /**
     * Module code (e.g., 'HIS', 'OPD', 'PACS')
     */
    code: string;
    /**
     * Module title
     */
    title: string;
    /**
     * Module description
     */
    description: string;
    /**
     * Lucide icon name (e.g., 'Users', 'Stethoscope')
     */
    iconName: string;
    /**
     * Icon background color (pastel)
     */
    iconBg: string;
    /**
     * Icon color
     */
    iconColor: string;
    /**
     * Category icon name (e.g., 'Stethoscope', 'DollarSign')
     */
    categoryIconName?: string;
    /**
     * Category color
     */
    categoryColor?: string;
}
export interface ModuleGridCardProps {
    /**
     * Module card data
     */
    module: ModuleGridCardData;
    /**
     * Callback when card is clicked
     */
    onClick?: () => void;
    /**
     * Optional custom styling
     */
    sx?: any;
}
/**
 * Module Grid Card Component
 *
 * Displays a single module in the healthcare ERP dashboard grid.
 * Features soft pastel icon containers, smooth hover animations, and responsive design.
 */
export declare const ModuleGridCard: React.ForwardRefExoticComponent<ModuleGridCardProps & React.RefAttributes<HTMLDivElement>>;
export default ModuleGridCard;
//# sourceMappingURL=ModuleGridCard.d.ts.map