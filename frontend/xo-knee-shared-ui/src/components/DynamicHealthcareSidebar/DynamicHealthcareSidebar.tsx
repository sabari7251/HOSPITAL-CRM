/**
 * Dynamic Healthcare Sidebar Component
 * 
 * Generates sidebar navigation from route metadata instead of hardcoded seed data
 * Presentational component in @xo-knee/shared-ui
 */

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  useTheme,
  Tooltip,
  Typography,
  IconButton,
  Stack,
  Badge,
} from '@mui/material';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getNavIcon } from '../icons/module-icons';

export interface SidebarItem {
  id: string;
  label: string;
  route: string;
  icon?: string;
  children?: SidebarItem[];
}

export interface DynamicHealthcareSidebarProps {
  context?: string;
  moduleId?: string;
  moduleBase?: string;
  orgCode?: string;
  sidebarItems?: SidebarItem[];
  pendingRequests?: number;
  moduleNav?: any;
  onItemClick?: (moduleId: string) => void;
  open?: boolean;
  onClose?: () => void;
  variant?: 'permanent' | 'temporary';
  onCollapseChange?: (collapsed: boolean) => void;
}

const SIDEBAR_WIDTH = 276;
const SIDEBAR_WIDTH_COLLAPSED = 72;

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
      sidebarItems = [],
      pendingRequests = 0,
      moduleNav,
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

    const orgCode = orgCodeProp || location.pathname.split('/').filter(Boolean)[0] || '';
    const orgBase = `/${orgCode}`;

    const resolveItemPath = (itemRoute: string): string => {
      if (itemRoute.startsWith(orgBase)) return itemRoute;
      if (itemRoute === 'settings') return `${orgBase}/settings`;
      if (context === 'super-admin') {
        return `${orgBase}` + (itemRoute ? `/${itemRoute}` : '');
      }
      if (context === 'tenant-admin') {
        return `${orgBase}/clients` + (itemRoute ? `/${itemRoute}` : '');
      }
      return `${orgBase}` + (itemRoute ? `/${itemRoute}` : '');
    };

    const [collapsed, setCollapsed] = React.useState(() => {
      try {
        const stored = localStorage.getItem('sidebar-collapsed');
        return stored ? JSON.parse(stored) : false;
      } catch {
        return false;
      }
    });
    const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());

    React.useEffect(() => {
      try {
        localStorage.setItem('sidebar-collapsed', JSON.stringify(collapsed));
      } catch {
        // Ignore
      }
    }, [collapsed]);

    React.useEffect(() => {
      onCollapseChange?.(collapsed);
    }, [collapsed, onCollapseChange]);

    const isItemActive = (itemRoute: string): boolean => {
      const normalizeRoute = (route: string) => route.replace(/\/$/, '') || '/';
      const currentPath = normalizeRoute(location.pathname);
      const routeToCheck = normalizeRoute(resolveItemPath(itemRoute));

      if (!itemRoute) {
        return currentPath === routeToCheck;
      }
      return currentPath === routeToCheck || currentPath.startsWith(routeToCheck + '/');
    };

    const toggleItem = (itemId: string) => {
      const newExpanded = new Set(expandedItems);
      if (newExpanded.has(itemId)) {
        newExpanded.delete(itemId);
      } else {
        newExpanded.add(itemId);
      }
      setExpandedItems(newExpanded);
    };

    const handleItemClick = (item: SidebarItem) => {
      const normalizeRoute = (route: string) => route.replace(/\/$/, '') || '/';
      const currentPath = normalizeRoute(location.pathname);
      const normalizedItemRoute = normalizeRoute(resolveItemPath(item.route));

      if (currentPath === normalizedItemRoute) return;

      navigate(normalizedItemRoute);
      onItemClick?.(item.id);

      if (variant === 'temporary') {
        onClose();
      }
    };

    const renderSidebarItem = (item: SidebarItem, depth: number = 0) => {
      const isActive = isItemActive(item.route);
      const isExpanded = expandedItems.has(item.id);
      const hasChildren = item.children && item.children.length > 0;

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
              <ListItemIcon sx={{ minWidth: 40, color: '#FFFFFF' }}>
                {item.route === 'requests' && pendingRequests > 0 ? (
                  <Badge badgeContent={pendingRequests} color="error">
                    {getNavIcon(moduleId ?? '', item.icon ?? item.id, 20)}
                  </Badge>
                ) : (
                  getNavIcon(moduleId ?? '', item.icon ?? item.id, 20)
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
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </Box>
              )}
            </ListItemButton>
          </ListItem>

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
                          {getNavIcon(moduleId ?? '', item.icon ?? item.id, 20)}
                        </Badge>
                      ) : (
                        getNavIcon(moduleId ?? '', item.icon ?? item.id, 20)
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

    const sidebarContent = (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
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

        <List
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            py: 2,
            px: collapsed ? 0.5 : 0,
          }}
        >
          {collapsed ? renderCollapsedSidebar() : sidebarItems.map((item) => renderSidebarItem(item))}
        </List>
      </Box>
    );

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
        {sidebarContent}
      </Box>
    );
  }
);

DynamicHealthcareSidebar.displayName = 'DynamicHealthcareSidebar';

export default DynamicHealthcareSidebar;
