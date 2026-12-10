/**
 * Layout System Type Definitions
 * 
 * Types for healthcare-specific layouts (Admin, Clinical, Operational)
 */

import React from 'react';
import { RouteConfig } from '../types';

// ============================================================================
// THEME CONFIGURATION
// ============================================================================

/**
 * Theme type
 */
export type ThemeType = 'light' | 'dark';

/**
 * Color scheme for theme
 */
export interface IColorScheme {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
}

/**
 * Theme configuration
 */
export interface ITheme {
  type: ThemeType;
  colors: IColorScheme;
  spacing: number;
  borderRadius: number;
  shadows: {
    sm: string;
    md: string;
    lg: string;
  };
}

/**
 * Theme palette
 */
export interface IThemePalette {
  light: ITheme;
  dark: ITheme;
}

// ============================================================================
// LAYOUT CONFIGURATION
// ============================================================================

/**
 * Layout type
 */
export type LayoutType = 'admin' | 'clinical' | 'operational' | 'root';

/**
 * Layout component props
 */
export interface ILayoutProps {
  children?: React.ReactNode;
  routes?: RouteConfig[];
  title?: string;
  theme?: ThemeType;
}

/**
 * Layout definition
 */
export interface ILayoutDefinition {
  type: LayoutType;
  name: string;
  description: string;
  component: React.ComponentType<ILayoutProps>;
  icon?: React.ReactNode;
  color?: string;
}

/**
 * Layout manager interface
 */
export interface ILayoutManager {
  currentLayout: LayoutType;
  setLayout(layout: LayoutType): void;
  getLayout(type: LayoutType): ILayoutDefinition | undefined;
  getAllLayouts(): ILayoutDefinition[];
  isLayoutAvailable(layout: LayoutType): boolean;
}

// ============================================================================
// LAYOUT CONTEXT
// ============================================================================

/**
 * Layout context state
 */
export interface ILayoutContextState {
  currentLayout: LayoutType;
  currentTheme: ThemeType;
  layouts: Map<LayoutType, ILayoutDefinition>;
  theme: ITheme;
}

/**
 * Layout context value
 */
export interface ILayoutContextValue extends ILayoutContextState {
  setLayout(layout: LayoutType): void;
  setTheme(theme: ThemeType): void;
  getTheme(type: ThemeType): ITheme;
  toggleTheme(): void;
}

// ============================================================================
// LAYOUT COMPONENTS
// ============================================================================

/**
 * Sidebar item
 */
export interface ISidebarItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  route?: string;
  badge?: string | number;
  children?: ISidebarItem[];
  onClick?: () => void;
}

/**
 * Header configuration
 */
export interface IHeaderConfig {
  logo?: React.ReactNode;
  title: string;
  actions?: React.ReactNode;
  showThemeToggle?: boolean;
  showUserMenu?: boolean;
}

/**
 * Sidebar configuration
 */
export interface ISidebarConfig {
  items: ISidebarItem[];
  collapsed?: boolean;
  width?: number;
  collapsedWidth?: number;
}

/**
 * Footer configuration
 */
export interface IFooterConfig {
  showFooter?: boolean;
  content?: React.ReactNode;
  links?: Array<{ label: string; url: string }>;
}

/**
 * Breadcrumb configuration
 */
export interface IBreadcrumbConfig {
  show?: boolean;
  items?: Array<{ label: string; route?: string }>;
}
