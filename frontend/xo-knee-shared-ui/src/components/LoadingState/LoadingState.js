import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
/**
 * Standard loading state. Prefer 'table' variant for list/table pages
 * (skeleton rows communicate structure while data loads) and 'spinner'
 * for smaller/inline regions.
 */
export function LoadingState({ variant = 'spinner', rows = 5 }) {
    if (variant === 'table') {
        return (_jsx(Stack, { spacing: 1.5, sx: { py: 1 }, children: Array.from({ length: rows }).map((_, index) => (_jsx(Skeleton, { variant: "rounded", height: 48, sx: { borderRadius: 'var(--radius-md)' } }, index))) }));
    }
    if (variant === 'card') {
        return (_jsxs(Stack, { spacing: 1.5, children: [_jsx(Skeleton, { variant: "rounded", height: 24, width: "40%" }), _jsx(Skeleton, { variant: "rounded", height: 16, width: "70%" }), _jsx(Skeleton, { variant: "rounded", height: 16, width: "55%" })] }));
    }
    return (_jsx(Box, { sx: { display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }, children: _jsx(CircularProgress, { size: 32 }) }));
}
//# sourceMappingURL=LoadingState.js.map