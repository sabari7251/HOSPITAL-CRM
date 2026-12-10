import React, { type ReactNode } from 'react';
export interface DataTableColumn<Row> {
    key: string;
    header: string;
    render?: (row: Row) => ReactNode;
    align?: 'left' | 'right' | 'center';
    width?: string | number;
}
export interface DataTableProps<Row> {
    columns: DataTableColumn<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
    isLoading?: boolean;
    isError?: boolean;
    onRetry?: () => void;
    emptyTitle?: string;
    emptyDescription?: string;
    /** Row click, e.g. to navigate to a detail page. */
    onRowClick?: (row: Row) => void;
    /** Pagination — omit to render an unpaginated table. */
    pagination?: {
        page: number;
        pageSize: number;
        total: number;
        onPageChange: (page: number) => void;
        onPageSizeChange: (pageSize: number) => void;
    };
}
/**
 * Generic, headless-ish data table used across every MFE's list pages.
 * Deliberately not bound to any domain model — `Row` is generic and
 * columns are declared by the caller, per development-plan.md section 8
 * (flexible props over rigid domain models).
 */
export declare function DataTable<Row>({ columns, rows, rowKey, isLoading, isError, onRetry, emptyTitle, emptyDescription, onRowClick, pagination, }: DataTableProps<Row>): React.JSX.Element;
//# sourceMappingURL=DataTable.d.ts.map