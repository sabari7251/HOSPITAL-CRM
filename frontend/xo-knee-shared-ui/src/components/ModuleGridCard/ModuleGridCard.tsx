/**
 * Module Grid Card Component
 * 
 * Healthcare ERP module launcher card with:
 * - Soft pastel icon containers (color-coded by module)
 * - Module title and description
 * - Arrow icon for interaction cue
 * - Hover animations (lift effect)
 * - Responsive sizing
 * - Lucide icons throughout
 */

import {
  Box,
  Card,
  CardContent,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Beaker,
  BookOpen,
  Briefcase,
  Crown,
  DollarSign,
  Image,
  MessageSquare,
  Package,
  Phone,
  Settings,
  Stethoscope,
  Truck,
  UsersRound,
  Wrench,
} from 'lucide-react';
import React from 'react';

export interface ModuleGridCardData {
  /**
   * Unique module identifier
   */
  id: string;

  /**
   * Module code (e.g., 'HIS', 'OPD', 'PACS')
   */
  code: string;

  /**
   * Module title
   */
  title: string;

  /**
   * Module description
   */
  description: string;

  /**
   * Lucide icon name (e.g., 'Users', 'Stethoscope')
   */
  iconName: string;

  /**
   * Icon background color (pastel)
   */
  iconBg: string;

  /**
   * Icon color
   */
  iconColor: string;

  /**
   * Category icon name (e.g., 'Stethoscope', 'DollarSign')
   */
  categoryIconName?: string;

  /**
   * Category color
   */
  categoryColor?: string;
}

/**
 * Map icon names to actual icon components
 */
const ICON_COMPONENT_MAP = {
  Stethoscope,
  UsersRound,
  Image,
  Beaker,
  Activity,
  DollarSign,
  Briefcase,
  BookOpen,
  Crown,
  Settings,
  Truck,
  Wrench,
  Package,
  Phone,
  MessageSquare,
  BarChart3,
} as Record<string, React.ComponentType<{ size: number; strokeWidth?: number }>>;


export interface ModuleGridCardProps {
  /**
   * Module card data
   */
  module: ModuleGridCardData;

  /**
   * Callback when card is clicked
   */
  onClick?: () => void;

  /**
   * Optional custom styling
   */
  sx?: any;
}

/**
 * Module Grid Card Component
 * 
 * Displays a single module in the healthcare ERP dashboard grid.
 * Features soft pastel icon containers, smooth hover animations, and responsive design.
 */
export const ModuleGridCard = React.forwardRef<HTMLDivElement, ModuleGridCardProps>(
  ({ module, onClick, sx }, ref) => {
    const theme = useTheme();

    return (
      <Card
        ref={ref}
        onClick={onClick}
        sx={{
          height: '230px',
          cursor: 'pointer',
          transition: theme.transitions.create(['all'], {
            duration: 180,
            easing: 'ease',
          }),
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: '14px',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(16, 24, 40, 0.04)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 16px rgba(16, 24, 40, 0.08)',
            borderColor: theme.palette.primary.main,
          },
          ...sx,
        }}
      >
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            p: 3,
            position: 'relative',
          }}
        >
          {/* Top Row: Icon + Arrow */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              mb: 2,
            }}
          >
            {/* Icon Container */}
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '14px',
                backgroundColor: module.iconBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: module.iconColor,
                flexShrink: 0,
              }}
            >
              {(() => {
                const IconComponent = ICON_COMPONENT_MAP[module.iconName];
                return IconComponent ? <IconComponent size={26} strokeWidth={1.8} /> : null;
              })()}
            </Box>

            {/* Arrow Icon */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.palette.text.secondary,
                transition: theme.transitions.create('transform', {
                  duration: 180,
                }),
                group: 'hover',
              }}
            >
              <ArrowRight size={20} strokeWidth={1.8} />
            </Box>
          </Box>

          {/* Title */}
          <Typography
            variant="h6"
            sx={{
              fontSize: '18px',
              fontWeight: 700,
              color: theme.palette.text.primary,
              mb: 1,
              lineHeight: 1.3,
            }}
          >
            {module.title}
          </Typography>

          {/* Description */}
          <Typography
            variant="body2"
            sx={{
              fontSize: '14px',
              fontWeight: 400,
              color: theme.palette.text.secondary,
              lineHeight: 1.5,
              flex: 1,
            }}
          >
            {module.description}
          </Typography>
        </CardContent>
      </Card>
    );
  }
);

ModuleGridCard.displayName = 'ModuleGridCard';

export default ModuleGridCard;
