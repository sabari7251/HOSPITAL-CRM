import React, { type ReactNode } from 'react';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FilterListIcon from '@mui/icons-material/FilterList';
import { SearchBar } from '../SearchBar';

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Extra filter controls (Select dropdowns, etc.) rendered between search and the filter icon. */
  filters?: ReactNode;
  onOpenFilters?: () => void;
}

/**
 * Standard search + filters row rendered above a DataTable. Composes
 * SearchBar with an optional filter-controls slot and a filter
 * icon button for opening a more advanced filter panel/drawer.
 */
export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  onOpenFilters,
}: FilterBarProps) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
      {onSearchChange && (
        <SearchBar
          value={searchValue ?? ''}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          fullWidth
        />
      )}
      {filters}
      {onOpenFilters && (
        <Tooltip title="Filters">
          <IconButton
            onClick={onOpenFilters}
            sx={{
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
            }}
          >
            <FilterListIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}
