import React, { type ReactNode } from 'react';
export interface LoginLayoutProps {
    children: ReactNode;
    title?: string;
    subtitle?: string;
}
/**
 * Centered card-based layout for login/auth pages. Renders logo,
 * title, and children (form) inside a soft-rounded card on a
 * full-screen background. Used by Host /login route.
 */
export declare function LoginLayout({ children, title, subtitle }: LoginLayoutProps): React.JSX.Element;
//# sourceMappingURL=LoginLayout.d.ts.map