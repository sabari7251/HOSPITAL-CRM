import React from 'react';
export interface LogoProps {
    /** Compact renders just the mark; full renders mark + wordmark. */
    variant?: 'full' | 'mark';
    height?: number;
}
/**
 * Renders the product logo (public/assets/logo/xolabslogo.png).
 * Falls back to a text wordmark ("XO Knee OS") in the brand color
 * if the image fails to load.
 */
export declare function Logo({ variant, height }: LogoProps): React.JSX.Element;
//# sourceMappingURL=Logo.d.ts.map