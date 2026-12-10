import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Tooltip,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Button } from '@xo-knee/shared';
import { CheckCircle2 } from 'lucide-react';
import { marketingCampaignsApi, type MetaLeadForm } from '../../api/marketingCampaignsApi';
import { approvalsApi } from '../../api/approvalsApi';
import { AdImagePicker, type AdImageSelection } from './AdImagePicker';
import { LeadFormPreview } from './LeadFormPreview';

const STEPS = ['Campaign & Objective', 'Ad Set & Audience', 'Ad Creative & Lead Form'];

interface MetaWizardStepperProps {
  onSuccess: (message: string) => void;
}

export const MetaWizardStepper: React.FC<MetaWizardStepperProps> = ({ onSuccess }) => {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [campaignName, setCampaignName] = useState('');
  const [objective, setObjective] = useState('OUTCOME_LEADS');

  const [adSetName, setAdSetName] = useState('');
  const [dailyBudget, setDailyBudget] = useState('500');
  const [optimizationGoal, setOptimizationGoal] = useState('LEAD_GENERATION');
  const [countries, setCountries] = useState('IN');
  const [ageMin, setAgeMin] = useState('25');
  const [ageMax, setAgeMax] = useState('65');

  const [adName, setAdName] = useState('');
  const [headline, setHeadline] = useState('');
  const [primaryText, setPrimaryText] = useState('');
  const [imageSelection, setImageSelection] = useState<AdImageSelection>({});
  const [linkUrl, setLinkUrl] = useState('https://');
  const [cta, setCta] = useState('LEARN_MORE');
  const [leadFormId, setLeadFormId] = useState('');
  const [leadForms, setLeadForms] = useState<MetaLeadForm[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    marketingCampaignsApi
      .listMetaLeadForms()
      .then(setLeadForms)
      .catch(() => {
        /* user can enter ID or sync in Lead Forms tab */
      });
  }, []);

  const selectedForm = leadForms.find((f) => f.externalFormId === leadFormId);

  const handleLaunch = async () => {
    if (!adName.trim() || !headline.trim() || !primaryText.trim() || (!imageSelection.imageUrl && !imageSelection.imageHash)) {
      setError('Ad name, headline, primary text, and an ad image (URL or uploaded file) are required.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await approvalsApi.submitAdApproval({
        provider: 'META',
        requestType: 'META_CAMPAIGN_WITH_AD',
        campaignName: campaignName.trim(),
        groupName: adSetName.trim(),
        adName: adName.trim(),
        previewImageUrl: imageSelection.previewUrl || imageSelection.imageUrl,
        payload: {
          campaignName: campaignName.trim(),
          objective,
          adSetName: adSetName.trim(),
          dailyBudget: Number(dailyBudget || 500),
          targeting: {
            geo_locations: { countries: countries.split(',').map((c) => c.trim()).filter(Boolean) },
            age_min: Number(ageMin || 25),
            age_max: Number(ageMax || 65),
          },
          adName: adName.trim(),
          primaryText: primaryText.trim(),
          headline: headline.trim(),
          linkUrl: linkUrl.trim() && linkUrl.trim() !== 'https://' ? linkUrl.trim() : undefined,
          imageUrl: imageSelection.imageUrl,
          imageHash: imageSelection.imageHash,
          callToActionType: cta,
          optimizationGoal,
          leadFormId: leadFormId.trim() || undefined,
        },
      });
      onSuccess(`Meta Ads campaign "${campaignName}" submitted for Manager approval!`);
      setStep(0);
      setCampaignName('');
      setAdSetName('');
      setAdName('');
      setImageSelection({});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create Meta campaign');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <Stepper activeStep={step} sx={{ mb: 3 }}>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {step === 0 && (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={7}>
            <TextField
              fullWidth
              size="small"
              label="Campaign Name"
              placeholder="e.g., Knee Care Meta Lead Gen"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={5}>
            <FormControl fullWidth size="small">
              <InputLabel>Objective</InputLabel>
              <Select label="Objective" value={objective} onChange={(e) => setObjective(e.target.value)}>
                <MenuItem value="OUTCOME_LEADS">Leads</MenuItem>
                <MenuItem value="OUTCOME_TRAFFIC">Traffic</MenuItem>
                <MenuItem value="OUTCOME_AWARENESS">Awareness</MenuItem>
                <MenuItem value="OUTCOME_ENGAGEMENT">Engagement</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={() => {
                if (!campaignName.trim()) {
                  setError('Campaign name is required.');
                  return;
                }
                setError(null);
                setStep(1);
              }}
            >
              Next: Ad Set
            </Button>
          </Grid>
        </Grid>
      )}

      {step === 1 && (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Ad Set Name"
              value={adSetName}
              onChange={(e) => setAdSetName(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Daily Budget"
              value={dailyBudget}
              onChange={(e) => setDailyBudget(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Optimization</InputLabel>
              <Select
                label="Optimization"
                value={optimizationGoal}
                onChange={(e) => setOptimizationGoal(e.target.value)}
              >
                <MenuItem value="LEAD_GENERATION">Lead Generation</MenuItem>
                <MenuItem value="LINK_CLICKS">Link Clicks</MenuItem>
                <MenuItem value="IMPRESSIONS">Impressions</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Countries (comma-separated)" value={countries} onChange={(e) => setCountries(e.target.value)} />
          </Grid>
          <Grid item xs={6} sm={4}>
            <TextField fullWidth size="small" type="number" label="Min Age" value={ageMin} onChange={(e) => setAgeMin(e.target.value)} />
          </Grid>
          <Grid item xs={6} sm={4}>
            <TextField fullWidth size="small" type="number" label="Max Age" value={ageMax} onChange={(e) => setAgeMax(e.target.value)} />
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={() => setStep(0)}>Back</Button>
            <Button
              variant="contained"
              onClick={() => {
                if (!adSetName.trim()) {
                  setError('Ad Set name is required.');
                  return;
                }
                setError(null);
                setStep(2);
              }}
            >
              Next: Ad Creative
            </Button>
          </Grid>
        </Grid>
      )}

      {step === 2 && (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Ad Name" value={adName} onChange={(e) => setAdName(e.target.value)} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} required />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth size="small" multiline rows={2} label="Primary Text" value={primaryText} onChange={(e) => setPrimaryText(e.target.value)} required />
          </Grid>
          <Grid item xs={12}>
            <AdImagePicker provider="META" value={imageSelection} onChange={setImageSelection} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Destination Link URL" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Call to Action</InputLabel>
              <Select label="Call to Action" value={cta} onChange={(e) => setCta(e.target.value)}>
                <MenuItem value="LEARN_MORE">Learn More</MenuItem>
                <MenuItem value="BOOK_NOW">Book Now</MenuItem>
                <MenuItem value="SIGN_UP">Sign Up</MenuItem>
                <MenuItem value="CONTACT_US">Contact Us</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Stack direction="row" spacing={1} alignItems="center">
              <FormControl fullWidth size="small">
                <InputLabel>Meta Lead Form (optional)</InputLabel>
                <Select
                  label="Meta Lead Form (optional)"
                  value={leadFormId}
                  onChange={(e) => setLeadFormId(e.target.value)}
                >
                  <MenuItem value="">None (Website Link Ad)</MenuItem>
                  {leadForms.map((f) => (
                    <MenuItem key={f.id} value={f.externalFormId}>
                      {f.name} ({f.externalFormId})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {selectedForm && (
                <Tooltip title="Preview Selected Lead Form">
                  <IconButton color="primary" onClick={() => setPreviewOpen(true)}>
                    <VisibilityOutlinedIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={() => setStep(1)}>Back</Button>
            <Button variant="contained" onClick={handleLaunch} disabled={busy}>
              <CheckCircle2 size={15} style={{ marginRight: 6 }} />
              {busy ? 'Submitting...' : 'Submit for Manager Approval'}
            </Button>
          </Grid>
        </Grid>
      )}

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Selected Lead Form Preview</DialogTitle>
        <DialogContent sx={{ py: 2 }}>
          {selectedForm && (
            <LeadFormPreview
              provider="META"
              formName={selectedForm.name}
              headline={selectedForm.name}
              privacyPolicyUrl={selectedForm.privacyPolicyUrl}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
