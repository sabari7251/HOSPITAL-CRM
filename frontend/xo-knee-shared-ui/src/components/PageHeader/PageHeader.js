import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
/**
 * Standard header used at the top of every page in every MFE:
 * title + description + primary action, per the page design
 * philosophy in development-plan.md section 5.
 */
export function PageHeader({ title, description, primaryAction, actions, breadcrumbs }) {
    return (_jsxs(Box, { sx: { mb: 3 }, children: [breadcrumbs && _jsx(Box, { sx: { mb: 1 }, children: breadcrumbs }), _jsxs(Stack, { direction: { xs: 'column', sm: 'row' }, justifyContent: "space-between", alignItems: { xs: 'flex-start', sm: 'center' }, spacing: 2, children: [_jsxs(Box, { children: [_jsx(Typography, { variant: "h2", sx: { color: 'text.primary' }, children: title }), description && (_jsx(Typography, { variant: "body2", sx: { color: 'text.secondary', mt: 0.5 }, children: description }))] }), (actions || primaryAction) && (_jsxs(Stack, { direction: "row", spacing: 1.5, alignItems: "center", flexShrink: 0, children: [actions, primaryAction] }))] })] }));
}
//# sourceMappingURL=PageHeader.js.map