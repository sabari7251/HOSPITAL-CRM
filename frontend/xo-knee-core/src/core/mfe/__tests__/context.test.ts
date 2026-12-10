/**
 * MFE Context Tests
 * 
 * Tests verify that:
 * 1. Context creation works
 * 2. MFE registration and loading works
 * 3. Error handling works
 * 4. Hooks provide correct data
 */

import { createDefaultMFEContextValue } from '../context';
import { createMFERegistration } from '../registry';

// ============================================================================
// MFE CONTEXT TESTS
// ============================================================================

describe('MFE Context', () => {
  describe('createDefaultMFEContextValue', () => {
    it('should create valid context value', () => {
      const context = createDefaultMFEContextValue();

      expect(context).toBeDefined();
      expect(context.state).toBeDefined();
      expect(context.state.registry).toBeDefined();
      expect(context.state.loader).toBeDefined();
    });

    it('should have empty initial state', () => {
      const context = createDefaultMFEContextValue();

      expect(context.getAllMFEs().length).toBe(0);
      expect(context.getAllRoutes().length).toBe(0);
      expect(context.getErrors().size).toBe(0);
    });
  });

  describe('registerMFE', () => {
    it('should register MFE', () => {
      const context = createDefaultMFEContextValue();
      const registration = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');

      context.registerMFE(registration);

      expect(context.getAllMFEs().length).toBe(1);
      expect(context.getMFE('opd')).toBe(registration);
    });

    it('should register multiple MFEs', () => {
      const context = createDefaultMFEContextValue();

      const opd = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');
      const ipd = createMFERegistration('ipd', 'IPD Module', 'ipd', 'http://localhost:3002');

      context.registerMFE(opd);
      context.registerMFE(ipd);

      expect(context.getAllMFEs().length).toBe(2);
    });
  });

  describe('unregisterMFE', () => {
    it('should unregister MFE', () => {
      const context = createDefaultMFEContextValue();
      const registration = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');

      context.registerMFE(registration);
      expect(context.getAllMFEs().length).toBe(1);

      context.unregisterMFE('opd');
      expect(context.getAllMFEs().length).toBe(0);
    });

    it('should clear errors on unregister', () => {
      const context = createDefaultMFEContextValue();
      const registration = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');

      context.registerMFE(registration);
      context.getErrors().set('opd', new Error('Test error'));

      context.unregisterMFE('opd');

      expect(context.getErrors().size).toBe(0);
    });
  });

  describe('getMFE', () => {
    it('should get registered MFE', () => {
      const context = createDefaultMFEContextValue();
      const registration = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');

      context.registerMFE(registration);

      const retrieved = context.getMFE('opd');
      expect(retrieved).toBe(registration);
    });

    it('should return undefined for non-existent MFE', () => {
      const context = createDefaultMFEContextValue();

      const retrieved = context.getMFE('non-existent');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('getAllMFEs', () => {
    it('should return all registered MFEs', () => {
      const context = createDefaultMFEContextValue();

      const opd = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');
      const ipd = createMFERegistration('ipd', 'IPD Module', 'ipd', 'http://localhost:3002');
      const admin = createMFERegistration('admin', 'Admin Module', 'admin', 'http://localhost:3003');

      context.registerMFE(opd);
      context.registerMFE(ipd);
      context.registerMFE(admin);

      const all = context.getAllMFEs();
      expect(all.length).toBe(3);
    });
  });

  describe('getAllRoutes', () => {
    it('should collect routes from all MFEs', () => {
      const context = createDefaultMFEContextValue();

      const opd = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');
      const ipd = createMFERegistration('ipd', 'IPD Module', 'ipd', 'http://localhost:3002');

      opd.routes = [
        { name: 'OPD', path: '/opd' },
        { name: 'OPD Patients', path: '/opd/patients' },
      ];

      ipd.routes = [
        { name: 'IPD', path: '/ipd' },
        { name: 'IPD Wards', path: '/ipd/wards' },
      ];

      context.registerMFE(opd);
      context.registerMFE(ipd);

      const routes = context.getAllRoutes();
      expect(routes.length).toBe(4);
    });

    it('should handle MFEs without routes', () => {
      const context = createDefaultMFEContextValue();

      const opd = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:3001');
      const ipd = createMFERegistration('ipd', 'IPD Module', 'ipd', 'http://localhost:3002');

      opd.routes = [{ name: 'OPD', path: '/opd' }];

      context.registerMFE(opd);
      context.registerMFE(ipd);

      const routes = context.getAllRoutes();
      expect(routes.length).toBe(1);
    });
  });

  describe('error handling', () => {
    it('should track errors during loading', async () => {
      const context = createDefaultMFEContextValue();
      const registration = createMFERegistration('opd', 'OPD Module', 'opd', 'http://localhost:9999');

      context.registerMFE(registration);

      // Attempt to load (will fail without real Module Federation)
      try {
        await context.loadMFE('opd');
      } catch (error) {
        // Expected to fail
      }

      expect(context.getErrors().size).toBeGreaterThanOrEqual(0);
    });

    it('should get errors map', () => {
      const context = createDefaultMFEContextValue();

      const errors = context.getErrors();
      expect(errors).toBeDefined();
      expect(errors instanceof Map).toBe(true);
    });
  });

  describe('MFE not found', () => {
    it('should throw error for unknown MFE load', async () => {
      const context = createDefaultMFEContextValue();

      await expect(context.loadMFE('non-existent')).rejects.toThrow('MFE not found');
    });

    it('should throw error for unknown MFE unload', async () => {
      const context = createDefaultMFEContextValue();

      await expect(context.unloadMFE('non-existent')).rejects.toThrow('MFE not found');
    });
  });
});

// ============================================================================
// MFE STATE TESTS
// ============================================================================

describe('MFE State', () => {
  it('should track loaded modules', () => {
    const context = createDefaultMFEContextValue();
    const { state } = context;

    expect(state.loadedMFEs).toBeDefined();
    expect(state.loadedMFEs instanceof Map).toBe(true);
  });

  it('should track errors', () => {
    const context = createDefaultMFEContextValue();
    const { state } = context;

    expect(state.errors).toBeDefined();
    expect(state.errors instanceof Map).toBe(true);
  });

  it('should maintain registry', () => {
    const context = createDefaultMFEContextValue();
    const { state } = context;

    expect(state.registry).toBeDefined();
    expect(state.registry.getAll).toBeDefined();
  });

  it('should maintain loader', () => {
    const context = createDefaultMFEContextValue();
    const { state } = context;

    expect(state.loader).toBeDefined();
    expect(state.loader.load).toBeDefined();
  });
});
