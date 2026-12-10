import React, { type PropsWithChildren } from 'react';
import { type ThemePreference, type ResolvedThemeMode } from '../hooks/useThemeMode';
export interface ThemeModeContextValue {
    preference: ThemePreference;
    resolvedMode: ResolvedThemeMode;
    setThemePreference: (preference: ThemePreference) => void;
}
/**
 * Provided once by the Host (see boots/Host.tsx). Every MFE loaded
 * through Module Federation shares this same context instance because
 * React is a federation singleton — so a theme change in the Host
 * immediately propagates to all mounted MFEs.
 */
export declare function ThemeModeProvider({ children }: PropsWithChildren): React.JSX.Element;
export declare function useThemeModeContext(): ThemeModeContextValue;
//# sourceMappingURL=ThemeModeContext.d.ts.map