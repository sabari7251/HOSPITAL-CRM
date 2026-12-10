import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppBar, Box, IconButton, Stack, Tooltip, useTheme, Badge, Avatar, Menu, MenuItem, Divider, Typography, useScrollTrigger, Popover, List, ListItemButton, ListItemText, ListItemAvatar, ListItemIcon, } from '@mui/material';
import { Button } from '../../components';
import { Menu as MenuIcon, Bell, CircleHelp, X, } from 'lucide-react';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import SettingsIcon from '@mui/icons-material/Settings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth, ThemeSwitcher } from '@xo-knee/host-config';
const Header = ({ onMenuClick, onThemeToggle, isDarkMode = false, sidebarWidth = 276, // Default to expanded width
onSearch, // Add onSearch prop
notifications: notificationsProp, onMarkAllRead, onDismiss, onDismissAll, onMarkRead, }) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useAuth();
    // The org code is the first path segment (e.g. "/MHG/admin" -> "MHG").
    // Falls back to the authenticated user's organization_code (server-authoritative,
    // never localStorage).
    const getOrgCode = () => {
        const seg = location.pathname.split('/').filter(Boolean)[0];
        if (seg && seg !== 'login')
            return seg;
        return user?.organization_code || '';
    };
    // Current user display (from the authenticated session, not hardcoded).
    const u = user;
    const profileName = u?.display_name ||
        u?.name ||
        [u?.first_name, u?.last_name].filter(Boolean).join(' ').trim() ||
        'User';
    const profileEmail = u?.email || '';
    const profileInitials = (profileName
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()) || 'U';
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [notificationAnchor, setNotificationAnchor] = React.useState(null);
    const [profileAnchor, setProfileAnchor] = React.useState(null);
    const [orgAnchor, setOrgAnchor] = React.useState(null);
    // Internal fallback list (used only when no DB-backed notifications are passed).
    const [fallbackNotifications, setFallbackNotifications] = React.useState([]);
    // Prefer DB-backed notifications passed via props; otherwise use the fallback.
    const usingProps = Array.isArray(notificationsProp);
    const notifications = usingProps ? notificationsProp : fallbackNotifications;
    const totalUnRead = notifications.filter((n) => !n.read).length;
    const handleLogout = async () => {
        try {
            await logout();
            setProfileAnchor(null);
            navigate('/login');
        }
        catch (err) {
            console.error('Logout failed:', err);
        }
    };
    const handleNotificationClick = (event) => {
        setNotificationAnchor(event.currentTarget);
    };
    const handleNotificationClose = () => {
        setNotificationAnchor(null);
    };
    const handleProfileClick = (event) => {
        setProfileAnchor(event.currentTarget);
    };
    const handleProfileClose = () => {
        setProfileAnchor(null);
    };
    const handleOrgClick = (event) => {
        setOrgAnchor(event.currentTarget);
    };
    const handleOrgClose = () => {
        setOrgAnchor(null);
    };
    const handleMarkAllAsRead = () => {
        if (usingProps) {
            onMarkAllRead?.();
        }
        else {
            setFallbackNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        }
    };
    const handleDismissAll = () => {
        if (usingProps) {
            onDismissAll?.();
        }
        else {
            setFallbackNotifications([]);
        }
    };
    const handleNotificationItemClick = (n) => {
        // Mark read (best-effort) and navigate to its deep link if present.
        if (!n.read)
            onMarkRead?.(n.id);
        setNotificationAnchor(null);
        if (n.actionUrl) {
            navigate(n.actionUrl);
        }
    };
    const handleDismissOne = (id) => {
        if (usingProps) {
            onDismiss?.(id);
        }
        else {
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
    return (_jsxs(AppBar, { position: "fixed", sx: {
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
        }, children: [_jsxs(Box, { sx: {
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    px: 0,
                    color: theme.palette.text.primary,
                    gap: 2,
                }, children: [_jsx(Box, { sx: { display: 'flex', alignItems: 'center', gap: 1, px: { xs: 2, sm: 3, md: 4 } }, children: _jsx(Tooltip, { title: "Toggle Menu", children: _jsx(IconButton, { onClick: onMenuClick, size: "small", sx: {
                                    display: { md: 'none' },
                                    width: 40,
                                    height: 40,
                                    borderRadius: 1,
                                    color: theme.palette.text.primary,
                                    '&:hover': {
                                        backgroundColor: theme.palette.action.hover,
                                    },
                                }, children: _jsx(MenuIcon, { size: 20, strokeWidth: 1.8 }) }) }) }), _jsx(Box, { sx: { flex: 1 } }), _jsxs(Stack, { direction: "row", spacing: 0.5, sx: {
                            alignItems: 'center',
                            display: 'flex',
                            px: { xs: 2, sm: 3, md: 4 },
                        }, children: [_jsx(Tooltip, { title: "Help", children: _jsx(IconButton, { size: "small", sx: {
                                        width: 40,
                                        height: 40,
                                        borderRadius: 1,
                                        color: theme.palette.text.primary,
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.hover,
                                        },
                                    }, children: _jsx(CircleHelp, { size: 20, strokeWidth: 1.8 }) }) }), _jsx(ThemeSwitcher, { size: "small" }), _jsx(Tooltip, { title: "Notifications", children: _jsx(IconButton, { size: "small", onClick: handleNotificationClick, sx: {
                                        width: 40,
                                        height: 40,
                                        borderRadius: 1,
                                        color: notificationAnchor ? theme.palette.primary.main : theme.palette.text.primary,
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.hover,
                                        },
                                    }, children: _jsx(Badge, { badgeContent: totalUnRead, sx: {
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
                                        }, children: _jsx(Bell, { size: 20, strokeWidth: 1.8 }) }) }) }), _jsx(Tooltip, { title: "Account", children: _jsx(IconButton, { onClick: handleProfileClick, size: "small", sx: {
                                        width: 40,
                                        height: 40,
                                        borderRadius: 1,
                                        p: 0,
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.hover,
                                        },
                                    }, children: _jsx(Avatar, { sx: {
                                            width: 32,
                                            height: 32,
                                            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                        }, children: "MM" }) }) })] })] }), _jsxs(Popover, { open: Boolean(notificationAnchor), anchorEl: notificationAnchor, onClose: handleNotificationClose, anchorOrigin: { vertical: 'bottom', horizontal: 'right' }, transformOrigin: { vertical: 'top', horizontal: 'right' }, PaperProps: {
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
                }, children: [_jsxs(Box, { sx: {
                            py: 2,
                            pl: 2.5,
                            pr: 1.5,
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: theme.palette.background.default,
                        }, children: [_jsxs(Box, { sx: { flexGrow: 1 }, children: [_jsx(Typography, { variant: "subtitle1", sx: { fontWeight: 600 }, children: "Notifications" }), _jsxs(Typography, { variant: "caption", sx: { color: 'text.secondary' }, children: ["You have ", totalUnRead, " unread messages"] })] }), totalUnRead > 0 && (_jsx(Tooltip, { title: "Mark all as read", children: _jsx(IconButton, { color: "primary", size: "small", onClick: handleMarkAllAsRead, sx: {
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.hover,
                                        },
                                    }, children: _jsx(DoneAllIcon, { fontSize: "small" }) }) }))] }), _jsx(Divider, { sx: { borderStyle: 'dashed' } }), _jsxs(List, { sx: {
                            flex: 1,
                            minHeight: 0,
                            overflowY: 'auto',
                        }, children: [notifications.length === 0 && (_jsx(Box, { sx: {
                                    minHeight: 200,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    px: 2.5,
                                }, children: _jsx(Typography, { variant: "body2", sx: { color: 'text.secondary' }, children: "You're all caught up" }) })), notifications.map((notification) => {
                                const severityColor = notification.severity === 'error'
                                    ? theme.palette.error.main
                                    : notification.severity === 'warning'
                                        ? theme.palette.warning.main
                                        : notification.severity === 'success'
                                            ? theme.palette.success.main
                                            : theme.palette.primary.main;
                                return (_jsxs(ListItemButton, { onClick: () => handleNotificationItemClick(notification), sx: {
                                        py: 1.5,
                                        px: 2.5,
                                        cursor: notification.actionUrl ? 'pointer' : 'default',
                                        ...(notification.read === false && {
                                            backgroundColor: theme.palette.action.selected,
                                        }),
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.hover,
                                        },
                                    }, children: [_jsx(ListItemAvatar, { children: _jsx(Avatar, { sx: { width: 40, height: 40, backgroundColor: severityColor }, children: (notification.title || '?').charAt(0).toUpperCase() }) }), _jsx(ListItemText, { primary: _jsx(Typography, { variant: "subtitle2", sx: { fontWeight: 600 }, children: notification.title }), secondary: _jsxs(_Fragment, { children: [notification.message && (_jsx(Typography, { variant: "caption", sx: { color: 'text.secondary', display: 'block' }, children: notification.message })), _jsx(Typography, { variant: "caption", sx: { color: 'text.disabled', mt: 0.5 }, children: notification.time })] }) }), _jsx(Tooltip, { title: "Dismiss", children: _jsx(IconButton, { size: "small", edge: "end", onClick: (e) => {
                                                    e.stopPropagation();
                                                    handleDismissOne(notification.id);
                                                }, sx: { ml: 1 }, children: _jsx(X, { size: 16 }) }) })] }, notification.id));
                            })] }), _jsx(Divider, { sx: { borderStyle: 'dashed' } }), _jsx(Box, { sx: { p: 1.5 }, children: _jsx(Button, { fullWidth: true, size: "small", color: "inherit", disabled: notifications.length === 0, onClick: handleDismissAll, sx: {
                                textTransform: 'none',
                                color: 'text.secondary',
                                fontWeight: 500,
                                '&:hover': { color: 'error.main' },
                            }, children: "Dismiss all" }) })] }), _jsxs(Menu, { anchorEl: profileAnchor, open: Boolean(profileAnchor), onClose: handleProfileClose, PaperProps: {
                    sx: {
                        width: 280,
                        mt: 1,
                        borderRadius: 1.5,
                    },
                }, anchorOrigin: { vertical: 'bottom', horizontal: 'right' }, transformOrigin: { vertical: 'top', horizontal: 'right' }, children: [_jsx(Box, { sx: { p: 2 }, children: _jsxs(Stack, { direction: "row", spacing: 1.5, sx: { alignItems: 'center' }, children: [_jsx(Avatar, { sx: {
                                        width: 40,
                                        height: 40,
                                        background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                                        fontWeight: 700,
                                    }, children: profileInitials }), _jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", sx: { fontWeight: 600 }, children: profileName }), _jsx(Typography, { variant: "caption", sx: { color: 'text.secondary' }, children: profileEmail })] })] }) }), _jsx(Divider, {}), _jsxs(MenuItem, { sx: { py: 1 }, onClick: () => {
                            navigate(`/${getOrgCode()}/profile`);
                            handleProfileClose();
                        }, children: [_jsx(ListItemIcon, { sx: { minWidth: 'auto', mr: 2 }, children: _jsx(AccountCircleIcon, { sx: { fontSize: 20 } }) }), "Profile"] }), _jsxs(MenuItem, { sx: { py: 1 }, onClick: () => {
                            navigate(`/${getOrgCode()}/account-settings`);
                            handleProfileClose();
                        }, children: [_jsx(ListItemIcon, { sx: { minWidth: 'auto', mr: 2 }, children: _jsx(SettingsIcon, { sx: { fontSize: 20 } }) }), "Settings"] }), _jsx(Divider, {}), _jsxs(MenuItem, { onClick: handleLogout, sx: { py: 1, color: 'error.main' }, children: [_jsx(ListItemIcon, { sx: { minWidth: 'auto', mr: 2, color: 'error.main' }, children: _jsx(LogoutIcon, { sx: { fontSize: 20 } }) }), "Logout"] })] })] }));
};
export default Header;
//# sourceMappingURL=Header.js.map