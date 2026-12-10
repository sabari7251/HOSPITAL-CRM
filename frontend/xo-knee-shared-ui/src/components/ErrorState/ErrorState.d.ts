import React from 'react';
export interface ErrorStateProps {
    title?: string;
    description?: string;
    onRetry?: () => void;
}
/**
 * Standard error state for failed queries/mutations. Every data-driven
 * page must render this on error, per development-plan.md section 5.
 */
export declare function ErrorState({ title, description, onRetry, }: ErrorStateProps): React.JSX.Element;
//# sourceMappingURL=ErrorState.d.ts.map