import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Paper from '@mui/material/Paper';
import { LoadingState } from '../LoadingState';
import { EmptyState } from '../EmptyState';
import { ErrorState } from '../ErrorState';
/**
 * Generic, headless-ish data table used across every MFE's list pages.
 * Deliberately not bound to any domain model — `Row` is generic and
 * columns are declared by the caller, per development-plan.md section 8
 * (flexible props over rigid domain models).
 */
export function DataTable({ columns, rows, rowKey, isLoading = false, isError = false, onRetry, emptyTitle, emptyDescription, onRowClick, pagination, }) {
    if (isError) {
        return _jsx(ErrorState, { onRetry: onRetry });
    }
    if (isLoading) {
        return _jsx(LoadingState, { variant: "table" });
    }
    if (rows.length === 0) {
        return _jsx(EmptyState, { title: emptyTitle, description: emptyDescription });
    }
    return (_jsxs(Paper, { variant: "outlined", sx: { borderRadius: 'var(--radius-lg)', overflow: 'hidden' }, children: [_jsx(TableContainer, { children: _jsxs(Table, { children: [_jsx(TableHead, { children: _jsx(TableRow, { children: columns.map((col) => (_jsx(TableCell, { align: col.align, sx: { width: col.width, fontWeight: 600 }, children: col.header }, col.key))) }) }), _jsx(TableBody, { children: rows.map((row) => (_jsx(TableRow, { hover: !!onRowClick, onClick: onRowClick ? () => onRowClick(row) : undefined, sx: { cursor: onRowClick ? 'pointer' : 'default' }, children: columns.map((col) => (_jsx(TableCell, { align: col.align, children: col.render ? col.render(row) : String(row[col.key] ?? '—') }, col.key))) }, rowKey(row)))) })] }) }), pagination && (_jsx(TablePagination, { component: "div", count: pagination.total, page: pagination.page, rowsPerPage: pagination.pageSize, onPageChange: (_, page) => pagination.onPageChange(page), onRowsPerPageChange: (e) => pagination.onPageSizeChange(Number(e.target.value)), rowsPerPageOptions: [5, 10, 25, 50] }))] }));
}
//# sourceMappingURL=DataTable.js.map