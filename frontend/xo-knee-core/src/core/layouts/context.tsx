/**
 * Layout Context System
 * 
 * React context for layout management, switching, and theming
 */

import React from 'react';
import {
  ILayoutContextValue,
  ILayoutContextState,
  ILayoutDefinition,
  ITheme,
  IThemePalette,
  LayoutType,
  ThemeType,
} from './types';
import { AdminLayout, ClinicalLayout, OperationalLayout, RootLayout } from './components';

// ============================================================================
// THEME DEFINITIONS
// ============================================================================

/**
 * Default theme palette
 */
const defaultThemePalette: IThemePalette = {
  light: {
    type: 'light',
    colors: {
      primary: '#1976d2',
      secondary: '#dc004e',
      success: '#4caf50',
      warning: '#ff9800',
      error: '#f44336',
      info: '#2196f3',
      background: '#fafafa',
      surface: '#ffffff',
      text: '#212121',
      textSecondary: '#757575',
      border: '#e0e0e0',
    },
    spacing: 8,
    borderRadius: 4,
    shadows: {
      sm: '0 1px 3px rgba(0,0,0,0.12)',
      md: '0 3px 6px rgba(0,0,0,0.16)',
      lg: '0 10px 20px rgba(0,0,0,0.19)',
    },
  },
  dark: {
    type: 'dark',
    colors: {
      primary: '#1976d2',
      secondary: '#dc004e',
      success: '#4caf50',
      warning: '#ff9800',
      error: '#f44336',
      info: '#2196f3',
      background: '#121212',
      surface: '#1e1e1e',
      text: '#ffffff',
      textSecondary: '#bdbdbd',
      border: '#424242',
    },
    spacing: 8,
    borderRadius: 4,
    shadows: {
      sm: '0 1px 3px rgba(0,0,0,0.30)',
      md: '0 3px 6px rgba(0,0,0,0.40)',
      lg: '0 10px 20px rgba(0,0,0,0.50)',
    },
  },
};

// ============================================================================
// LAYOUT CONTEXT
// ============================================================================

/**
 * Layout Context
 */
export const LayoutContext = React.createContext<ILayoutContextValue | null>(null);

/**
 * Create default layout context value
 */
export function createDefaultLayoutContextValue(): ILayoutContextValue {
  const layouts = new Map<LayoutType, ILayoutDefinition>([
    [
      'admin',
      {
        type: 'admin',
        name: 'Administration',
        description: 'System administration and management',
        component: AdminLayout,
        color: '#f44336',
      },
    ],
    [
      'clinical',
      {
        type: 'clinical',
        name: 'Clinical',
        description: 'Patient care and clinical operations',
        component: ClinicalLayout,
        color: '#2196f3',
      },
    ],
    [
      'operational',
      {
        type: 'operational',
        name: 'Operational',
        description: 'Hospital operations and management',
        component: OperationalLayout,
        color: '#4caf50',
      },
    ],
    [
      'root',
      {
        type: 'root',
        name: 'Default',
        description: 'Default/root layout',
        component: RootLayout,
        color: '#9c27b0',
      },
    ],
  ]);

  const currentLayout: LayoutType = 'clinical';
  const currentTheme: ThemeType = 'light';

  const state: ILayoutContextState = {
    currentLayout,
    currentTheme,
    layouts,
    theme: defaultThemePalette.light,
  };

  return {
    ...state,
    setLayout(layout: LayoutType) {
      if (layouts.has(layout)) {
        state.currentLayout = layout;
      }
    },
    setTheme(theme: ThemeType) {
      state.currentTheme = theme;
      state.theme = defaultThemePalette[theme];
    },
    getTheme(type: ThemeType) {
      return defaultThemePalette[type];
    },
    toggleTheme() {
      const newTheme = state.currentTheme === 'light' ? 'dark' : 'light';
      this.setTheme(newTheme);
    },
  };
}

// ============================================================================
// LAYOUT HOOKS
// ============================================================================

/**
 * Hook to access layout context
 */
export function useLayoutContext(): ILayoutContextValue {
  const context = React.useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayoutContext must be used within LayoutProvider');
  }
  return context;
}

/**
 * Hook to get current layout
 */
export function useCurrentLayout(): ILayoutDefinition | undefined {
  const { currentLayout, layouts } = useLayoutContext();
  return layouts.get(currentLayout);
}

/**
 * Hook to set layout
 */
export function useSetLayout(): (layout: LayoutType) => void {
  const { setLayout } = useLayoutContext();
  return setLayout;
}

/**
 * Hook to get theme
 */
export function useTheme(): ITheme {
  const { theme } = useLayoutContext();
  return theme;
}

/**
 * Hook to get current theme type
 */
export function useThemeType(): ThemeType {
  const { currentTheme } = useLayoutContext();
  return currentTheme;
}

/**
 * Hook to toggle theme
 */
export function useToggleTheme(): () => void {
  const { toggleTheme } = useLayoutContext();
  return toggleTheme;
}

/**
 * Hook to get all available layouts
 */
export function useAvailableLayouts(): ILayoutDefinition[] {
  const { layouts } = useLayoutContext();
  return Array.from(layouts.values());
}
