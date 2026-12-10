/**
 * Route Registry Tests
 * 
 * Validates:
 * - buildRouteRegistry() aggregates all routes correctly
 * - getSidebarItems() filters and sorts sidebar items
 * - Find utilities locate routes by various criteria
 * - getBreadcrumbTrail() generates correct breadcrumb paths
 * - Access control helpers work correctly
 */

import {
  buildRouteRegistry,
  getSidebarItems,
  findRouteByCode,
  findRouteByPath,
  findRoutesByContext,
  findRoutesByTag,
  getBreadcrumbTrail,
  requiresAuth,
  hasAccess,
} from '../../config/routes';
import type { RouteConfig } from '../../types/route.types';

describe('Route Registry', () => {
  let registry: ReturnType<typeof buildRouteRegistry>;

  beforeEach(() => {
    registry = buildRouteRegistry();
  });

  describe('buildRouteRegistry', () => {
    it('should aggregate all routes from all modules', () => {
      expect(registry).toBeDefined();
      expect(registry.allRoutes).toBeDefined();
      expect(Array.isArray(registry.allRoutes)).toBe(true);
      expect(registry.allRoutes.length).toBeGreaterThan(0);
    });

    it('should have routes from tenant-admin context', () => {
      const tenantRoutes = registry.allRoutes.filter((r) => r.context === 'tenant-admin');
      expect(tenantRoutes.length).toBeGreaterThan(0);
    });

    it('should have routes from super-admin context', () => {
      const superRoutes = registry.allRoutes.filter((r) => r.context === 'super-admin');
      expect(superRoutes.length).toBeGreaterThan(0);
    });

    it('should have routes from module context', () => {
      const moduleRoutes = registry.allRoutes.filter((r) => r.context === 'module');
      expect(moduleRoutes.length).toBeGreaterThan(0);
    });

    it('should have system routes', () => {
      const systemRoutes = registry.allRoutes.filter((r) => r.context === 'system');
      expect(systemRoutes.length).toBeGreaterThan(0);
    });
  });

  describe('getSidebarItems', () => {
    it('should return sidebar items', () => {
      const items = getSidebarItems();
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThan(0);
    });

    it('should only include items with showInSidebar=true', () => {
      const items = getSidebarItems();
      items.forEach((item) => {
        const route = findRouteByCode(item.id);
        if (route && route.sidebar) {
          expect(route.sidebar.show).toBe(true);
        }
      });
    });

    it('should sort items by sidebarOrder', () => {
      const items = getSidebarItems();
      for (let i = 0; i < items.length - 1; i++) {
        const current = items[i];
        const next = items[i + 1];
        const currentOrder = current.order || Infinity;
        const nextOrder = next.order || Infinity;
        expect(currentOrder).toBeLessThanOrEqual(nextOrder);
      }
    });

    it('should filter by context when provided', () => {
      const items = getSidebarItems('tenant-admin');
      items.forEach((item) => {
        const route = findRouteByCode(item.id);
        if (route) {
          expect(route.context).toBe('tenant-admin');
        }
      });
    });
  });

  describe('findRouteByCode', () => {
    it('should find route by code', () => {
      const route = findRouteByCode('clients');
      expect(route).toBeDefined();
      expect(route?.code).toBe('clients');
    });

    it('should return undefined for non-existent code', () => {
      const route = findRouteByCode('non-existent-code-xyz');
      expect(route).toBeUndefined();
    });

    it('should find routes from different contexts', () => {
      const clientsRoute = findRouteByCode('clients');
      const adminRoute = findRouteByCode('admin-dashboard');
      expect(clientsRoute?.context).toBe('tenant-admin');
      expect(adminRoute?.context).toBe('super-admin');
    });
  });

  describe('findRouteByPath', () => {
    it('should find route by path', () => {
      const route = findRouteByPath('/clients');
      expect(route).toBeDefined();
      expect(route?.path).toBe('/clients');
    });

    it('should return undefined for non-existent path', () => {
      const route = findRouteByPath('/non-existent-path');
      expect(route).toBeUndefined();
    });

    it('should handle nested paths', () => {
      const route = findRouteByPath('/clients/add');
      expect(route).toBeDefined();
      if (route) {
        expect(route.path).toContain('add');
      }
    });
  });

  describe('findRoutesByContext', () => {
    it('should find all routes in a context', () => {
      const routes = findRoutesByContext('tenant-admin');
      expect(Array.isArray(routes)).toBe(true);
      expect(routes.length).toBeGreaterThan(0);
      routes.forEach((route) => {
        expect(route.context).toBe('tenant-admin');
      });
    });

    it('should return empty array for non-existent context', () => {
      const routes = findRoutesByContext('non-existent-context');
      expect(Array.isArray(routes)).toBe(true);
      expect(routes.length).toBe(0);
    });
  });

  describe('findRoutesByTag', () => {
    it('should find routes by tag', () => {
      const routes = findRoutesByTag('clients');
      if (routes.length > 0) {
        routes.forEach((route) => {
          expect(route.tags).toContain('clients');
        });
      }
    });

    it('should return empty array if no routes have tag', () => {
      const routes = findRoutesByTag('non-existent-tag-xyz');
      expect(Array.isArray(routes)).toBe(true);
    });
  });

  describe('getBreadcrumbTrail', () => {
    it('should generate breadcrumb trail for a path', () => {
      const trail = getBreadcrumbTrail('/clients');
      expect(Array.isArray(trail)).toBe(true);
      expect(trail.length).toBeGreaterThan(0);
    });

    it('should include path and label for each breadcrumb', () => {
      const trail = getBreadcrumbTrail('/clients');
      trail.forEach((item) => {
        expect(item.path).toBeDefined();
        expect(item.label).toBeDefined();
        expect(typeof item.path).toBe('string');
        expect(typeof item.label).toBe('string');
      });
    });

    it('should handle nested paths', () => {
      const trail = getBreadcrumbTrail('/clients/1/edit');
      expect(Array.isArray(trail)).toBe(true);
      // Should have multiple breadcrumbs for nested path
      expect(trail.length).toBeGreaterThanOrEqual(1);
    });

    it('should return empty array for root path', () => {
      const trail = getBreadcrumbTrail('/');
      expect(Array.isArray(trail)).toBe(true);
    });
  });

  describe('Access Control', () => {
    describe('requiresAuth', () => {
      it('should return true for authenticated routes', () => {
        const route = findRouteByCode('clients');
        expect(route).toBeDefined();
        if (route) {
          expect(requiresAuth(route)).toBe(route.access !== 'public');
        }
      });

      it('should return false for public routes', () => {
        const publicRoute: RouteConfig = {
          code: 'test-public',
          name: 'Test Public',
          path: '/test-public',
          access: 'public',
          Component: () => <div>Test</div>,
        };
        expect(requiresAuth(publicRoute)).toBe(false);
      });
    });

    describe('hasAccess', () => {
      it('should grant access to public routes for any user', () => {
        const publicRoute: RouteConfig = {
          code: 'test-public',
          name: 'Test Public',
          path: '/test-public',
          access: 'public',
          Component: () => <div>Test</div>,
        };
        expect(hasAccess(publicRoute, 'TENANT_ADMIN')).toBe(true);
        expect(hasAccess(publicRoute, 'SUPER_ADMIN')).toBe(true);
        expect(hasAccess(publicRoute, undefined)).toBe(true);
      });

      it('should grant access to authenticated routes for authenticated users', () => {
        const authRoute: RouteConfig = {
          code: 'test-auth',
          name: 'Test Auth',
          path: '/test-auth',
          access: 'authenticated',
          Component: () => <div>Test</div>,
        };
        expect(hasAccess(authRoute, 'TENANT_ADMIN')).toBe(true);
        expect(hasAccess(authRoute, 'SUPER_ADMIN')).toBe(true);
      });

      it('should deny access to authenticated routes for unauthenticated users', () => {
        const authRoute: RouteConfig = {
          code: 'test-auth',
          name: 'Test Auth',
          path: '/test-auth',
          access: 'authenticated',
          Component: () => <div>Test</div>,
        };
        expect(hasAccess(authRoute, undefined)).toBe(false);
      });

      it('should grant access to role-based routes for matching roles', () => {
        const tenantRoute: RouteConfig = {
          code: 'test-tenant',
          name: 'Test Tenant',
          path: '/test-tenant',
          access: 'tenant-admin',
          Component: () => <div>Test</div>,
        };
        expect(hasAccess(tenantRoute, 'TENANT_ADMIN')).toBe(true);
        expect(hasAccess(tenantRoute, 'SUPER_ADMIN')).toBe(false);
      });

      it('should deny access to role-based routes for non-matching roles', () => {
        const superRoute: RouteConfig = {
          code: 'test-super',
          name: 'Test Super',
          path: '/test-super',
          access: 'super-admin',
          Component: () => <div>Test</div>,
        };
        expect(hasAccess(superRoute, 'TENANT_ADMIN')).toBe(false);
        expect(hasAccess(superRoute, 'SUPER_ADMIN')).toBe(true);
      });
    });
  });

  describe('Route Structure', () => {
    it('should have all required fields on each route', () => {
      registry.allRoutes.forEach((route) => {
        expect(route.code).toBeDefined();
        expect(route.name).toBeDefined();
        expect(route.path).toBeDefined();
        expect(route.Component || route.element).toBeDefined();
        expect(route.context).toBeDefined();
      });
    });

    it('should have valid access levels', () => {
      const validAccess = ['public', 'authenticated', 'tenant-admin', 'super-admin', 'module-admin', 'module-user'];
      registry.allRoutes.forEach((route) => {
        if (route.access) {
          expect(validAccess).toContain(route.access);
        }
      });
    });

    it('should have valid contexts', () => {
      const validContexts = ['tenant-admin', 'super-admin', 'module', 'system'];
      registry.allRoutes.forEach((route) => {
        expect(validContexts).toContain(route.context);
      });
    });
  });

  describe('Integration', () => {
    it('should work end-to-end: find route and check access', () => {
      const route = findRouteByCode('clients');
      expect(route).toBeDefined();
      if (route) {
        expect(hasAccess(route, 'TENANT_ADMIN')).toBe(true);
        expect(route.sidebar?.show).toBe(true);
      }
    });

    it('should generate sidebar items correctly', () => {
      const items = getSidebarItems('tenant-admin');
      expect(items.length).toBeGreaterThan(0);

      // Each item should have a corresponding route
      items.forEach((item) => {
        const route = findRouteByCode(item.id);
        expect(route).toBeDefined();
      });
    });

    it('should navigate through breadcrumb trail', () => {
      const trail = getBreadcrumbTrail('/clients');
      expect(trail.length).toBeGreaterThan(0);

      // Each breadcrumb should have a valid path
      trail.forEach((breadcrumb) => {
        expect(breadcrumb.path).toBeDefined();
        expect(breadcrumb.path.startsWith('/')).toBe(true);
      });
    });
  });
});
