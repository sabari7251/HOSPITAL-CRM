/**
 * Navigation type definitions
 */

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
}

export interface SidebarItem extends NavigationItem {
  children?: SidebarItem[];
  badge?: number | string;
}
