import type { ReactNode } from 'react';
/**
 * Navigation model consumed by the Host sidebar. Each MFE contributes
 * (eventually) its own nav entry; for the skeleton phase these are
 * defined centrally in the Host's config, but the shape lives here so
 * both Host and shared components (e.g. Breadcrumbs) agree on it.
 */
export interface NavItem {
    id: string;
    label: string;
    path: string;
    icon?: ReactNode;
    /** Sub-items render as a collapsible group under the category. */
    children?: NavItem[];
}
export interface NavCategory {
    id: string;
    label: string;
    items: NavItem[];
}
export interface BreadcrumbItem {
    label: string;
    path?: string;
}
//# sourceMappingURL=navigation.d.ts.map