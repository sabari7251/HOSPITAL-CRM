import React from 'react';
export interface SelectOption {
    /** The value stored/submitted. */
    value: string;
    /** The text shown to the user. */
    label: string;
    /** Optional secondary text shown under the label. */
    description?: string;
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
export declare function SelectField({ label, value, onChange, options, placeholder, helperText, name, required, error, disabled, fullWidth, size, }: SelectFieldProps): React.JSX.Element;
//# sourceMappingURL=SelectField.d.ts.map