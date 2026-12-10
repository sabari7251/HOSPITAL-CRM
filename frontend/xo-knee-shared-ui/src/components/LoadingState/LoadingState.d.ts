import React from 'react';
export interface LoadingStateProps {
    /** 'table' renders skeleton rows; 'spinner' renders a centered spinner. */
    variant?: 'table' | 'spinner' | 'card';
    rows?: number;
}
/**
 * Standard loading state. Prefer 'table' variant for list/table pages
 * (skeleton rows communicate structure while data loads) and 'spinner'
 * for smaller/inline regions.
 */
export declare function LoadingState({ variant, rows }: LoadingStateProps): React.JSX.Element;
//# sourceMappingURL=LoadingState.d.ts.map