import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext } from 'react';
import { useThemeMode } from '../hooks/useThemeMode';
const ThemeModeContext = createContext(undefined);
/**
 * Provided once by the Host (see boots/Host.tsx). Every MFE loaded
 * through Module Federation shares this same context instance because
 * React is a federation singleton — so a theme change in the Host
 * immediately propagates to all mounted MFEs.
 */
export function ThemeModeProvider({ children }) {
    const value = useThemeMode();
    return _jsx(ThemeModeContext.Provider, { value: value, children: children });
}
export function useThemeModeContext() {
    const ctx = useContext(ThemeModeContext);
    if (!ctx) {
        throw new Error('useThemeModeContext must be used within a ThemeModeProvider');
    }
    return ctx;
}
//# sourceMappingURL=ThemeModeContext.js.map