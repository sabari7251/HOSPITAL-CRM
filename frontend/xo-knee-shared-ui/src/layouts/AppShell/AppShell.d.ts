import React, { type ReactNode } from 'react';
import { type HeaderProps } from '../Header';
export interface AppShellProps {
    children: ReactNode;
    headerProps: HeaderProps;
}
/**
 * Professional ERP layout: fixed Header and main content area.
 * For layouts that need sidebar, use HealthcareSidebar component directly.
 */
export declare function AppShell({ children, headerProps }: AppShellProps): React.JSX.Element;
//# sourceMappingURL=AppShell.d.ts.map