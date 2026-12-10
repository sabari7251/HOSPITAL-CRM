-- Preferred Service on Leads, Sequential Lead Stage Transition History, and Manager -> Content Manager Tasks

ALTER TABLE leads
    ADD COLUMN IF NOT EXISTS preferred_service VARCHAR(150);

CREATE TABLE IF NOT EXISTS lead_stage_history (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    lead_id         UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    from_status     VARCHAR(30) NOT NULL,
    to_status       VARCHAR(30) NOT NULL,
    reason          TEXT NOT NULL,
    changed_by      VARCHAR(150),
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lead_stage_history_lead ON lead_stage_history(organization_id, lead_id, created_at DESC);

CREATE TABLE IF NOT EXISTS content_tasks (
    id                   UUID PRIMARY KEY,
    organization_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title                VARCHAR(200) NOT NULL,
    service_name         VARCHAR(150),
    campaign_requirement VARCHAR(200),
    instructions         TEXT NOT NULL,
    assigned_to_user_id  UUID REFERENCES crm_users(id) ON DELETE SET NULL,
    assigned_by_name     VARCHAR(150),
    status               VARCHAR(32) NOT NULL DEFAULT 'ASSIGNED',
    due_at               TIMESTAMP WITH TIME ZONE,
    created_at           TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_tasks_org ON content_tasks(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_tasks_assignee ON content_tasks(organization_id, assigned_to_user_id);
