/**
 * MFE Module Routes Configuration
 * 
 * Routes for all MFE modules (HIS, OPD, PACS, LIMS)
 * These are dynamically loaded modules
 */

import type { RouteConfig } from '../../types/route.types';

/**
 * Get MFE module routes
 */
export async function getModuleRoutes(): Promise<RouteConfig[]> {
  return [
    // HIS (Hospital Information System)
    {
      path: 'xo-knee-his/*',
      code: 'HIS',
      name: 'Hospital Information System',
      description: 'Core hospital operations and patient management',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Hospital Information System',
      sidebarIcon: 'Building2',
      sidebarOrder: 1,
      breadcrumbLabel: 'HIS',
      layout: 'default',
      moduleId: 'his',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3022/remoteEntry.js',
      tags: ['clinical', 'patient-care'],
      transition: true,
    },

    // OPD (Out-Patient Department)
    {
      path: 'xo-knee-opd/*',
      code: 'OPD',
      name: 'Out-Patient Department',
      description: 'Outpatient appointments and consultations',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Out-Patient Department',
      sidebarIcon: 'Calendar',
      sidebarOrder: 2,
      breadcrumbLabel: 'OPD',
      layout: 'default',
      moduleId: 'opd',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3001/remoteEntry.js',
      tags: ['clinical', 'patient-care'],
      transition: true,
    },

    // PACS (Picture Archiving and Communication System)
    {
      path: 'xo-knee-pacs/*',
      code: 'PACS',
      name: 'Picture Archiving System',
      description: 'Medical imaging and DICOM management',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Picture Archiving System',
      sidebarIcon: 'ImageIcon',
      sidebarOrder: 3,
      breadcrumbLabel: 'PACS',
      layout: 'default',
      moduleId: 'pacs',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3010/remoteEntry.js',
      tags: ['clinical', 'imaging'],
      transition: true,
    },

    // LIMS (Laboratory Information Management System)
    {
      path: 'xo-knee-lims/*',
      code: 'LIMS',
      name: 'Lab Information System',
      description: 'Laboratory test management and results',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Lab Information System',
      sidebarIcon: 'FlaskConical',
      sidebarOrder: 4,
      breadcrumbLabel: 'LIMS',
      layout: 'default',
      moduleId: 'lims',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3011/remoteEntry.js',
      tags: ['clinical', 'lab'],
      transition: true,
    },

    // Maintenance (Asset Management)
    {
      path: 'xo-knee-maintenance/*',
      code: 'MAINTENANCE',
      name: 'Maintenance',
      description: 'Asset and equipment maintenance management',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Maintenance',
      sidebarIcon: 'Wrench',
      sidebarOrder: 5,
      breadcrumbLabel: 'Maintenance',
      layout: 'default',
      moduleId: 'maintenance',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3012/remoteEntry.js',
      tags: ['operations', 'assets'],
      transition: true,
    },

    // Physio (Physiotherapy)
    {
      path: 'xo-knee-physio/*',
      code: 'PHYSIO',
      name: 'Physiotherapy',
      description: 'Physiotherapy management and rehabilitation',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Physiotherapy',
      sidebarIcon: 'Activity',
      sidebarOrder: 6,
      breadcrumbLabel: 'Physio',
      layout: 'default',
      moduleId: 'physio',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3013/remoteEntry.js',
      tags: ['clinical', 'rehabilitation'],
      transition: true,
    },

    // PROM (Patient-Reported Outcomes)
    {
      path: 'xo-knee-prom/*',
      code: 'PROM',
      name: 'Patient Outcomes',
      description: 'Patient-reported outcome measures',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Patient Outcomes',
      sidebarIcon: 'BarChart3',
      sidebarOrder: 7,
      breadcrumbLabel: 'PROM',
      layout: 'default',
      moduleId: 'prom',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3014/remoteEntry.js',
      tags: ['clinical', 'analytics'],
      transition: true,
    },

    // Enterprise Software
    {
      path: 'xo-knee-enterprise-software/*',
      code: 'ENTERPRISE',
      name: 'Enterprise Software',
      description: 'Enterprise resource planning and operations',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Enterprise Software',
      sidebarIcon: 'Building',
      sidebarOrder: 8,
      breadcrumbLabel: 'Enterprise',
      layout: 'default',
      moduleId: 'enterprise',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3015/remoteEntry.js',
      tags: ['operations', 'management'],
      transition: true,
    },

    // PREM (Premium Services)
    {
      path: 'xo-knee-prem/*',
      code: 'PREM',
      name: 'Premium Services',
      description: 'Premium and concierge services',
      context: 'module',
      access: 'authenticated',
      Component: undefined,  // Lazy loaded MFE
      showInSidebar: true,
      sidebarLabel: 'Premium Services',
      sidebarIcon: 'Zap',
      sidebarOrder: 9,
      breadcrumbLabel: 'Premium',
      layout: 'default',
      moduleId: 'prem',
      moduleVersion: '1.0.0',
      moduleEntry: 'http://localhost:3016/remoteEntry.js',
      tags: ['services', 'premium'],
      transition: true,
    },
  ];
}
