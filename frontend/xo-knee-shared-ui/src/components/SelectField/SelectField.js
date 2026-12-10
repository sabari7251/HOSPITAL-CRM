import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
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
export function SelectField({ label, value, onChange, options, placeholder, helperText, name, required = false, error = false, disabled = false, fullWidth = true, size = 'small', }) {
    const labelId = React.useId();
    const handleChange = (e) => onChange(e.target.value);
    return (_jsxs(FormControl, { fullWidth: fullWidth, size: size, required: required, error: error, disabled: disabled, sx: {
            '& .MuiOutlinedInput-root': {
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--surface)',
            },
        }, children: [label && _jsx(InputLabel, { id: labelId, children: label }), _jsx(Select, { labelId: label ? labelId : undefined, id: name, name: name, label: label, value: value, onChange: handleChange, displayEmpty: !!placeholder, renderValue: placeholder
                    ? (selected) => {
                        if (selected === '' || selected == null) {
                            return _jsx("span", { style: { color: 'var(--text-secondary)' }, children: placeholder });
                        }
                        const match = options.find((o) => o.value === selected);
                        return match ? match.label : String(selected);
                    }
                    : undefined, MenuProps: {
                    PaperProps: {
                        sx: {
                            borderRadius: 'var(--radius-lg)',
                            marginTop: 0.5,
                            maxHeight: 320,
                        },
                    },
                }, children: options.map((opt) => (_jsxs(MenuItem, { value: opt.value, disabled: opt.disabled, children: [opt.icon && (_jsx(ListItemIcon, { sx: { minWidth: 32 }, children: opt.icon })), opt.description ? (_jsx(ListItemText, { primary: opt.label, secondary: opt.description })) : (opt.label)] }, opt.value))) }), helperText && _jsx(FormHelperText, { children: helperText })] }));
}
//# sourceMappingURL=SelectField.js.map