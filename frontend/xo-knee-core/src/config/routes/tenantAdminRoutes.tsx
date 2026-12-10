/**
 * Tenant Admin Routes Configuration
 * 
 * Routes for tenant admin (client management & onboarding)
 * Path prefix: /clients
 */

import type { RouteConfig } from '../../types/route.types';
import {
  TenantAdminHome,
  TenantAdminDashboard,
  AddClient,
  ViewClient,
  EditClient,
  ClientsSettings,
} from '@xo-knee/enterprise-admin';
import { Outlet } from 'react-router-dom';

/**
 * Get tenant admin routes
 */
export async function getTenantAdminRoutes(): Promise<RouteConfig[]> {
  return [
    {
      // Tenant Admin Home Overview
      path: 'home',
      code: 'TA-HOME',
      name: 'Home',
      description: 'Tenant admin overview and home',
      context: 'tenant-admin',
      access: 'tenant-admin',
      Component: TenantAdminHome,
      showInSidebar: true,
      sidebarLabel: 'Home',
      sidebarIcon: 'Home',
      sidebarOrder: 1,
      breadcrumbLabel: 'Home',
      layout: 'default',
    },

    {
      // Root clients page / Onboard list
      index: true,
      path: '',  // Empty path for index route - represents /clients
      code: 'TA-CLIENTS',
      name: 'Clients',
      description: 'List and manage all clients',
      context: 'tenant-admin',
      access: 'tenant-admin',
      Component: TenantAdminDashboard,
      showInSidebar: true,
      sidebarLabel: 'Clients',
      sidebarIcon: 'Building2',
      sidebarOrder: 2,
      breadcrumbLabel: 'Clients',
      layout: 'default',
      showHeader: true,
      showSidebar: true,
      transition: false,
    },

    {
      // Add new client (Client Onboarding)
      path: 'add',
      code: 'TA-ADD',
      name: 'Onboard Client',
      description: 'Onboard a new client/organization',
      context: 'tenant-admin',
      access: 'tenant-admin',
      Component: AddClient,
      showInSidebar: false,  // Accessible via "Onboard New Client" button on Clients list page
      sidebarLabel: 'Onboarding',
      sidebarIcon: 'UserPlus',
      sidebarOrder: 3,
      breadcrumbLabel: 'Add Client',
      layout: 'default',
    },

    {
      // View client details
      path: ':clientId',
      code: 'TA-VIEW',
      name: 'View Client',
      description: 'View client details and information',
      context: 'tenant-admin',
      access: 'tenant-admin',
      Component: ViewClient,
      showInSidebar: false,
      breadcrumbLabel: 'View',
      layout: 'default',
    },

    {
      // Edit client
      path: ':clientId/edit',
      code: 'TA-EDIT',
      name: 'Edit Client',
      description: 'Edit client information',
      context: 'tenant-admin',
      access: 'tenant-admin',
      Component: EditClient,
      showInSidebar: false,
      breadcrumbLabel: 'Edit',
      layout: 'default',
    },

    {
      // Settings - Add to tenant-admin routes directly
      path: 'settings',
      code: 'TA-SETTINGS',
      name: 'Settings',
      description: 'Organization and system settings',
      context: 'tenant-admin',
      access: 'tenant-admin',
      Component: ClientsSettings,
      showInSidebar: true,
      sidebarLabel: 'Settings',
      sidebarIcon: 'Cog',
      sidebarOrder: 99,
      breadcrumbLabel: 'Settings',
      layout: 'default',
    },
  ];
}

/**
 * Get tenant admin root route (wrapper for nested routes)
 */
export function getTenantAdminRootRoute(): RouteConfig {
  return {
    path: 'clients',
    code: 'TA',
    name: 'Tenant Admin',
    description: 'Client and organization management',
    context: 'tenant-admin',
    access: 'tenant-admin',
    Component: Outlet,
    layout: 'default',
    showHeader: true,
    showSidebar: true,
    children: [],
  };
}
