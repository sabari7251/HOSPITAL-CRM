import React from 'react';
export type TableActionsVariant = 'icons' | 'buttons' | 'outlined' | 'menu' | 'grouped';
export interface TableActionsProps {
    /** Callback when View action is clicked */
    onView?: () => void;
    /** Callback when Edit action is clicked */
    onEdit?: () => void;
    /** Callback when Delete action is clicked */
    onDelete?: () => void;
    /** Show/hide individual action controls */
    showView?: boolean;
    showEdit?: boolean;
    showDelete?: boolean;
    /** Label overrides */
    viewLabel?: string;
    editLabel?: string;
    deleteLabel?: string;
    /** Display variant style (defaults to 'grouped') */
    variant?: TableActionsVariant;
    /** Size for buttons/icons */
    size?: 'small' | 'medium';
    /** Disabled state */
    disabled?: boolean;
}
/**
 * Standard reusable table row action triggers (View, Edit, Delete).
 * Supports 5 distinct visual variants: 'grouped' (default), 'icons', 'buttons', 'outlined', 'menu'.
 */
export declare const TableActions: React.FC<TableActionsProps>;
export default TableActions;
//# sourceMappingURL=TableActions.d.ts.map