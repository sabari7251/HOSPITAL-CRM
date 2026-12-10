/**
 * Route Configuration Types - Launchpad-style routing
 * 
 * Defines the data structure for all routes in the application
 * Enables metadata-driven routing, sidebar generation, and breadcrumbs
 */

import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

/**
 * Route context/category - organizes routes by their purpose
 */
export type RouteContext = 
  | 'tenant-admin'    // Client management for tenant admins
  | 'super-admin'     // Admin management for super admins
  | 'module'          // MFE modules (HIS, OPD, PACS, LIMS)
  | 'module-admin'    // Module admin routes
  | 'module-user'     // Module user routes
  | 'shared'          // Shared routes
  | 'auth'            // Authentication pages
  | 'system';         // System pages (404, etc)

/**
 * Route access level
 */
export type RouteAccess = 
  | 'public'          // No authentication required
  | 'authenticated'   // Any authenticated user
  | 'tenant-admin'    // Tenant admin role only
  | 'super-admin'     // Super admin role only
  | 'module-admin'    // Module admin role
  | 'module-user';    // Module user role

/**
 * Extended route configuration matching Launchpad pattern
 */
export type RouteConfig = RouteObject & {
  // Metadata
  code?: string;                    // Route code identifier (e.g., 'TA', 'SA', 'HIS')
  name?: string;                    // Human-readable route name
  description?: string;             // Route description
  context?: RouteContext;           // Route category/context
  access?: RouteAccess;             // Access level requirement
  
  // UI Features
  showInSidebar?: boolean;          // Should appear in sidebar navigation
  sidebarLabel?: string;            // Sidebar display name
  sidebarIcon?: string;             // Icon name from lucide-react
  sidebarOrder?: number;            // Order in sidebar (lower = first)
  
  // Breadcrumb
  breadcrumbLabel?: string;         // Label for breadcrumb
  breadcrumbHidden?: boolean;       // Hide from breadcrumb trail
  
  // Layout
  layout?: 'default' | 'blank' | 'minimal';  // Layout type
  showHeader?: boolean;             // Show header
  showSidebar?: boolean;            // Show sidebar
  
  // Features
  transition?: boolean;             // Show transition animation
  
  // Module-specific
  moduleId?: string;                // For MFE modules (his, opd, pacs, lims)
  moduleVersion?: string;           // Module version
  moduleEntry?: string;             // Remote entry point for MFE
  
  // Metadata for route organization
  tags?: string[];                  // Tags for categorization
  metadata?: Record<string, any>;   // Custom metadata
  
  // Children
  children?: RouteConfig[];
};

/**
 * Sidebar item generated from route config
 */
export interface SidebarItem {
  id: string;
  label: string;
  icon?: string;
  route: string;
  order: number;
  children?: SidebarItem[];
  access?: RouteAccess;
}

/**
 * Breadcrumb item generated from route config
 */
export interface BreadcrumbItem {
  label: string;
  path: string;
  current?: boolean;
}

/**
 * Route registry for organizing all routes
 */
export interface RouteRegistry {
  tenantAdminRoutes: RouteConfig[];
  superAdminRoutes: RouteConfig[];
  moduleRoutes: RouteConfig[];
  systemRoutes: RouteConfig[];
  allRoutes: RouteConfig[];
}
