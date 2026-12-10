import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FilterListIcon from '@mui/icons-material/FilterList';
import { SearchBar } from '../SearchBar';
/**
 * Standard search + filters row rendered above a DataTable. Composes
 * SearchBar with an optional filter-controls slot and a filter
 * icon button for opening a more advanced filter panel/drawer.
 */
export function FilterBar({ searchValue, onSearchChange, searchPlaceholder, filters, onOpenFilters, }) {
    return (_jsxs(Stack, { direction: "row", spacing: 1.5, alignItems: "center", sx: { mb: 2 }, children: [onSearchChange && (_jsx(SearchBar, { value: searchValue ?? '', onChange: onSearchChange, placeholder: searchPlaceholder, fullWidth: true })), filters, onOpenFilters && (_jsx(Tooltip, { title: "Filters", children: _jsx(IconButton, { onClick: onOpenFilters, sx: {
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-lg)',
                    }, children: _jsx(FilterListIcon, { fontSize: "small" }) }) }))] }));
}
//# sourceMappingURL=FilterBar.js.map