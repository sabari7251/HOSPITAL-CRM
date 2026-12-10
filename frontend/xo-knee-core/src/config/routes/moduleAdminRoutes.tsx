/**
 * Module Admin Routes / Sidebar Configuration
 *
 * A module admin can:
 *  - see Home (their modules dashboard)
 *  - manage Module Users (for modules they administer)
 *  - review Requests routed to them (from their module users)
 *  - track My Requests (their own requests to administer more modules)
 *
 * Sidebar items are org-relative sub-paths; DynamicHealthcareSidebar prepends
 * /{orgCode}/ for the 'module-admin' context.
 */

import type { RouteConfig } from '../../types/route.types';
import { Sentinel } from '../../core/boots/Sentinel';

export async function getModuleAdminRoutes(): Promise<RouteConfig[]> {
  return [
    {
      path: 'modules',
      code: 'ma-home',
      name: 'Home',
      description: 'My modules',
      context: 'module-admin',
      access: 'module-admin',
      Component: Sentinel, // registry Component unused for routing
      showInSidebar: true,
      sidebarLabel: 'Home',
      sidebarIcon: 'LayoutDashboard',
      sidebarOrder: 1,
      breadcrumbLabel: 'Home',
    },
    {
      path: 'user-manage',
      code: 'ma-user-management',
      name: 'User Management',
      description: 'Module users',
      context: 'module-admin',
      access: 'module-admin',
      Component: Sentinel,
      showInSidebar: true,
      sidebarLabel: 'User Management',
      sidebarIcon: 'UserCog',
      sidebarOrder: 2,
      breadcrumbLabel: 'User Management',
    },
    {
      path: 'requests',
      code: 'ma-requests-inbox',
      name: 'Requests',
      description: 'Requests from module users',
      context: 'module-admin',
      access: 'module-admin',
      Component: Sentinel,
      showInSidebar: true,
      sidebarLabel: 'Requests',
      sidebarIcon: 'Mail',
      sidebarOrder: 3,
      breadcrumbLabel: 'Requests',
    },
    {
      path: 'my-requests',
      code: 'ma-my-requests',
      name: 'My Requests',
      description: 'My module access requests',
      context: 'module-admin',
      access: 'module-admin',
      Component: Sentinel,
      showInSidebar: true,
      sidebarLabel: 'My Requests',
      sidebarIcon: 'FileText',
      sidebarOrder: 4,
      breadcrumbLabel: 'My Requests',
    },
  ];
}
