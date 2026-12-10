import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent, Typography, Box, useTheme, Tooltip, alpha, } from '@mui/material';
import * as LucideIcons from 'lucide-react';
/**
 * ModuleCard Component
 *
 * Features:
 * - Displays module icon, title, and description
 * - Hover animation (lift effect with shadow)
 * - Responsive design
 * - Customizable styling
 * - Color-coded by module
 * - Tooltip support
 *
 * @example
 * ```tsx
 * import { ModuleCard, getEnabledModules } from '@xo-knee/shared';
 *
 * function ModuleList() {
 *   const modules = getEnabledModules();
 *   return (
 *     <Grid container spacing={3}>
 *       {modules.map(module => (
 *         <Grid item xs={12} sm={6} md={4} key={module.id}>
 *           <ModuleCard
 *             module={module}
 *             onClick={() => navigate(module.basePath)}
 *           />
 *         </Grid>
 *       ))}
 *     </Grid>
 *   );
 * }
 * ```
 */
export const ModuleCard = ({ module, onClick, sx, iconSize = 40, height = '100%', showDescription = true, disableHover = false, }) => {
    const theme = useTheme();
    // Get the icon component from the icon name
    const IconComponent = LucideIcons[module.icon];
    return (_jsx(Tooltip, { title: `Go to ${module.title}`, children: _jsx(Card, { onClick: onClick, sx: {
                height,
                cursor: 'pointer',
                transition: theme.transitions.create(['all'], {
                    duration: theme.transitions.duration.standard,
                }),
                border: `2px solid transparent`,
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    backgroundColor: module.color,
                },
                ...(disableHover
                    ? {}
                    : {
                        '&:hover': {
                            transform: 'translateY(-8px)',
                            boxShadow: `0 16px 32px ${alpha(module.color, 0.3)}`,
                            border: `2px solid ${module.color}`,
                        },
                    }),
                ...sx,
            }, children: _jsxs(CardContent, { sx: {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    height: '100%',
                    py: 3,
                    position: 'relative',
                }, children: [_jsx(Box, { sx: {
                            width: 64,
                            height: 64,
                            borderRadius: '12px',
                            backgroundColor: alpha(module.color, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 2,
                            color: module.color,
                        }, children: IconComponent ? _jsx(IconComponent, { size: iconSize }) : null }), _jsx(Typography, { variant: "h6", sx: {
                            fontWeight: 700,
                            marginBottom: 0.5,
                            color: theme.palette.text.primary,
                        }, children: module.title }), showDescription && (_jsx(Typography, { variant: "body2", sx: {
                            color: theme.palette.text.secondary,
                            fontSize: '0.85rem',
                        }, children: module.description }))] }) }) }));
};
export default ModuleCard;
//# sourceMappingURL=ModuleCard.js.map