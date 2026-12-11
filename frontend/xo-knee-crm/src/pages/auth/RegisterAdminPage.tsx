import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { ArrowLeft, ShieldPlus } from 'lucide-react';
import { useCrmAuth } from '../../context/CrmAuthContext';

interface RegisterAdminPageProps {
  onBackToLogin: () => void;
}

export const RegisterAdminPage: React.FC<RegisterAdminPageProps> = ({ onBackToLogin }) => {
  const theme = useTheme();
  const { registerAdmin } = useCrmAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || password.length < 6) return;
    setBusy(true);
    setError(null);
    try {
      await registerAdmin({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin registration failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        bgcolor: theme.palette.background.default,
        fontFamily: theme.typography.fontFamily,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 440, borderRadius: 3, boxShadow: '0 12px 32px rgba(15,23,42,0.08)' }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={2.25} component="form" onSubmit={handleSubmit}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: theme.palette.primary.main,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShieldPlus size={20} />
              </Box>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Admin Registration
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Only Admins can register here. Other roles are created by Admin after sign-in.
                </Typography>
              </Box>
            </Stack>

            {error && (
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <TextField
              size="small"
              fullWidth
              label="Full Name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <TextField
              size="small"
              fullWidth
              type="email"
              label="Admin Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <TextField
              size="small"
              fullWidth
              label="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <TextField
              size="small"
              fullWidth
              type="password"
              label="Password (min 6 characters) *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={busy || !fullName.trim() || !email.trim() || password.length < 6}
              startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <ShieldPlus size={16} />}
              sx={{ py: 1.1, fontWeight: 600, textTransform: 'none' }}
            >
              {busy ? 'Creating Admin...' : 'Create Admin Account'}
            </Button>

            <Button
              variant="text"
              fullWidth
              startIcon={<ArrowLeft size={15} />}
              onClick={onBackToLogin}
              sx={{ textTransform: 'none' }}
            >
              Back to Sign In
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
