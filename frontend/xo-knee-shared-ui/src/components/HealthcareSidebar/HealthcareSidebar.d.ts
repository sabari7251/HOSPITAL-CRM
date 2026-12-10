/**
 * Healthcare ERP Sidebar Component
 *
 * Dynamic sidebar that renders module categories and their modules.
 * Data-driven from ModuleCategory configuration.
 *
 * Features:
 * - Category grouping with icons
 * - Collapsible categories
 * - Module list under each category
 * - Collapse/expand sidebar functionality
 * - Dark navy background (#0B2148)
 * - Lucide icons throughout
 * - Active state highlighting
 * - Responsive design (persistent on desktop, drawer on mobile)
 * - Light/dark theme support
 */
import React from 'react';
import type { ModuleCategory } from '../../types/navigation.types';
export interface HealthcareSidebarProps {
    categories: ModuleCategory[];
    onItemClick?: (moduleId: string, categoryId: string) => void;
    open?: boolean;
    onClose?: () => void;
    variant?: 'permanent' | 'temporary';
    onCollapseChange?: (collapsed: boolean) => void;
}
/**
 * Healthcare ERP Sidebar Component
 *
 * Renders module categories dynamically from configuration.
 * Categories can be collapsed/expanded independently.
 * Modules are clickable and navigate to their routes.
 */
export declare const HealthcareSidebar: React.ForwardRefExoticComponent<HealthcareSidebarProps & React.RefAttributes<HTMLDivElement>>;
export default HealthcareSidebar;
//# sourceMappingURL=HealthcareSidebar.d.ts.map