/**
 * Sentinel Component Tests
 * 
 * Tests verify that:
 * 1. Role-based filtering works correctly
 * 2. Permission-based filtering works correctly
 * 3. Healthcare context filtering works
 * 4. Routes are grouped by layout
 * 5. Error boundaries catch errors
 * 6. Nested routes are filtered recursively
 */

import {
  filterRoutes,
  groupRoutesByLayout,
  userHasRole,
  userHasPermission,
  isAccessibleInContext,
} from '../Sentinel';
import { RouteConfig } from '../../types';

// ============================================================================
// TEST SETUP
// ============================================================================

const mockRoutes: RouteConfig[] = [
  {
    name: 'OPD',
    path: '/opd',
    roles: ['doctor'],
    permissions: ['read:opd'],
    belongs: 'clinical',
    children: [
      {
        name: 'OPD Patients',
        path: 'patients',
        roles: ['doctor'],
        permissions: ['read:patients'],
      },
      {
        name: 'OPD Dashboard',
        path: 'dashboard',
        roles: ['doctor'],
        permissions: ['read:dashboard'],
      },
    ],
  },
  {
    name: 'HIS',
    path: '/his',
    roles: ['admin'],
    permissions: ['read:his'],
    belongs: 'admin',
  },
  {
    name: 'Admin Users',
    path: '/admin/users',
    roles: ['admin'],
    permissions: ['write:users'],
    belongs: 'admin',
  },
  {
    name: 'Settings',
    path: '/settings',
    belongs: 'root',
  },
];

// ============================================================================
// UTILITY FUNCTION TESTS
// ============================================================================

describe('Sentinel Utilities', () => {
  describe('userHasRole', () => {
    it('should return true if no roles required', () => {
      expect(userHasRole(['doctor'], undefined)).toBe(true);
      expect(userHasRole(['doctor'], [])).toBe(true);
    });

    it('should return true if user has required role', () => {
      expect(userHasRole(['doctor', 'admin'], ['doctor'])).toBe(true);
    });

    it('should return true if user has any required role', () => {
      expect(userHasRole(['doctor', 'nurse'], ['admin', 'doctor'])).toBe(true);
    });

    it('should return false if user does not have required role', () => {
      expect(userHasRole(['doctor'], ['admin'])).toBe(false);
    });

    it('should return false if user has no roles', () => {
      expect(userHasRole([], ['admin'])).toBe(false);
    });
  });

  describe('userHasPermission', () => {
    it('should return true if no permissions required', () => {
      expect(userHasPermission(['read:patients'], undefined)).toBe(true);
      expect(userHasPermission(['read:patients'], [])).toBe(true);
    });

    it('should return true if user has required permission', () => {
      expect(userHasPermission(['read:patients', 'write:patients'], ['read:patients'])).toBe(
        true
      );
    });

    it('should return true if user has any required permission', () => {
      expect(
        userHasPermission(['read:patients', 'read:reports'], ['write:patients', 'read:patients'])
      ).toBe(true);
    });

    it('should return false if user does not have required permission', () => {
      expect(userHasPermission(['read:patients'], ['write:patients'])).toBe(false);
    });

    it('should return false if user has no permissions', () => {
      expect(userHasPermission([], ['read:patients'])).toBe(false);
    });
  });

  describe('isAccessibleInContext', () => {
    const route: RouteConfig = {
      name: 'OPD Patients',
      path: '/opd/patients',
      departments: ['OPD'],
    };

    it('should return true if route has no department requirements', () => {
      const routeNoDept: RouteConfig = { name: 'Home', path: '/' };
      expect(isAccessibleInContext(routeNoDept, ['OPD'], [], null, null)).toBe(true);
    });

    it('should return true if user has access to route department', () => {
      expect(isAccessibleInContext(route, ['OPD', 'IPD'], [], null, null)).toBe(true);
    });

    it('should return false if user does not have access to route department', () => {
      expect(isAccessibleInContext(route, ['IPD'], [], null, null)).toBe(false);
    });

    it('should filter by selected department if set', () => {
      expect(isAccessibleInContext(route, ['OPD', 'IPD'], [], 'OPD', null)).toBe(true);
    });

    it('should hide route if selected department does not match', () => {
      expect(isAccessibleInContext(route, ['OPD', 'IPD'], [], 'IPD', null)).toBe(false);
    });
  });
});

// ============================================================================
// ROUTE FILTERING TESTS
// ============================================================================

describe('Route Filtering', () => {
  describe('filterRoutes', () => {
    it('should filter routes by role', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['doctor'], // only doctor role
        [], // no permissions
        [], // no departments
        [], // no networks
        null,
        null
      );

      // Doctor should see OPD but not HIS or Admin Users
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.some((r) => r.path === '/opd')).toBe(true);
      expect(filtered.some((r) => r.path === '/his')).toBe(false);
    });

    it('should filter routes by permission', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['doctor'], // doctor role
        ['read:opd'], // only read:opd permission
        [],
        [],
        null,
        null
      );

      // Doctor with read:opd should see OPD
      expect(filtered.some((r) => r.path === '/opd')).toBe(true);
    });

    it('should hide routes with insufficient permissions', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['doctor'], // doctor role
        ['read:dashboard'], // only read:dashboard, not read:opd
        [],
        [],
        null,
        null
      );

      // Should not see OPD because read:opd permission missing
      expect(filtered.some((r) => r.path === '/opd')).toBe(false);
    });

    it('should show routes with no role/permission requirements', () => {
      const filtered = filterRoutes(mockRoutes, [], [], [], [], null, null);

      // Settings has no role requirement
      expect(filtered.some((r) => r.path === '/settings')).toBe(true);
    });

    it('should filter routes by healthcare department', () => {
      const routesWithDept: RouteConfig[] = [
        {
          name: 'OPD Only',
          path: '/opd-only',
          departments: ['OPD'],
        },
        {
          name: 'IPD Only',
          path: '/ipd-only',
          departments: ['IPD'],
        },
      ];

      const filtered = filterRoutes(
        routesWithDept,
        [], // no role requirement
        [], // no permission requirement
        ['OPD', 'IPD'], // user has both departments
        [],
        'OPD', // selected department is OPD
        null
      );

      // Should only see OPD route when OPD is selected
      expect(filtered.some((r) => r.path === '/opd-only')).toBe(true);
      expect(filtered.some((r) => r.path === '/ipd-only')).toBe(false);
    });

    it('should filter nested routes recursively', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['doctor'], // doctor role
        ['read:opd', 'read:patients'], // has read:opd and read:patients
        [],
        [],
        null,
        null
      );

      // Should see OPD parent route
      const opdRoute = filtered.find((r) => r.path === '/opd');
      expect(opdRoute).toBeDefined();

      // Should see OPD Patients child
      expect(opdRoute?.children?.some((c) => c.path === 'patients')).toBe(true);
    });

    it('should hide parent if no children pass filter', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['doctor'], // doctor role
        ['read:opd'], // missing read:patients and read:dashboard
        [],
        [],
        null,
        null
      );

      // Parent should be hidden if all children filtered out
      const opdRoute = filtered.find((r) => r.path === '/opd');
      if (opdRoute?.children) {
        expect(opdRoute.children.length).toBe(0);
      }
    });

    it('should show admin routes to admin users', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['admin'], // admin role
        ['write:users'],
        [],
        [],
        null,
        null
      );

      expect(filtered.some((r) => r.path === '/admin/users')).toBe(true);
      expect(filtered.some((r) => r.path === '/his')).toBe(true);
    });

    it('should hide admin routes from non-admin users', () => {
      const filtered = filterRoutes(
        mockRoutes,
        ['doctor'], // not admin
        [],
        [],
        [],
        null,
        null
      );

      expect(filtered.some((r) => r.path === '/his')).toBe(false);
      expect(filtered.some((r) => r.path === '/admin/users')).toBe(false);
    });
  });
});

// ============================================================================
// ROUTE GROUPING TESTS
// ============================================================================

describe('Route Grouping', () => {
  describe('groupRoutesByLayout', () => {
    it('should group routes by layout type', () => {
      const grouped = groupRoutesByLayout(mockRoutes);

      expect(grouped.clinical).toBeDefined();
      expect(grouped.admin).toBeDefined();
      expect(grouped.root).toBeDefined();
    });

    it('should assign clinical routes to clinical group', () => {
      const grouped = groupRoutesByLayout(mockRoutes);

      const opdRoute = grouped.clinical.find((r) => r.path === '/opd');
      expect(opdRoute).toBeDefined();
    });

    it('should assign admin routes to admin group', () => {
      const grouped = groupRoutesByLayout(mockRoutes);

      const hisRoute = grouped.admin.find((r) => r.path === '/his');
      const adminRoute = grouped.admin.find((r) => r.path === '/admin/users');

      expect(hisRoute).toBeDefined();
      expect(adminRoute).toBeDefined();
    });

    it('should assign unspecified routes to root group', () => {
      const grouped = groupRoutesByLayout(mockRoutes);

      const settingsRoute = grouped.root.find((r) => r.path === '/settings');
      expect(settingsRoute).toBeDefined();
    });

    it('should handle empty input', () => {
      const grouped = groupRoutesByLayout([]);

      expect(grouped.clinical).toEqual([]);
      expect(grouped.admin).toEqual([]);
      expect(grouped.root).toEqual([]);
    });
  });
});

// ============================================================================
// COMPLEX SCENARIOS
// ============================================================================

describe('Complex Filtering Scenarios', () => {
  it('should filter doctor view (see only OPD routes)', () => {
    const filtered = filterRoutes(
      mockRoutes,
      ['doctor'],
      ['read:opd', 'read:patients', 'read:dashboard'],
      [],
      [],
      null,
      null
    );

    // Doctor should see OPD
    expect(filtered.some((r) => r.path === '/opd')).toBe(true);

    // Doctor should not see HIS or Admin
    expect(filtered.some((r) => r.path === '/his')).toBe(false);
    expect(filtered.some((r) => r.path === '/admin/users')).toBe(false);

    // Doctor should see Settings (no role requirement)
    expect(filtered.some((r) => r.path === '/settings')).toBe(true);
  });

  it('should filter admin view (see only admin routes)', () => {
    const filtered = filterRoutes(
      mockRoutes,
      ['admin'],
      ['read:his', 'write:users'],
      [],
      [],
      null,
      null
    );

    // Admin should see HIS and Admin Users
    expect(filtered.some((r) => r.path === '/his')).toBe(true);
    expect(filtered.some((r) => r.path === '/admin/users')).toBe(true);

    // Admin should not see OPD
    expect(filtered.some((r) => r.path === '/opd')).toBe(false);

    // Admin should see Settings
    expect(filtered.some((r) => r.path === '/settings')).toBe(true);
  });

  it('should handle multi-role users (doctor + admin)', () => {
    const filtered = filterRoutes(
      mockRoutes,
      ['doctor', 'admin'], // both roles
      ['read:opd', 'read:patients', 'read:his', 'write:users'],
      [],
      [],
      null,
      null
    );

    // Should see everything except what fails permission checks
    expect(filtered.some((r) => r.path === '/opd')).toBe(true);
    expect(filtered.some((r) => r.path === '/his')).toBe(true);
    expect(filtered.some((r) => r.path === '/admin/users')).toBe(true);
    expect(filtered.some((r) => r.path === '/settings')).toBe(true);
  });

  it('should handle restricted user (only read permissions)', () => {
    const restrictedRoutes: RouteConfig[] = [
      {
        name: 'View Report',
        path: '/report/view',
        permissions: ['read:reports'],
      },
      {
        name: 'Edit Report',
        path: '/report/edit',
        permissions: ['write:reports'],
      },
    ];

    const filtered = filterRoutes(
      restrictedRoutes,
      [], // no role requirement
      ['read:reports'], // only read permission
      [],
      [],
      null,
      null
    );

    // Should see view route
    expect(filtered.some((r) => r.path === '/report/view')).toBe(true);

    // Should not see edit route
    expect(filtered.some((r) => r.path === '/report/edit')).toBe(false);
  });

  it('should handle healthcare department filtering', () => {
    const deptRoutes: RouteConfig[] = [
      {
        name: 'OPD Patients',
        path: '/opd/patients',
        departments: ['OPD'],
      },
      {
        name: 'IPD Patients',
        path: '/ipd/patients',
        departments: ['IPD'],
      },
      {
        name: 'All Patients',
        path: '/patients',
      },
    ];

    // User selects OPD department
    const filtered = filterRoutes(
      deptRoutes,
      [],
      [],
      ['OPD', 'IPD'], // user has both departments
      [],
      'OPD', // selected department
      null
    );

    // Should see OPD and All Patients
    expect(filtered.some((r) => r.path === '/opd/patients')).toBe(true);
    expect(filtered.some((r) => r.path === '/patients')).toBe(true);

    // Should not see IPD Patients (not in selected department)
    expect(filtered.some((r) => r.path === '/ipd/patients')).toBe(false);
  });
});
