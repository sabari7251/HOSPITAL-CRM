/**
 * Healthcare ERP Sidebar Component
 * 
 * Dynamic sidebar that renders module categories and their modules.
 * Data-driven from ModuleCategory configuration.
 * 
 * Features:
 * - Category grouping with icons
 * - Collapsible categories
 * - Module list under each category
 * - Collapse/expand sidebar functionality
 * - Dark navy background (#0B2148)
 * - Lucide icons throughout
 * - Active state highlighting
 * - Responsive design (persistent on desktop, drawer on mobile)
 * - Light/dark theme support
 */

import React, { useState } from 'react';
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
} from '@mui/material';
import { 
  ChevronDown, 
  ChevronUp, 
  Stethoscope,
  UsersRound,
  Image,
  Beaker,
  Activity,
  DollarSign,
  Briefcase,
  BookOpen,
  Crown,
  Settings,
  Truck,
  Wrench,
  Package,
  Phone,
  MessageSquare,
  BarChart3,
  Home,
  Users,
} from 'lucide-react';
import type { ModuleCategory } from '../../types/navigation.types';

/**
 * Icon component map for converting icon names to components
 */
const ICON_COMPONENT_MAP: Record<string, React.ComponentType<{ size: number; strokeWidth?: number }>> = {
  Home: Home as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Users: Users as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Stethoscope: Stethoscope as React.ComponentType<{ size: number; strokeWidth?: number }>,
  UsersRound: UsersRound as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Image: Image as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Beaker: Beaker as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Activity: Activity as React.ComponentType<{ size: number; strokeWidth?: number }>,
  DollarSign: DollarSign as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Briefcase: Briefcase as React.ComponentType<{ size: number; strokeWidth?: number }>,
  BookOpen: BookOpen as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Crown: Crown as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Settings: Settings as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Truck: Truck as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Wrench: Wrench as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Package: Package as React.ComponentType<{ size: number; strokeWidth?: number }>,
  Phone: Phone as React.ComponentType<{ size: number; strokeWidth?: number }>,
  MessageSquare: MessageSquare as React.ComponentType<{ size: number; strokeWidth?: number }>,
  BarChart3: BarChart3 as React.ComponentType<{ size: number; strokeWidth?: number }>,
};

export interface HealthcareSidebarProps {
  categories: ModuleCategory[];
  onItemClick?: (moduleId: string, categoryId: string) => void;
  open?: boolean;
  onClose?: () => void;
  variant?: 'permanent' | 'temporary';
  onCollapseChange?: (collapsed: boolean) => void;
}

const SIDEBAR_WIDTH = 276;
const SIDEBAR_WIDTH_COLLAPSED = 72;

/**
 * Healthcare ERP Sidebar Component
 * 
 * Renders module categories dynamically from configuration.
 * Categories can be collapsed/expanded independently.
 * Modules are clickable and navigate to their routes.
 */
export const HealthcareSidebar = React.forwardRef<
  HTMLDivElement,
  HealthcareSidebarProps
>(
  (
    {
      categories,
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
    const [collapsed, setCollapsed] = useState(false);
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
      new Set()
    );

    // Notify parent when collapse state changes
    React.useEffect(() => {
      onCollapseChange?.(collapsed);
    }, [collapsed, onCollapseChange]);

    // Determine if module is active
    // For /clients routes: only exact match for Home
    const isModuleActive = (route?: string): boolean => {
      if (!route) return false;
      
      // For Settings route: exact match only
      if (route === '/XO-Knees/settings') {
        return location.pathname === '/XO-Knees/settings';
      }
      
      // For Home route (/XO-Knees/clients): exact match only
      if (route === '/XO-Knees/clients') {
        return location.pathname === '/XO-Knees/clients';
      }
      
      // For other routes (MFE modules): standard prefix matching
      return location.pathname === route || location.pathname.startsWith(route + '/');
    };

    // Toggle category expansion
    const toggleCategory = (categoryId: string) => {
      const newExpanded = new Set(expandedCategories);
      if (newExpanded.has(categoryId)) {
        newExpanded.delete(categoryId);
      } else {
        newExpanded.add(categoryId);
      }
      setExpandedCategories(newExpanded);
    };

    // Handle module click
    // Navigate to route, with special handling to avoid redundant navigation
    const handleModuleClick = (moduleId: string, categoryId: string, route?: string) => {
      if (route) {
        // Check if already on the exact route
        const isExactMatch = location.pathname === route;
        
        if (isExactMatch) {
          // Already on this exact route, don't navigate
          return;
        }
        
        // Navigate to the route (even if it's /XO-Knees/clients from /XO-Knees/settings)
        navigate(route);
      }
      onItemClick?.(moduleId, categoryId);
      if (variant === 'temporary') {
        onClose();
      }
    };

    // Render category header (collapsed state)
    const renderCategoryHeader = (category: ModuleCategory) => {
      if (collapsed) {
        return (
          <Tooltip key={category.id} title={category.label} placement="right">
            <ListItem disablePadding sx={{ display: 'block' }}>
              <ListItemButton
                onClick={() => toggleCategory(category.id)}
                sx={{
                  minHeight: 44,
                  justifyContent: 'center',
                  px: 2,
                  backgroundColor: 'transparent',
                  color: '#FFFFFF',
                  borderRadius: 1,
                  mx: 1,
                  my: 0.5,
                  transition: theme.transitions.create('background-color'),
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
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
                  {(() => {
                    // Handle both React component and string icon names
                    if (typeof category.icon === 'string') {
                      const IconComponent = ICON_COMPONENT_MAP[category.icon];
                      return IconComponent ? <IconComponent size={20} strokeWidth={1.8} /> : null;
                    }
                    return category.icon ? <category.icon size={20} strokeWidth={1.8} /> : null;
                  })()}
                </ListItemIcon>
              </ListItemButton>
            </ListItem>
          </Tooltip>
        );
      }

      return null;
    };

    // Render category with expandable modules
    const renderCategory = (category: ModuleCategory) => {
      if (collapsed) {
        return renderCategoryHeader(category);
      }

      const isExpanded = expandedCategories.has(category.id);
      const hasMultipleModules = category.modules.length > 1;

      // If category has only 1 module, render it directly without dropdown
      if (!hasMultipleModules) {
        const module = category.modules[0];
        const isActive = isModuleActive(module.route);

        return (
          <ListItem key={category.id} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={() => handleModuleClick(module.id, category.id, module.route)}
              sx={{
                minHeight: 44,
                pl: 2,
                pr: 2,
                backgroundColor: isActive ? 'rgba(75, 110, 210, 0.35)' : 'transparent',
                border: isActive ? '1px solid rgba(255,255,255,0.04)' : 'none',
                borderRadius: 1,
                mx: 1,
                my: 0.5,
                color: '#FFFFFF',
                transition: theme.transitions.create(['background-color', 'border-color']),
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.15)',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: '#FFFFFF',
                }}
              >
                {(() => {
                  if (typeof module.icon === 'string') {
                    const IconComponent = ICON_COMPONENT_MAP[module.icon];
                    return IconComponent ? <IconComponent size={20} strokeWidth={1.8} /> : null;
                  }
                  return module.icon ? <module.icon size={20} strokeWidth={1.8} /> : null;
                })()}
              </ListItemIcon>
              <ListItemText
                primary={module.label}
                primaryTypographyProps={{
                  sx: {
                    fontSize: '14px',
                    fontWeight: isActive ? 600 : 500,
                    color: '#FFFFFF',
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        );
      }

      // If category has multiple modules, render with expandable dropdown
      return (
        <React.Fragment key={category.id}>
          {/* Category Header */}
          <ListItem disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={() => toggleCategory(category.id)}
              sx={{
                minHeight: 44,
                pl: 2,
                pr: 2,
                backgroundColor: 'transparent',
                borderRadius: 1,
                mx: 1,
                my: 0.5,
                color: '#FFFFFF',
                transition: theme.transitions.create('background-color'),
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: '#FFFFFF',
                }}
              >
                {(() => {
                  // Handle both React component and string icon names
                  if (typeof category.icon === 'string') {
                    const IconComponent = ICON_COMPONENT_MAP[category.icon];
                    return IconComponent ? <IconComponent size={20} strokeWidth={1.8} /> : null;
                  }
                  return category.icon ? <category.icon size={20} strokeWidth={1.8} /> : null;
                })()}
              </ListItemIcon>
              <ListItemText
                primary={category.label}
                primaryTypographyProps={{
                  sx: {
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                  },
                }}
              />
              <Box sx={{ ml: 'auto' }}>
                {isExpanded ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </Box>
            </ListItemButton>
          </ListItem>

          {/* Category Divider */}
          <Divider
            sx={{
              my: 0.5,
              mx: 1,
              borderColor: 'rgba(255,255,255,0.1)',
            }}
          />

          {/* Modules under category */}
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {category.modules.map((module: any) => {
                const isActive = isModuleActive(module.route);

                return (
                  <ListItem key={module.id} disablePadding sx={{ display: 'block' }}>
                    <ListItemButton
                      onClick={() =>
                        handleModuleClick(module.id, category.id, module.route)
                      }
                      sx={{
                        minHeight: 44,
                        pl: 4,
                        pr: 2,
                        backgroundColor: isActive
                          ? 'rgba(75, 110, 210, 0.35)'
                          : 'transparent',
                        border: isActive
                          ? '1px solid rgba(255,255,255,0.04)'
                          : 'none',
                        borderRadius: 1,
                        mx: 1,
                        my: 0.25,
                        color: '#FFFFFF',
                        transition: theme.transitions.create([
                          'background-color',
                          'border-color',
                        ]),
                        '&:hover': {
                          backgroundColor: 'rgba(255,255,255,0.15)',
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 32,
                          color: '#FFFFFF',
                        }}
                      >
                        {(() => {
                          // Handle both React component and string icon names
                          if (typeof module.icon === 'string') {
                            const IconComponent = ICON_COMPONENT_MAP[module.icon];
                            return IconComponent ? <IconComponent size={18} strokeWidth={1.8} /> : null;
                          }
                          return module.icon ? <module.icon size={18} strokeWidth={1.8} /> : null;
                        })()}
                      </ListItemIcon>
                      <ListItemText
                        primary={module.label}
                        primaryTypographyProps={{
                          sx: {
                            fontSize: '13px',
                            fontWeight: isActive ? 600 : 500,
                            color: '#FFFFFF',
                          },
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Collapse>

          {/* Spacing between categories */}
          {category.id !== categories[categories.length - 1]?.id && (
            <Box sx={{ my: 1 }} />
          )}
        </React.Fragment>
      );
    };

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
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    lineHeight: 1,
                  }}
                >
                  HealthCare
                </Typography>
                <Typography
                  sx={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.6)',
                    lineHeight: 1,
                  }}
                >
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

        {/* Categories List */}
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
          {categories.map((category) => renderCategory(category))}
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
            transition: theme.transitions.create('width', {
              duration: 200,
            }),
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
        {sidebarContent}
      </Drawer>
    );
  }
);

HealthcareSidebar.displayName = 'HealthcareSidebar';

export default HealthcareSidebar;
