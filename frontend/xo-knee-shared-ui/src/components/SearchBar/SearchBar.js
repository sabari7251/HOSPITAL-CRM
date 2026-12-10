import { jsx as _jsx } from "react/jsx-runtime";
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
/** Standard search input used at the top of every list/table page. */
export function SearchBar({ value, onChange, placeholder = 'Search...', fullWidth }) {
    return (_jsx(TextField, { value: value, onChange: (e) => onChange(e.target.value), placeholder: placeholder, fullWidth: fullWidth, size: "small", InputProps: {
            startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { fontSize: "small", sx: { color: 'text.secondary' } }) })),
        }, sx: {
            '& .MuiOutlinedInput-root': {
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--surface)',
            },
        } }));
}
//# sourceMappingURL=SearchBar.js.map