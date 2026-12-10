import React, { useState } from 'react';
import {
  Stack,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  ButtonGroup,
} from '@mui/material';
import { Button } from '../Button/Button';
import { Eye, Edit3, Trash2, MoreVertical } from 'lucide-react';

export type TableActionsVariant = 'icons' | 'buttons' | 'outlined' | 'menu' | 'grouped';

export interface TableActionsProps {
  /** Callback when View action is clicked */
  onView?: () => void;
  /** Callback when Edit action is clicked */
  onEdit?: () => void;
  /** Callback when Delete action is clicked */
  onDelete?: () => void;

  /** Show/hide individual action controls */
  showView?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;

  /** Label overrides */
  viewLabel?: string;
  editLabel?: string;
  deleteLabel?: string;

  /** Display variant style (defaults to 'grouped') */
  variant?: TableActionsVariant;
  /** Size for buttons/icons */
  size?: 'small' | 'medium';
  /** Disabled state */
  disabled?: boolean;
}

/**
 * Standard reusable table row action triggers (View, Edit, Delete).
 * Supports 5 distinct visual variants: 'grouped' (default), 'icons', 'buttons', 'outlined', 'menu'.
 */
export const TableActions: React.FC<TableActionsProps> = ({
  onView,
  onEdit,
  onDelete,
  showView = true,
  showEdit = true,
  showDelete = true,
  viewLabel = 'View',
  editLabel = 'Edit',
  deleteLabel = 'Delete',
  variant = 'grouped',
  size = 'small',
  disabled = false,
}) => {
  const isViewVisible = Boolean(onView && showView);
  const isEditVisible = Boolean(onEdit && showEdit);
  const isDeleteVisible = Boolean(onDelete && showDelete);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setAnchorEl(null);
  };

  const iconSize = size === 'small' ? 16 : 18;

  // 1. MENU / DROPDOWN VARIANT
  if (variant === 'menu') {
    return (
      <>
        <Tooltip title="Actions">
          <IconButton
            size={size}
            onClick={handleMenuClick}
            disabled={disabled}
            sx={{
              borderRadius: '8px',
              border: '1px solid rgba(0,0,0,0.08)',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' },
            }}
          >
            <MoreVertical size={iconSize} />
          </IconButton>
        </Tooltip>
        <Menu
          anchorEl={anchorEl}
          open={openMenu}
          onClose={() => handleMenuClose()}
          onClick={(e) => e.stopPropagation()}
          PaperProps={{
            sx: {
              minWidth: 140,
              borderRadius: '8px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            },
          }}
        >
          {isViewVisible && (
            <MenuItem
              onClick={(e) => {
                handleMenuClose(e);
                onView!();
              }}
            >
              <ListItemIcon sx={{ color: 'primary.main', minWidth: 28 }}>
                <Eye size={16} />
              </ListItemIcon>
              <ListItemText primary={viewLabel} />
            </MenuItem>
          )}

          {isEditVisible && (
            <MenuItem
              onClick={(e) => {
                handleMenuClose(e);
                onEdit!();
              }}
            >
              <ListItemIcon sx={{ color: 'info.main', minWidth: 28 }}>
                <Edit3 size={16} />
              </ListItemIcon>
              <ListItemText primary={editLabel} />
            </MenuItem>
          )}

          {isDeleteVisible && (
            <MenuItem
              onClick={(e) => {
                handleMenuClose(e);
                onDelete!();
              }}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon sx={{ color: 'error.main', minWidth: 28 }}>
                <Trash2 size={16} />
              </ListItemIcon>
              <ListItemText primary={deleteLabel} />
            </MenuItem>
          )}
        </Menu>
      </>
    );
  }

  // 2. GROUPED BUTTON VARIANT (DEFAULT)
  if (variant === 'grouped') {
    return (
      <ButtonGroup size={size} variant="outlined" disabled={disabled} onClick={(e) => e.stopPropagation()}>
        {isViewVisible && (
          <Button
            size={size}
            variant="outlined"
            onClick={(e: any) => {
              e.stopPropagation();
              onView!();
            }}
            startIcon={<Eye size={iconSize} />}
          >
            {viewLabel}
          </Button>
        )}
        {isEditVisible && (
          <Button
            size={size}
            variant="outlined"
            onClick={(e: any) => {
              e.stopPropagation();
              onEdit!();
            }}
            startIcon={<Edit3 size={iconSize} />}
          >
            {editLabel}
          </Button>
        )}
        {isDeleteVisible && (
          <Button
            size={size}
            variant="outlined"
            color="error"
            onClick={(e: any) => {
              e.stopPropagation();
              onDelete!();
            }}
            startIcon={<Trash2 size={iconSize} />}
          >
            {deleteLabel}
          </Button>
        )}
      </ButtonGroup>
    );
  }

  // 3. FULL BUTTONS VARIANT (CONTAINED / TEXT)
  if (variant === 'buttons') {
    return (
      <Stack direction="row" spacing={1} alignItems="center" onClick={(e) => e.stopPropagation()}>
        {isViewVisible && (
          <Button
            size={size}
            variant="contained"
            color="primary"
            onClick={(e: any) => {
              e.stopPropagation();
              onView!();
            }}
            startIcon={<Eye size={iconSize} />}
          >
            {viewLabel}
          </Button>
        )}
        {isEditVisible && (
          <Button
            size={size}
            variant="contained"
            color="secondary"
            onClick={(e: any) => {
              e.stopPropagation();
              onEdit!();
            }}
            startIcon={<Edit3 size={iconSize} />}
          >
            {editLabel}
          </Button>
        )}
        {isDeleteVisible && (
          <Button
            size={size}
            variant="contained"
            color="error"
            onClick={(e: any) => {
              e.stopPropagation();
              onDelete!();
            }}
            startIcon={<Trash2 size={iconSize} />}
          >
            {deleteLabel}
          </Button>
        )}
      </Stack>
    );
  }

  // 4. OUTLINED BUTTONS VARIANT
  if (variant === 'outlined') {
    return (
      <Stack direction="row" spacing={1} alignItems="center" onClick={(e) => e.stopPropagation()}>
        {isViewVisible && (
          <Button
            size={size}
            variant="outlined"
            onClick={(e: any) => {
              e.stopPropagation();
              onView!();
            }}
            startIcon={<Eye size={iconSize} />}
          >
            {viewLabel}
          </Button>
        )}
        {isEditVisible && (
          <Button
            size={size}
            variant="outlined"
            color="info"
            onClick={(e: any) => {
              e.stopPropagation();
              onEdit!();
            }}
            startIcon={<Edit3 size={iconSize} />}
          >
            {editLabel}
          </Button>
        )}
        {isDeleteVisible && (
          <Button
            size={size}
            variant="outlined"
            color="error"
            onClick={(e: any) => {
              e.stopPropagation();
              onDelete!();
            }}
            startIcon={<Trash2 size={iconSize} />}
          >
            {deleteLabel}
          </Button>
        )}
      </Stack>
    );
  }

  // 5. DEFAULT ICON BUTTONS VARIANT ('icons')
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" onClick={(e) => e.stopPropagation()}>
      {isViewVisible && (
        <Tooltip title={viewLabel}>
          <IconButton
            size={size}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onView!();
            }}
            sx={{
              color: 'primary.main',
              '&:hover': { backgroundColor: 'rgba(2, 132, 199, 0.08)' },
            }}
          >
            <Eye size={iconSize} />
          </IconButton>
        </Tooltip>
      )}

      {isEditVisible && (
        <Tooltip title={editLabel}>
          <IconButton
            size={size}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onEdit!();
            }}
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'info.main', backgroundColor: 'rgba(2, 132, 199, 0.08)' },
            }}
          >
            <Edit3 size={iconSize} />
          </IconButton>
        </Tooltip>
      )}

      {isDeleteVisible && (
        <Tooltip title={deleteLabel}>
          <IconButton
            size={size}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onDelete!();
            }}
            sx={{
              color: 'error.main',
              '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.08)' },
            }}
          >
            <Trash2 size={iconSize} />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
};

export default TableActions;
