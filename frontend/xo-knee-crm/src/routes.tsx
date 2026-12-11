import { IRoute } from '@xo-knee/types';

/**
 * MFE Routes Definition
 * 
 * Module: CRM
 * Routes exported to host application via Module Federation
 * Automatically discovered and registered by Sentinel component
 * 
 * Features:
 * - Role-based access control (RBAC)
 * - Permission-based access
 * - Lazy loading via Module Federation
 * - Type-safe route definitions
 */

export const MODULE_ID = 'CRM';
export const MODULE_NAME = 'CRM';
export const MODULE_DESCRIPTION = 'CRM - Healthcare Module';

/**
 * Main routes for this MFE
 * Automatically discovered by host and registered with Sentinel
 */
export const routes: IRoute[] = [
  {
    id: 'CRM-root',
    path: '/crm',
    name: 'CRM',
    label: 'CRM',
    icon: 'LayoutDashboard',
    requiredRoles: ['ADMIN', 'USER'],
    requiredPermissions: ['view_CRM'],
    meta: {
      category: 'support',
      description: 'CRM module',
    },
    children: [
      {
        id: 'CRM-dashboard',
        path: '/crm/dashboard',
        name: 'Dashboard',
        label: 'Dashboard',
        icon: 'LayoutDashboard',
        meta: { isDefault: true },
      },
      {
        id: 'CRM-leads',
        path: '/crm/leads',
        name: 'Leads',
        label: 'Leads',
        icon: 'Users',
      },
      {
        id: 'CRM-contacts',
        path: '/crm/contacts',
        name: 'Contacts',
        label: 'Contacts',
        icon: 'Contact',
      },
      {
        id: 'CRM-companies',
        path: '/crm/companies',
        name: 'Companies',
        label: 'Companies',
        icon: 'Building2',
      },
      {
        id: 'CRM-deals',
        path: '/crm/deals',
        name: 'Deals',
        label: 'Deals',
        icon: 'HandshakeIcon',
      },
      {
        id: 'CRM-activities',
        path: '/crm/activities',
        name: 'Activities',
        label: 'Activities',
        icon: 'Activity',
      },
      {
        id: 'CRM-tasks',
        path: '/crm/tasks',
        name: 'Tasks',
        label: 'Tasks',
        icon: 'CheckSquare',
      },
      {
        id: 'CRM-campaigns',
        path: '/crm/campaigns',
        name: 'Campaigns',
        label: 'Campaigns',
        icon: 'Megaphone',
      },
      {
        id: 'CRM-ad-metrics',
        path: '/crm/marketing/metrics',
        name: 'Ad Metrics',
        label: 'Ad Metrics',
        icon: 'BarChart3',
      },
      {
        id: 'CRM-appointments',
        path: '/crm/appointments',
        name: 'Appointments',
        label: 'Appointments',
        icon: 'Calendar',
      },
      {
        id: 'CRM-services',
        path: '/crm/services',
        name: 'Services',
        label: 'Services',
        icon: 'Stethoscope',
      },
      {
        id: 'CRM-reports',
        path: '/crm/reports',
        name: 'Reports',
        label: 'Reports',
        icon: 'BarChart3',
      },
      {
        id: 'CRM-settings',
        path: '/crm/settings',
        name: 'Settings',
        label: 'Settings',
        icon: 'Cog',
        requiredRoles: ['ADMIN'],
        requiredPermissions: ['CRM_admin'],
      },
      {
        id: 'CRM-admin',
        path: '/crm/admin',
        name: 'Admin',
        label: 'Admin',
        icon: 'ShieldCheck',
        requiredRoles: ['ADMIN'],
        requiredPermissions: ['CRM_admin'],
      },
      {
        id: 'CRM-manager-workflow',
        path: '/crm/manager-workflow',
        name: 'Manager Workflow',
        label: 'Manager Workflow',
        icon: 'Briefcase',
      },
      {
        id: 'CRM-content-tasks',
        path: '/crm/content-tasks',
        name: 'Content Tasks',
        label: 'Content Tasks',
        icon: 'ClipboardList',
      },
    ],
  },
];

/**
 * Navigation items derived from routes
 * Used by host navigation component
 */
export const navigationItems = routes
  .filter(route => route.label && !route.meta?.hidden)
  .map(route => ({
    id: route.id,
    label: route.label,
    path: route.path,
    icon: route.icon,
  }));

/**
 * Export for host integration
 * Module Federation uses this to register routes
 */
export default { MODULE_ID, MODULE_NAME, routes, navigationItems };
