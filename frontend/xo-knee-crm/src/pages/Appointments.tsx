import React, { useState, useEffect } from 'react';
import { Container, Paper, Box, Dialog, TextField, FormControl, InputLabel, Select, MenuItem, Typography, Grid, Card, CardContent, Chip, IconButton, CircularProgress, Alert, Snackbar } from '@mui/material';
import { Button, StatusBadge } from '@xo-knee/shared';
import { Calendar, Clock as ClockIcon, Plus, Edit, Delete, Eye, AlertCircle, CheckCircle, User, MapPin } from 'lucide-react';
import { appointmentsApi } from '../api/appointmentsApi';
import { contactsApi } from '../api/contactsApi';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

interface Appointment {
  id: string;
  lead: {
    id: string;
    firstName: string;
    lastName: string;
  };
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  serviceType: string;
  roomNumber: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  confirmationStatus: string;
}

interface PageResponse {
  content: Appointment[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

const Appointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [openDialog, setOpenDialog] = useState(false);
  const [viewType, setViewType] = useState<'calendar' | 'list'>('list');
  const [submitting, setSubmitting] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  
  const [newAppointment, setNewAppointment] = useState<Partial<Appointment>>({
    serviceType: 'Consultation',
    status: 'SCHEDULED',
    confirmationStatus: 'PENDING'
  });

  // Fetch appointments on mount
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError(null);

        const [apptRes, contactsRes] = await Promise.allSettled([
          appointmentsApi.getAll(0, 100),
          contactsApi.list({ page: 0, size: 100 }),
        ]);

        if (apptRes.status === 'fulfilled') {
          const response = apptRes.value as PageResponse;
          setAppointments(response.content || []);
        } else {
          setError(
            apptRes.reason instanceof Error
              ? apptRes.reason.message
              : 'Failed to load appointments'
          );
        }

        if (contactsRes.status === 'fulfilled') {
          const contactsPage = contactsRes.value as any;
          setLeads(contactsPage.content || []);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewAppointment({
      serviceType: 'Consultation',
      status: 'SCHEDULED',
      confirmationStatus: 'PENDING'
    });
  };

  const handleAddAppointment = async () => {
    try {
      setSubmitting(true);
      setError(null);
      
      if (!newAppointment.lead || !newAppointment.appointmentDate || !newAppointment.appointmentTime) {
        setError('Please fill all required fields');
        setSubmitting(false);
        return;
      }
      
      await appointmentsApi.create({
        lead: newAppointment.lead,
        doctorId: newAppointment.doctorId,
        appointmentDate: newAppointment.appointmentDate,
        appointmentTime: newAppointment.appointmentTime,
        serviceType: newAppointment.serviceType,
        roomNumber: newAppointment.roomNumber,
        status: 'SCHEDULED',
        confirmationStatus: 'PENDING'
      });
      
      setSuccess('Appointment scheduled successfully!');
      handleCloseDialog();
      
      // Refresh appointments
      const response = (await appointmentsApi.getAll(0, 100)) as PageResponse;
      setAppointments(response.content || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to schedule appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAppointment = async (id: string) => {
    try {
      setError(null);
      await appointmentsApi.confirm(id);
      setSuccess('Appointment confirmed!');
      
      // Refresh
      const response = (await appointmentsApi.getAll(0, 100)) as PageResponse;
      setAppointments(response.content || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm appointment');
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    
    try {
      setError(null);
      await appointmentsApi.cancel(id, 'Cancelled by user');
      setSuccess('Appointment cancelled');
      
      // Refresh
      const response = (await appointmentsApi.getAll(0, 100)) as PageResponse;
      setAppointments(response.content || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel appointment');
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;
    
    try {
      setError(null);
      await appointmentsApi.delete(id);
      setSuccess('Appointment deleted');
      
      // Refresh
      const response = (await appointmentsApi.getAll(0, 100)) as PageResponse;
      setAppointments(response.content || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete appointment');
    }
  };

  const getStatusColor = (status: Appointment['status']): 'success' | 'info' | 'warning' | 'error' => {
    const colors: Record<Appointment['status'], 'success' | 'info' | 'warning' | 'error'> = {
      'CONFIRMED': 'success',
      'SCHEDULED': 'info',
      'COMPLETED': 'success',
      'CANCELLED': 'error',
      'NO_SHOW': 'error'
    };
    return colors[status];
  };

  const calendarEvents = appointments.map(apt => ({
    id: apt.id,
    title: `${apt.lead?.firstName} ${apt.lead?.lastName} - ${apt.serviceType}`,
    date: apt.appointmentDate,
    extendedProps: {
      doctor: apt.doctorId,
      room: apt.roomNumber,
      time: apt.appointmentTime,
      status: apt.status
    }
  }));

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Error/Success Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} icon={<AlertCircle size={20} />} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Snackbar
          open={!!success}
          autoHideDuration={4000}
          onClose={() => setSuccess(null)}
          message={success}
        />
      )}

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Appointments Management
          </Typography>
          <Typography color="textSecondary">
            Schedule and manage patient appointments
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant={viewType === 'calendar' ? 'contained' : 'outlined'}
            onClick={() => setViewType('calendar')}
            startIcon={<Calendar size={20} />}
          >
            Calendar
          </Button>
          <Button
            variant={viewType === 'list' ? 'contained' : 'outlined'}
            onClick={() => setViewType('list')}
          >
            List
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={20} />}
            onClick={handleOpenDialog}
          >
            New Appointment
          </Button>
        </Box>
      </Box>

      {/* Calendar View */}
      {viewType === 'calendar' && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ '& .fc': { fontFamily: 'inherit' } }}>
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek'
              }}
              events={calendarEvents}
              height="auto"
            />
          </Box>
        </Paper>
      )}

      {/* List View */}
      {viewType === 'list' && (
        <Box>
          {loading ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>Loading appointments...</Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {/* Upcoming Appointments */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                  Upcoming Appointments
                </Typography>
                <Grid container spacing={2}>
                  {appointments
                    .filter(apt => ['SCHEDULED', 'CONFIRMED'].includes(apt.status))
                    .map(apt => (
                      <Grid item xs={12} md={6} lg={4} key={apt.id}>
                        <Card sx={{ position: 'relative' }}>
                          <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                              <Box>
                                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                  {apt.lead?.firstName} {apt.lead?.lastName}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  {apt.serviceType}
                                </Typography>
                              </Box>
                              <Chip
                                label={apt.status}
                                color={apt.status === 'CONFIRMED' ? 'success' : 'info'}
                                size="small"
                              />
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Calendar size={16} />
                                <Typography variant="body2">{apt.appointmentDate}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ClockIcon size={16} />
                                <Typography variant="body2">{apt.appointmentTime}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <User size={16} />
                                <Typography variant="body2">{apt.doctorId}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <MapPin size={16} />
                                <Typography variant="body2">Room {apt.roomNumber}</Typography>
                              </Box>
                            </Box>

                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', pt: 2, borderTop: '1px solid #eee' }}>
                              {apt.status === 'SCHEDULED' && (
                                <Button
                                  size="small"
                                  variant="contained"
                                  onClick={() => handleConfirmAppointment(apt.id)}
                                  startIcon={<CheckCircle size={16} />}
                                >
                                  Confirm
                                </Button>
                              )}
                              <IconButton 
                                size="small" 
                                title="Cancel"
                                onClick={() => handleCancelAppointment(apt.id)}
                              >
                                <Delete size={18} />
                              </IconButton>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                </Grid>
              </Grid>

              {/* Completed Appointments */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                  Completed Appointments
                </Typography>
                <Grid container spacing={2}>
                  {appointments
                    .filter(apt => apt.status === 'COMPLETED')
                    .map(apt => (
                      <Grid item xs={12} md={6} lg={4} key={apt.id}>
                        <Card sx={{ opacity: 0.8 }}>
                          <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                  {apt.lead?.firstName} {apt.lead?.lastName}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {apt.serviceType}
                                </Typography>
                              </Box>
                              <Chip label="Completed" color="success" size="small" />
                            </Box>
                            <Typography variant="caption">{apt.appointmentDate} at {apt.appointmentTime}</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                </Grid>
              </Grid>
            </Grid>
          )}
        </Box>
      )}

      {/* Add Appointment Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
            Schedule New Appointment
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth disabled={submitting || leads.length === 0}>
                  <InputLabel>Patient</InputLabel>
                  <Select
                    value={newAppointment.lead?.id || ''}
                    onChange={(e) => {
                      const lead = leads.find(l => l.id === e.target.value);
                      setNewAppointment({ ...newAppointment, lead });
                    }}
                    label="Patient"
                  >
                    {leads.map(lead => (
                      <MenuItem key={lead.id} value={lead.id}>
                        {lead.firstName} {lead.lastName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Doctor ID"
                  value={newAppointment.doctorId || ''}
                  onChange={(e) => setNewAppointment({ ...newAppointment, doctorId: e.target.value })}
                  disabled={submitting}
                  placeholder="e.g., dr-001"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date"
                  type="date"
                  value={newAppointment.appointmentDate || ''}
                  onChange={(e) => setNewAppointment({ ...newAppointment, appointmentDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  disabled={submitting}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Time"
                  type="time"
                  value={newAppointment.appointmentTime || ''}
                  onChange={(e) => setNewAppointment({ ...newAppointment, appointmentTime: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  disabled={submitting}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth disabled={submitting}>
                  <InputLabel>Service Type</InputLabel>
                  <Select
                    value={newAppointment.serviceType || 'Consultation'}
                    onChange={(e) => setNewAppointment({ ...newAppointment, serviceType: e.target.value })}
                    label="Service Type"
                  >
                    <MenuItem value="Consultation">Consultation</MenuItem>
                    <MenuItem value="Follow-up">Follow-up</MenuItem>
                    <MenuItem value="Diagnostic">Diagnostic</MenuItem>
                    <MenuItem value="Surgery">Surgery</MenuItem>
                    <MenuItem value="Physiotherapy">Physiotherapy</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Room Number"
                  value={newAppointment.roomNumber || ''}
                  onChange={(e) => setNewAppointment({ ...newAppointment, roomNumber: e.target.value })}
                  disabled={submitting}
                  placeholder="e.g., A-201"
                />
              </Grid>
            </Grid>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
              <Button variant="outlined" onClick={handleCloseDialog} disabled={submitting}>
                Cancel
              </Button>
              <Button 
                variant="contained" 
                onClick={handleAddAppointment}
                disabled={submitting || !newAppointment.lead || !newAppointment.appointmentDate}
              >
                {submitting ? <CircularProgress size={24} /> : 'Schedule'}
              </Button>
            </Box>
          </Box>
        </Box>
      </Dialog>
    </Container>
  );
};

export default Appointments;
