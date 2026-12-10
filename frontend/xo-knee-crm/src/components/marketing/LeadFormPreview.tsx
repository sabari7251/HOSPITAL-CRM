import React from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

export interface LeadFormPreviewProps {
  provider: 'GOOGLE' | 'META';
  formName?: string;
  businessName?: string;
  headline?: string;
  description?: string;
  ctaLabel?: string;
  privacyPolicyUrl?: string;
  questions?: { type: string; label?: string }[];
}

const DEFAULT_QUESTIONS = [
  { type: 'FULL_NAME', label: 'Full Name' },
  { type: 'PHONE', label: 'Phone Number' },
  { type: 'EMAIL', label: 'Email Address' },
];

function formatQuestionLabel(q: { type: string; label?: string }): string {
  if (q.label?.trim()) return q.label.trim();
  return q.type
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const LeadFormPreview: React.FC<LeadFormPreviewProps> = ({
  provider,
  formName,
  businessName = 'Hospital CRM Clinic',
  headline = 'Book Your Consultation Today',
  description = 'Share your details and our care coordinator will call you back shortly.',
  ctaLabel = 'Submit Request',
  privacyPolicyUrl = 'https://example.com/privacy',
  questions,
}) => {
  const theme = useTheme();
  const displayQuestions = questions && questions.length > 0 ? questions : DEFAULT_QUESTIONS;
  const accentColor = provider === 'GOOGLE' ? '#1a73e8' : '#0866ff';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: theme.typography.fontFamily,
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <SmartphoneIcon fontSize="small" color="action" />
        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
          {provider === 'GOOGLE' ? 'Google Lead Form' : 'Meta Instant Form'} Mobile Preview
        </Typography>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          width: 310,
          borderRadius: 4,
          border: `6px solid ${theme.palette.grey[900]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: '0 10px 28px rgba(15, 23, 42, 0.14)',
        }}
      >
        <Box sx={{ bgcolor: accentColor, color: '#fff', px: 2, py: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
            <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 600 }}>
              {businessName}
            </Typography>
            <Chip
              label={provider}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.625rem',
                fontWeight: 700,
                bgcolor: 'rgba(255,255,255,0.2)',
                color: '#fff',
              }}
            />
          </Stack>
          <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.25 }}>
            {headline || formName || 'Lead Enquiry Form'}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', mt: 0.75, opacity: 0.92, lineHeight: 1.4 }}>
            {description}
          </Typography>
        </Box>

        <Box sx={{ p: 2 }}>
          <Stack spacing={1.25}>
            {displayQuestions.map((q, idx) => (
              <TextField
                key={`${q.type}-${idx}`}
                size="small"
                fullWidth
                disabled
                label={formatQuestionLabel(q)}
                placeholder={`Enter ${formatQuestionLabel(q).toLowerCase()}`}
                sx={{
                  '& .MuiInputBase-root': { fontSize: '0.8rem', bgcolor: theme.palette.grey[50] },
                }}
              />
            ))}
          </Stack>

          <Divider sx={{ my: 1.75 }} />

          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
            <VerifiedUserOutlinedIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" noWrap>
              Privacy: {privacyPolicyUrl}
            </Typography>
          </Stack>

          <Button
            fullWidth
            variant="contained"
            size="small"
            sx={{
              bgcolor: accentColor,
              '&:hover': { bgcolor: accentColor },
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              py: 0.9,
            }}
          >
            {ctaLabel}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};
