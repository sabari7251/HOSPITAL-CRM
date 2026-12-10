CREATE TABLE google_lead_forms (
    form_id VARCHAR(64) PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL REFERENCES marketing_campaigns(id) ON DELETE CASCADE,
    google_campaign_id VARCHAR(64) NOT NULL,
    google_resource_name VARCHAR(255) NOT NULL,
    webhook_secret_hash VARCHAR(64) NOT NULL,
    schema_version INTEGER NOT NULL DEFAULT 1,
    webhook_url TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE (campaign_id)
);

CREATE TABLE google_lead_webhook_events (
    id UUID PRIMARY KEY,
    form_id VARCHAR(64),
    organization_id UUID,
    external_lead_id VARCHAR(255) NOT NULL UNIQUE,
    payload JSONB NOT NULL,
    processing_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    processing_attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_google_lead_events_pending ON google_lead_webhook_events(processing_status, received_at);
