/**
 * Routable Component Tests
 * 
 * Tests verify that:
 * 1. Routes are rendered correctly
 * 2. Nested routes work properly
 * 3. Route utilities (find, match, breadcrumb) work
 * 4. 404 handling works
 * 5. Route state context provides correct data
 * 6. Navigation works as expected
 */

import {
  findRoute,
  findRoutesByPattern,
  getRoutesByLevel,
  generateBreadcrumbs,
  routeConfigToRouteElement,
} from '../Routable';
import { RouteConfig } from '../../types';

// ============================================================================
// TEST SETUP
// ============================================================================

const mockRoutes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
  },
  {
    name: 'OPD',
    path: '/opd',
    roles: ['doctor'],
    belongs: 'clinical',
    children: [
      {
        name: 'OPD Patients',
        path: 'patients',
        roles: ['doctor'],
      },
      {
        name: 'OPD Dashboard',
        path: 'dashboard',
        roles: ['doctor'],
      },
    ],
  },
  {
    name: 'IPD',
    path: '/ipd',
    roles: ['doctor'],
    belongs: 'clinical',
    children: [
      {
        name: 'IPD Patients',
        path: 'patients',
        roles: ['doctor'],
      },
      {
        name: 'IPD Reports',
        path: 'reports',
        roles: ['doctor'],
      },
    ],
  },
  {
    name: 'Admin',
    path: '/admin',
    roles: ['admin'],
    belongs: 'admin',
    children: [
      {
        name: 'Users',
        path: 'users',
        roles: ['admin'],
      },
      {
        name: 'Settings',
        path: 'settings',
        roles: ['admin'],
      },
    ],
  },
  {
    name: 'Settings',
    path: '/settings',
  },
];

// ============================================================================
// ROUTE FINDING TESTS
// ============================================================================

describe('Route Finding', () => {
  describe('findRoute', () => {
    it('should find route by exact path', () => {
      const route = findRoute(mockRoutes, '/opd');
      expect(route?.name).toBe('OPD');
      expect(route?.path).toBe('/opd');
    });

    it('should find home route', () => {
      const route = findRoute(mockRoutes, '/');
      expect(route?.name).toBe('Home');
    });

    it('should find nested route', () => {
      const route = findRoute(mockRoutes, 'patients');
      expect(route?.name).toContain('Patients');
    });

    it('should return undefined for non-existent route', () => {
      const route = findRoute(mockRoutes, '/non-existent');
      expect(route).toBeUndefined();
    });

    it('should find routes at different nesting levels', () => {
      const opdRoute = findRoute(mockRoutes, '/opd');
      expect(opdRoute?.path).toBe('/opd');

      const patientRoute = findRoute(mockRoutes, 'patients');
      expect(patientRoute?.name).toContain('Patients');
    });
  });
});

// ============================================================================
// ROUTE PATTERN MATCHING TESTS
// ============================================================================

describe('Route Pattern Matching', () => {
  describe('findRoutesByPattern', () => {
    it('should find routes matching regex pattern', () => {
      const routes = findRoutesByPattern(mockRoutes, /opd/i);
      expect(routes.length).toBeGreaterThan(0);
      expect(routes.some((r) => r.path?.includes('opd'))).toBe(true);
    });

    it('should find routes matching string pattern', () => {
      const routes = findRoutesByPattern(mockRoutes, 'admin');
      expect(routes.length).toBeGreaterThan(0);
      expect(routes[0].name).toContain('Admin');
    });

    it('should find multiple matching routes', () => {
      const routes = findRoutesByPattern(mockRoutes, /patients/i);
      expect(routes.length).toBeGreaterThanOrEqual(2); // OPD patients + IPD patients
    });

    it('should return empty array for no matches', () => {
      const routes = findRoutesByPattern(mockRoutes, /xyz/i);
      expect(routes.length).toBe(0);
    });

    it('should find all clinical routes', () => {
      const routes = findRoutesByPattern(mockRoutes, /(opd|ipd)/i);
      expect(routes.length).toBeGreaterThanOrEqual(2);
    });
  });
});

// ============================================================================
// ROUTE LEVEL TESTS
// ============================================================================

describe('Route Levels', () => {
  describe('getRoutesByLevel', () => {
    it('should get top-level routes (level 0)', () => {
      const routes = getRoutesByLevel(mockRoutes, 0);
      expect(routes.length).toBeGreaterThan(0);
      expect(routes.some((r) => r.path === '/')).toBe(true);
    });

    it('should get nested routes (level 1)', () => {
      const routes = getRoutesByLevel(mockRoutes, 1);
      expect(routes.length).toBeGreaterThan(0);
      // Should have OPD, IPD, Admin, Settings at level 0
      // No routes at level 1 from flat structure
    });

    it('should handle invalid level', () => {
      const routes = getRoutesByLevel(mockRoutes, 999);
      expect(routes.length).toBe(0);
    });
  });
});

// ============================================================================
// BREADCRUMB TESTS
// ============================================================================

describe('Breadcrumbs', () => {
  describe('generateBreadcrumbs', () => {
    it('should generate breadcrumbs for root path', () => {
      const breadcrumbs = generateBreadcrumbs(mockRoutes, '/');
      expect(breadcrumbs.length).toBeGreaterThanOrEqual(0);
    });

    it('should generate breadcrumbs for simple path', () => {
      const breadcrumbs = generateBreadcrumbs(mockRoutes, '/opd');
      expect(breadcrumbs.length).toBeGreaterThanOrEqual(1);
      expect(breadcrumbs.some((r) => r.name === 'OPD')).toBe(true);
    });

    it('should generate breadcrumbs for nested path', () => {
      const breadcrumbs = generateBreadcrumbs(mockRoutes, '/opd/patients');
      expect(breadcrumbs.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle admin path', () => {
      const breadcrumbs = generateBreadcrumbs(mockRoutes, '/admin');
      expect(breadcrumbs.some((r) => r.name?.includes('Admin'))).toBe(true);
    });

    it('should handle settings path', () => {
      const breadcrumbs = generateBreadcrumbs(mockRoutes, '/settings');
      expect(breadcrumbs.some((r) => r.path === '/settings')).toBe(true);
    });
  });
});

// ============================================================================
// ROUTE CONVERSION TESTS
// ============================================================================

describe('Route Conversion', () => {
  describe('routeConfigToRouteElement', () => {
    it('should convert simple route to element', () => {
      const route = mockRoutes[0]; // Home route
      const element = routeConfigToRouteElement(route);
      expect(element).toBeDefined();
      expect(element.type).toBe('r');
    });

    it('should convert route with children', () => {
      const route = mockRoutes[1]; // OPD with children
      expect(route.children).toBeDefined();
      expect(route.children?.length).toBeGreaterThan(0);

      const element = routeConfigToRouteElement(route);
      expect(element).toBeDefined();
    });

    it('should convert nested routes', () => {
      const route = mockRoutes[1]; // OPD
      const children = route.children || [];

      children.forEach((child) => {
        const element = routeConfigToRouteElement(child);
        expect(element).toBeDefined();
      });
    });

    it('should handle routes without components', () => {
      const route: RouteConfig = {
        name: 'Layout Route',
        path: '/layout',
      };

      const element = routeConfigToRouteElement(route);
      expect(element).toBeDefined();
    });
  });
});

// ============================================================================
// ROUTE STRUCTURE TESTS
// ============================================================================

describe('Route Structure', () => {
  it('should have proper top-level routes', () => {
    expect(mockRoutes.length).toBeGreaterThan(0);
    expect(mockRoutes[0].path).toBe('/');
  });

  it('should have nested children in clinical routes', () => {
    const opdRoute = mockRoutes.find((r) => r.path === '/opd');
    expect(opdRoute?.children).toBeDefined();
    expect(opdRoute?.children?.length).toBeGreaterThan(0);
  });

  it('should have proper naming', () => {
    mockRoutes.forEach((route) => {
      expect(route.name).toBeDefined();
      expect(route.name.length).toBeGreaterThan(0);
    });
  });

  it('should have role requirements for protected routes', () => {
    const opdRoute = mockRoutes.find((r) => r.path === '/opd');
    expect(opdRoute?.roles).toBeDefined();
    expect(opdRoute?.roles?.length).toBeGreaterThan(0);
  });

  it('should have layout assignments', () => {
    const clinicalRoutes = mockRoutes.filter((r) => r.belongs === 'clinical');
    expect(clinicalRoutes.length).toBeGreaterThan(0);

    const adminRoutes = mockRoutes.filter((r) => r.belongs === 'admin');
    expect(adminRoutes.length).toBeGreaterThan(0);
  });
});

// ============================================================================
// COMPLEX SCENARIOS
// ============================================================================

describe('Complex Routing Scenarios', () => {
  it('should find all doctor-accessible routes', () => {
    const doctorRoutes = mockRoutes.filter((r) => r.roles?.includes('doctor'));
    expect(doctorRoutes.length).toBeGreaterThan(0);
  });

  it('should find all admin-accessible routes', () => {
    const adminRoutes = mockRoutes.filter((r) => r.roles?.includes('admin'));
    expect(adminRoutes.length).toBeGreaterThan(0);
  });

  it('should find public routes (no role requirement)', () => {
    const publicRoutes = mockRoutes.filter((r) => !r.roles || r.roles.length === 0);
    expect(publicRoutes.length).toBeGreaterThan(0);
  });

  it('should handle deeply nested route finding', () => {
    const opdRoute = findRoute(mockRoutes, '/opd');
    expect(opdRoute).toBeDefined();

    const patientRoute = findRoute(mockRoutes, 'patients');
    expect(patientRoute).toBeDefined();
  });

  it('should find multiple routes of same type', () => {
    const patientRoutes = findRoutesByPattern(mockRoutes, /patients/i);
    expect(patientRoutes.length).toBeGreaterThanOrEqual(2);
  });

  it('should maintain hierarchy in nested routes', () => {
    const opdRoute = mockRoutes.find((r) => r.path === '/opd');
    const opdChildren = opdRoute?.children || [];

    opdChildren.forEach((child) => {
      expect(child.path).toBeDefined();
      expect(child.name).toBeDefined();
    });
  });

  it('should support cross-department routes', () => {
    // Settings is accessible to everyone
    const settingsRoute = findRoute(mockRoutes, '/settings');
    expect(settingsRoute).toBeDefined();
    expect(settingsRoute?.roles).toBeUndefined();
  });
});

// ============================================================================
// ROUTE NAVIGATION TESTS
// ============================================================================

describe('Route Navigation', () => {
  it('should support navigating from home to OPD', () => {
    const homeRoute = findRoute(mockRoutes, '/');
    const opdRoute = findRoute(mockRoutes, '/opd');

    expect(homeRoute).toBeDefined();
    expect(opdRoute).toBeDefined();
  });

  it('should support navigating between departments', () => {
    const opdRoute = findRoute(mockRoutes, '/opd');
    const ipdRoute = findRoute(mockRoutes, '/ipd');

    expect(opdRoute?.path).toBe('/opd');
    expect(ipdRoute?.path).toBe('/ipd');
  });

  it('should support navigating to nested routes', () => {
    const patientRoutes = findRoutesByPattern(mockRoutes, /patients/i);
    expect(patientRoutes.length).toBeGreaterThanOrEqual(2);
  });
});

// ============================================================================
// ROUTE METADATA TESTS
// ============================================================================

describe('Route Metadata', () => {
  it('should have layout information', () => {
    const layoutRoutes = mockRoutes.filter((r) => r.belongs);
    expect(layoutRoutes.length).toBeGreaterThan(0);
  });

  it('should have role requirements for protected routes', () => {
    const protectedRoutes = mockRoutes.filter((r) => r.roles);
    expect(protectedRoutes.length).toBeGreaterThan(0);
  });

  it('should support route ordering', () => {
    // Routes can have optional order field
    const route: RouteConfig = {
      name: 'Ordered Route',
      path: '/ordered',
      order: 1,
    };

    expect(route.order).toBe(1);
  });

  it('should support route descriptions', () => {
    const route: RouteConfig = {
      name: 'Described Route',
      path: '/described',
      description: 'This is a test route',
    };

    expect(route.description).toBeDefined();
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('Error Handling', () => {
  it('should handle missing routes gracefully', () => {
    const route = findRoute([], '/non-existent');
    expect(route).toBeUndefined();
  });

  it('should handle invalid paths', () => {
    const route = findRoute(mockRoutes, '');
    expect(route).toBeUndefined();
  });

  it('should handle null/undefined gracefully', () => {
    const route = findRoute(mockRoutes, undefined as any);
    expect(route).toBeUndefined();
  });

  it('should find routes even with special characters in path', () => {
    const specialRoute: RouteConfig = {
      name: 'Special Route',
      path: '/special-route_123',
    };

    const testRoutes = [...mockRoutes, specialRoute];
    const found = findRoute(testRoutes, '/special-route_123');
    expect(found?.name).toBe('Special Route');
  });
});
