import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
/**
 * Standard "no data" state. Every list/table page must render this
 * when a query resolves with zero items, per the page design
 * philosophy in development-plan.md section 5.
 */
export function EmptyState({ title = 'Nothing here yet', description = 'There is no data to show right now.', icon, action, }) {
    return (_jsxs(Box, { sx: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            py: 8,
            px: 3,
            color: 'text.secondary',
        }, children: [_jsx(Box, { sx: { mb: 2, color: 'text.disabled', display: 'flex' }, children: icon ?? _jsx(InboxOutlinedIcon, { sx: { fontSize: 48 } }) }), _jsx(Typography, { variant: "h4", sx: { color: 'text.primary', mb: 0.5 }, children: title }), _jsx(Typography, { variant: "body2", sx: { maxWidth: 360, mb: action ? 2 : 0 }, children: description }), action] }));
}
//# sourceMappingURL=EmptyState.js.map