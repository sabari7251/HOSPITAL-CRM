import { HOSPITAL_API_V1, hospitalRequest, type PageResponse } from './hospitalClient';
import { authStorage } from './authSession';

const ROOT_BASE = HOSPITAL_API_V1.replace(/\/api\/v1$/, '');

async function metaRequest<T>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown } = {}
): Promise<T> {
  const method = options.method || 'GET';
  const res = await fetch(`${ROOT_BASE}/api/integrations/meta${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...authStorage.getAuthHeaders(),
    },
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    let msg = `Meta API error (${res.status})`;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

async function multipartUpload<T>(url: string, file: File): Promise<T> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(url, {
    method: 'POST',
    headers: authStorage.getAuthHeaders(),
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) {
    let msg = `Upload failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json();
}

export interface ImageAssetResponse {
  assetId: string;
  resourceName: string;
  name: string;
}

export interface MetaImageUploadResponse {
  hash: string;
  url?: string;
}

export interface GoogleLeadFormResponse {
  campaignId: string;
  googleAssetId: string;
  formId?: string;
  googleResourceName: string;
  status: string;
  webhookHealth?: string;
  healthStatus?: string;
  webhookUrl?: string;
  createdAt?: string;
  businessName?: string;
  headline?: string;
  description?: string;
  callToAction?: string;
  callToActionDescription?: string;
  privacyPolicyUrl?: string;
  fields?: string[];
  customQuestions?: string[];
}

export interface MetaLeadForm {
  id: string;
  externalFormId: string;
  name: string;
  status?: string;
  questionsJson?: string;
  privacyPolicyUrl?: string;
  createdAt?: string;
}

export interface GoogleAd {
  id: string;
  adGroupId: string;
  name?: string;
  status?: string;
  adType?: string;
  headlines?: string[];
  descriptions?: string[];
  finalUrls?: string[];
  createdAt?: string;
}

export interface MetaAdSet {
  id: string;
  campaignId: string;
  externalAdSetId: string;
  name: string;
  status: string;
  dailyBudget?: number;
  targetingJson?: string;
  createdAt?: string;
}

export interface MetaAd {
  id: string;
  adSetId: string;
  externalAdId: string;
  creativeId?: string;
  name: string;
  status: string;
  creativeSpecJson?: string;
  createdAt?: string;
}

export interface MetaCampaignDetailResponse {
  campaign: MetaCampaign;
  adSets: MetaAdSet[];
  ads: MetaAd[];
}

export interface GoogleBudget {
  id: string;
  name: string;
  amountMicros: number;
  deliveryMethod: string;
  status: string;
}

export interface GoogleCampaign {
  id: string;
  name: string;
  advertisingChannelType: string;
  biddingStrategyType: string;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  budgetId?: string | null;
  createdAt?: string;
}

export interface GoogleAdGroup {
  id: string;
  campaignId: string;
  name: string;
  status: string;
  cpcBidMicros?: number | null;
}

export interface GoogleLocationCriterion {
  id: string;
  campaignId: string;
  geoTargetConstantId: number;
  locationName?: string | null;
  negative: boolean;
}

export interface GoogleKeyword {
  id: string;
  adGroupId: string;
  text: string;
  matchType: 'BROAD' | 'PHRASE' | 'EXACT';
  negative: boolean;
  status?: string;
}

export interface MetaCampaign {
  id: string;
  campaignName?: string;
  name?: string;
  objective?: string;
  status?: string;
  dailyBudget?: number;
  createdAt?: string;
}

export interface CreateMetaCampaignPayload {
  campaignName: string;
  objective: string;
  adSetName: string;
  dailyBudget: number;
  targeting: Record<string, unknown>;
  adName: string;
  primaryText: string;
  headline: string;
  linkUrl?: string;
  imageUrl?: string;
  imageHash?: string;
  callToActionType: string;
  optimizationGoal: string;
  leadFormId?: string;
}

export const marketingCampaignsApi = {
  // Google Ads Flow
  listGoogleAccounts: (): Promise<unknown[]> =>
    hospitalRequest('/marketing/google/accounts'),

  listGoogleBudgets: (): Promise<GoogleBudget[]> =>
    hospitalRequest('/marketing/google/budgets'),

  createGoogleBudget: (data: {
    name: string;
    dailyAmount: number;
    deliveryMethod?: string;
  }): Promise<GoogleBudget> =>
    hospitalRequest('/marketing/google/budgets', { method: 'POST', body: data }),

  listGoogleCampaigns: (page = 0, size = 50): Promise<PageResponse<GoogleCampaign>> =>
    hospitalRequest(`/marketing/campaigns?page=${page}&size=${size}`),

  syncGoogleCampaigns: (): Promise<GoogleCampaign[]> =>
    hospitalRequest('/marketing/campaigns/sync', { method: 'POST' }),

  createGoogleCampaign: (data: {
    name: string;
    advertisingChannelType: string;
    budgetId: string;
    biddingStrategyType: string;
    startDate?: string;
    endDate?: string;
  }): Promise<GoogleCampaign> =>
    hospitalRequest('/marketing/campaigns', { method: 'POST', body: data }),

  enableGoogleCampaign: (campaignId: string): Promise<GoogleCampaign> =>
    hospitalRequest(`/marketing/campaigns/${campaignId}/enable`, { method: 'POST' }),

  pauseGoogleCampaign: (campaignId: string): Promise<GoogleCampaign> =>
    hospitalRequest(`/marketing/campaigns/${campaignId}/pause`, { method: 'POST' }),

  createGoogleAdGroup: (data: {
    campaignId: string;
    name: string;
    cpcBidMicros?: number;
  }): Promise<GoogleAdGroup> =>
    hospitalRequest('/marketing/google/ad-groups', { method: 'POST', body: data }),

  listGoogleAdGroups: (campaignId?: string): Promise<GoogleAdGroup[]> =>
    hospitalRequest(campaignId ? `/marketing/google/ad-groups?campaignId=${campaignId}` : '/marketing/google/ad-groups'),

  listGoogleLocations: (campaignId: string): Promise<GoogleLocationCriterion[]> =>
    hospitalRequest(`/marketing/google/targeting/campaigns/${campaignId}/locations`),

  addGoogleLocations: (
    campaignId: string,
    locations: { geoTargetConstantId: number; locationName?: string; negative?: boolean }[]
  ): Promise<GoogleLocationCriterion[]> =>
    hospitalRequest(`/marketing/google/targeting/campaigns/${campaignId}/locations`, {
      method: 'POST',
      body: { locations },
    }),

  removeGoogleLocation: (campaignId: string, criterionId: string): Promise<void> =>
    hospitalRequest(`/marketing/google/targeting/campaigns/${campaignId}/locations/${criterionId}`, {
      method: 'DELETE',
    }),

  listGoogleKeywords: (adGroupId: string): Promise<GoogleKeyword[]> =>
    hospitalRequest(`/marketing/google/targeting/ad-groups/${adGroupId}/keywords`),

  addGoogleKeywords: (
    adGroupId: string,
    keywords: { text: string; matchType: 'BROAD' | 'PHRASE' | 'EXACT'; cpcBidMicros?: number; negative?: boolean }[]
  ): Promise<GoogleKeyword[]> =>
    hospitalRequest(`/marketing/google/targeting/ad-groups/${adGroupId}/keywords`, {
      method: 'POST',
      body: { keywords },
    }),

  removeGoogleKeyword: (adGroupId: string, keywordId: string): Promise<void> =>
    hospitalRequest(`/marketing/google/targeting/ad-groups/${adGroupId}/keywords/${keywordId}`, {
      method: 'DELETE',
    }),

  createGoogleResponsiveSearchAd: (
    adGroupId: string,
    data: {
      headlines: string[];
      descriptions: string[];
      finalUrls: string[];
    }
  ): Promise<unknown> =>
    hospitalRequest(`/marketing/google/ads/ad-groups/${adGroupId}/responsive-search`, {
      method: 'POST',
      body: data,
    }),

  createGoogleResponsiveDisplayAd: (
    adGroupId: string,
    data: {
      headlines: string[];
      longHeadline: string;
      descriptions: string[];
      businessName: string;
      finalUrls: string[];
      imageAssetResourceName: string;
      status?: string;
    }
  ): Promise<unknown> =>
    hospitalRequest(`/marketing/google/ads/ad-groups/${adGroupId}/responsive-display`, {
      method: 'POST',
      body: data,
    }),

  uploadGoogleImageFile: (file: File): Promise<ImageAssetResponse> =>
    multipartUpload(`${HOSPITAL_API_V1}/marketing/google/ads/assets/images/upload`, file),

  uploadGoogleImageUrl: (imageUrl: string, name?: string): Promise<ImageAssetResponse> =>
    hospitalRequest('/marketing/google/ads/assets/images/from-url', {
      method: 'POST',
      body: { imageUrl, name },
    }),

  getGoogleCampaign: (campaignId: string): Promise<GoogleCampaign> =>
    hospitalRequest(`/marketing/campaigns/${campaignId}`),

  listGoogleAds: (adGroupId?: string): Promise<GoogleAd[]> =>
    hospitalRequest(adGroupId ? `/marketing/google/ads?adGroupId=${adGroupId}` : '/marketing/google/ads'),

  listGoogleLeadForms: (): Promise<GoogleLeadFormResponse[]> =>
    hospitalRequest('/marketing/campaigns/google-lead-forms'),

  syncGoogleLeadForms: (): Promise<GoogleLeadFormResponse[]> =>
    hospitalRequest('/marketing/campaigns/google-lead-forms/sync', { method: 'POST' }),

  getGoogleLeadForm: (campaignId: string): Promise<GoogleLeadFormResponse> =>
    hospitalRequest(`/marketing/campaigns/${campaignId}/google-lead-form`),

  createGoogleLeadForm: (
    campaignId: string,
    data: {
      businessName: string;
      headline: string;
      description: string;
      callToAction: string;
      callToActionDescription: string;
      privacyPolicyUrl: string;
      fields: string[];
      customQuestions?: string[];
      googleKey: string;
    }
  ): Promise<GoogleLeadFormResponse> =>
    hospitalRequest(`/marketing/campaigns/${campaignId}/google-lead-form`, {
      method: 'POST',
      body: data,
    }),

  // Meta Ads Flow
  listMetaCampaigns: (): Promise<MetaCampaign[]> => metaRequest('/campaigns'),

  syncMetaCampaigns: (): Promise<MetaCampaign[]> =>
    metaRequest('/campaigns/sync', { method: 'POST' }),

  getMetaCampaignDetail: (campaignId: string): Promise<MetaCampaignDetailResponse> =>
    metaRequest(`/campaigns/${campaignId}`),

  createMetaCampaign: (data: CreateMetaCampaignPayload): Promise<unknown> =>
    metaRequest('/campaigns', { method: 'POST', body: data }),

  uploadMetaAdImage: (file: File): Promise<MetaImageUploadResponse> =>
    multipartUpload(`${ROOT_BASE}/api/integrations/meta/campaigns/ad-images`, file),

  createMetaAdSet: (
    campaignId: string,
    data: {
      adSetName: string;
      dailyBudget: number;
      targeting: Record<string, unknown>;
      optimizationGoal: string;
    }
  ): Promise<MetaAdSet> =>
    metaRequest(`/campaigns/${campaignId}/ad-sets`, { method: 'POST', body: data }),

  createMetaAd: (
    adSetId: string,
    data: {
      adName: string;
      primaryText: string;
      headline: string;
      linkUrl?: string;
      imageUrl?: string;
      imageHash?: string;
      callToActionType: string;
      leadFormId?: string;
    }
  ): Promise<MetaAd> =>
    metaRequest(`/campaigns/ad-sets/${adSetId}/ads`, { method: 'POST', body: data }),

  listMetaLeadForms: (): Promise<MetaLeadForm[]> => metaRequest('/lead-forms'),

  syncMetaLeadForms: (): Promise<MetaLeadForm[]> =>
    metaRequest('/lead-forms/sync', { method: 'POST' }),

  createMetaLeadForm: (data: {
    name: string;
    fields: string[];
    customQuestions?: string[];
    privacyPolicyUrl: string;
    followUpActionUrl?: string;
  }): Promise<MetaLeadForm> =>
    metaRequest('/lead-forms', { method: 'POST', body: data }),

  updateMetaCampaignStatus: (campaignId: string, status: 'ACTIVE' | 'PAUSED'): Promise<MetaCampaign> =>
    metaRequest(`/campaigns/${campaignId}/status`, { method: 'PATCH', body: { status } }),

  updateMetaAdSetStatus: (adSetId: string, status: 'ACTIVE' | 'PAUSED'): Promise<unknown> =>
    metaRequest(`/campaigns/ad-sets/${adSetId}/status`, { method: 'PATCH', body: { status } }),

  updateMetaAdStatus: (adId: string, status: 'ACTIVE' | 'PAUSED'): Promise<unknown> =>
    metaRequest(`/campaigns/ads/${adId}/status`, { method: 'PATCH', body: { status } }),
};
