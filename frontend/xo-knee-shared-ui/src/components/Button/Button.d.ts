import React from 'react';
import { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
export interface ButtonProps extends Omit<MuiButtonProps, 'disabled'> {
    /**
     * Disable the button. In addition to blocking clicks, this applies a clear
     * visual "disabled" treatment (muted background, dimmed text, not-allowed
     * cursor) so it reads as unavailable at a glance — not just slightly greyed.
     */
    disabled?: boolean;
    /**
     * Show a spinner and disable the button while an action is in flight.
     * Treated as disabled for interaction.
     */
    loading?: boolean;
}
/**
 * Button — the design-system button used across the app and MFEs.
 *
 * Wraps MUI Button so every button shares the same look, including a strong,
 * obvious disabled state (MUI's default disabled styling is easy to miss).
 * Pass `disabled` wherever a button should be unavailable (e.g. a Save button
 * with no unsaved changes); pass `loading` for in-flight actions.
 */
export declare function Button({ disabled, loading, startIcon, children, sx, ...rest }: ButtonProps): React.JSX.Element;
//# sourceMappingURL=Button.d.ts.map