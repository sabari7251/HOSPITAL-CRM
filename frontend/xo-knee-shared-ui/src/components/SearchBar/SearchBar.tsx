import React from 'react';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import type { SxProps, Theme } from '@mui/material';

export interface SearchBarProps {
  value: string;
  /** Receives the raw string, not the change event. */
  onChange: (value: string) => void;
  placeholder?: string;
  fullWidth?: boolean;
  /** DOM id, for label association and test hooks. */
  id?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  sx?: SxProps<Theme>;
}

/** Standard search input used at the top of every list/table page. */
export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  fullWidth,
  id,
  disabled,
  autoFocus,
  sx,
}: SearchBarProps) {
  return (
    <TextField
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      fullWidth={fullWidth}
      disabled={disabled}
      autoFocus={autoFocus}
      size="small"
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          </InputAdornment>
        ),
      }}
      sx={[
        {
          '& .MuiOutlinedInput-root': {
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--surface)',
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
