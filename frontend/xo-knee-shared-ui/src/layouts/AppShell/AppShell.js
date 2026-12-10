import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { Header } from '../Header';
const HEADER_HEIGHT = 64;
/**
 * Professional ERP layout: fixed Header and main content area.
 * For layouts that need sidebar, use HealthcareSidebar component directly.
 */
export function AppShell({ children, headerProps }) {
    const theme = useTheme();
    return (_jsxs(Box, { sx: { display: 'flex', height: '100vh', overflow: 'hidden', flexDirection: 'column' }, children: [_jsx(Header, { ...headerProps }), _jsx(Box, { component: "main", sx: {
                    flex: 1,
                    overflowY: 'auto',
                    backgroundColor: 'var(--background-default)',
                    p: 3,
                }, children: children })] }));
}
//# sourceMappingURL=AppShell.js.map