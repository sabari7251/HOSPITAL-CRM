import React, { useEffect, useState } from 'react';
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
import { Lock, LogIn, ShieldPlus } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useCrmAuth } from '../../context/CrmAuthContext';

interface LoginPageProps {
  onSwitchToRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToRegister }) => {
  const theme = useTheme();
  const { login } = useCrmAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminExists, setAdminExists] = useState<boolean | null>(null);

  useEffect(() => {
    authApi
      .adminExists()
      .then((res) => setAdminExists(res.exists))
      .catch(() => setAdminExists(true));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setBusy(true);
    setError(null);
    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password');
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
      <Card sx={{ width: '100%', maxWidth: 420, borderRadius: 3, boxShadow: '0 12px 32px rgba(15,23,42,0.08)' }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={2.5} component="form" onSubmit={handleSubmit}>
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
                <Lock size={20} />
              </Box>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Hospital CRM Sign In
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Sign in with your Admin, Manager, Service Desk, or Content Manager account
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
              type="email"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />

            <TextField
              size="small"
              fullWidth
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={busy || !email.trim() || !password}
              startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <LogIn size={16} />}
              sx={{ py: 1.1, fontWeight: 600, textTransform: 'none' }}
            >
              {busy ? 'Signing in...' : 'Sign In'}
            </Button>

            {adminExists === false && (
              <Button
                variant="outlined"
                fullWidth
                startIcon={<ShieldPlus size={16} />}
                onClick={onSwitchToRegister}
                sx={{ textTransform: 'none' }}
              >
                Register First Admin Account
              </Button>
            )}

            <Typography variant="caption" color="text.secondary" textAlign="center">
              Staff accounts (Manager, Service Desk, Content Manager) are created by an Admin inside the Admin module.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
