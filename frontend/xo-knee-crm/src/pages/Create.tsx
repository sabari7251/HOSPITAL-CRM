import { Box, Typography, Paper, Breadcrumbs, Link } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { useNavigate } from 'react-router-dom';
import { Add as AddIcon, ArrowBack as BackIcon } from '@mui/icons-material';

/**
 * Create Page
 * 
 * Form for creating new CRM records
 * Includes validation and submission handling
 */
export function Create() {
  const navigate = useNavigate();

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
        <Link
          component="button"
          variant="body2"
          onClick={() => navigate('/crm/list')}
          sx={{ cursor: 'pointer' }}
        >
          List
        </Link>
        <Typography color="textPrimary">Create New</Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <AddIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        <div>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Create New Record
          </Typography>
          <Typography variant="subtitle1" color="textSecondary">
            Add a new entry to the CRM system
          </Typography>
        </div>
      </Box>

      {/* Content Area */}
      <Paper sx={{ p: 4 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
          New Record Form
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Create form with the following features:
        </Typography>
        <ul style={{ color: '#666' }}>
          <li>Input fields for record data</li>
          <li>Form validation</li>
          <li>Required field indicators</li>
          <li>Error messages</li>
          <li>Auto-save draft</li>
          <li>Submit button</li>
          <li>Cancel/Back button</li>
        </ul>

        {/* Action Buttons */}
        <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
          >
            Create Record
          </Button>
          <Button
            variant="outlined"
            startIcon={<BackIcon />}
            onClick={() => navigate('/crm/list')}
          >
            Cancel
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default Create;
