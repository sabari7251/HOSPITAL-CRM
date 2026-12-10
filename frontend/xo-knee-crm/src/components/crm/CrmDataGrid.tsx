/**
 * CrmDataGrid — the flagship Zoho-grade list component.
 *
 * Features: column sort, per-row hover actions, checkbox multi-select with a
 * floating bulk-action bar, sticky header, skeleton + empty states, and refined
 * pagination. Fully theme-driven via crmTokens so it matches the whole OS and
 * re-themes per org. Generic over the row type <T>.
 */
import React, { useMemo, useState } from 'react';
import {
  Box, Checkbox, IconButton, Menu, MenuItem, ListItemIcon, ListItemText, Skeleton,
  TablePagination, Tooltip, Typography, useTheme, Fade,
} from '@mui/material';
import { ArrowUp, ArrowDown, MoreHorizontal, ChevronsUpDown } from 'lucide-react';
import { crmTokens } from './tokens';
import { EmptyState } from './primitives';

export interface CrmColumn<T> {
  key: string;
  header: string;
  /** Cell renderer. Return any node. */
  render: (row: T) => React.ReactNode;
  /** Value accessor used for client-side sort (optional). */
  sortValue?: (row: T) => string | number;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
  /** Hide on small screens. */
  hideBelow?: number;
}

export interface RowAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (row: T) => void;
  tone?: 'default' | 'danger';
  hidden?: (row: T) => boolean;
}

export interface BulkAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (rows: T[]) => void;
  tone?: 'default' | 'danger';
}

export interface CrmDataGridProps<T> {
  rows: T[];
  columns: CrmColumn<T>[];
  getRowId: (row: T) => string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  rowActions?: RowAction<T>[];
  bulkActions?: BulkAction<T>[];
  selectable?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  /** Server pagination (optional). If omitted, grid is unpaginated. */
  pagination?: {
    page: number;
    rowsPerPage: number;
    total: number;
    onPageChange: (page: number) => void;
    onRowsPerPageChange: (rows: number) => void;
  };
}

type SortState = { key: string; dir: 'asc' | 'desc' } | null;

export function CrmDataGrid<T>({
  rows,
  columns,
  getRowId,
  loading,
  onRowClick,
  rowActions,
  bulkActions,
  selectable = true,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyIcon,
  emptyAction,
  pagination,
}: CrmDataGridProps<T>) {
  const theme = useTheme();
  const t = crmTokens(theme);
  const [sort, setSort] = useState<SortState>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState<{ anchor: HTMLElement; row: T } | null>(null);

  const hasActions = !!rowActions?.length;

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }, [rows, sort, columns]);

  const toggleSort = (key: string) => {
    setSort((prev) => {
      if (prev?.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return null;
    });
  };

  const allSelected = rows.length > 0 && selected.size === rows.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(rows.map(getRowId)));
  };
  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const clearSelection = () => setSelected(new Set());

  const gridCols = [
    selectable ? '44px' : '',
    ...columns.map((c) => (c.width ? (typeof c.width === 'number' ? `${c.width}px` : c.width) : 'minmax(120px, 1fr)')),
    hasActions ? '52px' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const selectedRows = rows.filter((r) => selected.has(getRowId(r)));

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: `${t.radius.lg}px`,
        border: `1px solid ${t.border}`,
        bgcolor: 'background.paper',
        boxShadow: t.shadow.card,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: gridCols,
          alignItems: 'center',
          px: 1.5,
          height: 46,
          bgcolor: t.surface.sunken,
          borderBottom: `1px solid ${t.border}`,
          position: 'sticky',
          top: 0,
          zIndex: 2,
        }}
      >
        {selectable && (
          <Checkbox
            size="small"
            checked={allSelected}
            indeterminate={someSelected}
            onChange={toggleAll}
            sx={{ p: 0.5 }}
          />
        )}
        {columns.map((col) => {
          const active = sort?.key === col.key;
          const sortable = !!col.sortValue;
          return (
            <Box
              key={col.key}
              onClick={sortable ? () => toggleSort(col.key) : undefined}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                justifyContent: col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start',
                cursor: sortable ? 'pointer' : 'default',
                userSelect: 'none',
                color: active ? 'text.primary' : 'text.secondary',
                px: 0.5,
                ...(col.hideBelow && { display: { xs: 'none', [`@media (min-width:${col.hideBelow}px)`]: 'flex' } as any }),
              }}
            >
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}>
                {col.header}
              </Typography>
              {sortable &&
                (active ? (
                  sort!.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                ) : (
                  <ChevronsUpDown size={12} opacity={0.4} />
                ))}
            </Box>
          );
        })}
        {hasActions && <Box />}
      </Box>

      {/* Body */}
      {loading ? (
        <Box sx={{ p: 1.5 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.25 }}>
              <Skeleton variant="circular" width={28} height={28} />
              <Skeleton variant="text" width="30%" height={20} />
              <Skeleton variant="text" width="20%" height={20} />
              <Skeleton variant="rounded" width={70} height={22} sx={{ ml: 'auto', borderRadius: 999 }} />
            </Box>
          ))}
        </Box>
      ) : sortedRows.length === 0 ? (
        <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />
      ) : (
        sortedRows.map((row) => {
          const id = getRowId(row);
          const isSel = selected.has(id);
          return (
            <Box
              key={id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              sx={{
                display: 'grid',
                gridTemplateColumns: gridCols,
                alignItems: 'center',
                px: 1.5,
                minHeight: 56,
                cursor: onRowClick ? 'pointer' : 'default',
                borderBottom: `1px solid ${t.border}`,
                bgcolor: isSel ? t.surface.selected : 'transparent',
                transition: `background-color ${t.motion.fast}`,
                '&:last-of-type': { borderBottom: 'none' },
                '&:hover': { bgcolor: isSel ? t.surface.selected : t.surface.hover },
                '&:hover .row-actions': { opacity: 1 },
              }}
            >
              {selectable && (
                <Checkbox
                  size="small"
                  checked={isSel}
                  onClick={(e) => e.stopPropagation()}
                  onChange={() => toggleOne(id)}
                  sx={{ p: 0.5 }}
                />
              )}
              {columns.map((col) => (
                <Box
                  key={col.key}
                  sx={{
                    px: 0.5,
                    minWidth: 0,
                    display: 'flex',
                    justifyContent:
                      col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start',
                    ...(col.hideBelow && {
                      display: { xs: 'none', [`@media (min-width:${col.hideBelow}px)`]: 'flex' } as any,
                    }),
                  }}
                >
                  {col.render(row)}
                </Box>
              ))}
              {hasActions && (
                <Box
                  className="row-actions"
                  sx={{ opacity: 0, transition: `opacity ${t.motion.fast}`, textAlign: 'center' }}
                >
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenu({ anchor: e.currentTarget, row });
                    }}
                  >
                    <MoreHorizontal size={18} />
                  </IconButton>
                </Box>
              )}
            </Box>
          );
        })
      )}

      {/* Pagination */}
      {pagination && !loading && sortedRows.length > 0 && (
        <TablePagination
          component="div"
          count={pagination.total}
          page={pagination.page}
          rowsPerPage={pagination.rowsPerPage}
          rowsPerPageOptions={[10, 20, 50, 100]}
          onPageChange={(_, p) => pagination.onPageChange(p)}
          onRowsPerPageChange={(e) => pagination.onRowsPerPageChange(parseInt(e.target.value, 10))}
          sx={{ borderTop: `1px solid ${t.border}` }}
        />
      )}

      {/* Row action menu */}
      <Menu
        anchorEl={menu?.anchor}
        open={!!menu}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { borderRadius: `${t.radius.md}px`, boxShadow: t.shadow.pop, minWidth: 180 } }}
      >
        {rowActions?.map((a) => {
          if (menu && a.hidden?.(menu.row)) return null;
          return (
            <MenuItem
              key={a.label}
              onClick={() => {
                if (menu) a.onClick(menu.row);
                setMenu(null);
              }}
              sx={{ color: a.tone === 'danger' ? 'error.main' : 'text.primary', fontSize: 13.5 }}
            >
              {a.icon && <ListItemIcon sx={{ color: 'inherit' }}>{a.icon}</ListItemIcon>}
              <ListItemText primaryTypographyProps={{ fontSize: 13.5 }}>{a.label}</ListItemText>
            </MenuItem>
          );
        })}
      </Menu>

      {/* Floating bulk-action bar */}
      <Fade in={selected.size > 0}>
        <Box
          sx={{
            position: 'sticky',
            bottom: 16,
            mx: 'auto',
            mt: 2,
            mb: 2,
            width: 'fit-content',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 1,
            borderRadius: 999,
            bgcolor: theme.palette.mode === 'dark' ? '#1c2333' : '#101828',
            color: '#fff',
            boxShadow: t.shadow.pop,
            zIndex: 5,
          }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 600, px: 1 }}>{selected.size} selected</Typography>
          {bulkActions?.map((a) => (
            <Tooltip key={a.label} title={a.label}>
              <IconButton
                size="small"
                onClick={() => {
                  a.onClick(selectedRows);
                  clearSelection();
                }}
                sx={{ color: a.tone === 'danger' ? '#ff6b6b' : '#fff' }}
              >
                {a.icon}
              </IconButton>
            </Tooltip>
          ))}
          <Box sx={{ width: '1px', height: 22, bgcolor: 'rgba(255,255,255,0.2)' }} />
          <IconButton size="small" onClick={clearSelection} sx={{ color: 'rgba(255,255,255,0.7)' }}>
            <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Clear</Typography>
          </IconButton>
        </Box>
      </Fade>
    </Box>
  );
}

export default CrmDataGrid;
