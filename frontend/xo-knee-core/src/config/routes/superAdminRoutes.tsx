/**
 * Super Admin Routes Configuration
 * 
 * Routes for super admin (admin management & modules)
 * Path prefix: /admin
 */

import type { RouteConfig } from '../../types/route.types';
import { Sentinel } from '../../core/boots/Sentinel';

/**
 * Get super admin routes
 */
export async function getSuperAdminRoutes(): Promise<RouteConfig[]> {
  return [
    {
      // Home — modules dashboard at /{orgCode}/modules.
      path: 'modules',
      code: 'admin-dashboard-home',
      name: 'Home',
      description: 'Modules dashboard',
      context: 'super-admin',
      access: 'super-admin',
      Component: Sentinel,
      showInSidebar: true,
      sidebarLabel: 'Home',
      sidebarIcon: 'LayoutDashboard',
      sidebarOrder: 1,
      breadcrumbLabel: 'Home',
    },
    {
      // Admin Management — admin list at /{orgCode}/admin-manage.
      path: 'admin-manage',
      code: 'admin-management',
      name: 'Admin Management',
      description: 'System administrators',
      context: 'super-admin',
      access: 'super-admin',
      Component: Sentinel,
      showInSidebar: true,
      sidebarLabel: 'Admin Management',
      sidebarIcon: 'ShieldAdmin',
      sidebarOrder: 2,
      breadcrumbLabel: 'Admin Management',
    },
    // NOTE: "User Management" (module users) is intentionally NOT in the super
    // admin's sidebar. Only MODULE_ADMINs create/manage module users. Super
    // admins manage module admins (Admin Management) and act as the approver of
    // last resort via the Requests inbox below.
    {
      // Module access requests inbox — /{orgCode}/requests
      path: 'requests',
      code: 'requests-inbox',
      name: 'Requests',
      description: 'Module access requests',
      context: 'super-admin',
      access: 'super-admin',
      Component: Sentinel, // registry Component unused for routing here
      showInSidebar: true,
      sidebarLabel: 'Requests',
      sidebarIcon: 'Mail',
      sidebarOrder: 4,
      breadcrumbLabel: 'Requests',
    },
    {
      path: 'admin-manage/add',
      code: 'admin-add',
      name: 'Add Admin',
      context: 'super-admin',
      access: 'super-admin',
      Component: Sentinel,
      showInSidebar: false,
      breadcrumbLabel: 'Add Admin',
    },
    {
      path: 'admin-manage/:id/edit',
      code: 'admin-edit',
      name: 'Edit Admin',
      context: 'super-admin',
      access: 'super-admin',
      Component: Sentinel,
      showInSidebar: false,
      breadcrumbLabel: 'Edit Admin',
    },
    {
      path: 'admin-manage/:id',
      code: 'admin-view',
      name: 'Admin Details',
      context: 'super-admin',
      access: 'super-admin',
      Component: Sentinel,
      showInSidebar: false,
      breadcrumbLabel: 'Admin Details',
    },
  ];
}
