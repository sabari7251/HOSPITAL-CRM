import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import { ArrowLeft, Layers, Pause, Play, Plus } from 'lucide-react';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useNavigate, useParams } from 'react-router-dom';
import {
  marketingCampaignsApi,
  type GoogleAd,
  type GoogleAdGroup,
  type GoogleCampaign,
  type GoogleKeyword,
  type GoogleLeadFormResponse,
  type GoogleLocationCriterion,
  type MetaAd,
  type MetaAdSet,
  type MetaCampaign,
  type MetaLeadForm,
} from '../../api/marketingCampaignsApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip, crmTokens } from '../../components/crm';
import { approvalsApi } from '../../api/approvalsApi';
import { AdImagePicker, type AdImageSelection } from '../../components/marketing/AdImagePicker';
import { LeadFormPreview } from '../../components/marketing/LeadFormPreview';

export default function CampaignDetailView() {
  const { provider = 'google', campaignId = '' } = useParams<{ provider: string; campaignId: string }>();
  const isGoogle = provider.toLowerCase() === 'google';
  const navigate = useNavigate();
  const theme = useTheme();
  const t = crmTokens(theme);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Google state
  const [gCampaign, setGCampaign] = useState<GoogleCampaign | null>(null);
  const [gAdGroups, setGAdGroups] = useState<GoogleAdGroup[]>([]);
  const [gAds, setGAds] = useState<GoogleAd[]>([]);
  const [gLeadForm, setGLeadForm] = useState<GoogleLeadFormResponse | null>(null);
  const [gLocations, setGLocations] = useState<GoogleLocationCriterion[]>([]);
  const [gKeywordsByGroup, setGKeywordsByGroup] = useState<Record<string, GoogleKeyword[]>>({});
  const [newGeoId, setNewGeoId] = useState('');
  const [newGeoName, setNewGeoName] = useState('');
  const [kwDialogGroupId, setKwDialogGroupId] = useState<string | null>(null);
  const [newKeywordsText, setNewKeywordsText] = useState('');
  const [newKeywordMatchType, setNewKeywordMatchType] = useState<'BROAD' | 'PHRASE' | 'EXACT'>('PHRASE');

  // Meta state
  const [mCampaign, setMCampaign] = useState<MetaCampaign | null>(null);
  const [mAdSets, setMAdSets] = useState<MetaAdSet[]>([]);
  const [mAds, setMAds] = useState<MetaAd[]>([]);
  const [mLeadForms, setMLeadForms] = useState<MetaLeadForm[]>([]);

  // Dialogs
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [adDialogParentId, setAdDialogParentId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // New Ad Group / Ad Set form
  const [groupName, setGroupName] = useState('');
  const [groupBudgetOrBid, setGroupBudgetOrBid] = useState('25');
  const [mOptGoal, setMOptGoal] = useState('LEAD_GENERATION');
  const [mCountries, setMCountries] = useState('IN');

  // New Ad form
  const [gAdFormat, setGAdFormat] = useState<'SEARCH' | 'DISPLAY'>('SEARCH');
  const [adName, setAdName] = useState('');
  const [headline1, setHeadline1] = useState('');
  const [headline2, setHeadline2] = useState('');
  const [headline3, setHeadline3] = useState('');
  const [longHeadline, setLongHeadline] = useState('');
  const [desc1, setDesc1] = useState('');
  const [desc2, setDesc2] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [finalUrl, setFinalUrl] = useState('https://');
  const [ctaType, setCtaType] = useState('LEARN_MORE');
  const [selectedLeadFormId, setSelectedLeadFormId] = useState('');
  const [imageSelection, setImageSelection] = useState<AdImageSelection>({});

  const loadData = useCallback(async () => {
    if (!campaignId) return;
    setLoading(true);
    setError(null);
    try {
      if (isGoogle) {
        const [camp, groups, ads, form, locs] = await Promise.all([
          marketingCampaignsApi.getGoogleCampaign(campaignId),
          marketingCampaignsApi.listGoogleAdGroups(campaignId).catch(() => []),
          marketingCampaignsApi.listGoogleAds().catch(() => []),
          marketingCampaignsApi.getGoogleLeadForm(campaignId).catch(() => null),
          marketingCampaignsApi.listGoogleLocations(campaignId).catch(() => []),
        ]);
        setGCampaign(camp);
        setGAdGroups(groups);
        setGAds(ads);
        setGLeadForm(form);
        setGLocations(locs);
        const kwEntries = await Promise.all(
          groups.map(async (g) => [g.id, await marketingCampaignsApi.listGoogleKeywords(g.id).catch(() => [])] as const)
        );
        setGKeywordsByGroup(Object.fromEntries(kwEntries));
      } else {
        const [detail, forms] = await Promise.all([
          marketingCampaignsApi.getMetaCampaignDetail(campaignId),
          marketingCampaignsApi.listMetaLeadForms().catch(() => []),
        ]);
        setMCampaign(detail.campaign);
        setMAdSets(detail.adSets || []);
        setMAds(detail.ads || []);
        setMLeadForms(forms);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load campaign details');
    } finally {
      setLoading(false);
    }
  }, [campaignId, isGoogle]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      if (isGoogle) {
        await marketingCampaignsApi.createGoogleAdGroup({
          campaignId,
          name: groupName.trim(),
          cpcBidMicros: Math.round(Number(groupBudgetOrBid || 25) * 1_000_000),
        });
        setToast('Google Ad Group created');
      } else {
        await marketingCampaignsApi.createMetaAdSet(campaignId, {
          adSetName: groupName.trim(),
          dailyBudget: Number(groupBudgetOrBid || 500),
          optimizationGoal: mOptGoal,
          targeting: {
            geo_locations: { countries: mCountries.split(',').map((c) => c.trim()).filter(Boolean) },
            age_min: 25,
            age_max: 65,
          },
        });
        setToast('Meta Ad Set created');
      }
      setGroupDialogOpen(false);
      setGroupName('');
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create group');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAd = async () => {
    if (!adDialogParentId) return;
    setSaving(true);
    setError(null);
    try {
      if (isGoogle) {
        const headlines = [headline1, headline2, headline3].map((h) => h.trim()).filter(Boolean);
        const descriptions = [desc1, desc2].map((d) => d.trim()).filter(Boolean);
        const groupName = gAdGroups.find((g) => g.id === adDialogParentId)?.name;
        if (gAdFormat === 'DISPLAY') {
          if (!imageSelection.resourceName || !longHeadline.trim() || !businessName.trim() || headlines.length < 1 || descriptions.length < 1) {
            throw new Error('Display ads require Headline 1, Long Headline, Description 1, Business Name, and an uploaded Google image.');
          }
          await approvalsApi.submitAdApproval({
            provider: 'GOOGLE',
            requestType: 'GOOGLE_DISPLAY_AD',
            campaignId,
            parentGroupId: adDialogParentId,
            campaignName: gCampaign?.name,
            groupName,
            adName: headlines[0],
            previewImageUrl: imageSelection.previewUrl || imageSelection.imageUrl,
            payload: {
              headlines,
              longHeadline: longHeadline.trim(),
              descriptions,
              businessName: businessName.trim(),
              finalUrls: [finalUrl.trim()],
              imageAssetResourceName: imageSelection.resourceName,
              status: 'PAUSED',
            },
          });
        } else {
          if (headlines.length < 3 || descriptions.length < 2) {
            throw new Error('Search ads require 3 headlines and 2 descriptions.');
          }
          await approvalsApi.submitAdApproval({
            provider: 'GOOGLE',
            requestType: 'GOOGLE_SEARCH_AD',
            campaignId,
            parentGroupId: adDialogParentId,
            campaignName: gCampaign?.name,
            groupName,
            adName: headlines[0],
            payload: {
              headlines,
              descriptions,
              finalUrls: [finalUrl.trim()],
              status: 'PAUSED',
            },
          });
        }
        setToast('Google Ad submitted for Manager approval');
      } else {
        if (!adName.trim() || !headline1.trim() || !desc1.trim() || (!imageSelection.imageUrl && !imageSelection.imageHash)) {
          throw new Error('Ad Name, Headline, Primary Text, and an Ad Image are required.');
        }
        const groupName = mAdSets.find((s) => s.id === adDialogParentId)?.name;
        await approvalsApi.submitAdApproval({
          provider: 'META',
          requestType: 'META_AD',
          campaignId,
          parentGroupId: adDialogParentId,
          campaignName: mCampaign?.campaignName || mCampaign?.name,
          groupName,
          adName: adName.trim(),
          previewImageUrl: imageSelection.previewUrl || imageSelection.imageUrl,
          payload: {
            adName: adName.trim(),
            headline: headline1.trim(),
            primaryText: desc1.trim(),
            linkUrl: finalUrl.trim() && finalUrl.trim() !== 'https://' ? finalUrl.trim() : undefined,
            imageUrl: imageSelection.imageUrl,
            imageHash: imageSelection.imageHash,
            callToActionType: ctaType,
            leadFormId: selectedLeadFormId || undefined,
          },
        });
        setToast('Meta Ad submitted for Manager approval');
      }
      setAdDialogParentId(null);
      setImageSelection({});
      setAdName('');
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create ad');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const campaignTitle = isGoogle
    ? gCampaign?.name || 'Google Campaign'
    : mCampaign?.campaignName || mCampaign?.name || 'Meta Campaign';
  const campaignStatus = isGoogle ? gCampaign?.status || 'PAUSED' : mCampaign?.status || 'PAUSED';
  const groupsCount = isGoogle ? gAdGroups.length : mAdSets.length;
  const adsCount = isGoogle ? gAds.filter((a) => gAdGroups.some((g) => g.id === a.adGroupId)).length : mAds.length;

  return (
    <Box sx={{ p: 3, fontFamily: theme.typography.fontFamily }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <KpiHeader
        title={campaignTitle}
        subtitle={`${isGoogle ? 'Google Ads' : 'Meta Ads'} Campaign Hierarchy — Ad Groups / Ad Sets & Ads`}
        icon={<Layers size={22} />}
        primaryAction={{
          label: isGoogle ? 'Add Ad Group' : 'Add Ad Set',
          icon: <Plus size={16} />,
          onClick: () => {
            setGroupBudgetOrBid(isGoogle ? '25' : '500');
            setGroupDialogOpen(true);
          },
        }}
        secondaryActions={
          <Button variant="outlined" onClick={() => navigate('../campaigns')}>
            <ArrowLeft size={15} style={{ marginRight: 6 }} /> Back to Campaigns
          </Button>
        }
        kpis={[
          { label: 'Provider', value: isGoogle ? 'Google' : 'Meta', tone: 'info' },
          { label: 'Status', value: campaignStatus, tone: campaignStatus === 'ENABLED' || campaignStatus === 'ACTIVE' ? 'success' : 'warning' },
          { label: isGoogle ? 'Ad Groups' : 'Ad Sets', value: groupsCount, tone: 'primary' },
          { label: 'Total Ads', value: adsCount, tone: 'success' },
        ]}
      />

      {isGoogle && gLeadForm && (gLeadForm.googleAssetId || gLeadForm.formId) && (
        <Box sx={{ mb: 3 }}>
          <SectionCard
            title="Linked Google Lead Form"
            action={
              <Button size="small" variant="outlined" onClick={() => setPreviewOpen(true)}>
                <VisibilityOutlinedIcon fontSize="small" style={{ marginRight: 6 }} /> Preview Form
              </Button>
            }
          >
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
              {(gLeadForm.headline || gLeadForm.businessName) && (
                <Typography variant="body2" fontWeight={600}>
                  {gLeadForm.headline || gLeadForm.businessName}
                </Typography>
              )}
              <Chip label={`Form ID: ${gLeadForm.googleAssetId || gLeadForm.formId}`} size="small" sx={{ fontFamily: 'monospace' }} />
              <StatusChip label={`${gLeadForm.status} (${gLeadForm.webhookHealth || gLeadForm.healthStatus || 'WAITING'})`} tone="info" />
              <Typography variant="caption" color="text.secondary">
                {gLeadForm.googleResourceName}
              </Typography>
            </Stack>
          </SectionCard>
        </Box>
      )}

      {isGoogle && (
        <Box sx={{ mb: 3 }}>
          <SectionCard title="GeoLocation Targeting">
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {gLocations.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No GeoLocation targets added yet.
                  </Typography>
                ) : (
                  gLocations.map((loc) => (
                    <Chip
                      key={loc.id}
                      label={`${loc.locationName || 'Geo'} (${loc.geoTargetConstantId})`}
                      size="small"
                      color="primary"
                      variant="outlined"
                      onDelete={async () => {
                        await marketingCampaignsApi.removeGoogleLocation(campaignId, loc.id);
                        setGLocations((prev) => prev.filter((x) => x.id !== loc.id));
                        setToast('Location target removed');
                      }}
                    />
                  ))
                )}
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <TextField
                  size="small"
                  type="number"
                  label="Geo Target Constant ID"
                  placeholder="e.g., 2356 (India), 1007788 (Chennai)"
                  value={newGeoId}
                  onChange={(e) => setNewGeoId(e.target.value)}
                  sx={{ width: 260 }}
                />
                <TextField
                  size="small"
                  label="Location Name (optional)"
                  placeholder="e.g., Chennai"
                  value={newGeoName}
                  onChange={(e) => setNewGeoName(e.target.value)}
                  sx={{ width: 200 }}
                />
                <Button
                  size="small"
                  variant="contained"
                  disabled={!newGeoId.trim()}
                  onClick={async () => {
                    try {
                      const added = await marketingCampaignsApi.addGoogleLocations(campaignId, [
                        {
                          geoTargetConstantId: Number(newGeoId),
                          locationName: newGeoName.trim() || undefined,
                          negative: false,
                        },
                      ]);
                      setGLocations((prev) => [...prev, ...added]);
                      setNewGeoId('');
                      setNewGeoName('');
                      setToast('GeoLocation target added');
                    } catch (e) {
                      setError(e instanceof Error ? e.message : 'Failed to add location');
                    }
                  }}
                >
                  <Plus size={14} style={{ marginRight: 4 }} /> Add Location
                </Button>
              </Stack>
            </Stack>
          </SectionCard>
        </Box>
      )}

      <SectionCard title={isGoogle ? 'Ad Groups & Ads' : 'Ad Sets & Ads'}>
        {groupsCount === 0 ? (
          <EmptyState
            title={isGoogle ? 'No Ad Groups yet' : 'No Ad Sets yet'}
            description={`Create an ${isGoogle ? 'Ad Group' : 'Ad Set'} to start adding multiple ads under this campaign.`}
          />
        ) : (
          <Stack spacing={2.5}>
            {(isGoogle ? gAdGroups : mAdSets).map((group) => {
              const childAds = isGoogle
                ? gAds.filter((a) => a.adGroupId === group.id)
                : mAds.filter((a) => a.adSetId === group.id);
              return (
                <Box
                  key={group.id}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: `1px solid ${t.border}`,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Typography variant="subtitle1" fontWeight={700}>
                        {group.name}
                      </Typography>
                      <StatusChip
                        label={group.status}
                        tone={group.status === 'ENABLED' || group.status === 'ACTIVE' ? 'success' : 'warning'}
                      />
                    </Stack>
                    <Stack direction="row" spacing={1}>
                      {isGoogle && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setNewKeywordsText('');
                            setKwDialogGroupId(group.id);
                          }}
                        >
                          <Plus size={14} style={{ marginRight: 4 }} /> Keywords
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                          setAdDialogParentId(group.id);
                          setImageSelection({});
                        }}
                      >
                        <Plus size={14} style={{ marginRight: 4 }} /> Add Ad
                      </Button>
                    </Stack>
                  </Stack>

                  {isGoogle && (gKeywordsByGroup[group.id]?.length ?? 0) > 0 && (
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1.25 }}>
                      {gKeywordsByGroup[group.id].map((kw) => (
                        <Chip
                          key={kw.id}
                          label={`${kw.text} [${kw.matchType}]`}
                          size="small"
                          variant="outlined"
                          onDelete={async () => {
                            await marketingCampaignsApi.removeGoogleKeyword(group.id, kw.id);
                            setGKeywordsByGroup((prev) => ({
                              ...prev,
                              [group.id]: (prev[group.id] || []).filter((x) => x.id !== kw.id),
                            }));
                            setToast('Keyword removed');
                          }}
                        />
                      ))}
                    </Stack>
                  )}

                  <Divider sx={{ my: 1.5 }} />

                  {childAds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No ads in this {isGoogle ? 'ad group' : 'ad set'} yet.
                    </Typography>
                  ) : (
                    <Stack spacing={1}>
                      {childAds.map((ad) => (
                        <Stack
                          key={ad.id}
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{
                            px: 1.5,
                            py: 1,
                            borderRadius: 1.5,
                            bgcolor: theme.palette.action.hover,
                          }}
                        >
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {'name' in ad && ad.name ? ad.name : 'Responsive Ad'}
                            </Typography>
                            {'headlines' in ad && Array.isArray(ad.headlines) && ad.headlines.length > 0 && (
                              <Typography variant="caption" color="text.secondary">
                                {ad.headlines.slice(0, 2).join(' | ')}
                              </Typography>
                            )}
                          </Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <StatusChip
                              label={ad.status || 'PAUSED'}
                              tone={ad.status === 'ENABLED' || ad.status === 'ACTIVE' ? 'success' : 'warning'}
                            />
                            {!isGoogle && (
                              <Tooltip title={ad.status === 'ACTIVE' ? 'Pause Ad' : 'Activate Ad'}>
                                <IconButton
                                  size="small"
                                  onClick={async () => {
                                    const next = ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
                                    await marketingCampaignsApi.updateMetaAdStatus(ad.id, next);
                                    await loadData();
                                  }}
                                >
                                  {ad.status === 'ACTIVE' ? <Pause size={14} /> : <Play size={14} />}
                                </IconButton>
                              </Tooltip>
                            )}
                          </Stack>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Box>
              );
            })}
          </Stack>
        )}
      </SectionCard>

      {/* Create Ad Group / Ad Set Dialog */}
      <Dialog open={groupDialogOpen} onClose={() => setGroupDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{isGoogle ? 'Create Google Ad Group' : 'Create Meta Ad Set'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              size="small"
              label={isGoogle ? 'Ad Group Name *' : 'Ad Set Name *'}
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            <TextField
              size="small"
              type="number"
              label={isGoogle ? 'Default CPC Bid' : 'Daily Budget'}
              value={groupBudgetOrBid}
              onChange={(e) => setGroupBudgetOrBid(e.target.value)}
            />
            {!isGoogle && (
              <>
                <FormControl size="small" fullWidth>
                  <InputLabel>Optimization Goal</InputLabel>
                  <Select label="Optimization Goal" value={mOptGoal} onChange={(e) => setMOptGoal(e.target.value)}>
                    <MenuItem value="LEAD_GENERATION">Lead Generation</MenuItem>
                    <MenuItem value="LINK_CLICKS">Link Clicks</MenuItem>
                    <MenuItem value="IMPRESSIONS">Impressions</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  size="small"
                  label="Countries (comma-separated)"
                  value={mCountries}
                  onChange={(e) => setMCountries(e.target.value)}
                />
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setGroupDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateGroup} disabled={saving || !groupName.trim()}>
            {saving ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Ad Dialog */}
      <Dialog open={!!adDialogParentId} onClose={() => setAdDialogParentId(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{isGoogle ? 'Add Google Ad' : 'Add Meta Ad'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {isGoogle ? (
              <>
                <Grid item xs={12}>
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={gAdFormat}
                    onChange={(_, v) => v && setGAdFormat(v)}
                  >
                    <ToggleButton value="SEARCH">Responsive Search Ad</ToggleButton>
                    <ToggleButton value="DISPLAY">Responsive Display Ad (Image)</ToggleButton>
                  </ToggleButtonGroup>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Headline 1 *" value={headline1} onChange={(e) => setHeadline1(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Headline 2" value={headline2} onChange={(e) => setHeadline2(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Headline 3" value={headline3} onChange={(e) => setHeadline3(e.target.value)} />
                </Grid>
                {gAdFormat === 'DISPLAY' && (
                  <>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth size="small" label="Long Headline *" value={longHeadline} onChange={(e) => setLongHeadline(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth size="small" label="Business Name *" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                    </Grid>
                  </>
                )}
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Description 1 *" value={desc1} onChange={(e) => setDesc1(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Description 2" value={desc2} onChange={(e) => setDesc2(e.target.value)} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth size="small" label="Landing Page URL *" value={finalUrl} onChange={(e) => setFinalUrl(e.target.value)} />
                </Grid>
                {gAdFormat === 'DISPLAY' && (
                  <Grid item xs={12}>
                    <AdImagePicker provider="GOOGLE" value={imageSelection} onChange={setImageSelection} />
                  </Grid>
                )}
              </>
            ) : (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Ad Name *" value={adName} onChange={(e) => setAdName(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Headline *" value={headline1} onChange={(e) => setHeadline1(e.target.value)} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth size="small" multiline rows={2} label="Primary Text *" value={desc1} onChange={(e) => setDesc1(e.target.value)} />
                </Grid>
                <Grid item xs={12}>
                  <AdImagePicker provider="META" value={imageSelection} onChange={setImageSelection} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Destination Link URL" value={finalUrl} onChange={(e) => setFinalUrl(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Call to Action</InputLabel>
                    <Select label="Call to Action" value={ctaType} onChange={(e) => setCtaType(e.target.value)}>
                      <MenuItem value="LEARN_MORE">Learn More</MenuItem>
                      <MenuItem value="BOOK_NOW">Book Now</MenuItem>
                      <MenuItem value="SIGN_UP">Sign Up</MenuItem>
                      <MenuItem value="CONTACT_US">Contact Us</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Meta Lead Form (optional)</InputLabel>
                    <Select
                      label="Meta Lead Form (optional)"
                      value={selectedLeadFormId}
                      onChange={(e) => setSelectedLeadFormId(e.target.value)}
                    >
                      <MenuItem value="">None (Website Link Ad)</MenuItem>
                      {mLeadForms.map((f) => (
                        <MenuItem key={f.id} value={f.externalFormId}>
                          {f.name} ({f.externalFormId})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setAdDialogParentId(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateAd} disabled={saving}>
            {saving ? 'Submitting...' : 'Submit for Approval'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Keywords Dialog */}
      <Dialog open={!!kwDialogGroupId} onClose={() => setKwDialogGroupId(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Keywords to Ad Group</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              size="small"
              multiline
              rows={2}
              label="Keywords (comma-separated) *"
              placeholder="e.g., knee replacement, robotic knee surgery"
              value={newKeywordsText}
              onChange={(e) => setNewKeywordsText(e.target.value)}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Match Type</InputLabel>
              <Select
                label="Match Type"
                value={newKeywordMatchType}
                onChange={(e) => setNewKeywordMatchType(e.target.value as 'BROAD' | 'PHRASE' | 'EXACT')}
              >
                <MenuItem value="BROAD">BROAD</MenuItem>
                <MenuItem value="PHRASE">PHRASE</MenuItem>
                <MenuItem value="EXACT">EXACT</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setKwDialogGroupId(null)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!newKeywordsText.trim() || saving}
            onClick={async () => {
              if (!kwDialogGroupId) return;
              setSaving(true);
              try {
                const payload = newKeywordsText
                  .split(',')
                  .map((k) => k.trim())
                  .filter(Boolean)
                  .map((text) => ({ text, matchType: newKeywordMatchType, negative: false }));
                const added = await marketingCampaignsApi.addGoogleKeywords(kwDialogGroupId, payload);
                setGKeywordsByGroup((prev) => ({
                  ...prev,
                  [kwDialogGroupId]: [...(prev[kwDialogGroupId] || []), ...added],
                }));
                setKwDialogGroupId(null);
                setToast('Keywords added');
              } catch (e) {
                setError(e instanceof Error ? e.message : 'Failed to add keywords');
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? 'Adding...' : 'Add Keywords'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Google Lead Form Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Google Lead Form Preview</DialogTitle>
        <DialogContent sx={{ py: 2 }}>
          {gLeadForm && (
            <LeadFormPreview
              provider="GOOGLE"
              formName={gLeadForm.headline || gLeadForm.businessName || `Form #${gLeadForm.googleAssetId || gLeadForm.formId}`}
              businessName={gLeadForm.businessName || undefined}
              headline={gLeadForm.headline || gLeadForm.businessName || `Form #${gLeadForm.googleAssetId || gLeadForm.formId}`}
              description={gLeadForm.description || undefined}
              ctaLabel={gLeadForm.callToAction ? gLeadForm.callToAction.replace(/_/g, ' ') : undefined}
              privacyPolicyUrl={gLeadForm.privacyPolicyUrl || undefined}
              questions={[
                ...(gLeadForm.fields || []).map((f) => ({ type: f })),
                ...(gLeadForm.customQuestions || []).map((q) => ({ type: 'CUSTOM', label: q })),
              ]}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
