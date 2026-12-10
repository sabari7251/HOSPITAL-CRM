CREATE TABLE IF NOT EXISTS ad_approval_requests (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    provider VARCHAR(20) NOT NULL,
    request_type VARCHAR(40) NOT NULL,
    campaign_id UUID,
    parent_group_id UUID,
    campaign_name VARCHAR(255),
    group_name VARCHAR(255),
    ad_name VARCHAR(255) NOT NULL,
    preview_image_url TEXT,
    payload_json TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_APPROVAL',
    requested_by VARCHAR(150),
    reviewed_by VARCHAR(150),
    rejection_reason TEXT,
    created_resource_id VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_ad_approvals_org_status
    ON ad_approval_requests (organization_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS lead_conversion_approvals (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    lead_id UUID NOT NULL,
    request_reason TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    requested_by VARCHAR(150),
    reviewed_by VARCHAR(150),
    review_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_lead_conv_approvals_org_status
    ON lead_conversion_approvals (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_conv_approvals_lead
    ON lead_conversion_approvals (organization_id, lead_id, status);
