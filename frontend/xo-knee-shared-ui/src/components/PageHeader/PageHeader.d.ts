import React, { type ReactNode } from 'react';
export interface PageHeaderProps {
    title: string;
    description?: string;
    /** Usually a <Button variant="contained">, but any node works. */
    primaryAction?: ReactNode;
    /** Secondary buttons rendered to the left of primaryAction. */
    actions?: ReactNode;
    breadcrumbs?: ReactNode;
}
/**
 * Standard header used at the top of every page in every MFE:
 * title + description + primary action, per the page design
 * philosophy in development-plan.md section 5.
 */
export declare function PageHeader({ title, description, primaryAction, actions, breadcrumbs }: PageHeaderProps): React.JSX.Element;
//# sourceMappingURL=PageHeader.d.ts.map