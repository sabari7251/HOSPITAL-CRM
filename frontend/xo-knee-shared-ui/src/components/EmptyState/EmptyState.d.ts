import React, { type ReactNode } from 'react';
export interface EmptyStateProps {
    title?: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
}
/**
 * Standard "no data" state. Every list/table page must render this
 * when a query resolves with zero items, per the page design
 * philosophy in development-plan.md section 5.
 */
export declare function EmptyState({ title, description, icon, action, }: EmptyStateProps): React.JSX.Element;
//# sourceMappingURL=EmptyState.d.ts.map