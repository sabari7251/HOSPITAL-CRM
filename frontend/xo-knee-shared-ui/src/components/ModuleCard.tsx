/**
 * Module Card Component
 * Displays a single module tile with icon, title, and description
 * Reusable across the application for module discovery and navigation
 * 
 * @example
 * ```tsx
 * <ModuleCard
 *   module={moduleInfo}
 *   onClick={() => navigate(moduleInfo.basePath)}
 * />
 * ```
 */

import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  useTheme,
  Tooltip,
  alpha,
} from '@mui/material';
import * as LucideIcons from 'lucide-react';
import type { ModuleInfo } from '../types/module.types';

export interface ModuleCardProps {
  /**
   * Module configuration object
   */
  module: ModuleInfo;

  /**
   * Callback when card is clicked
   */
  onClick: () => void;

  /**
   * Optional custom styling for the card
   */
  sx?: any;

  /**
   * Optional icon size override (default: 40)
   */
  iconSize?: number;

  /**
   * Optional card height override
   */
  height?: string | number;

  /**
   * Optional - show/hide description
   */
  showDescription?: boolean;

  /**
   * Optional custom hover effect
   */
  disableHover?: boolean;
}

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
export const ModuleCard: React.FC<ModuleCardProps> = ({
  module,
  onClick,
  sx,
  iconSize = 40,
  height = '100%',
  showDescription = true,
  disableHover = false,
}) => {
  const theme = useTheme();

  // Get the icon component from the icon name
  const IconComponent = LucideIcons[module.icon as keyof typeof LucideIcons] as
    | React.ComponentType<{ size: number }>
    | undefined;

  return (
    <Tooltip title={`Go to ${module.title}`}>
      <Card
        onClick={onClick}
        sx={{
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
        }}
      >
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            height: '100%',
            py: 3,
            position: 'relative',
          }}
        >
          {/* Icon */}
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '12px',
              backgroundColor: alpha(module.color, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 2,
              color: module.color,
            }}
          >
            {IconComponent ? <IconComponent size={iconSize} /> : null}
          </Box>

          {/* Title */}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              marginBottom: 0.5,
              color: theme.palette.text.primary,
            }}
          >
            {module.title}
          </Typography>

          {/* Description */}
          {showDescription && (
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.text.secondary,
                fontSize: '0.85rem',
              }}
            >
              {module.description}
            </Typography>
          )}
        </CardContent>
      </Card>
    </Tooltip>
  );
};

export default ModuleCard;
