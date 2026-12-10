import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ASSET_PATHS } from '../../models/assets';
/**
 * Renders the product logo (public/assets/logo/xolabslogo.png).
 * Falls back to a text wordmark ("XO Knee OS") in the brand color
 * if the image fails to load.
 */
export function Logo({ variant = 'full', height = 28 }) {
    const [failed, setFailed] = React.useState(false);
    const src = ASSET_PATHS.logo.light;
    if (failed) {
        return (_jsxs(Box, { sx: { display: 'flex', alignItems: 'center', gap: 0.5 }, children: [_jsx(Box, { sx: {
                        width: height,
                        height,
                        borderRadius: '999px',
                        backgroundColor: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }, children: _jsx(Typography, { sx: { color: 'primary.contrastText', fontWeight: 700, fontSize: height * 0.55 }, children: "X" }) }), variant === 'full' && (_jsx(Typography, { variant: "h5", sx: { fontWeight: 700, letterSpacing: '-0.01em' }, children: "XO Knee OS" }))] }));
    }
    return (_jsxs(Box, { sx: { display: 'flex', alignItems: 'center', gap: 1 }, children: [_jsx(Box, { component: "img", src: src, alt: "XO Knee OS", onError: () => setFailed(true), sx: { height, display: 'block' } }), variant === 'full' && null /* logo file already includes wordmark */] }));
}
//# sourceMappingURL=Logo.js.map