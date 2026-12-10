/**
 * PageHeader Component
 * 
 * Advanced header with title, subtitle, breadcrumbs, back button, and action buttons
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Divider,
  IconButton,
  useTheme,
} from '@mui/material';
import { ChevronRight, ArrowLeft, MoreHorizontal } from 'lucide-react';

export interface PageHeaderProps {
  header?: React.ReactNode;
  subheader?: React.ReactNode;
  synopsis?: React.ReactNode;
  breadcrumbs?: { path?: string; disabled?: boolean; title: string; onClick?: () => void }[];
  divider?: boolean;
  backIcon?: boolean;
  onBack?: () => void;
  actionButton?: React.ReactNode;
  actionIcon?: boolean;
  onActionIcon?: () => void;
  tabs?: React.ReactNode;
  showSearch?: boolean;
  onSearch?: (query: string) => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  header,
  subheader,
  synopsis,
  breadcrumbs,
  divider = true,
  backIcon = false,
  onBack,
  actionButton,
  actionIcon = false,
  onActionIcon,
  tabs,
}) => {
  const theme = useTheme();
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        pt: { xs: 2, md: 3 },
        px: { xs: 2, md: 3 },
        pb: { xs: 2, md: 3 },
        backgroundColor: theme.palette.background.paper,
      }}
    >
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Breadcrumbs separator={<ChevronRight size={16} />}>
            {breadcrumbs.map((crumb, index) => (
              <Link
                key={index}
                component="button"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  if (crumb.disabled) return;
                  
                  if (crumb.onClick) {
                    crumb.onClick();
                  } else if (crumb.path) {
                    navigate(crumb.path);
                  }
                }}
                underline={crumb.disabled ? 'none' : 'hover'}
                sx={{
                  cursor: crumb.disabled ? 'default' : 'pointer',
                  color: crumb.disabled ? 'textSecondary' : 'primary.main',
                  fontSize: '0.875rem',
                  border: 'none',
                  background: 'none',
                  padding: 0,
                  fontFamily: 'inherit',
                  '&:hover': {
                    textDecoration: crumb.disabled ? 'none' : 'underline',
                  },
                }}
              >
                {crumb.title}
              </Link>
            ))}
          </Breadcrumbs>
        </Box>
      )}

      {/* Header Title Section */}
      {header && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: subheader || synopsis ? 1 : 0,
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
            {/* Back Button */}
            {backIcon && (
              <IconButton
                size="small"
                onClick={onBack}
                sx={{
                  width: 36,
                  height: 36,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 1,
                }}
              >
                <ArrowLeft size={18} />
              </IconButton>
            )}

            {/* Title */}
            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {typeof header === 'string' ? header : header}
            </Typography>
          </Box>

          {/* Action Section */}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {actionButton && actionButton}
            {actionIcon && (
              <IconButton
                size="small"
                onClick={onActionIcon}
                sx={{
                  width: 36,
                  height: 36,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 1,
                }}
              >
                <MoreHorizontal size={18} />
              </IconButton>
            )}
          </Box>
        </Box>
      )}

      {/* Subheader */}
      {subheader && (
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{
            mb: synopsis ? 1 : 0,
          }}
        >
          {subheader}
        </Typography>
      )}

      {/* Synopsis */}
      {synopsis && (
        <Typography variant="body2" color="textSecondary">
          {synopsis}
        </Typography>
      )}

      {/* Tabs */}
      {tabs && (
        <Box sx={{ mt: 2 }}>
          {tabs}
        </Box>
      )}

      {/* Divider */}
      {divider && <Divider sx={{ mt: 2 }} />}
    </Box>
  );
};

export default PageHeader;
