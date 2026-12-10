/**
 * ModuleWelcome
 *
 * Access-gated module landing. Resolves the module from the org-scoped URL
 * (/{orgCode}/xo-knee-<id>) and:
 *  - if granted -> shows a simple welcome placeholder;
 *  - otherwise  -> shows a "no access" page with a link to the Request Access
 *    page (no dialogs — everything is a full page).
 */

import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Lock } from 'lucide-react';
import { getModule } from '@xo-knee/shared';
import { moduleIdFromPathname, requestAccessRoute } from '../utils/routes';
import { useModuleAccess } from '../hooks/useModuleAccess';

const ModuleWelcome: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orgCode = '' } = useParams();
  const { hasModuleAccess } = useModuleAccess();

  const moduleId = moduleIdFromPathname(location.pathname);
  const moduleInfo = getModule(moduleId);

  const title = moduleInfo?.title || 'Module';
  const description = moduleInfo?.description || '';
  const granted = moduleId ? hasModuleAccess(moduleId) : false;

  const shell = (children: React.ReactNode) => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', p: 3 }}>
      <Paper
        elevation={0}
        sx={{ maxWidth: 520, width: '100%', textAlign: 'center', p: 5, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
      >
        {children}
      </Paper>
    </Box>
  );

  if (!granted) {
    return shell(
      <>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
            color: 'text.secondary',
          }}
        >
          <Lock size={26} />
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
          No access to {title}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
          You don't have access to this module. Request access and an
          administrator will review it.
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate(requestAccessRoute(orgCode, moduleId))}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Request Access
        </Button>
      </>
    );
  }

  return shell(
    <>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1.5 }}>
        Welcome to {title}
      </Typography>
      {description && (
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
          {description}
        </Typography>
      )}
      <Typography variant="body2" sx={{ color: 'text.disabled' }}>
        This module is set up and ready. Its features are coming soon.
      </Typography>
    </>
  );
};

export default ModuleWelcome;
