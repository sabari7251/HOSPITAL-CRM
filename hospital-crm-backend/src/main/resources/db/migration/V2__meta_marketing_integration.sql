ALTER TABLE marketing_oauth_state_tokens ADD COLUMN initiated_by VARCHAR(255);

CREATE TABLE meta_selected_accounts (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
    connection_id UUID NOT NULL REFERENCES marketing_oauth_integrations(id) ON DELETE CASCADE,
    external_ad_account_id VARCHAR(128) NOT NULL,
    page_id VARCHAR(128),
    instagram_account_id VARCHAR(128),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_meta_selected_connection ON meta_selected_accounts(connection_id);

CREATE TABLE meta_campaigns (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    ad_account_id UUID NOT NULL REFERENCES meta_selected_accounts(id) ON DELETE CASCADE,
    external_campaign_id VARCHAR(128) NOT NULL,
    name VARCHAR(255) NOT NULL,
    objective VARCHAR(80) NOT NULL,
    status VARCHAR(32) NOT NULL,
    special_ad_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_meta_campaign_external UNIQUE(organization_id, external_campaign_id)
);
CREATE INDEX idx_meta_campaigns_org_status ON meta_campaigns(organization_id,status);

CREATE TABLE meta_ad_sets (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL REFERENCES meta_campaigns(id) ON DELETE CASCADE,
    external_ad_set_id VARCHAR(128) NOT NULL,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL,
    budget_type VARCHAR(16) NOT NULL,
    budget_amount BIGINT NOT NULL,
    targeting JSONB NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_meta_adset_external UNIQUE(organization_id, external_ad_set_id)
);
CREATE INDEX idx_meta_adsets_campaign ON meta_ad_sets(organization_id,campaign_id);

CREATE TABLE meta_ads (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    ad_set_id UUID NOT NULL REFERENCES meta_ad_sets(id) ON DELETE CASCADE,
    external_ad_id VARCHAR(128) NOT NULL,
    external_creative_id VARCHAR(128),
    name VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL,
    creative JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_meta_ad_external UNIQUE(organization_id,external_ad_id)
);
CREATE INDEX idx_meta_ads_adset ON meta_ads(organization_id,ad_set_id);

CREATE TABLE meta_ad_insights (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    external_object_id VARCHAR(128) NOT NULL,
    object_level VARCHAR(16) NOT NULL,
    insight_date DATE NOT NULL,
    impressions BIGINT,
    reach BIGINT,
    clicks BIGINT,
    link_clicks BIGINT,
    spend NUMERIC(18,6),
    ctr NUMERIC(18,6),
    cpc NUMERIC(18,6),
    cpm NUMERIC(18,6),
    frequency NUMERIC(18,6),
    raw_metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
    synced_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_meta_insight_daily UNIQUE(organization_id,external_object_id,object_level,insight_date)
);
CREATE INDEX idx_meta_insights_org_date ON meta_ad_insights(organization_id,insight_date);

CREATE TABLE meta_webhook_events (
    id UUID PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    event_type VARCHAR(64) NOT NULL,
    external_lead_id VARCHAR(128),
    payload JSONB NOT NULL,
    processing_status VARCHAR(32) NOT NULL,
    error_message TEXT,
    received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_meta_webhook_lead UNIQUE(external_lead_id)
);
CREATE INDEX idx_meta_webhook_status ON meta_webhook_events(processing_status,received_at);
