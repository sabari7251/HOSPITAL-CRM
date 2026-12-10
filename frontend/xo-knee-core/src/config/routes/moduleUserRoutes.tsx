/**
 * Module User Routes / Sidebar Configuration
 *
 * A module user can:
 *  - see Home (their modules)
 *  - track My Requests (to use another module / extra capabilities)
 */

import type { RouteConfig } from '../../types/route.types';
import { Sentinel } from '../../core/boots/Sentinel';

export async function getModuleUserRoutes(): Promise<RouteConfig[]> {
  return [
    {
      path: 'modules',
      code: 'mu-home',
      name: 'Home',
      description: 'My modules',
      context: 'module-user',
      access: 'module-user',
      Component: Sentinel, // registry Component unused for routing
      showInSidebar: true,
      sidebarLabel: 'Home',
      sidebarIcon: 'LayoutDashboard',
      sidebarOrder: 1,
      breadcrumbLabel: 'Home',
    },
    {
      path: 'my-requests',
      code: 'mu-my-requests',
      name: 'My Requests',
      description: 'My module access requests',
      context: 'module-user',
      access: 'module-user',
      Component: Sentinel,
      showInSidebar: true,
      sidebarLabel: 'My Requests',
      sidebarIcon: 'FileText',
      sidebarOrder: 2,
      breadcrumbLabel: 'My Requests',
    },
  ];
}
