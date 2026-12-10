import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Button } from '../Button/Button';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
/**
 * Standard error state for failed queries/mutations. Every data-driven
 * page must render this on error, per development-plan.md section 5.
 */
export function ErrorState({ title = 'Something went wrong', description = 'We could not load this data. Please try again.', onRetry, }) {
    return (_jsxs(Box, { sx: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            py: 8,
            px: 3,
        }, children: [_jsx(ErrorOutlineIcon, { sx: { fontSize: 48, color: 'error.main', mb: 2 } }), _jsx(Typography, { variant: "h4", sx: { color: 'text.primary', mb: 0.5 }, children: title }), _jsx(Typography, { variant: "body2", sx: { color: 'text.secondary', maxWidth: 360, mb: onRetry ? 2 : 0 }, children: description }), onRetry && (_jsx(Button, { variant: "outlined", startIcon: _jsx(RefreshIcon, {}), onClick: onRetry, children: "Try again" }))] }));
}
//# sourceMappingURL=ErrorState.js.map