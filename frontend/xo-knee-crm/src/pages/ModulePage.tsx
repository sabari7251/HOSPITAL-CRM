import { Box, Typography, Paper, Breadcrumbs, Link, Grid } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowBack as BackIcon } from '@mui/icons-material';
import * as MuiIcons from '@mui/icons-material';
import { getModuleById } from '../config/modules';

/**
 * Generic Module Page
 * 
 * Displays empty page for any module
 * Used for all 24 MFE modules
 */

export function ModulePage() {
  const navigate = useNavigate();
  const { moduleId } = useParams<{ moduleId: string }>();

  const module = moduleId ? getModuleById(moduleId) : null;

  if (!module) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" color="error">
          Module not found
        </Typography>
      </Box>
    );
  }

  // Get icon component from MUI Icons
  const IconComponent = (MuiIcons as any)[module.icon] || MuiIcons.Extension;

  return (
    <Box sx={{ p: 3 }}>
      {/* Breadcrumb Navigation */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          component="button"
          variant="body2"
          onClick={() => navigate('/crm/dashboard')}
          sx={{ cursor: 'pointer' }}
        >
          Dashboard
        </Link>
        <Typography color="textPrimary">{module.name}</Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box
        sx={{
          mb: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          pb: 3,
          borderBottom: '2px solid #f0f0f0',
        }}
      >
        <Box
          sx={{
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
        <div>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: module.color,
            }}
          >
            {module.name}
          </Typography>
          <Typography variant="subtitle1" color="textSecondary">
            {module.title}
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {module.description}
          </Typography>
        </div>
      </Box>

      {/* Category & Path Info */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Paper sx={{ px: 2, py: 1, backgroundColor: `${module.color}15` }}>
          <Typography
            variant="caption"
            sx={{
              color: module.color,
              fontWeight: 600,
            }}
          >
            Category: {module.category}
          </Typography>
        </Paper>
        <Paper sx={{ px: 2, py: 1, backgroundColor: '#f5f5f5' }}>
          <Typography variant="caption" sx={{ color: '#666' }}>
            Module ID: {module.id}
          </Typography>
        </Paper>
      </Box>

      {/* Main Content Area */}
      <Paper sx={{ p: 4, minHeight: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <Box
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 2,
            backgroundColor: `${module.color}10`,
          }}
        >
          <IconComponent
            sx={{
              fontSize: 80,
              color: module.color,
              opacity: 0.5,
            }}
          />
        </Box>

        <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
          {module.name} Module
        </Typography>

        <Typography variant="body1" color="textSecondary" sx={{ mb: 3, maxWidth: 400 }}>
          {module.description}
        </Typography>

        <Typography variant="body2" color="textSecondary" sx={{ mb: 4, fontStyle: 'italic' }}>
          This page is ready for implementation. Content and features will be added soon.
        </Typography>

        {/* Features Coming Soon */}
        <Paper sx={{ p: 3, width: '100%', maxWidth: 500, backgroundColor: '#f9f9f9', mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
            Planned Features:
          </Typography>
          <ul style={{ textAlign: 'left', color: '#666', lineHeight: 1.8 }}>
            <li>Dashboard & overview</li>
            <li>Data management & operations</li>
            <li>Search & filtering</li>
            <li>Reports & analytics</li>
            <li>Settings & configuration</li>
            <li>User management & permissions</li>
          </ul>
        </Paper>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<BackIcon />}
            onClick={() => navigate('/crm/dashboard')}
          >
            Back to Dashboard
          </Button>
          <Button
            variant="contained"
            sx={{ backgroundColor: module.color }}
          >
            Coming Soon
          </Button>
        </Box>
      </Paper>

      {/* Information Section */}
      <Paper sx={{ p: 3, mt: 3, backgroundColor: '#f5f5f5' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
          Module Information
        </Typography>
        <Grid container spacing={2}>
          <Grid xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              <strong>Module Type:</strong> Micro Frontend (MFE)
            </Typography>
          </Grid>
          <Grid xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              <strong>Status:</strong> Under Development
            </Typography>
          </Grid>
          <Grid xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              <strong>Module ID:</strong> {module.id}
            </Typography>
          </Grid>
          <Grid xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              <strong>Category:</strong> {module.category}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}

export default ModulePage;
