import { hospitalRequest } from './hospitalClient';
import type { LeadStageHistory, LeadStatus } from './leadsApi';

export type ApprovalStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
export type LeadConversionApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AdApprovalSubmitPayload {
  provider: 'GOOGLE' | 'META';
  requestType: 'GOOGLE_SEARCH_AD' | 'GOOGLE_DISPLAY_AD' | 'META_CAMPAIGN_WITH_AD' | 'META_AD';
  campaignId?: string;
  parentGroupId?: string;
  campaignName?: string;
  groupName?: string;
  adName: string;
  previewImageUrl?: string;
  requestedBy?: string;
  payload: Record<string, unknown>;
}

export interface AdApprovalItem {
  id: string;
  provider: 'GOOGLE' | 'META';
  requestType: 'GOOGLE_SEARCH_AD' | 'GOOGLE_DISPLAY_AD' | 'META_CAMPAIGN_WITH_AD' | 'META_AD';
  campaignId?: string | null;
  parentGroupId?: string | null;
  campaignName?: string | null;
  groupName?: string | null;
  adName: string;
  previewImageUrl?: string | null;
  payload: Record<string, unknown>;
  status: ApprovalStatus;
  requestedBy?: string | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  createdResourceId?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface LeadConversionApprovalItem {
  id: string;
  leadId: string;
  leadName: string;
  mobileNumber?: string | null;
  email?: string | null;
  preferredService?: string | null;
  assignedToUserName?: string | null;
  currentStatus: LeadStatus;
  requestReason: string;
  status: LeadConversionApprovalStatus;
  requestedBy?: string | null;
  reviewedBy?: string | null;
  reviewNote?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
  stageHistory: LeadStageHistory[];
}

export const approvalsApi = {
  submitAdApproval: (body: AdApprovalSubmitPayload): Promise<AdApprovalItem> =>
    hospitalRequest('/marketing/approvals/ads', { method: 'POST', body }),

  listAdApprovals: (status?: ApprovalStatus): Promise<AdApprovalItem[]> =>
    hospitalRequest(status ? `/marketing/approvals/ads?status=${status}` : '/marketing/approvals/ads'),

  approveAd: (id: string, reviewedBy?: string): Promise<AdApprovalItem> =>
    hospitalRequest(`/marketing/approvals/ads/${id}/approve`, {
      method: 'POST',
      body: { reviewedBy },
    }),

  rejectAd: (id: string, reason: string, reviewedBy?: string): Promise<AdApprovalItem> =>
    hospitalRequest(`/marketing/approvals/ads/${id}/reject`, {
      method: 'POST',
      body: { reason, reviewedBy },
    }),

  listLeadConversionApprovals: (status?: LeadConversionApprovalStatus): Promise<LeadConversionApprovalItem[]> =>
    hospitalRequest(status ? `/leads/conversion-approvals?status=${status}` : '/leads/conversion-approvals'),

  approveLeadConversion: (id: string, reviewedBy?: string): Promise<LeadConversionApprovalItem> =>
    hospitalRequest(`/leads/conversion-approvals/${id}/approve`, {
      method: 'POST',
      body: { reviewedBy },
    }),

  rejectLeadConversion: (id: string, reason: string, reviewedBy?: string): Promise<LeadConversionApprovalItem> =>
    hospitalRequest(`/leads/conversion-approvals/${id}/reject`, {
      method: 'POST',
      body: { reason, reviewedBy },
    }),
};
