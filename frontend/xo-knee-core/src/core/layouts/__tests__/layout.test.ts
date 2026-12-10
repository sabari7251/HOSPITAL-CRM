/**
 * Layout System Tests
 * 
 * Tests verify layout context, switching, and theming
 */

import { createDefaultLayoutContextValue } from '../context';

describe('Layout System', () => {
  describe('Layout Context', () => {
    it('should create default context value', () => {
      const context = createDefaultLayoutContextValue();
      expect(context).toBeDefined();
      expect(context.currentLayout).toBe('clinical');
      expect(context.currentTheme).toBe('light');
    });

    it('should have all layout types', () => {
      const context = createDefaultLayoutContextValue();
      expect(context.layouts.has('admin')).toBe(true);
      expect(context.layouts.has('clinical')).toBe(true);
      expect(context.layouts.has('operational')).toBe(true);
      expect(context.layouts.has('root')).toBe(true);
    });

    it('should initialize with light theme', () => {
      const context = createDefaultLayoutContextValue();
      expect(context.currentTheme).toBe('light');
      expect(context.theme.type).toBe('light');
    });
  });

  describe('Layout Switching', () => {
    it('should switch layouts', () => {
      const context = createDefaultLayoutContextValue();
      context.setLayout('admin');
      expect(context.currentLayout).toBe('admin');
    });

    it('should not switch to invalid layout', () => {
      const context = createDefaultLayoutContextValue();
      const initial = context.currentLayout;
      context.setLayout('invalid' as any);
      expect(context.currentLayout).toBe(initial);
    });
  });

  describe('Theme System', () => {
    it('should switch themes', () => {
      const context = createDefaultLayoutContextValue();
      context.setTheme('dark');
      expect(context.currentTheme).toBe('dark');
      expect(context.theme.type).toBe('dark');
    });

    it('should toggle theme', () => {
      const context = createDefaultLayoutContextValue();
      const initial = context.currentTheme;
      context.toggleTheme();
      expect(context.currentTheme).not.toBe(initial);
      context.toggleTheme();
      expect(context.currentTheme).toBe(initial);
    });

    it('should get theme by type', () => {
      const context = createDefaultLayoutContextValue();
      const lightTheme = context.getTheme('light');
      const darkTheme = context.getTheme('dark');
      expect(lightTheme.type).toBe('light');
      expect(darkTheme.type).toBe('dark');
    });

    it('should have theme colors', () => {
      const context = createDefaultLayoutContextValue();
      expect(context.theme.colors.primary).toBeDefined();
      expect(context.theme.colors.background).toBeDefined();
      expect(context.theme.colors.text).toBeDefined();
    });
  });

  describe('Layout Definitions', () => {
    it('should get all layouts', () => {
      const context = createDefaultLayoutContextValue();
      const layouts = Array.from(context.layouts.values());
      expect(layouts.length).toBe(4);
    });

    it('should get specific layout', () => {
      const context = createDefaultLayoutContextValue();
      const adminLayout = context.layouts.get('admin');
      expect(adminLayout?.name).toBe('Administration');
      expect(adminLayout?.type).toBe('admin');
    });

    it('should have layout components', () => {
      const context = createDefaultLayoutContextValue();
      const layouts = Array.from(context.layouts.values());
      layouts.forEach((layout) => {
        expect(layout.component).toBeDefined();
        expect(layout.name).toBeDefined();
        expect(layout.description).toBeDefined();
      });
    });
  });
});
