CREATE TABLE meta_lead_forms (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    page_id VARCHAR(128) NOT NULL,
    external_form_id VARCHAR(128) NOT NULL,
    meta_campaign_id UUID REFERENCES meta_campaigns(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    locale VARCHAR(32) NOT NULL DEFAULT 'EN_US',
    questions JSONB NOT NULL DEFAULT '[]'::jsonb,
    privacy_policy_url TEXT NOT NULL,
    follow_up_action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_meta_lead_form_external UNIQUE (organization_id, external_form_id)
);

CREATE INDEX idx_meta_lead_forms_org_page ON meta_lead_forms(organization_id, page_id);

ALTER TABLE meta_webhook_events ADD COLUMN processing_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE meta_webhook_events ADD COLUMN form_id VARCHAR(128);
ALTER TABLE meta_webhook_events ADD COLUMN page_id VARCHAR(128);
CREATE INDEX idx_meta_webhook_org_form ON meta_webhook_events(organization_id, form_id);
