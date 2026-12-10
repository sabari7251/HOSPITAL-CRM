import React from 'react';
export interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    fullWidth?: boolean;
}
/** Standard search input used at the top of every list/table page. */
export declare function SearchBar({ value, onChange, placeholder, fullWidth }: SearchBarProps): React.JSX.Element;
//# sourceMappingURL=SearchBar.d.ts.map