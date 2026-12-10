-- Ad Set / Ad Group and Ad level daily metrics for drill-down reporting

CREATE TABLE IF NOT EXISTS marketing_ad_set_daily_metrics (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider        VARCHAR(32) NOT NULL,
    account_id      VARCHAR(128) NOT NULL,
    campaign_id     VARCHAR(128) NOT NULL,
    ad_set_id       VARCHAR(128) NOT NULL,
    ad_set_name     VARCHAR(255),
    status          VARCHAR(32),
    metric_date     DATE NOT NULL,
    currency_code   VARCHAR(16),
    impressions     BIGINT NOT NULL DEFAULT 0,
    clicks          BIGINT NOT NULL DEFAULT 0,
    spend           NUMERIC(18, 6) NOT NULL DEFAULT 0,
    conversions     NUMERIC(18, 6) DEFAULT 0,
    ctr             NUMERIC(18, 8),
    cpc             NUMERIC(18, 6),
    cpm             NUMERIC(18, 6),
    synced_at       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ad_set_daily_metric UNIQUE (organization_id, provider, account_id, ad_set_id, metric_date)
);

CREATE INDEX IF NOT EXISTS idx_ad_set_metrics_campaign ON marketing_ad_set_daily_metrics(organization_id, campaign_id, metric_date);

CREATE TABLE IF NOT EXISTS marketing_ad_daily_metrics (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider        VARCHAR(32) NOT NULL,
    account_id      VARCHAR(128) NOT NULL,
    campaign_id     VARCHAR(128) NOT NULL,
    ad_set_id       VARCHAR(128) NOT NULL,
    ad_id           VARCHAR(128) NOT NULL,
    ad_name         VARCHAR(255),
    status          VARCHAR(32),
    metric_date     DATE NOT NULL,
    currency_code   VARCHAR(16),
    impressions     BIGINT NOT NULL DEFAULT 0,
    clicks          BIGINT NOT NULL DEFAULT 0,
    spend           NUMERIC(18, 6) NOT NULL DEFAULT 0,
    conversions     NUMERIC(18, 6) DEFAULT 0,
    ctr             NUMERIC(18, 8),
    cpc             NUMERIC(18, 6),
    cpm             NUMERIC(18, 6),
    synced_at       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ad_daily_metric UNIQUE (organization_id, provider, account_id, ad_id, metric_date)
);

CREATE INDEX IF NOT EXISTS idx_ad_metrics_ad_set ON marketing_ad_daily_metrics(organization_id, ad_set_id, metric_date);
