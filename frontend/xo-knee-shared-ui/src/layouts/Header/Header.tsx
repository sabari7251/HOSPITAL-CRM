import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppBar, Box, IconButton, Stack, Tooltip, useTheme, Badge, Avatar, Menu, MenuItem, Divider, Typography, useScrollTrigger, Popover, List, ListItemButton, ListItemText, ListItemAvatar, ListItemIcon, TextField, InputAdornment,  } from '@mui/material';
import { Button, UserAvatar } from '../../components';

import {
  Menu as MenuIcon,
  Bell,
  Search,
  Sun,
  Moon,
  Building2,
  ChevronDown,
  CircleHelp,
  X,
} from 'lucide-react';
import LogoutIcon from '@mui/icons-material/Logout';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { useAuth } from '@xo-knee/host-config/auth';
import { ThemeSwitcher } from '../../components/Theme/ThemeSwitcher';
import SettingsIcon from '@mui/icons-material/Settings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
// Logo import removed — the product logo was taken out of the header (it now
// lives only in the sidebar). Re-add if a header logo is reintroduced.

/** Notification shape the header renders (mapped from the DB-backed API). */
export interface HeaderNotification {
  id: string;
  title: string;
  message?: string;
  read: boolean;
  time: string;
  severity?: 'info' | 'success' | 'warning' | 'error';
  /** Optional deep link to open when the notification is clicked. */
  actionUrl?: string;
}

export interface HeaderProps {
  onMenuClick?: () => void;
  onThemeToggle?: () => void;
  isDarkMode?: boolean;
  sidebarWidth?: number; // Add sidebar width prop
  onSearch?: (query: string) => void; // Add search callback prop
  /**
   * DB-backed notifications. When provided, the header renders these (and uses
   * the handlers below) instead of its internal placeholder list.
   */
  notifications?: HeaderNotification[];
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  onDismissAll?: () => void;
  /** Marks a single notification read (used on click-through). */
  onMarkRead?: (id: string) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onMenuClick, 
  onThemeToggle, 
  isDarkMode = false,
  sidebarWidth = 276, // Default to expanded width
  onSearch, // Add onSearch prop
  notifications: notificationsProp,
  onMarkAllRead,
  onDismiss,
  onDismissAll,
  onMarkRead,
}) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();
  // The org code is the first path segment (e.g. "/MHG/admin" -> "MHG").
  // Falls back to the authenticated user's organization_code (server-authoritative,
  // never localStorage).
  const getOrgCode = (): string => {
    const seg = location.pathname.split('/').filter(Boolean)[0];
    if (seg && seg !== 'login') return seg;
    return (user as any)?.organization_code || '';
  };

  // Current user display (from the authenticated session, not hardcoded).
  const u = user as any;
  const profileName: string =
    u?.display_name ||
    u?.name ||
    [u?.first_name, u?.last_name].filter(Boolean).join(' ').trim() ||
    'User';
  const profileEmail: string = u?.email || '';
  const profileInitials: string =
    (profileName
      .split(' ')
      .filter(Boolean)
      .map((p: string) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()) || 'U';
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationAnchor, setNotificationAnchor] = React.useState<null | HTMLElement>(null);
  const [profileAnchor, setProfileAnchor] = React.useState<null | HTMLElement>(null);
  const [orgAnchor, setOrgAnchor] = React.useState<null | HTMLElement>(null);
  // Internal fallback list (used only when no DB-backed notifications are passed).
  const [fallbackNotifications, setFallbackNotifications] = React.useState<HeaderNotification[]>([]);

  // Prefer DB-backed notifications passed via props; otherwise use the fallback.
  const usingProps = Array.isArray(notificationsProp);
  const notifications: HeaderNotification[] = usingProps ? notificationsProp! : fallbackNotifications;

  const totalUnRead = notifications.filter((n) => !n.read).length;

  const handleLogout = async () => {
    try {
      await logout();
      setProfileAnchor(null);
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const handleNotificationClick = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const handleProfileClose = () => {
    setProfileAnchor(null);
  };

  const handleOrgClick = (event: React.MouseEvent<HTMLElement>) => {
    setOrgAnchor(event.currentTarget);
  };

  const handleOrgClose = () => {
    setOrgAnchor(null);
  };

  const handleMarkAllAsRead = () => {
    if (usingProps) {
      onMarkAllRead?.();
    } else {
      setFallbackNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const handleDismissAll = () => {
    if (usingProps) {
      onDismissAll?.();
    } else {
      setFallbackNotifications([]);
    }
  };

  const handleNotificationItemClick = (n: HeaderNotification) => {
    // Mark read (best-effort) and navigate to its deep link if present.
    if (!n.read) onMarkRead?.(n.id);
    setNotificationAnchor(null);
    if (n.actionUrl) {
      navigate(n.actionUrl);
    }
  };

  const handleDismissOne = (id: string) => {
    if (usingProps) {
      onDismiss?.(id);
    } else {
      setFallbackNotifications((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const isOffset = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
  });

  // Follow the active theme's surface color. When scrolled, blend it slightly
  // with the app background for a subtle frosted effect (backdrop-filter below).
  const offsetBg = isOffset
    ? `color-mix(in srgb, ${theme.palette.background.paper} 92%, ${theme.palette.background.default})`
    : theme.palette.background.paper;

  return (
    <AppBar
      position="fixed"
      sx={{
        boxShadow: isOffset ? theme.shadows[1] : 'none',
        backgroundImage: 'none',
        backgroundColor: offsetBg,
        backdropFilter: isOffset ? 'blur(8px)' : 'none',
        WebkitBackdropFilter: isOffset ? 'blur(8px)' : 'none',
        transition: theme.transitions.create(['background-color', 'box-shadow', 'left', 'width'], {
          easing: theme.transitions.easing.easeInOut,
          duration: theme.transitions.duration.shorter,
        }),
        borderBottom: `1px solid ${theme.palette.divider}`,
        left: { xs: 0, md: `${sidebarWidth}px` },
        width: { xs: '100%', md: `calc(100% - ${sidebarWidth}px)` },
        zIndex: 1100,
      }}
    >
      <Box
        sx={{
          height: 80,
          display: 'flex',
          alignItems: 'center',
          px: 0,
          color: theme.palette.text.primary,
          gap: 2,
        }}
      >
        {/* Left Section - Menu Button + Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: { xs: 2, sm: 3, md: 4 } }}>
          <Tooltip title="Toggle Menu">
            <IconButton
              onClick={onMenuClick}
              size="small"
              sx={{
                display: { md: 'none' },
                width: 40,
                height: 40,
                borderRadius: 1,
                color: theme.palette.text.primary,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              <MenuIcon size={20} strokeWidth={1.8} />
            </IconButton>
          </Tooltip>
          {/* Product logo removed from the header (the app logo lives in the
              sidebar). Kept out to avoid a duplicate brand mark next to search. */}
        </Box>

        {/* Global Search — TEMPORARILY DISABLED.
            Commented out until search functionality is designed/implemented.
            Re-enable this block (and the searchOpen/searchQuery state + onSearch
            wiring) when search is ready.
        <Box
          sx={{
            flex: 1,
            maxWidth: 400,
            display: { xs: 'none', sm: 'block' },
            px: { xs: 2, sm: 3, md: 4 },
          }}
        >
          <TextField
            size="small"
            placeholder="Search anything..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              onSearch?.(e.target.value);
            }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} strokeWidth={1.8} style={{ marginRight: 8 }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Typography
                    sx={{
                      fontSize: '11px',
                      fontWeight: 500,
                      color: theme.palette.text.secondary,
                      backgroundColor: theme.palette.action.hover,
                      px: 1,
                      py: 0.5,
                      borderRadius: 0.5,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ⌘ K
                  </Typography>
                </InputAdornment>
              ),
            }}
            sx={{
              width: '100%',
              '& .MuiOutlinedInput-root': {
                backgroundColor: theme.palette.action.hover,
                borderRadius: 1,
                transition: theme.transitions.create(['background-color', 'border-color']),
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'light'
                    ? 'rgba(71, 84, 103, 0.08)'
                    : 'rgba(255, 255, 255, 0.1)',
                },
                '&.Mui-focused': {
                  backgroundColor: theme.palette.background.paper,
                  borderColor: theme.palette.primary.main,
                },
              },
            }}
          />
        </Box>
        */}

        {/* Spacer — pushes the right-side icons to the end now that search is hidden. */}
        <Box sx={{ flex: 1 }} />

        {/* Right Section - Icons */}
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            alignItems: 'center',
            display: 'flex',
            px: { xs: 2, sm: 3, md: 4 },
          }}
        >
          {/* Help */}
          <Tooltip title="Help">
            <IconButton
              size="small"
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                color: theme.palette.text.primary,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              <CircleHelp size={20} strokeWidth={1.8} />
            </IconButton>
          </Tooltip>

          {/* Theme switcher — brand variant (XO / Minimal) + light/dark.
              Owned by ThemeControllerProvider (host-config); replaces the old
              standalone light/dark toggle. */}
          <ThemeSwitcher size="small" />

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton
              size="small"
              onClick={handleNotificationClick}
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                color: notificationAnchor ? theme.palette.primary.main : theme.palette.text.primary,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              <Badge 
                badgeContent={totalUnRead} 
                sx={{
                  '& .MuiBadge-badge': {
                    backgroundColor: theme.palette.error.main,
                    color: theme.palette.error.contrastText,
                    fontSize: '10px',
                    height: 18,
                    minWidth: 18,
                    padding: '0 4px',
                    borderRadius: '9px',
                    fontWeight: 600,
                  },
                }}
              >
                <Bell size={20} strokeWidth={1.8} />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Organization Selector - Commented Out */}
          {/* <Tooltip title="Organization">
            <IconButton
              size="small"
              onClick={handleOrgClick}
              sx={{
                width: 42,
                height: 40,
                borderRadius: 1,
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                px: 1,
                gap: 0.5,
                border: `1px solid ${theme.palette.divider}`,
                color: theme.palette.text.primary,
                backgroundColor: theme.palette.background.paper,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              <Building2 size={16} strokeWidth={1.8} />
              <ChevronDown size={14} strokeWidth={2} />
            </IconButton>
          </Tooltip> */}

          {/* User Profile */}
          <Tooltip title="Account">
            <IconButton 
              onClick={handleProfileClick} 
              size="small"
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                p: 0,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                MM
              </Avatar>
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(notificationAnchor)}
        anchorEl={notificationAnchor}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            width: 360,
            // Fixed popover size — the list scrolls inside; the panel does not
            // grow with the number of notifications.
            height: 480,
            maxHeight: 'calc(100vh - 100px)',
            mt: 1.5,
            borderRadius: 1.5,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            py: 2,
            pl: 2.5,
            pr: 1.5,
            display: 'flex',
            alignItems: 'center',
            backgroundColor: theme.palette.background.default,
          }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Notifications
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              You have {totalUnRead} unread messages
            </Typography>
          </Box>

          {totalUnRead > 0 && (
            <Tooltip title="Mark all as read">
              <IconButton 
                color="primary" 
                size="small"
                onClick={handleMarkAllAsRead}
                sx={{
                  '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                  },
                }}
              >
                <DoneAllIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* Notification List — flexes to fill the fixed-height popover and
            scrolls internally when there are many notifications. */}
        <List
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
          }}
        >
          {notifications.length === 0 && (
            <Box
              sx={{
                minHeight: 200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 2.5,
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                You're all caught up
              </Typography>
            </Box>
          )}
          {notifications.map((notification) => {
            const severityColor =
              notification.severity === 'error'
                ? theme.palette.error.main
                : notification.severity === 'warning'
                ? theme.palette.warning.main
                : notification.severity === 'success'
                ? theme.palette.success.main
                : theme.palette.primary.main;
            return (
              <ListItemButton
                key={notification.id}
                onClick={() => handleNotificationItemClick(notification)}
                sx={{
                  py: 1.5,
                  px: 2.5,
                  cursor: notification.actionUrl ? 'pointer' : 'default',
                  ...(notification.read === false && {
                    backgroundColor: theme.palette.action.selected,
                  }),
                  '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                  },
                }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ width: 40, height: 40, backgroundColor: severityColor }}>
                    {(notification.title || '?').charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {notification.title}
                    </Typography>
                  }
                  secondary={
                    <>
                      {notification.message && (
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          {notification.message}
                        </Typography>
                      )}
                      <Typography variant="caption" sx={{ color: 'text.disabled', mt: 0.5 }}>
                        {notification.time}
                      </Typography>
                    </>
                  }
                />
                <Tooltip title="Dismiss">
                  <IconButton
                    size="small"
                    edge="end"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDismissOne(notification.id);
                    }}
                    sx={{ ml: 1 }}
                  >
                    <X size={16} />
                  </IconButton>
                </Tooltip>
              </ListItemButton>
            );
          })}
        </List>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* Footer */}
        <Box sx={{ p: 1.5 }}>
          <Button
            fullWidth
            size="small"
            color="inherit"
            disabled={notifications.length === 0}
            onClick={handleDismissAll}
            sx={{
              textTransform: 'none',
              color: 'text.secondary',
              fontWeight: 500,
              '&:hover': { color: 'error.main' },
            }}
          >
            Dismiss all
          </Button>
        </Box>
      </Popover>

      {/* Profile Menu */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={handleProfileClose}
        PaperProps={{
          sx: {
            width: 280,
            mt: 1,
            borderRadius: 1.5,
          },
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ p: 2 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Avatar
              sx={{
                width: 40,
                height: 40,
                background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                fontWeight: 700,
              }}
            >
              {profileInitials}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {profileName}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {profileEmail}
              </Typography>
            </Box>
          </Stack>
        </Box>
        <Divider />
        <MenuItem sx={{ py: 1 }} onClick={() => {
          navigate(`/${getOrgCode()}/profile`);
          handleProfileClose();
        }}>
          <ListItemIcon sx={{ minWidth: 'auto', mr: 2 }}>
            <AccountCircleIcon sx={{ fontSize: 20 }} />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem sx={{ py: 1 }} onClick={() => {
          navigate(`/${getOrgCode()}/account-settings`);
          handleProfileClose();
        }}>
          <ListItemIcon sx={{ minWidth: 'auto', mr: 2 }}>
            <SettingsIcon sx={{ fontSize: 20 }} />
          </ListItemIcon>
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ py: 1, color: 'error.main' }}>
          <ListItemIcon sx={{ minWidth: 'auto', mr: 2, color: 'error.main' }}>
            <LogoutIcon sx={{ fontSize: 20 }} />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Organization Selector Menu - Commented Out */}
      {/* <Menu
        anchorEl={orgAnchor}
        open={Boolean(orgAnchor)}
        onClose={handleOrgClose}
        PaperProps={{
          sx: {
            width: 240,
            mt: 1,
            borderRadius: 1.5,
          },
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem selected sx={{ py: 1 }}>
          <ListItemIcon sx={{ minWidth: 'auto', mr: 2 }}>
            <Building2 size={18} strokeWidth={1.8} />
          </ListItemIcon>
          <ListItemText>City Care Hospitals</ListItemText>
        </MenuItem>
        <MenuItem sx={{ py: 1 }}>
          <ListItemIcon sx={{ minWidth: 'auto', mr: 2 }}>
            <Building2 size={18} strokeWidth={1.8} />
          </ListItemIcon>
          <ListItemText>Metropolitan Medical</ListItemText>
        </MenuItem>
        <MenuItem sx={{ py: 1 }}>
          <ListItemIcon sx={{ minWidth: 'auto', mr: 2 }}>
            <Building2 size={18} strokeWidth={1.8} />
          </ListItemIcon>
          <ListItemText>Central Health Center</ListItemText>
        </MenuItem>
      </Menu> */}
    </AppBar>
  );
};

export default Header;
