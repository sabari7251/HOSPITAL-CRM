import React from 'react';
import { Paper, Box, Typography, Stack } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { useNavigate } from 'react-router-dom';
import * as MuiIcons from '@mui/icons-material';
import { ModuleConfig } from '../config/modules';

/**
 * Module Card Component
 * 
 * Reusable card for displaying MFE modules
 * Shows module icon, title, description, and action button
 */

interface ModuleCardProps {
  module: ModuleConfig;
  onNavigate?: (path: string) => void;
}

export function ModuleCard({ module, onNavigate }: ModuleCardProps) {
  const navigate = useNavigate();

  // Get icon component from MUI Icons
  const IconComponent = (MuiIcons as any)[module.icon] || MuiIcons.Extension;

  const handleClick = () => {
    if (onNavigate) {
      onNavigate(module.path);
    } else {
      navigate(module.path);
    }
  };

  return (
    <Paper
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        border: `2px solid transparent`,
        '&:hover': {
          boxShadow: 6,
          transform: 'translateY(-8px)',
          borderColor: module.color,
        },
      }}
      onClick={handleClick}
    >
      {/* Icon Section */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mb: 2,
          p: 2,
          borderRadius: 2,
          backgroundColor: `${module.color}15`,
        }}
      >
        <IconComponent
          sx={{
            fontSize: 48,
            color: module.color,
          }}
        />
      </Box>

      {/* Title Section */}
      <Typography
        variant="h6"
        sx={{
          fontWeight: 700,
          mb: 1,
          color: module.color,
        }}
      >
        {module.name}
      </Typography>

      {/* Full Title */}
      <Typography
        variant="subtitle2"
        sx={{
          fontWeight: 600,
          mb: 1,
          color: 'textPrimary',
        }}
      >
        {module.title}
      </Typography>

      {/* Description */}
      <Typography
        variant="body2"
        color="textSecondary"
        sx={{
          mb: 2,
          flexGrow: 1,
          minHeight: 40,
        }}
      >
        {module.description}
      </Typography>

      {/* Category Badge */}
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="caption"
          sx={{
            display: 'inline-block',
            px: 1.5,
            py: 0.5,
            borderRadius: 1,
            backgroundColor: `${module.color}20`,
            color: module.color,
            fontWeight: 600,
          }}
        >
          {module.category}
        </Typography>
      </Box>

      {/* Action Button */}
      <Button
        variant="contained"
        fullWidth
        onClick={handleClick}
        sx={{
          backgroundColor: module.color,
          '&:hover': {
            backgroundColor: module.color,
            opacity: 0.9,
          },
        }}
      >
        Open Module
      </Button>
    </Paper>
  );
}

export default ModuleCard;
