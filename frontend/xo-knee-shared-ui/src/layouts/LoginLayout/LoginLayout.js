import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Logo } from '../../components/Logo';
/**
 * Centered card-based layout for login/auth pages. Renders logo,
 * title, and children (form) inside a soft-rounded card on a
 * full-screen background. Used by Host /login route.
 */
export function LoginLayout({ children, title = 'Sign in', subtitle }) {
    return (_jsx(Box, { sx: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            backgroundColor: 'var(--background-default)',
            p: 2,
        }, children: _jsx(Card, { sx: {
                width: '100%',
                maxWidth: 400,
                borderRadius: 'var(--radius-lg)',
                p: 4,
            }, children: _jsxs(Stack, { spacing: 3, children: [_jsx(Box, { sx: { display: 'flex', justifyContent: 'center' }, children: _jsx(Logo, { height: 40 }) }), _jsxs(Stack, { spacing: 0.5, sx: { textAlign: 'center' }, children: [_jsx(Typography, { variant: "h4", children: title }), subtitle && (_jsx(Typography, { variant: "body2", sx: { color: 'text.secondary' }, children: subtitle }))] }), children] }) }) }));
}
//# sourceMappingURL=LoginLayout.js.map