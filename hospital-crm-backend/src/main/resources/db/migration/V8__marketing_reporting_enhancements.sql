ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN reporting_level VARCHAR(32) NOT NULL DEFAULT 'CAMPAIGN';
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN breakdown_key VARCHAR(128) NOT NULL DEFAULT 'NONE';
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN cost_per_conversion NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN conversions_value NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN conversions_value_per_cost NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN view_through_conversions NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN interactions BIGINT;
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN interaction_rate NUMERIC(18,8);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN invalid_clicks BIGINT;
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN invalid_click_rate NUMERIC(18,8);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN inline_link_click_ctr NUMERIC(18,8);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN outbound_clicks BIGINT;
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN cost_per_outbound_click NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN landing_page_views BIGINT;
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN cost_per_landing_page_view NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN lead_actions BIGINT;
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN cost_per_lead_action NUMERIC(18,6);
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN attribution_context TEXT;
ALTER TABLE marketing_campaign_daily_metrics ADD COLUMN raw_payload TEXT;

ALTER TABLE marketing_campaign_daily_metrics DROP CONSTRAINT uq_campaign_daily_metric;

ALTER TABLE marketing_campaign_daily_metrics
    ADD CONSTRAINT uq_campaign_daily_metric
        UNIQUE (organization_id, provider, account_id, campaign_id, metric_date, reporting_level, breakdown_key);

CREATE INDEX idx_campaign_metrics_org_provider_date
    ON marketing_campaign_daily_metrics(organization_id, provider, metric_date);
