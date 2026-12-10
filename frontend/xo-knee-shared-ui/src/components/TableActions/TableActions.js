import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Stack, IconButton, Tooltip, Menu, MenuItem, ListItemIcon, ListItemText, ButtonGroup, } from '@mui/material';
import { Button } from '../Button/Button';
import { Eye, Edit3, Trash2, MoreVertical } from 'lucide-react';
/**
 * Standard reusable table row action triggers (View, Edit, Delete).
 * Supports 5 distinct visual variants: 'grouped' (default), 'icons', 'buttons', 'outlined', 'menu'.
 */
export const TableActions = ({ onView, onEdit, onDelete, showView = true, showEdit = true, showDelete = true, viewLabel = 'View', editLabel = 'Edit', deleteLabel = 'Delete', variant = 'grouped', size = 'small', disabled = false, }) => {
    const isViewVisible = Boolean(onView && showView);
    const isEditVisible = Boolean(onEdit && showEdit);
    const isDeleteVisible = Boolean(onDelete && showDelete);
    const [anchorEl, setAnchorEl] = useState(null);
    const openMenu = Boolean(anchorEl);
    const handleMenuClick = (e) => {
        e.stopPropagation();
        setAnchorEl(e.currentTarget);
    };
    const handleMenuClose = (e) => {
        if (e)
            e.stopPropagation();
        setAnchorEl(null);
    };
    const iconSize = size === 'small' ? 16 : 18;
    // 1. MENU / DROPDOWN VARIANT
    if (variant === 'menu') {
        return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Actions", children: _jsx(IconButton, { size: size, onClick: handleMenuClick, disabled: disabled, sx: {
                            borderRadius: '8px',
                            border: '1px solid rgba(0,0,0,0.08)',
                            '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' },
                        }, children: _jsx(MoreVertical, { size: iconSize }) }) }), _jsxs(Menu, { anchorEl: anchorEl, open: openMenu, onClose: () => handleMenuClose(), onClick: (e) => e.stopPropagation(), PaperProps: {
                        sx: {
                            minWidth: 140,
                            borderRadius: '8px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        },
                    }, children: [isViewVisible && (_jsxs(MenuItem, { onClick: (e) => {
                                handleMenuClose(e);
                                onView();
                            }, children: [_jsx(ListItemIcon, { sx: { color: 'primary.main', minWidth: 28 }, children: _jsx(Eye, { size: 16 }) }), _jsx(ListItemText, { primary: viewLabel })] })), isEditVisible && (_jsxs(MenuItem, { onClick: (e) => {
                                handleMenuClose(e);
                                onEdit();
                            }, children: [_jsx(ListItemIcon, { sx: { color: 'info.main', minWidth: 28 }, children: _jsx(Edit3, { size: 16 }) }), _jsx(ListItemText, { primary: editLabel })] })), isDeleteVisible && (_jsxs(MenuItem, { onClick: (e) => {
                                handleMenuClose(e);
                                onDelete();
                            }, sx: { color: 'error.main' }, children: [_jsx(ListItemIcon, { sx: { color: 'error.main', minWidth: 28 }, children: _jsx(Trash2, { size: 16 }) }), _jsx(ListItemText, { primary: deleteLabel })] }))] })] }));
    }
    // 2. GROUPED BUTTON VARIANT (DEFAULT)
    if (variant === 'grouped') {
        return (_jsxs(ButtonGroup, { size: size, variant: "outlined", disabled: disabled, onClick: (e) => e.stopPropagation(), children: [isViewVisible && (_jsx(Button, { size: size, variant: "outlined", onClick: (e) => {
                        e.stopPropagation();
                        onView();
                    }, startIcon: _jsx(Eye, { size: iconSize }), children: viewLabel })), isEditVisible && (_jsx(Button, { size: size, variant: "outlined", onClick: (e) => {
                        e.stopPropagation();
                        onEdit();
                    }, startIcon: _jsx(Edit3, { size: iconSize }), children: editLabel })), isDeleteVisible && (_jsx(Button, { size: size, variant: "outlined", color: "error", onClick: (e) => {
                        e.stopPropagation();
                        onDelete();
                    }, startIcon: _jsx(Trash2, { size: iconSize }), children: deleteLabel }))] }));
    }
    // 3. FULL BUTTONS VARIANT (CONTAINED / TEXT)
    if (variant === 'buttons') {
        return (_jsxs(Stack, { direction: "row", spacing: 1, alignItems: "center", onClick: (e) => e.stopPropagation(), children: [isViewVisible && (_jsx(Button, { size: size, variant: "contained", color: "primary", onClick: (e) => {
                        e.stopPropagation();
                        onView();
                    }, startIcon: _jsx(Eye, { size: iconSize }), children: viewLabel })), isEditVisible && (_jsx(Button, { size: size, variant: "contained", color: "secondary", onClick: (e) => {
                        e.stopPropagation();
                        onEdit();
                    }, startIcon: _jsx(Edit3, { size: iconSize }), children: editLabel })), isDeleteVisible && (_jsx(Button, { size: size, variant: "contained", color: "error", onClick: (e) => {
                        e.stopPropagation();
                        onDelete();
                    }, startIcon: _jsx(Trash2, { size: iconSize }), children: deleteLabel }))] }));
    }
    // 4. OUTLINED BUTTONS VARIANT
    if (variant === 'outlined') {
        return (_jsxs(Stack, { direction: "row", spacing: 1, alignItems: "center", onClick: (e) => e.stopPropagation(), children: [isViewVisible && (_jsx(Button, { size: size, variant: "outlined", onClick: (e) => {
                        e.stopPropagation();
                        onView();
                    }, startIcon: _jsx(Eye, { size: iconSize }), children: viewLabel })), isEditVisible && (_jsx(Button, { size: size, variant: "outlined", color: "info", onClick: (e) => {
                        e.stopPropagation();
                        onEdit();
                    }, startIcon: _jsx(Edit3, { size: iconSize }), children: editLabel })), isDeleteVisible && (_jsx(Button, { size: size, variant: "outlined", color: "error", onClick: (e) => {
                        e.stopPropagation();
                        onDelete();
                    }, startIcon: _jsx(Trash2, { size: iconSize }), children: deleteLabel }))] }));
    }
    // 5. DEFAULT ICON BUTTONS VARIANT ('icons')
    return (_jsxs(Stack, { direction: "row", spacing: 0.5, alignItems: "center", onClick: (e) => e.stopPropagation(), children: [isViewVisible && (_jsx(Tooltip, { title: viewLabel, children: _jsx(IconButton, { size: size, disabled: disabled, onClick: (e) => {
                        e.stopPropagation();
                        onView();
                    }, sx: {
                        color: 'primary.main',
                        '&:hover': { backgroundColor: 'rgba(2, 132, 199, 0.08)' },
                    }, children: _jsx(Eye, { size: iconSize }) }) })), isEditVisible && (_jsx(Tooltip, { title: editLabel, children: _jsx(IconButton, { size: size, disabled: disabled, onClick: (e) => {
                        e.stopPropagation();
                        onEdit();
                    }, sx: {
                        color: 'text.secondary',
                        '&:hover': { color: 'info.main', backgroundColor: 'rgba(2, 132, 199, 0.08)' },
                    }, children: _jsx(Edit3, { size: iconSize }) }) })), isDeleteVisible && (_jsx(Tooltip, { title: deleteLabel, children: _jsx(IconButton, { size: size, disabled: disabled, onClick: (e) => {
                        e.stopPropagation();
                        onDelete();
                    }, sx: {
                        color: 'error.main',
                        '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.08)' },
                    }, children: _jsx(Trash2, { size: iconSize }) }) }))] }));
};
export default TableActions;
//# sourceMappingURL=TableActions.js.map