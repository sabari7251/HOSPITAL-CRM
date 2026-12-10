import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import { Button } from '@xo-knee/shared';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import { Box, Typography } from '@mui/material';
import { LoginLayout } from '@xo-knee/shared';
import { useAuth } from '@xo-knee/host-config';

/**
 * SetPasswordPage — public account-activation / set-password page.
 *
 * Lands here from the emailed link: /activate?token=<raw-token>.
 * Flow: validate the token -> show password + confirm (with a live strength
 * meter and show/hide) -> on success, redirect to /login.
 *
 * The page is public but useless without a valid token: validity of the token
 * IS the "came from the email" guarantee.
 */

/** Backend API base (includes /api/v1), from env or the default auth-service. */
function getApiBase(): string {
  const configured = (import.meta as any).env?.XO_BACKEND_API_URL as string | undefined;
  const raw = configured || 'http://localhost:8080/api/v1';
  return raw.replace(/\/$/, '');
}
const API_BASE = getApiBase();

type Phase = 'validating' | 'invalid' | 'form' | 'submitting' | 'success';

/** Simple, dependency-free password strength scorer (0..4). */
function scorePassword(pwd: string): { score: number; label: string; color: 'error' | 'warning' | 'info' | 'success' } {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  // clamp to 0..4
  score = Math.min(score, 4);
  const map: Record<number, { label: string; color: 'error' | 'warning' | 'info' | 'success' }> = {
    0: { label: 'Too weak', color: 'error' },
    1: { label: 'Weak', color: 'error' },
    2: { label: 'Fair', color: 'warning' },
    3: { label: 'Good', color: 'info' },
    4: { label: 'Strong', color: 'success' },
  };
  return { score, ...map[score] };
}

const SetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [phase, setPhase] = useState<Phase>('validating');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [resendMsg, setResendMsg] = useState('');

  const strength = useMemo(() => scorePassword(password), [password]);

  // Validate the token on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setPhase('invalid');
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/auth/activation/${encodeURIComponent(token)}`);
        const body = await res.json();
        const data = body?.data || {};
        if (cancelled) return;
        if (data.valid) {
          setMaskedEmail(data.email || '');
          setDisplayName(data.displayName || '');
          setPhase('form');
        } else {
          setPhase('invalid');
        }
      } catch {
        if (!cancelled) setPhase('invalid');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const canSubmit =
    phase === 'form' &&
    password.length >= 8 &&
    password === confirm &&
    strength.score >= 2;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirm) {
        setError('Passwords do not match.');
        return;
      }
      setPhase('submitting');
      try {
        const res = await fetch(`${API_BASE}/auth/activation/${encodeURIComponent(token)}/set-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.message || 'Could not set your password. The link may have expired.');
        }
        setPhase('success');
        // Clear any existing browser session first. The activation link may be
        // opened in a browser where an admin is already logged in (cookies are
        // shared across tabs) — without this, the "/login" redirect would bounce
        // into that admin's app. Logging out guarantees the newly-activated user
        // lands on a clean sign-in screen. Best-effort; we still redirect.
        try {
          await logout();
        } catch {
          /* ignore — proceed to login regardless */
        }
        // Brief confirmation, then send them to login. Hard navigation ensures
        // the app re-reads the (now cleared) session and shows the login form.
        setTimeout(() => {
          window.location.assign('/login');
        }, 2000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
        setPhase('form');
      }
    },
    [password, confirm, token, logout],
  );

  const handleResend = useCallback(async () => {
    setResendMsg('');
    // We don't know the email on an invalid token; guide the user to contact
    // their admin. (Resend-by-email is available, but requires the email.)
    setResendMsg('Please contact your administrator to receive a new activation link.');
  }, []);

  // ---- render ----

  const renderBody = () => {
    if (phase === 'validating') {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4, gap: 2 }}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">
            Verifying your activation link…
          </Typography>
        </Box>
      );
    }

    if (phase === 'invalid') {
      return (
        <Stack spacing={2}>
          <Alert severity="error">
            This activation link is invalid or has expired. Activation links are valid for a
            limited time and can only be used once.
          </Alert>
          {resendMsg && <Alert severity="info">{resendMsg}</Alert>}
          <Button variant="outlined" onClick={handleResend}>
            Need a new link?
          </Button>
          <Button variant="text" onClick={() => navigate('/login', { replace: true })}>
            Back to sign in
          </Button>
        </Stack>
      );
    }

    if (phase === 'success') {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4, gap: 2 }}>
          <CheckCircleOutline color="success" sx={{ fontSize: 56 }} />
          <Typography variant="h6">Your account is activated</Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Your password has been set. Redirecting you to sign in…
          </Typography>
          <CircularProgress size={20} />
        </Box>
      );
    }

    // form / submitting
    const submitting = phase === 'submitting';
    return (
      <form onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Welcome{displayName ? `, ${displayName}` : ''}. Set a password to activate your
              account{maskedEmail ? ` (${maskedEmail})` : ''}.
            </Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="New password"
            type={showPwd ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            autoFocus
            autoComplete="new-password"
            disabled={submitting}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPwd((s) => !s)} edge="end" tabIndex={-1}>
                    {showPwd ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Strength meter */}
          {password.length > 0 && (
            <Box>
              <LinearProgress
                variant="determinate"
                value={(strength.score / 4) * 100}
                color={strength.color}
                sx={{ height: 6, borderRadius: 3 }}
              />
              <Typography variant="caption" color={`${strength.color}.main`} sx={{ mt: 0.5, display: 'block' }}>
                Password strength: {strength.label}
              </Typography>
            </Box>
          )}

          <TextField
            label="Confirm password"
            type={showConfirm ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            fullWidth
            autoComplete="new-password"
            disabled={submitting}
            error={confirm.length > 0 && confirm !== password}
            helperText={confirm.length > 0 && confirm !== password ? 'Passwords do not match' : ' '}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowConfirm((s) => !s)} edge="end" tabIndex={-1}>
                    {showConfirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Typography variant="caption" color="text.secondary">
            Use at least 8 characters. For a strong password, mix upper and lower case letters,
            numbers, and a symbol.
          </Typography>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={!canSubmit || submitting}
            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {submitting ? 'Setting password…' : 'Set password & activate'}
          </Button>
        </Stack>
      </form>
    );
  };

  return (
    <LoginLayout title="Activate your account" subtitle="Set your password to get started">
      {renderBody()}
    </LoginLayout>
  );
};

export default SetPasswordPage;
