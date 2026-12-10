import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import { Button } from '@xo-knee/shared';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { Box, Typography } from '@mui/material';
import { LoginLayout } from '@xo-knee/shared';
import { useAuth } from '@xo-knee/host-config';

/**
 * LoginPage — email + password only.
 *
 * Fully backend-authenticated: whatever credentials you enter are verified
 * against the auth-service. There are no hardcoded demo users, so the login
 * flow can never drift from the real database. Any account created through the
 * UI can sign in here.
 */
const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    try {
      setError('');
      await login(email.trim(), password);
      // Navigate to root; the "/" route redirects to the concrete org-aware
      // landing route using the freshly-updated auth user.
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    }
  };

  return (
    <LoginLayout title="XO Knee OS" subtitle="Healthcare Enterprise Portal">
      <Box component="form" onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}

          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Sign in with your email and password.
          </Typography>

          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            autoFocus
            autoComplete="username"
            required
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            autoComplete="current-password"
            required
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {isLoading ? 'Signing in…' : 'Sign In'}
          </Button>
        </Stack>
      </Box>
    </LoginLayout>
  );
};

export default LoginPage;
