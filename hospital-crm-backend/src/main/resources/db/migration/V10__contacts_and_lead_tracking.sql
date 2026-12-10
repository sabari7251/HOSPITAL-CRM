-- Lead assignment/conversion tracking, Contacts (Patients/End Users), Lead Services, Notes & Follow-up Tasks

ALTER TABLE leads
    ADD COLUMN IF NOT EXISTS assigned_to_user_id UUID REFERENCES crm_users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS converted_contact_id UUID,
    ADD COLUMN IF NOT EXISTS converted_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_leads_assigned_user ON leads(organization_id, assigned_to_user_id);

CREATE TABLE IF NOT EXISTS contacts (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    first_name              VARCHAR(100) NOT NULL,
    last_name               VARCHAR(100),
    email                   VARCHAR(255),
    mobile_number           VARCHAR(20) NOT NULL,
    alternate_phone         VARCHAR(20),
    date_of_birth           DATE,
    gender                  VARCHAR(20),
    address                 VARCHAR(500),
    city                    VARCHAR(100),
    preferred_language      VARCHAR(50),
    preferred_facility      VARCHAR(150),
    lifecycle_stage         VARCHAR(32) NOT NULL DEFAULT 'LEAD',
    owner_user_id           UUID REFERENCES crm_users(id) ON DELETE SET NULL,
    converted_from_lead_id  UUID REFERENCES leads(id) ON DELETE SET NULL,
    notes_summary           TEXT,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contacts_org_created ON contacts(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contacts_org_stage ON contacts(organization_id, lifecycle_stage);

CREATE TABLE IF NOT EXISTS lead_services (
    id                  UUID PRIMARY KEY,
    organization_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    lead_id             UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    service_name        VARCHAR(150) NOT NULL,
    category            VARCHAR(100),
    enquiry_notes       TEXT,
    estimated_value     NUMERIC(18, 2),
    status              VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
    added_by_user_id    UUID REFERENCES crm_users(id) ON DELETE SET NULL,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lead_services_lead ON lead_services(organization_id, lead_id);

CREATE TABLE IF NOT EXISTS crm_notes (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    entity_type     VARCHAR(32) NOT NULL,
    entity_id       UUID NOT NULL,
    channel         VARCHAR(32) NOT NULL DEFAULT 'INTERNAL',
    body            TEXT NOT NULL,
    author_name     VARCHAR(150),
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_notes_entity ON crm_notes(organization_id, entity_type, entity_id, created_at DESC);

CREATE TABLE IF NOT EXISTS crm_follow_up_tasks (
    id                  UUID PRIMARY KEY,
    organization_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    entity_type         VARCHAR(32) NOT NULL,
    entity_id           UUID NOT NULL,
    title               VARCHAR(255) NOT NULL,
    channel             VARCHAR(32) NOT NULL DEFAULT 'CALL',
    due_at              TIMESTAMP WITH TIME ZONE,
    reminder_at         TIMESTAMP WITH TIME ZONE,
    status              VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    assigned_to_user_id UUID REFERENCES crm_users(id) ON DELETE SET NULL,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_tasks_entity ON crm_follow_up_tasks(organization_id, entity_type, entity_id, created_at DESC);
