import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material';
import { CalendarClock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { leadsApi, type Lead } from '../../api/leadsApi';

export const TomorrowAppointmentBanner: React.FC = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Lead[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    leadsApi
      .listTomorrowAppointments()
      .then(setAppointments)
      .catch(() => {
        /* ignore reminder load errors */
      });
  }, []);

  if (dismissed || appointments.length === 0) return null;

  return (
    <Box sx={{ px: 3, pt: 2 }}>
      <Alert
        severity="warning"
        icon={<CalendarClock size={20} />}
        onClose={() => setDismissed(true)}
        sx={{ alignItems: 'center' }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
          <Typography variant="body2" fontWeight={700}>
            Reminder: {appointments.length} Patient Appointment{appointments.length > 1 ? 's' : ''} Scheduled for Tomorrow ({appointments[0].appointmentDate}):
          </Typography>
          {appointments.map((lead) => (
            <Chip
              key={lead.id}
              size="small"
              color="warning"
              variant="outlined"
              label={`${lead.firstName} ${lead.lastName || ''} (${lead.mobileNumber})${lead.preferredService ? ` — ${lead.preferredService}` : ''}`}
              onClick={() => navigate(`leads/${lead.id}`)}
              sx={{ cursor: 'pointer', fontWeight: 600 }}
            />
          ))}
          <Button size="small" onClick={() => navigate('leads')} sx={{ textTransform: 'none', fontWeight: 600 }}>
            View Leads
          </Button>
        </Stack>
      </Alert>
    </Box>
  );
};
