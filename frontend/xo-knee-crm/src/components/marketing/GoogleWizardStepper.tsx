import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';

const GEO_PRESETS = [
  { id: 2356, name: 'India' },
  { id: 1007788, name: 'Chennai' },
  { id: 1007768, name: 'Bengaluru' },
  { id: 1007785, name: 'Mumbai' },
  { id: 1007751, name: 'Delhi' },
  { id: 1007765, name: 'Hyderabad' },
];
import { Button } from '@xo-knee/shared';
import { CheckCircle2 } from 'lucide-react';
import { marketingCampaignsApi, type GoogleBudget } from '../../api/marketingCampaignsApi';
import { approvalsApi } from '../../api/approvalsApi';
import { AdImagePicker, type AdImageSelection } from './AdImagePicker';

const STEPS = ['Budget', 'Campaign', 'Ad Group', 'Ad & Lead Form'];

interface GoogleWizardStepperProps {
  onSuccess: (message: string) => void;
}

export const GoogleWizardStepper: React.FC<GoogleWizardStepperProps> = ({ onSuccess }) => {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [budgets, setBudgets] = useState<GoogleBudget[]>([]);
  const [budgetId, setBudgetId] = useState('');
  const [newBudgetName, setNewBudgetName] = useState('');
  const [dailyAmount, setDailyAmount] = useState('500');

  const [campaignId, setCampaignId] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [channelType, setChannelType] = useState('SEARCH');
  const [biddingStrategy, setBiddingStrategy] = useState('MAXIMIZE_CONVERSIONS');
  const [selectedGeoIds, setSelectedGeoIds] = useState<number[]>([2356]);
  const [customGeoId, setCustomGeoId] = useState('');

  const [adGroupId, setAdGroupId] = useState('');
  const [adGroupName, setAdGroupName] = useState('');
  const [cpcBid, setCpcBid] = useState('25');
  const [keywordsText, setKeywordsText] = useState('');
  const [keywordMatchType, setKeywordMatchType] = useState<'BROAD' | 'PHRASE' | 'EXACT'>('PHRASE');

  const [adFormat, setAdFormat] = useState<'SEARCH' | 'DISPLAY'>('SEARCH');
  const [headline1, setHeadline1] = useState('');
  const [headline2, setHeadline2] = useState('');
  const [headline3, setHeadline3] = useState('');
  const [longHeadline, setLongHeadline] = useState('');
  const [desc1, setDesc1] = useState('');
  const [desc2, setDesc2] = useState('');
  const [finalUrl, setFinalUrl] = useState('https://');
  const [imageSelection, setImageSelection] = useState<AdImageSelection>({});
  const [businessName, setBusinessName] = useState('');
  const [privacyUrl, setPrivacyUrl] = useState('https://');

  useEffect(() => {
    marketingCampaignsApi
      .listGoogleBudgets()
      .then((list) => {
        setBudgets(list);
        if (list.length > 0) setBudgetId(list[0].id);
      })
      .catch(() => {
        /* user can create a budget in step 1 */
      });
  }, []);

  const handleStep1Budget = async () => {
    setError(null);
    if (budgetId) {
      setStep(1);
      return;
    }
    if (!newBudgetName.trim()) {
      setError('Select an existing budget or enter a new budget name.');
      return;
    }
    setBusy(true);
    try {
      const created = await marketingCampaignsApi.createGoogleBudget({
        name: newBudgetName.trim(),
        dailyAmount: Number(dailyAmount || 500),
        deliveryMethod: 'STANDARD',
      });
      setBudgets((prev) => [created, ...prev]);
      setBudgetId(created.id);
      setStep(1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create Google budget');
    } finally {
      setBusy(false);
    }
  };

  const handleStep2Campaign = async () => {
    if (!campaignName.trim() || !budgetId) {
      setError('Campaign name and budget are required.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await marketingCampaignsApi.createGoogleCampaign({
        name: campaignName.trim(),
        advertisingChannelType: channelType,
        budgetId,
        biddingStrategyType: biddingStrategy,
      });
      setCampaignId(created.id);
      const locs: { geoTargetConstantId: number; locationName?: string; negative?: boolean }[] = selectedGeoIds.map((gid) => ({
        geoTargetConstantId: gid,
        locationName: GEO_PRESETS.find((g) => g.id === gid)?.name,
        negative: false,
      }));
      const parsedCustom = Number(customGeoId.trim());
      if (customGeoId.trim() && Number.isFinite(parsedCustom) && parsedCustom > 0 && !selectedGeoIds.includes(parsedCustom)) {
        locs.push({ geoTargetConstantId: parsedCustom, negative: false });
      }
      if (locs.length > 0) {
        await marketingCampaignsApi.addGoogleLocations(created.id, locs);
      }
      if (channelType === 'DISPLAY') setAdFormat('DISPLAY');
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create Google campaign');
    } finally {
      setBusy(false);
    }
  };

  const handleStep3AdGroup = async () => {
    if (!adGroupName.trim() || !campaignId) {
      setError('Ad Group name is required.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await marketingCampaignsApi.createGoogleAdGroup({
        campaignId,
        name: adGroupName.trim(),
        cpcBidMicros: Math.round(Number(cpcBid || 25) * 1_000_000),
      });
      setAdGroupId(created.id);
      const kwList = keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
        .map((text) => ({
          text,
          matchType: keywordMatchType,
          negative: false,
        }));
      if (kwList.length > 0) {
        await marketingCampaignsApi.addGoogleKeywords(created.id, kwList);
      }
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create Google Ad Group');
    } finally {
      setBusy(false);
    }
  };

  const handleStep4Finish = async () => {
    const headlines = [headline1, headline2, headline3].map((h) => h.trim()).filter(Boolean);
    const descriptions = [desc1, desc2].map((d) => d.trim()).filter(Boolean);
    if (adFormat === 'DISPLAY') {
      if (headlines.length < 1 || !longHeadline.trim() || descriptions.length < 1 || !businessName.trim() || !finalUrl.trim() || !imageSelection.resourceName) {
        setError('Display ads require at least 1 headline, a long headline, 1 description, business name, final URL, and an uploaded Google image asset.');
        return;
      }
    } else if (headlines.length < 3 || descriptions.length < 2 || !finalUrl.trim()) {
      setError('Enter 3 headlines, 2 descriptions, and a Final URL.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (adFormat === 'DISPLAY') {
        await approvalsApi.submitAdApproval({
          provider: 'GOOGLE',
          requestType: 'GOOGLE_DISPLAY_AD',
          campaignId,
          parentGroupId: adGroupId,
          campaignName: campaignName.trim(),
          groupName: adGroupName.trim(),
          adName: headlines[0],
          previewImageUrl: imageSelection.previewUrl || imageSelection.imageUrl,
          payload: {
            headlines,
            longHeadline: longHeadline.trim(),
            descriptions,
            businessName: businessName.trim(),
            finalUrls: [finalUrl.trim()],
            imageAssetResourceName: imageSelection.resourceName!,
            status: 'PAUSED',
          },
        });
      } else {
        await approvalsApi.submitAdApproval({
          provider: 'GOOGLE',
          requestType: 'GOOGLE_SEARCH_AD',
          campaignId,
          parentGroupId: adGroupId,
          campaignName: campaignName.trim(),
          groupName: adGroupName.trim(),
          adName: headlines[0],
          payload: {
            headlines,
            descriptions,
            finalUrls: [finalUrl.trim()],
            status: 'PAUSED',
          },
        });
      }
      if (businessName.trim() && privacyUrl.trim() && privacyUrl.trim() !== 'https://') {
        await marketingCampaignsApi.createGoogleLeadForm(campaignId, {
          businessName: businessName.trim(),
          headline: headlines[0],
          description: descriptions[0],
          callToAction: 'LEARN_MORE',
          callToActionDescription: 'Learn more about our services',
          privacyPolicyUrl: privacyUrl.trim(),
          fields: ['FULL_NAME', 'EMAIL', 'PHONE_NUMBER'],
          googleKey: crypto.randomUUID().replace(/-/g, ''),
        });
      }
      onSuccess(`Google Ad "${headlines[0]}" submitted for Manager approval!`);
      setStep(0);
      setCampaignName('');
      setAdGroupName('');
      setImageSelection({});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create Google Ad');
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
          <Grid item xs={12}>
            <FormControl fullWidth size="small">
              <InputLabel>Existing Budget (optional)</InputLabel>
              <Select
                label="Existing Budget (optional)"
                value={budgetId}
                onChange={(e) => setBudgetId(e.target.value)}
              >
                <MenuItem value="">Create a new budget below</MenuItem>
                {budgets.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    {b.name} ({(b.amountMicros / 1_000_000).toFixed(0)} / day)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          {!budgetId && (
            <>
              <Grid item xs={12} sm={7}>
                <TextField
                  fullWidth
                  size="small"
                  label="New Budget Name"
                  placeholder="e.g., Knee Care Daily Budget"
                  value={newBudgetName}
                  onChange={(e) => setNewBudgetName(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Daily Amount"
                  value={dailyAmount}
                  onChange={(e) => setDailyAmount(e.target.value)}
                />
              </Grid>
            </>
          )}
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" onClick={handleStep1Budget} disabled={busy}>
              {busy ? 'Saving...' : 'Next: Campaign'}
            </Button>
          </Grid>
        </Grid>
      )}

      {step === 1 && (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              label="Campaign Name"
              placeholder="e.g., Knee Replacement Search"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Channel Type</InputLabel>
              <Select label="Channel Type" value={channelType} onChange={(e) => setChannelType(e.target.value)}>
                <MenuItem value="SEARCH">Search</MenuItem>
                <MenuItem value="DISPLAY">Display</MenuItem>
                <MenuItem value="PERFORMANCE_MAX">Performance Max</MenuItem>
                <MenuItem value="VIDEO">Video</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Bidding Strategy</InputLabel>
              <Select
                label="Bidding Strategy"
                value={biddingStrategy}
                onChange={(e) => setBiddingStrategy(e.target.value)}
              >
                <MenuItem value="MAXIMIZE_CONVERSIONS">Maximize Conversions</MenuItem>
                <MenuItem value="MANUAL_CPC">Manual CPC</MenuItem>
                <MenuItem value="TARGET_CPA">Target CPA</MenuItem>
                <MenuItem value="TARGET_ROAS">Target ROAS</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
              GeoLocation Targeting (click to toggle)
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
              {GEO_PRESETS.map((g) => {
                const active = selectedGeoIds.includes(g.id);
                return (
                  <Chip
                    key={g.id}
                    label={`${g.name} (${g.id})`}
                    size="small"
                    color={active ? 'primary' : 'default'}
                    variant={active ? 'filled' : 'outlined'}
                    onClick={() =>
                      setSelectedGeoIds((prev) =>
                        prev.includes(g.id) ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                      )
                    }
                    sx={{ cursor: 'pointer' }}
                  />
                );
              })}
            </Stack>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Additional Geo Target Constant ID (optional)"
              placeholder="e.g., 20469 for Tamil Nadu"
              value={customGeoId}
              onChange={(e) => setCustomGeoId(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={() => setStep(0)}>Back</Button>
            <Button variant="contained" onClick={handleStep2Campaign} disabled={busy}>
              {busy ? 'Creating...' : 'Next: Ad Group'}
            </Button>
          </Grid>
        </Grid>
      )}

      {step === 2 && (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              size="small"
              label="Ad Group Name"
              placeholder="e.g., Robotic Knee Surgery"
              value={adGroupName}
              onChange={(e) => setAdGroupName(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Default CPC Bid"
              value={cpcBid}
              onChange={(e) => setCpcBid(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              size="small"
              label="Keywords (comma-separated, optional)"
              placeholder="e.g., knee replacement surgery, robotic knee specialist"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Match Type</InputLabel>
              <Select
                label="Match Type"
                value={keywordMatchType}
                onChange={(e) => setKeywordMatchType(e.target.value as 'BROAD' | 'PHRASE' | 'EXACT')}
              >
                <MenuItem value="BROAD">BROAD</MenuItem>
                <MenuItem value="PHRASE">PHRASE</MenuItem>
                <MenuItem value="EXACT">EXACT</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={() => setStep(1)}>Back</Button>
            <Button variant="contained" onClick={handleStep3AdGroup} disabled={busy}>
              {busy ? 'Creating...' : 'Next: Ad Creative'}
            </Button>
          </Grid>
        </Grid>
      )}

      {step === 3 && (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={adFormat}
              onChange={(_, v) => v && setAdFormat(v)}
            >
              <ToggleButton value="SEARCH">Responsive Search Ad (Text)</ToggleButton>
              <ToggleButton value="DISPLAY">Responsive Display Ad (Image)</ToggleButton>
            </ToggleButtonGroup>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Headline 1" value={headline1} onChange={(e) => setHeadline1(e.target.value)} required />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Headline 2" value={headline2} onChange={(e) => setHeadline2(e.target.value)} required={adFormat === 'SEARCH'} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Headline 3" value={headline3} onChange={(e) => setHeadline3(e.target.value)} required={adFormat === 'SEARCH'} />
          </Grid>
          {adFormat === 'DISPLAY' && (
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Long Headline" value={longHeadline} onChange={(e) => setLongHeadline(e.target.value)} required />
            </Grid>
          )}
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Description 1" value={desc1} onChange={(e) => setDesc1(e.target.value)} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Description 2" value={desc2} onChange={(e) => setDesc2(e.target.value)} required={adFormat === 'SEARCH'} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth size="small" label="Landing Page URL" value={finalUrl} onChange={(e) => setFinalUrl(e.target.value)} required />
          </Grid>
          {adFormat === 'DISPLAY' && (
            <Grid item xs={12}>
              <AdImagePicker provider="GOOGLE" value={imageSelection} onChange={setImageSelection} />
            </Grid>
          )}
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary">
              {adFormat === 'DISPLAY' ? 'Business Name (required for Display) & Optional Lead Form' : 'Optional: Attach a Google Lead Form Extension'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required={adFormat === 'DISPLAY'} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Privacy Policy URL (Lead Form)" value={privacyUrl} onChange={(e) => setPrivacyUrl(e.target.value)} />
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={() => setStep(2)}>Back</Button>
            <Button variant="contained" onClick={handleStep4Finish} disabled={busy}>
              <CheckCircle2 size={15} style={{ marginRight: 6 }} />
              {busy ? 'Submitting...' : 'Submit Ad for Approval'}
            </Button>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};
