import React, { type ReactNode } from 'react';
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
export declare function FilterBar({ searchValue, onSearchChange, searchPlaceholder, filters, onOpenFilters, }: FilterBarProps): React.JSX.Element;
//# sourceMappingURL=FilterBar.d.ts.map