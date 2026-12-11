/**
 * Dynamic Healthcare Sidebar Component
 * 
 * Generates sidebar navigation from route metadata instead of hardcoded seed data
 * Uses route registry to build navigation dynamically
 */

import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Drawer,
  useTheme,
  Tooltip,
  Typography,
  Divider,
  IconButton,
  Stack,
  Badge,
} from '@mui/material';
import { ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import { useSidebarItems } from '../hooks/useRouteRegistry';
import type { SidebarItem } from '../types/route.types';
import { getIconComponent } from '../utils/iconUtils';
import { usePendingRequestsCount } from '../hooks/usePendingRequestsCount';
import { loadModuleNav, type ModuleNav } from '../services/moduleNav';

interface DynamicHealthcareSidebarProps {
  context?: string;  // Optional context filter (tenant-admin, super-admin, etc)
  /** When set, the sidebar renders this module's own nav (from its MFE). */
  moduleId?: string;
  /** Absolute base of the module, e.g. /{orgCode}/xo-knee-billing-finance. */
  moduleBase?: string;
  orgCode?: string;
  onItemClick?: (moduleId: string) => void;
  open?: boolean;
  onClose?: () => void;
  variant?: 'permanent' | 'temporary';
  onCollapseChange?: (collapsed: boolean) => void;
}

const SIDEBAR_WIDTH = 276;
const SIDEBAR_WIDTH_COLLAPSED = 72;

const DEPT_DEFAULT_PAGES: Record<string, string[]> = {
  ADMIN: [
    'dashboard', 'leads', 'contacts', 'appointments', 'activities', 'tasks',
    'campaigns', 'marketing-metrics', 'manager-workflow', 'content-tasks', 'admin', 'settings', 'reports',
  ],
  MANAGER: [
    'dashboard', 'leads', 'contacts', 'campaigns', 'marketing-metrics', 'manager-workflow', 'reports',
  ],
  SERVICE_DESK: [
    'dashboard', 'leads', 'contacts', 'appointments', 'activities', 'tasks',
  ],
  CONTENT_MANAGER: [
    'dashboard', 'content-tasks', 'campaigns', 'marketing-metrics',
  ],
};

function getStoredCrmAuthUser(): { department?: string; allowedPages?: string[] } | null {
  try {
    const raw = localStorage.getItem('hospital_crm_auth_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function isCrmPathAllowed(
  itemPath: string | undefined,
  authUser: { department?: string; allowedPages?: string[] } | null
): boolean {
  if (!authUser) return true;
  if (authUser.department === 'ADMIN') return true;
  const p = (itemPath || 'dashboard').replace(/^\/+/, '').toLowerCase();
  const pageKey = p.startsWith('marketing/metrics') ? 'marketing-metrics' : p.split('/')[0] || 'dashboard';
  const explicit = (authUser.allowedPages || []).map((x) => x.toLowerCase());
  if (explicit.includes(pageKey)) return true;
  const deptPages = DEPT_DEFAULT_PAGES[authUser.department || ''] || [];
  return deptPages.includes(pageKey);
}

/**
 * Dynamic Healthcare Sidebar Component
 * Generates navigation from route metadata
 */
export const DynamicHealthcareSidebar = React.forwardRef<
  HTMLDivElement,
  DynamicHealthcareSidebarProps
>(
  (
    {
      context,
      moduleId,
      moduleBase,
      orgCode: orgCodeProp,
      onItemClick,
      open = true,
      onClose = () => {},
      variant = 'permanent',
      onCollapseChange,
    },
    ref
  ) => {
    const theme = useTheme();
    const location = useLocation();
    const navigate = useNavigate();
    const { data: sidebarItems = [], isLoading } = useSidebarItems(context);

    // When inside a module, load that module's own nav (from its MFE).
    const [moduleNav, setModuleNav] = React.useState<ModuleNav | null>(null);
    const [expandedModuleSections, setExpandedModuleSections] = React.useState<Set<string>>(new Set());
    const [crmAuthUser, setCrmAuthUser] = React.useState(() => getStoredCrmAuthUser());

    React.useEffect(() => {
      const sync = () => setCrmAuthUser(getStoredCrmAuthUser());
      window.addEventListener('hospital-crm-auth-changed', sync);
      window.addEventListener('storage', sync);
      return () => {
        window.removeEventListener('hospital-crm-auth-changed', sync);
        window.removeEventListener('storage', sync);
      };
    }, []);

    React.useEffect(() => {
      let active = true;
      if (!moduleId) {
        setModuleNav(null);
        return;
      }
      loadModuleNav(moduleId).then((nav) => {
        if (active) {
          setModuleNav(nav);
          if (nav?.sections && nav.sections.length > 0) {
            const activeSec = nav.sections.find((sec) =>
              sec.items.some((item) => isModuleItemActive(item.path))
            );
            setExpandedModuleSections(new Set(activeSec ? [activeSec.id] : []));
          }
        }
      });
      return () => {
        active = false;
      };
    }, [moduleId]);
    const inModule = !!moduleId && !!moduleNav;

    const toggleModuleSection = (secId: string) => {
      setExpandedModuleSections((prev) => {
        const next = new Set(prev);
        if (next.has(secId)) next.delete(secId);
        else next.add(secId);
        return next;
      });
    };

    // Derive the org code from the first path segment (e.g. "/MHG/modules" -> "MHG").
    // Everything the sidebar links to is scoped under /{orgCode}/...
    const orgCode = orgCodeProp || location.pathname.split('/').filter(Boolean)[0] || '';
    const orgBase = `/${orgCode}`;

    // Pending module-access requests routed to the current user — used to badge
    // the "Requests" sidebar item (0 for users who aren't approvers).
    const pendingRequests = usePendingRequestsCount();

    /**
     * Resolve a sidebar item's org-relative route into an absolute path.
     * - super-admin items carry a full org-relative sub-path (e.g. "modules",
     *   "admin-manage") -> "/{orgCode}/modules".
     * - tenant-admin items are relative to the clients section, except the
     *   shared "settings" item which lives at "/{orgCode}/settings".
     * - Absolute routes (already starting with "/{orgCode}") pass through.
     */
    const resolveItemPath = (itemRoute: string): string => {
      if (itemRoute.startsWith(orgBase)) return itemRoute;
      if (itemRoute === 'settings') return `${orgBase}/settings`;
      if (context === 'super-admin') {
        return `${orgBase}` + (itemRoute ? `/${itemRoute}` : '');
      }
      if (context === 'tenant-admin') {
        if (itemRoute === 'home') return orgBase;
        return `${orgBase}/clients` + (itemRoute ? `/${itemRoute}` : '');
      }
      return `${orgBase}` + (itemRoute ? `/${itemRoute}` : '');
    };
    
    // Persist collapsed state to localStorage
    const [collapsed, setCollapsed] = React.useState(() => {
      try {
        const stored = localStorage.getItem('sidebar-collapsed');
        return stored ? JSON.parse(stored) : false;
      } catch {
        return false;
      }
    });
    const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());

    // Update localStorage when collapsed state changes
    React.useEffect(() => {
      try {
        localStorage.setItem('sidebar-collapsed', JSON.stringify(collapsed));
      } catch {
        // Silently fail if localStorage is not available
      }
    }, [collapsed]);

    // Notify parent when collapse state changes
    React.useEffect(() => {
      onCollapseChange?.(collapsed);
    }, [collapsed, onCollapseChange]);

    // Determine if item is active
    const isItemActive = (itemRoute: string): boolean => {
      // Normalize paths for comparison (handle trailing slashes)
      const normalizeRoute = (route: string) => route.replace(/\/$/, '') || '/';
      const currentPath = normalizeRoute(location.pathname);

      const routeToCheck = normalizeRoute(resolveItemPath(itemRoute));
      const normalizedOrgBase = normalizeRoute(orgBase);

      // Home / Org Base: active ONLY when on the exact home/root route.
      // Since routeToCheck is orgBase (e.g. '/apollo'), startsWith(routeToCheck + '/')
      // would erroneously match every route in the entire organization ('/apollo/clients', etc.)
      if (itemRoute === 'home' || routeToCheck === normalizedOrgBase) {
        return currentPath === normalizedOrgBase || currentPath === `${normalizedOrgBase}/home`;
      }

      // An empty item route is active only on an EXACT match, so it doesn't
      // stay highlighted on deeper sibling routes.
      if (!itemRoute) {
        return currentPath === routeToCheck;
      }

      // Exact match or a deeper child of this route.
      return currentPath === routeToCheck || currentPath.startsWith(routeToCheck + '/');
    };

    // Toggle item expansion
    const toggleItem = (itemId: string) => {
      const newExpanded = new Set(expandedItems);
      if (newExpanded.has(itemId)) {
        newExpanded.delete(itemId);
      } else {
        newExpanded.add(itemId);
      }
      setExpandedItems(newExpanded);
    };

    // Handle item click
    const handleItemClick = (item: SidebarItem) => {

      // Normalize paths for comparison (handle trailing slashes)
      const normalizeRoute = (route: string) => route.replace(/\/$/, '') || '/';
      const currentPath = normalizeRoute(location.pathname);
      
      // Resolve the item's org-relative route to an absolute path.
      const normalizedItemRoute = normalizeRoute(resolveItemPath(item.route));
      
      // Check if already on this exact route
      const isExactMatch = currentPath === normalizedItemRoute;

      if (isExactMatch) {
        // Already on this exact route, don't navigate
        return;
      }

      // Navigate to the route
      navigate(normalizedItemRoute);
      onItemClick?.(item.id);
      
      if (variant === 'temporary') {
        onClose();
      }
    };

    // Render sidebar item (non-collapsed)
    const renderSidebarItem = (item: SidebarItem, depth: number = 0) => {
      const isActive = isItemActive(item.route);
      const isExpanded = expandedItems.has(item.id);
      const hasChildren = item.children && item.children.length > 0;
      const IndentedBox = depth > 0 ? (props: any) => ({ pl: depth * 2, ...props }) : (props: any) => props;

      return (
        <React.Fragment key={item.id}>
          <ListItem disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={() => {
                if (hasChildren) {
                  toggleItem(item.id);
                } else {
                  handleItemClick(item);
                }
              }}
              disabled={isActive && !hasChildren}
              sx={{
                minHeight: 44,
                pl: 2 + depth * 2,
                pr: 2,
                backgroundColor: isActive ? 'rgba(75, 110, 210, 0.35)' : 'transparent',
                border: isActive ? '1px solid rgba(255,255,255,0.04)' : 'none',
                borderRadius: 1,
                mx: 1,
                my: 0.5,
                color: '#FFFFFF',
                transition: theme.transitions.create(['background-color', 'border-color']),
                '&:hover': {
                  backgroundColor: isActive && !hasChildren ? 'rgba(75, 110, 210, 0.35)' : 'rgba(255,255,255,0.15)',
                },
                '&:disabled': {
                  color: '#FFFFFF',
                  opacity: 0.7,
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: '#FFFFFF',
                }}
              >
                {item.route === 'requests' && pendingRequests > 0 ? (
                  <Badge badgeContent={pendingRequests} color="error">
                    {getIconComponent(item.icon, 20)}
                  </Badge>
                ) : (
                  getIconComponent(item.icon, 20)
                )}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  sx: {
                    fontSize: '14px',
                    fontWeight: isActive ? 600 : 500,
                    color: '#FFFFFF',
                  },
                }}
              />
              {hasChildren && (
                <Box sx={{ ml: 'auto' }}>
                  {isExpanded ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </Box>
              )}
            </ListItemButton>
          </ListItem>

          {/* Children */}
          {hasChildren && (
            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {item.children?.map((child) => renderSidebarItem(child, depth + 1))}
              </List>
            </Collapse>
          )}
        </React.Fragment>
      );
    };

    // Render collapsed state
    const renderCollapsedSidebar = () => {
      return (
        <List>
          {sidebarItems.map((item) => {
            const isActive = isItemActive(item.route);
            return (
              <Tooltip key={item.id} title={item.label} placement="right">
                <ListItem disablePadding sx={{ display: 'block' }}>
                  <ListItemButton
                    onClick={() => handleItemClick(item)}
                    disabled={isActive}
                    sx={{
                      minHeight: 44,
                      justifyContent: 'center',
                      px: 2,
                      backgroundColor: isActive ? 'rgba(75, 110, 210, 0.35)' : 'transparent',
                      color: '#FFFFFF',
                      borderRadius: 1,
                      mx: 1,
                      my: 0.5,
                      transition: theme.transitions.create('background-color'),
                      '&:hover': {
                        backgroundColor: isActive ? 'rgba(75, 110, 210, 0.35)' : 'rgba(255,255,255,0.1)',
                      },
                      '&:disabled': {
                        color: '#FFFFFF',
                        opacity: 0.7,
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 'auto',
                        color: '#FFFFFF',
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      {item.route === 'requests' && pendingRequests > 0 ? (
                        <Badge badgeContent={pendingRequests} color="error">
                          {getIconComponent(item.icon, 20)}
                        </Badge>
                      ) : (
                        getIconComponent(item.icon, 20)
                      )}
                    </ListItemIcon>
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>
      );
    };

    // ---- Module-context sidebar (rendered when inside a module) ----
    const modulesHome = `/${orgCode || location.pathname.split('/').filter(Boolean)[0] || ''}/modules`;

    const isModuleItemActive = (itemPath: string): boolean => {
      const base = (moduleBase || '').replace(/\/$/, '');
      const target = itemPath ? `${base}/${itemPath}` : base;
      const current = location.pathname.replace(/\/$/, '') || '/';
      if (!itemPath) return current === target;
      return current === target || current.startsWith(target + '/');
    };

    const moduleSidebarContent = moduleNav && (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {/* Top: platform logo + "HealthCare ERP" branding (fixed, same as the
            normal sidebar). */}
        <Box
          sx={{
            height: 80,
            p: 1.5,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {!collapsed ? (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
              <Box
                component="img"
                src="/assets/logo/xolabslogo.png"
                alt="Healthcare ERP Logo"
                sx={{ height: 36, width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)', flexShrink: 0 }}
              />
              <Box>
                <Typography sx={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', lineHeight: 1 }}>
                  HealthCare
                </Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', lineHeight: 1 }}>
                  ERP
                </Typography>
              </Box>
            </Stack>
          ) : (
            <Box
              component="img"
              src="/assets/logo/xolabslogo.png"
              alt="Healthcare ERP Logo"
              sx={{ height: 40, width: 'auto', maxWidth: '90%', objectFit: 'contain', filter: 'brightness(0) invert(1)', flexShrink: 0 }}
            />
          )}
        </Box>

        {/* Collapse / expand toggle (same control as the normal sidebar). */}
        <Box sx={{ px: 1, py: 1 }}>
          <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
            <IconButton
              size="small"
              onClick={() => setCollapsed((c: boolean) => !c)}
              sx={{
                width: '100%',
                color: 'rgba(255,255,255,0.7)',
                justifyContent: 'center',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFFFFF' },
              }}
            >
              {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </IconButton>
          </Tooltip>
        </Box>

        <Box sx={{ px: 1, py: 1 }}>
          <Tooltip title={collapsed ? 'Back to Modules' : ''} placement="right">
            <ListItemButton
              onClick={() => navigate(modulesHome)}
              sx={{
                minHeight: 40,
                borderRadius: 1,
                color: 'rgba(255,255,255,0.85)',
                justifyContent: collapsed ? 'center' : 'flex-start',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.12)', color: '#FFFFFF' },
              }}
            >
              <ListItemIcon sx={{ minWidth: collapsed ? 'auto' : 36, color: 'inherit', justifyContent: 'center' }}>
                <ArrowLeft size={18} />
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary="Back to Modules"
                  primaryTypographyProps={{ sx: { fontSize: '13px', fontWeight: 500 } }}
                />
              )}
            </ListItemButton>
          </Tooltip>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

        {/* Middle: module nav items (grouped into sections if available) */}
        <List sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', py: 1, px: collapsed ? 0.5 : 0 }}>
          {moduleNav.sections && moduleNav.sections.length > 0
            ? moduleNav.sections
                .map((section) => ({
                  ...section,
                  items: section.items.filter((item) => isCrmPathAllowed(item.path, crmAuthUser)),
                }))
                .filter((section) => section.items.length > 0)
                .map((section) => {
                const isExpanded = expandedModuleSections.has(section.id);
                const hasActiveItem = section.items.some((item) => isModuleItemActive(item.path));

                return (
                  <React.Fragment key={section.id}>
                    {/* Section Header */}
                    {!collapsed ? (
                      <ListItem disablePadding sx={{ display: 'block', mt: 1.5, mb: 0.5 }}>
                        <ListItemButton
                          onClick={() => toggleModuleSection(section.id)}
                          sx={{
                            minHeight: 32,
                            px: 1.5,
                            py: 0.5,
                            mx: 1,
                            borderRadius: 1,
                            color: 'rgba(255,255,255,0.8)',
                            '&:hover': { backgroundColor: 'rgba(255,255,255,0.08)', color: '#FFFFFF' },
                          }}
                        >
                          <ListItemText
                            primary={section.title}
                            primaryTypographyProps={{
                              sx: {
                                fontSize: '11px',
                                fontWeight: 700,
                                letterSpacing: '0.6px',
                                textTransform: 'uppercase',
                                color: hasActiveItem ? '#60A5FA' : 'rgba(255,255,255,0.6)',
                              },
                            }}
                          />
                          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', color: 'rgba(255,255,255,0.6)' }}>
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </Box>
                        </ListItemButton>
                      </ListItem>
                    ) : (
                      <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />
                    )}

                    {/* Section Items */}
                    <Collapse in={!collapsed ? isExpanded : true} timeout="auto" unmountOnExit>
                      <List component="div" disablePadding>
                        {section.items.map((item) => {
                          const active = isModuleItemActive(item.path);
                          const target = `${(moduleBase || '').replace(/\/$/, '')}${item.path ? `/${item.path}` : ''}`;
                          const row = (
                            <ListItem key={item.path || 'index'} disablePadding sx={{ display: 'block' }}>
                              <ListItemButton
                                onClick={() => navigate(target)}
                                disabled={active}
                                sx={{
                                  minHeight: 38,
                                  justifyContent: collapsed ? 'center' : 'flex-start',
                                  pl: collapsed ? 2 : 2.5,
                                  pr: 2,
                                  mx: 1,
                                  my: 0.25,
                                  borderRadius: 1,
                                  backgroundColor: active ? 'rgba(75, 110, 210, 0.35)' : 'transparent',
                                  border: active ? '1px solid rgba(255,255,255,0.05)' : 'none',
                                  color: '#FFFFFF',
                                  '&:hover': { backgroundColor: active ? 'rgba(75, 110, 210, 0.35)' : 'rgba(255,255,255,0.15)' },
                                  '&:disabled': { color: '#FFFFFF', opacity: 0.95 },
                                }}
                              >
                                <ListItemIcon sx={{ minWidth: collapsed ? 'auto' : 32, color: active ? '#60A5FA' : '#FFFFFF', justifyContent: 'center' }}>
                                  {getIconComponent(item.icon, 18)}
                                </ListItemIcon>
                                {!collapsed && (
                                  <ListItemText
                                    primary={item.label}
                                    primaryTypographyProps={{ sx: { fontSize: '13px', fontWeight: active ? 600 : 400, color: '#FFFFFF' } }}
                                  />
                                )}
                              </ListItemButton>
                            </ListItem>
                          );
                          return collapsed ? (
                            <Tooltip key={item.path || 'index'} title={`${section.title}: ${item.label}`} placement="right">
                              {row}
                            </Tooltip>
                          ) : (
                            row
                          );
                        })}
                      </List>
                    </Collapse>
                  </React.Fragment>
                );
              })
            : moduleNav.items
                .filter((item) => isCrmPathAllowed(item.path, crmAuthUser))
                .map((item) => {
                const active = isModuleItemActive(item.path);
                const target = `${(moduleBase || '').replace(/\/$/, '')}${item.path ? `/${item.path}` : ''}`;
                const row = (
                  <ListItem key={item.path || 'index'} disablePadding sx={{ display: 'block' }}>
                    <ListItemButton
                      onClick={() => navigate(target)}
                      disabled={active}
                      sx={{
                        minHeight: 44,
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        px: 2,
                        mx: 1,
                        my: 0.5,
                        borderRadius: 1,
                        backgroundColor: active ? 'rgba(75, 110, 210, 0.35)' : 'transparent',
                        color: '#FFFFFF',
                        '&:hover': { backgroundColor: active ? 'rgba(75, 110, 210, 0.35)' : 'rgba(255,255,255,0.15)' },
                        '&:disabled': { color: '#FFFFFF', opacity: 0.9 },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: collapsed ? 'auto' : 40, color: '#FFFFFF', justifyContent: 'center' }}>
                        {getIconComponent(item.icon, 20)}
                      </ListItemIcon>
                      {!collapsed && (
                        <ListItemText
                          primary={item.label}
                          primaryTypographyProps={{ sx: { fontSize: '14px', fontWeight: active ? 600 : 500, color: '#FFFFFF' } }}
                        />
                      )}
                    </ListItemButton>
                  </ListItem>
                );
                return collapsed ? (
                  <Tooltip key={item.path || 'index'} title={item.label} placement="right">
                    {row}
                  </Tooltip>
                ) : (
                  row
                );
              })}
        </List>

        {/* Bottom: module logo + name (pinned) */}
        <Box
          sx={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            p: collapsed ? 1 : 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          {moduleNav.logo ? (
            <Box
              component="img"
              src={moduleNav.logo}
              alt={moduleNav.moduleName}
              sx={{ height: 28, width: 28, objectFit: 'contain', borderRadius: 0.5, flexShrink: 0 }}
            />
          ) : (
            <Box sx={{ color: 'rgba(255,255,255,0.9)', display: 'flex' }}>
              {getIconComponent(moduleNav.items[0]?.icon, 22)}
            </Box>
          )}
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', lineHeight: 1 }}>
                Module
              </Typography>
              <Typography
                sx={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                title={moduleNav.moduleName}
              >
                {moduleNav.moduleName}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    );

    // Sidebar content
    const sidebarContent = (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Logo/Branding Section */}
        <Box
          sx={{
            height: 80,
            p: 1.5,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH,
          }}
        >
          {!collapsed && (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
              <Box
                component="img"
                src="/assets/logo/xolabslogo.png"
                alt="Healthcare ERP Logo"
                sx={{
                  height: 36,
                  width: 'auto',
                  objectFit: 'contain',
                  filter: 'brightness(0) invert(1)',
                  flexShrink: 0,
                }}
              />
              <Box>
                <Typography sx={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', lineHeight: 1 }}>
                  HealthCare
                </Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', lineHeight: 1 }}>
                  ERP
                </Typography>
              </Box>
            </Stack>
          )}
          {collapsed && (
            <Box
              component="img"
              src="/assets/logo/xolabslogo.png"
              alt="Healthcare ERP Logo"
              sx={{
                height: 40,
                width: 'auto',
                maxWidth: '90%',
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)',
                flexShrink: 0,
              }}
            />
          )}
        </Box>

        {/* Collapse Toggle Button */}
        {!collapsed && (
          <Box sx={{ px: 1, py: 1 }}>
            <Tooltip title="Collapse sidebar">
              <IconButton
                size="small"
                onClick={() => setCollapsed(true)}
                sx={{
                  width: '100%',
                  color: 'rgba(255,255,255,0.7)',
                  justifyContent: 'center',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: '#FFFFFF',
                  },
                }}
              >
                <ChevronUp size={18} />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {collapsed && (
          <Box sx={{ px: 1, py: 1 }}>
            <Tooltip title="Expand sidebar">
              <IconButton
                size="small"
                onClick={() => setCollapsed(false)}
                sx={{
                  width: '100%',
                  color: 'rgba(255,255,255,0.7)',
                  justifyContent: 'center',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: '#FFFFFF',
                  },
                }}
              >
                <ChevronDown size={18} />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {/* Navigation Items */}
        <List
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            py: 2,
            px: collapsed ? 0.5 : 0,
            '&::-webkit-scrollbar': {
              width: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: 'rgba(255,255,255,0.05)',
            },
            '&::-webkit-scrollbar-thumb': {
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '3px',
              '&:hover': {
                background: 'rgba(255,255,255,0.3)',
              },
            },
          }}
        >
          {isLoading ? (
            <Typography sx={{ color: 'rgba(255,255,255,0.5)', p: 2 }}>
              Loading...
            </Typography>
          ) : collapsed ? (
            renderCollapsedSidebar()
          ) : (
            sidebarItems.map((item) => renderSidebarItem(item))
          )}
        </List>
      </Box>
    );

    // Permanent sidebar (desktop)
    if (variant === 'permanent') {
      return (
        <Box
          ref={ref}
          sx={{
            width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH,
            backgroundColor: '#0B2148',
            borderRight: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            flexDirection: 'column',
            transition: theme.transitions.create('width', { duration: 200 }),
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            zIndex: 1100,
            overflowY: 'auto',
          }}
        >
          {inModule ? moduleSidebarContent : sidebarContent}
        </Box>
      );
    }

    // Temporary drawer (mobile)
    return (
      <Drawer
        variant="temporary"
        anchor="left"
        open={open}
        onClose={onClose}
        sx={{
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            backgroundColor: '#0B2148',
            borderRight: '1px solid rgba(255,255,255,0.05)',
            mt: '64px',
          },
        }}
      >
        {inModule ? moduleSidebarContent : sidebarContent}
      </Drawer>
    );
  }
);

DynamicHealthcareSidebar.displayName = 'DynamicHealthcareSidebar';

export default DynamicHealthcareSidebar;
