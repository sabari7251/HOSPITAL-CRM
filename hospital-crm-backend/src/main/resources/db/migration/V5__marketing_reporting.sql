CREATE TABLE marketing_campaign_daily_metrics (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider VARCHAR(32) NOT NULL,
    account_id VARCHAR(128) NOT NULL,
    campaign_id VARCHAR(128) NOT NULL,
    campaign_name VARCHAR(255),
    campaign_status VARCHAR(32),
    metric_date DATE NOT NULL,
    currency_code VARCHAR(16),
    impressions BIGINT NOT NULL DEFAULT 0,
    reach BIGINT,
    clicks BIGINT NOT NULL DEFAULT 0,
    link_clicks BIGINT,
    spend NUMERIC(18,6) NOT NULL DEFAULT 0,
    conversions NUMERIC(18,6),
    ctr NUMERIC(18,8),
    cpc NUMERIC(18,6),
    cpm NUMERIC(18,6),
    frequency NUMERIC(18,6),
    synced_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_campaign_daily_metric UNIQUE(organization_id, provider, account_id, campaign_id, metric_date)
);
CREATE INDEX idx_campaign_metrics_org_date ON marketing_campaign_daily_metrics(organization_id, metric_date);
CREATE INDEX idx_campaign_metrics_org_provider ON marketing_campaign_daily_metrics(organization_id, provider, account_id);

CREATE TABLE marketing_reporting_syncs (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider VARCHAR(32) NOT NULL,
    account_id VARCHAR(128) NOT NULL,
    status VARCHAR(24) NOT NULL,
    range_start DATE NOT NULL,
    range_end DATE NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    records_synced INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    CONSTRAINT uq_reporting_sync_account UNIQUE(organization_id, provider, account_id)
);
