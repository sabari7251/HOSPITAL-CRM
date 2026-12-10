CREATE TABLE leads (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    lead_type VARCHAR(30),
    email VARCHAR(255),
    mobile_number VARCHAR(20) NOT NULL,
    preferred_contact_method VARCHAR(20),
    preferred_language VARCHAR(50),
    preferred_facility VARCHAR(150),
    enquiry_summary TEXT,
    lead_source VARCHAR(50),
    campaign VARCHAR(150),
    referral_details VARCHAR(200),
    lead_status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    owner_id BIGINT,
    team_id BIGINT,
    marketing_platform VARCHAR(30),
    platform_lead_id VARCHAR(100),
    campaign_id VARCHAR(100),
    ad_group_id VARCHAR(100),
    ad_id VARCHAR(100),
    click_id VARCHAR(255),
    conversion_value NUMERIC(18, 2),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_lead_platform_event UNIQUE (organization_id, marketing_platform, platform_lead_id)
);

CREATE INDEX idx_leads_org_created ON leads(organization_id, created_at DESC);
CREATE INDEX idx_leads_org_status ON leads(organization_id, lead_status);
CREATE INDEX idx_leads_org_campaign ON leads(organization_id, campaign_id);
