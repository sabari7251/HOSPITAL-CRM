/**
 * Routable Component Examples
 * 
 * Real-world usage patterns for the Routable component
 */

import {
  findRoute,
  findRoutesByPattern,
  getRoutesByLevel,
  generateBreadcrumbs,
} from './Routable';
import { RouteConfig } from '../types';

// ============================================================================
// EXAMPLE 1: Basic Route Rendering
// ============================================================================

/**
 * Simple example: Render filtered routes with Routable
 */
export function Example1_BasicRouteRendering() {
  const filteredRoutes: RouteConfig[] = [
    {
      name: 'Home',
      path: '/',
    },
    {
      name: 'OPD',
      path: '/opd',
      roles: ['doctor'],
    },
    {
      name: 'Admin',
      path: '/admin',
      roles: ['admin'],
    },
  ];

  // Routable automatically renders these routes with React Router
  // Routes that passed Sentinel filtering are now rendered

  console.log('Routes to render:', filteredRoutes.map((r) => r.path));
  // Output: ['/', '/opd', '/admin']

  return null;
}

// ============================================================================
// EXAMPLE 2: Finding Routes
// ============================================================================

/**
 * Find specific routes for building navigation
 */
export function Example2_FindingRoutes() {
  const routes: RouteConfig[] = [
    {
      name: 'Home',
      path: '/',
    },
    {
      name: 'OPD',
      path: '/opd',
      children: [
        {
          name: 'OPD Patients',
          path: 'patients',
        },
        {
          name: 'OPD Dashboard',
          path: 'dashboard',
        },
      ],
    },
    {
      name: 'IPD',
      path: '/ipd',
      children: [
        {
          name: 'IPD Patients',
          path: 'patients',
        },
      ],
    },
  ];

  // Find single route
  const opdRoute = findRoute(routes, '/opd');
  console.log('OPD route:', opdRoute?.name);
  // Output: 'OPD'

  // Find routes matching pattern
  const patientRoutes = findRoutesByPattern(routes, /patients/i);
  console.log('Patient routes:', patientRoutes.map((r) => r.name));
  // Output: ['OPD Patients', 'IPD Patients']

  // Find all clinical routes
  const clinicalRoutes = findRoutesByPattern(routes, /(opd|ipd)/i);
  console.log('Clinical routes:', clinicalRoutes.map((r) => r.name));
  // Output: ['OPD', 'IPD', 'OPD Patients', 'OPD Dashboard', 'IPD Patients']

  return null;
}

// ============================================================================
// EXAMPLE 3: Building Navigation Menu
// ============================================================================

/**
 * Use route finding to dynamically build navigation menu
 */
export function Example3_NavigationMenu() {
  const routes: RouteConfig[] = [
    {
      name: 'Home',
      path: '/',
    },
    {
      name: 'OPD',
      path: '/opd',
      belongs: 'clinical',
    },
    {
      name: 'IPD',
      path: '/ipd',
      belongs: 'clinical',
    },
    {
      name: 'Billing',
      path: '/billing',
      belongs: 'ops',
    },
    {
      name: 'Admin',
      path: '/admin',
      belongs: 'admin',
    },
  ];

  // Get clinical routes for navigation
  const clinicalRoutes = routes.filter((r) => r.belongs === 'clinical');
  console.log('Clinical menu:', clinicalRoutes.map((r) => r.name));
  // Output: ['OPD', 'IPD']

  // Get admin routes
  const adminRoutes = routes.filter((r) => r.belongs === 'admin');
  console.log('Admin menu:', adminRoutes.map((r) => r.name));
  // Output: ['Admin']

  // Build navigation tree
  const navigation = {
    clinical: clinicalRoutes,
    operational: routes.filter((r) => r.belongs === 'ops'),
    admin: adminRoutes,
    other: routes.filter((r) => !r.belongs),
  };

  console.log('Navigation structure:', navigation);

  return null;
}

// ============================================================================
// EXAMPLE 4: Generating Breadcrumbs
// ============================================================================

/**
 * Generate breadcrumb trails for current location
 */
export function Example4_Breadcrumbs() {
  const routes: RouteConfig[] = [
    {
      name: 'Home',
      path: '/',
    },
    {
      name: 'OPD',
      path: '/opd',
      children: [
        {
          name: 'Patients',
          path: 'patients',
          children: [
            {
              name: 'Patient Details',
              path: ':id',
            },
          ],
        },
      ],
    },
  ];

  // Generate breadcrumbs for various locations
  const breadcrumbsHome = generateBreadcrumbs(routes, '/');
  console.log('Breadcrumbs at /:', breadcrumbsHome.map((r) => r.name));

  const breadcrumbsOpd = generateBreadcrumbs(routes, '/opd');
  console.log('Breadcrumbs at /opd:', breadcrumbsOpd.map((r) => r.name));

  const breadcrumbsPatients = generateBreadcrumbs(routes, '/opd/patients');
  console.log('Breadcrumbs at /opd/patients:', breadcrumbsPatients.map((r) => r.name));

  return null;
}

// ============================================================================
// EXAMPLE 5: Nested Routes
// ============================================================================

/**
 * Work with nested route structure
 */
export function Example5_NestedRoutes() {
  const nestedRoutes: RouteConfig[] = [
    {
      name: 'Dashboard',
      path: '/',
    },
    {
      name: 'OPD',
      path: '/opd',
      children: [
        {
          name: 'OPD Patients',
          path: 'patients',
          children: [
            {
              name: 'Patient List',
              path: 'list',
            },
            {
              name: 'Patient Details',
              path: ':id',
            },
          ],
        },
        {
          name: 'OPD Appointments',
          path: 'appointments',
        },
      ],
    },
  ];

  // Find deeply nested route
  const patientDetailsRoute = findRoute(nestedRoutes, ':id');
  console.log('Found nested route:', patientDetailsRoute?.name);

  // Get all routes at specific level
  const topLevel = getRoutesByLevel(nestedRoutes, 0);
  console.log('Top level routes:', topLevel.length);

  // Find all patient-related routes
  const patientRoutes = findRoutesByPattern(nestedRoutes, /patient/i);
  console.log('Patient-related routes:', patientRoutes.map((r) => r.name));
  // Output: ['OPD Patients', 'Patient List', 'Patient Details']

  return null;
}

// ============================================================================
// EXAMPLE 6: Role-Based Route Filtering with Routable
// ============================================================================

/**
 * Routes already filtered by Sentinel, Routable renders them
 */
export function Example6_RoleBasedRoutes() {
  // These routes have already been filtered by Sentinel
  // Only showing routes the user has access to

  const doctorVisibleRoutes: RouteConfig[] = [
    {
      name: 'OPD',
      path: '/opd',
      roles: ['doctor'],
    },
    {
      name: 'IPD',
      path: '/ipd',
      roles: ['doctor'],
    },
    {
      name: 'Reports',
      path: '/reports',
    },
  ];

  const adminVisibleRoutes: RouteConfig[] = [
    {
      name: 'User Management',
      path: '/admin/users',
      roles: ['admin'],
    },
    {
      name: 'System Settings',
      path: '/admin/settings',
      roles: ['admin'],
    },
    {
      name: 'Reports',
      path: '/reports',
    },
  ];

  console.log('Doctor sees:', doctorVisibleRoutes.map((r) => r.path));
  // Output: ['/opd', '/ipd', '/reports']

  console.log('Admin sees:', adminVisibleRoutes.map((r) => r.path));
  // Output: ['/admin/users', '/admin/settings', '/reports']

  // Routable renders whichever list was provided by Sentinel

  return null;
}

// ============================================================================
// EXAMPLE 7: Dynamic Navigation
// ============================================================================

/**
 * Build dynamic navigation based on available routes
 */
export function Example7_DynamicNavigation() {
  const routes: RouteConfig[] = [
    {
      name: 'Dashboard',
      path: '/',
      order: 1,
    },
    {
      name: 'OPD',
      path: '/opd',
      order: 2,
      icon: 'opd-icon',
    },
    {
      name: 'IPD',
      path: '/ipd',
      order: 3,
      icon: 'ipd-icon',
    },
    {
      name: 'Billing',
      path: '/billing',
      order: 4,
      icon: 'billing-icon',
    },
    {
      name: 'Admin',
      path: '/admin',
      order: 5,
      icon: 'admin-icon',
    },
  ];

  // Build navigation from routes
  const navigationItems = routes
    .filter((r) => r.path !== '/') // Exclude home from nav
    .sort((a, b) => (a.order || 999) - (b.order || 999))
    .map((route) => ({
      label: route.name,
      path: route.path,
      icon: route.icon,
    }));

  console.log('Navigation items:');
  navigationItems.forEach((item) => {
    console.log(`  - ${item.label} (${item.path})`);
  });

  return null;
}

// ============================================================================
// EXAMPLE 8: Complex Real-World Scenario
// ============================================================================

/**
 * Complete healthcare system with multiple departments and roles
 */
export function Example8_ComplexRealWorldScenario() {
  const completeRoutes: RouteConfig[] = [
    {
      name: 'Dashboard',
      path: '/',
    },
    {
      name: 'Clinical',
      path: '/clinical',
      belongs: 'clinical',
      children: [
        {
          name: 'OPD',
          path: 'opd',
          departments: ['OPD'],
          children: [
            { name: 'Patients', path: 'patients' },
            { name: 'Appointments', path: 'appointments' },
            { name: 'Reports', path: 'reports' },
          ],
        },
        {
          name: 'IPD',
          path: 'ipd',
          departments: ['IPD'],
          children: [
            { name: 'Patients', path: 'patients' },
            { name: 'Wards', path: 'wards' },
            { name: 'Discharge', path: 'discharge' },
          ],
        },
        {
          name: 'Emergency',
          path: 'emergency',
          departments: ['Emergency'],
          children: [
            { name: 'Triage', path: 'triage' },
            { name: 'Active Cases', path: 'cases' },
          ],
        },
      ],
    },
    {
      name: 'Operations',
      path: '/operations',
      belongs: 'ops',
      children: [
        {
          name: 'Billing',
          path: 'billing',
          permissions: ['read:billing'],
        },
        {
          name: 'Pharmacy',
          path: 'pharmacy',
          permissions: ['read:pharmacy'],
        },
        {
          name: 'Lab',
          path: 'lab',
          permissions: ['read:lab'],
        },
      ],
    },
    {
      name: 'Administration',
      path: '/admin',
      belongs: 'admin',
      roles: ['admin'],
      children: [
        { name: 'Users', path: 'users' },
        { name: 'Roles', path: 'roles' },
        { name: 'Departments', path: 'departments' },
        { name: 'Settings', path: 'settings' },
      ],
    },
  ];

  // After Sentinel filters based on user access:
  // - Doctor sees only /clinical/opd
  // - Manager sees /clinical/* + /operations/*
  // - Admin sees everything

  // Routable then renders the filtered subset

  // Example: Doctor's filtered routes
  const doctorFiltered = [
    completeRoutes[0], // Dashboard
    {
      ...completeRoutes[1],
      children: [completeRoutes[1].children?.[0]], // Only OPD
    },
  ];

  console.log('Doctor navigation:');
  doctorFiltered.forEach((route) => {
    console.log(`- ${route.name} (${route.path})`);
    const children = (route.children || []).filter((c): c is RouteConfig => !!c);
    children.forEach((child) => {
      console.log(`  - ${child.name} (${child.path})`);
      const grandchildren = (child.children || []).filter((g): g is RouteConfig => !!g);
      grandchildren.forEach((grandchild) => {
        console.log(`    - ${grandchild.name} (${grandchild.path})`);
      });
    });
  });

  return null;
}
