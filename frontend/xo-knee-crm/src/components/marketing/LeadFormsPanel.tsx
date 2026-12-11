import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SyncIcon from '@mui/icons-material/Sync';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  GoogleCampaign,
  GoogleLeadFormResponse,
  MetaLeadForm,
  marketingCampaignsApi,
} from '../../api/marketingCampaignsApi';
import { EmptyState, SectionCard } from '../crm';
import { LeadFormPreview, LeadFormPreviewProps } from './LeadFormPreview';

const META_QUESTION_PRESETS = [
  { type: 'FULL_NAME', label: 'Full Name' },
  { type: 'PHONE_NUMBER', label: 'Phone Number' },
  { type: 'EMAIL', label: 'Email Address' },
];

const COMMON_FIELDS: { value: string; label: string; required?: boolean }[] = [
  { value: 'FULL_NAME', label: 'Full Name' },
  { value: 'FIRST_NAME', label: 'First Name' },
  { value: 'LAST_NAME', label: 'Last Name' },
  { value: 'PHONE_NUMBER', label: 'Phone Number', required: true },
  { value: 'EMAIL', label: 'Email Address' },
  { value: 'CITY', label: 'City' },
  { value: 'POSTAL_CODE', label: 'Postal Code' },
  { value: 'STREET_ADDRESS', label: 'Street Address' },
  { value: 'COUNTRY', label: 'Country' },
];

const PROVIDER_EXTRA_FIELDS: Record<'GOOGLE' | 'META', { value: string; label: string }[]> = {
  GOOGLE: [{ value: 'REGION', label: 'State / Region' }],
  META: [{ value: 'STATE', label: 'State' }],
};

const DEFAULT_SELECTED_FIELDS = ['FULL_NAME', 'PHONE_NUMBER', 'EMAIL'];

function buildPreviewQuestions(fields: string[], customQuestions: string[]): { type: string; label?: string }[] {
  const fieldLabels = new Map([...COMMON_FIELDS, ...PROVIDER_EXTRA_FIELDS.GOOGLE, ...PROVIDER_EXTRA_FIELDS.META].map((f) => [f.value, f.label]));
  const standard = fields.map((f) => ({ type: f, label: fieldLabels.get(f) }));
  const custom = customQuestions.map((q) => ({ type: 'CUSTOM', label: q }));
  return [...standard, ...custom];
}

export const LeadFormsPanel: React.FC = () => {
  const [googleForms, setGoogleForms] = useState<GoogleLeadFormResponse[]>([]);
  const [metaForms, setMetaForms] = useState<MetaLeadForm[]>([]);
  const [googleCampaigns, setGoogleCampaigns] = useState<GoogleCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingMeta, setSyncingMeta] = useState(false);
  const [syncingGoogle, setSyncingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [previewProps, setPreviewProps] = useState<LeadFormPreviewProps | null>(null);
  const [createProvider, setCreateProvider] = useState<'GOOGLE' | 'META' | null>(null);
  const [saving, setSaving] = useState(false);

  // Meta create state
  const [metaName, setMetaName] = useState('');
  const [metaPrivacyUrl, setMetaPrivacyUrl] = useState('https://example.com/privacy');
  const [metaFollowUpUrl, setMetaFollowUpUrl] = useState('');

  // Google create state
  const [gCampaignId, setGCampaignId] = useState('');
  const [gBusinessName, setGBusinessName] = useState('');
  const [gHeadline, setGHeadline] = useState('');
  const [gDescription, setGDescription] = useState('');
  const [gPrivacyUrl, setGPrivacyUrl] = useState('https://example.com/privacy');
  const [gCtaType, setGCtaType] = useState('LEARN_MORE');

  // Shared field & custom question builder state
  const [selectedFields, setSelectedFields] = useState<string[]>(DEFAULT_SELECTED_FIELDS);
  const [customQuestions, setCustomQuestions] = useState<string[]>([]);
  const [newQuestion, setNewQuestion] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [gRes, mRes, cRes] = await Promise.allSettled([
        marketingCampaignsApi.listGoogleLeadForms(),
        marketingCampaignsApi.listMetaLeadForms(),
        marketingCampaignsApi.listGoogleCampaigns(0, 50),
      ]);
      if (gRes.status === 'fulfilled') setGoogleForms(gRes.value);
      if (mRes.status === 'fulfilled') setMetaForms(mRes.value);
      if (cRes.status === 'fulfilled') {
        const list = cRes.value.content || [];
        setGoogleCampaigns(list);
        if (!gCampaignId && list.length > 0) setGCampaignId(list[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load lead forms');
    } finally {
      setLoading(false);
    }
  }, [gCampaignId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCopy = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleSyncMeta = async () => {
    setSyncingMeta(true);
    setError(null);
    try {
      const synced = await marketingCampaignsApi.syncMetaLeadForms();
      setMetaForms(synced);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync Meta lead forms');
    } finally {
      setSyncingMeta(false);
    }
  };

  const handleSyncGoogle = async () => {
    setSyncingGoogle(true);
    setError(null);
    try {
      const synced = await marketingCampaignsApi.syncGoogleLeadForms();
      setGoogleForms(synced);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync Google lead forms');
    } finally {
      setSyncingGoogle(false);
    }
  };

  const openCreateDialog = (provider: 'GOOGLE' | 'META') => {
    setSelectedFields(DEFAULT_SELECTED_FIELDS);
    setCustomQuestions([]);
    setNewQuestion('');
    setError(null);
    setCreateProvider(provider);
  };

  const toggleField = (fieldValue: string) => {
    if (fieldValue === 'PHONE_NUMBER') return; // Required by both Google and Meta CRM sync
    setSelectedFields((prev) =>
      prev.includes(fieldValue) ? prev.filter((f) => f !== fieldValue) : [...prev, fieldValue]
    );
  };

  const handleAddCustomQuestion = () => {
    const trimmed = newQuestion.trim();
    if (!trimmed || customQuestions.length >= 5 || trimmed.length > 100) return;
    setCustomQuestions((prev) => [...prev, trimmed]);
    setNewQuestion('');
  };

  const handleCreateSubmit = async () => {
    setSaving(true);
    setError(null);
    try {
      if (createProvider === 'META') {
        await marketingCampaignsApi.createMetaLeadForm({
          name: metaName.trim(),
          privacyPolicyUrl: metaPrivacyUrl.trim(),
          followUpActionUrl: metaFollowUpUrl.trim() || undefined,
          fields: selectedFields,
          customQuestions: customQuestions.length > 0 ? customQuestions : undefined,
        });
        setMetaName('');
      } else if (createProvider === 'GOOGLE') {
        await marketingCampaignsApi.createGoogleLeadForm(gCampaignId, {
          businessName: gBusinessName.trim(),
          headline: gHeadline.trim(),
          description: gDescription.trim(),
          callToAction: gCtaType,
          callToActionDescription: 'Get in touch with us',
          privacyPolicyUrl: gPrivacyUrl.trim(),
          fields: selectedFields,
          customQuestions: customQuestions.length > 0 ? customQuestions : undefined,
          googleKey: crypto.randomUUID().replace(/-/g, ''),
        });
        setGBusinessName('');
        setGHeadline('');
        setGDescription('');
      }
      setCreateProvider(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create lead form');
    } finally {
      setSaving(false);
    }
  };

  const parseMetaQuestions = (json?: string) => {
    if (!json) return META_QUESTION_PRESETS;
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : META_QUESTION_PRESETS;
    } catch {
      return META_QUESTION_PRESETS;
    }
  };

  return (
    <Stack spacing={3}>
      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Meta Lead Forms */}
      <SectionCard
        title="Meta Instant Lead Forms"
        action={
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={syncingMeta ? <CircularProgress size={14} /> : <SyncIcon />}
              onClick={handleSyncMeta}
              disabled={syncingMeta}
            >
              Sync from Meta
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openCreateDialog('META')}
            >
              Create Meta Form
            </Button>
          </Stack>
        }
      >
        {loading ? (
          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={26} />
          </Box>
        ) : metaForms.length === 0 ? (
          <EmptyState
            title="No Meta Lead Forms yet"
            description="Create a Meta Instant Lead Form or sync existing forms from your connected Facebook Page."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Form Name</TableCell>
                <TableCell>Form ID (Meta)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {metaForms.map((f) => (
                <TableRow key={f.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{f.name}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {f.externalFormId}
                      </Typography>
                      <Tooltip title={copiedId === f.externalFormId ? 'Copied!' : 'Copy Form ID'}>
                        <IconButton size="small" onClick={() => handleCopy(f.externalFormId)}>
                          <ContentCopyIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip label={f.status || 'ACTIVE'} size="small" color="success" variant="outlined" />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      startIcon={<VisibilityOutlinedIcon />}
                      onClick={() =>
                        setPreviewProps({
                          provider: 'META',
                          formName: f.name,
                          headline: f.name,
                          privacyPolicyUrl: f.privacyPolicyUrl,
                          questions: parseMetaQuestions(f.questionsJson),
                        })
                      }
                    >
                      Preview
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      {/* Google Lead Forms */}
      <SectionCard
        title="Google Ads Lead Forms"
        action={
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<SyncIcon />}
              onClick={handleSyncGoogle}
              disabled={syncingGoogle}
            >
              {syncingGoogle ? 'Syncing...' : 'Sync from Google'}
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openCreateDialog('GOOGLE')}
              disabled={googleCampaigns.length === 0}
            >
              Create Google Form
            </Button>
          </Stack>
        }
      >
        {loading ? (
          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={26} />
          </Box>
        ) : googleForms.length === 0 ? (
          <EmptyState
            title="No Google Lead Forms yet"
            description="Create a Google Lead Form asset and link it to a Google Ads campaign."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Form Name</TableCell>
                <TableCell>Form ID</TableCell>
                <TableCell>Google Resource</TableCell>
                <TableCell>Status / Health</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {googleForms.map((f) => {
                const formId = f.googleAssetId || f.formId || f.campaignId;
                const displayName = f.headline || f.businessName || `Google Form #${formId}`;
                const health = f.webhookHealth || f.healthStatus || 'WAITING';
                return (
                  <TableRow key={formId} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {displayName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {formId}
                        </Typography>
                        <Tooltip title={copiedId === formId ? 'Copied!' : 'Copy Form ID'}>
                          <IconButton size="small" onClick={() => handleCopy(formId)}>
                            <ContentCopyIcon fontSize="inherit" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {f.googleResourceName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${f.status} (${health})`}
                        size="small"
                        color={health === 'ERROR' ? 'error' : 'primary'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() =>
                          setPreviewProps({
                            provider: 'GOOGLE',
                            formName: displayName,
                            businessName: f.businessName || 'Hospital CRM Clinic',
                            headline: f.headline || displayName,
                            description: f.description || undefined,
                            ctaLabel: f.callToAction ? f.callToAction.replace(/_/g, ' ') : undefined,
                            privacyPolicyUrl: f.privacyPolicyUrl || undefined,
                            questions: buildPreviewQuestions(
                              f.fields && f.fields.length > 0 ? f.fields : DEFAULT_SELECTED_FIELDS,
                              f.customQuestions || []
                            ),
                          })
                        }
                      >
                        Preview
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      {/* Preview Dialog */}
      <Dialog open={!!previewProps} onClose={() => setPreviewProps(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Lead Form Preview</DialogTitle>
        <DialogContent sx={{ py: 2 }}>
          {previewProps && <LeadFormPreview {...previewProps} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewProps(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Create Lead Form Dialog with Live Mobile Preview */}
      <Dialog open={!!createProvider} onClose={() => setCreateProvider(null)} maxWidth="md" fullWidth>
        <DialogTitle>
          {createProvider === 'META' ? 'Create Meta Instant Lead Form' : 'Create Google Ads Lead Form'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Stack spacing={2} sx={{ mt: 0.5 }}>
                {createProvider === 'META' ? (
                  <>
                    <TextField
                      size="small"
                      label="Form Name *"
                      value={metaName}
                      onChange={(e) => setMetaName(e.target.value)}
                      placeholder="e.g., Knee Replacement Consultation"
                    />
                    <TextField
                      size="small"
                      label="Privacy Policy URL *"
                      value={metaPrivacyUrl}
                      onChange={(e) => setMetaPrivacyUrl(e.target.value)}
                    />
                    <TextField
                      size="small"
                      label="Follow-up Website URL (Optional)"
                      value={metaFollowUpUrl}
                      onChange={(e) => setMetaFollowUpUrl(e.target.value)}
                    />
                  </>
                ) : (
                  <>
                    <TextField
                      select
                      size="small"
                      label="Link to Google Campaign *"
                      value={gCampaignId}
                      onChange={(e) => setGCampaignId(e.target.value)}
                    >
                      {googleCampaigns.map((c) => (
                        <MenuItem key={c.id} value={c.id}>
                          {c.name} ({c.status})
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      size="small"
                      label="Business Name *"
                      value={gBusinessName}
                      onChange={(e) => setGBusinessName(e.target.value)}
                    />
                    <TextField
                      size="small"
                      label="Headline *"
                      value={gHeadline}
                      onChange={(e) => setGHeadline(e.target.value)}
                    />
                    <TextField
                      size="small"
                      multiline
                      rows={2}
                      label="Description *"
                      value={gDescription}
                      onChange={(e) => setGDescription(e.target.value)}
                    />
                    <TextField
                      size="small"
                      label="Privacy Policy URL *"
                      value={gPrivacyUrl}
                      onChange={(e) => setGPrivacyUrl(e.target.value)}
                    />
                    <TextField
                      select
                      size="small"
                      label="Call to Action"
                      value={gCtaType}
                      onChange={(e) => setGCtaType(e.target.value)}
                    >
                      <MenuItem value="LEARN_MORE">Learn More</MenuItem>
                      <MenuItem value="BOOK_NOW">Book Now</MenuItem>
                      <MenuItem value="GET_QUOTE">Get Quote</MenuItem>
                      <MenuItem value="CONTACT_US">Contact Us</MenuItem>
                    </TextField>
                  </>
                )}

                {/* Form Fields & Custom Questions Builder */}
                <Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                    Form Fields (Phone Number is required for CRM sync)
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.75}>
                    {[...COMMON_FIELDS, ...(createProvider ? PROVIDER_EXTRA_FIELDS[createProvider] : [])].map((field) => {
                      const active = selectedFields.includes(field.value);
                      return (
                        <Chip
                          key={field.value}
                          label={field.required ? `${field.label} *` : field.label}
                          size="small"
                          color={active ? 'primary' : 'default'}
                          variant={active ? 'filled' : 'outlined'}
                          onClick={() => toggleField(field.value)}
                        />
                      );
                    })}
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                    Custom Questions ({customQuestions.length}/5, max 100 chars each)
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="e.g., Preferred appointment time?"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomQuestion();
                        }
                      }}
                      inputProps={{ maxLength: 100 }}
                      disabled={customQuestions.length >= 5}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleAddCustomQuestion}
                      disabled={!newQuestion.trim() || customQuestions.length >= 5}
                    >
                      Add
                    </Button>
                  </Stack>
                  {customQuestions.length > 0 && (
                    <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1 }}>
                      {customQuestions.map((q, idx) => (
                        <Chip
                          key={`${q}-${idx}`}
                          label={q}
                          size="small"
                          onDelete={() => setCustomQuestions((prev) => prev.filter((_, i) => i !== idx))}
                        />
                      ))}
                    </Stack>
                  )}
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <LeadFormPreview
                provider={createProvider || 'META'}
                formName={createProvider === 'META' ? metaName : gHeadline}
                businessName={createProvider === 'GOOGLE' ? gBusinessName || 'Hospital CRM' : 'Facebook Page'}
                headline={createProvider === 'META' ? metaName || 'Instant Lead Form' : gHeadline || 'Book Appointment'}
                description={
                  createProvider === 'GOOGLE'
                    ? gDescription || 'Share your contact details for a callback.'
                    : 'Fill out this quick form to connect with our hospital team.'
                }
                privacyPolicyUrl={createProvider === 'META' ? metaPrivacyUrl : gPrivacyUrl}
                ctaLabel={createProvider === 'GOOGLE' ? gCtaType.replace(/_/g, ' ') : 'Submit'}
                questions={buildPreviewQuestions(selectedFields, customQuestions)}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateProvider(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateSubmit}
            disabled={
              saving ||
              (createProvider === 'META' ? !metaName.trim() || !metaPrivacyUrl.trim() : !gCampaignId || !gHeadline.trim() || !gBusinessName.trim())
            }
          >
            {saving ? 'Creating...' : 'Create Lead Form'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
