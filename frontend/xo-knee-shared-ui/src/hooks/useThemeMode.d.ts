export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';
/**
 * Owns theme preference (light / dark / system), persists it to
 * localStorage, and reflects the resolved mode onto
 * <html data-theme="..."> so CSS variables (colors.css) update
 * instantly for the Host and every mounted MFE.
 *
 * Only the Host should call this hook and pass the resolved theme
 * down via ThemeProvider. MFEs read theme through MUI's useTheme().
 */
export declare function useThemeMode(): {
    preference: ThemePreference;
    resolvedMode: ResolvedThemeMode;
    setThemePreference: (next: ThemePreference) => void;
};
//# sourceMappingURL=useThemeMode.d.ts.map