import React from 'react';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';

export interface SelectOption {
  /** The value stored/submitted. */
  value: string;
  /** The text shown to the user in the dropdown list. */
  label: string;
  /** Compact text shown in the closed field once selected. Falls back to `label`. */
  shortLabel?: string;
  /** Optional secondary text shown under the label. */
  description?: string;
  /** Optional group heading; consecutive options sharing a group are listed under it. */
  group?: string;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Disable this single option. */
  disabled?: boolean;
}

export interface SelectFieldProps {
  /** Field label (also used for accessibility). */
  label?: string;
  /** Selected value (controlled). */
  value: string;
  /** Called with the newly selected value. */
  onChange: (value: string) => void;
  /** The list of options to choose from. */
  options: SelectOption[];
  /** Optional placeholder shown when nothing is selected. */
  placeholder?: string;
  /** Helper text under the field (or error text when `error` is true). */
  helperText?: string;
  /** Field name (submitted with forms). */
  name?: string;
  /** Mark the field as required. */
  required?: boolean;
  /** Show the field in an error state. */
  error?: boolean;
  /** Disable the whole field. */
  disabled?: boolean;
  /** Stretch to the container width. Defaults to true. */
  fullWidth?: boolean;
  /** MUI size. Defaults to 'small' to match the rest of the design system. */
  size?: 'small' | 'medium';
}

/**
 * SelectField — the design-system dropdown for all forms across the app.
 *
 * WHY THIS EXISTS: MUI's `<TextField select>` renders a `Select` that expects
 * `MenuItem` children, NOT native `<option>` elements. Passing `<option>` (a
 * very common mistake) produces a dropdown that renders but does not open or
 * select. This component wraps `FormControl + InputLabel + Select + MenuItem`
 * correctly and takes a plain `options` array, so callers can't reintroduce
 * that bug. Prefer this over a raw MUI Select/TextField-select everywhere.
 */
export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  helperText,
  name,
  required = false,
  error = false,
  disabled = false,
  fullWidth = true,
  size = 'small',
}: SelectFieldProps) {
  const labelId = React.useId();
  const handleChange = (e: SelectChangeEvent) => onChange(e.target.value);

  return (
    <FormControl
      fullWidth={fullWidth}
      size={size}
      required={required}
      error={error}
      disabled={disabled}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--surface)',
        },
      }}
    >
      {label && <InputLabel id={labelId}>{label}</InputLabel>}
      <Select
        labelId={label ? labelId : undefined}
        id={name}
        name={name}
        label={label}
        value={value}
        onChange={handleChange}
        displayEmpty={!!placeholder}
        renderValue={
          placeholder
            ? (selected) => {
                if (selected === '' || selected == null) {
                  return <span style={{ color: 'var(--text-secondary)' }}>{placeholder}</span>;
                }
                const match = options.find((o) => o.value === selected);
                return match ? match.shortLabel ?? match.label : String(selected);
              }
            : (selected) => {
                const match = options.find((o) => o.value === selected);
                return match ? match.shortLabel ?? match.label : String(selected ?? '');
              }
        }
        MenuProps={{
          PaperProps: {
            sx: {
              borderRadius: 'var(--radius-lg)',
              marginTop: 0.5,
              maxHeight: 320,
            },
          },
        }}
      >
        {options.flatMap((opt, idx) => {
          const item = (
            <MenuItem key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.icon && (
                <ListItemIcon sx={{ minWidth: 32 }}>{opt.icon}</ListItemIcon>
              )}
              {opt.description ? (
                <ListItemText primary={opt.label} secondary={opt.description} />
              ) : (
                opt.label
              )}
            </MenuItem>
          );

          // Emit a subheader when this option opens a new group.
          const prevGroup = idx > 0 ? options[idx - 1].group : undefined;
          if (opt.group && opt.group !== prevGroup) {
            return [
              <ListSubheader key={`group-${opt.group}`}>{opt.group}</ListSubheader>,
              item,
            ];
          }
          return [item];
        })}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}
