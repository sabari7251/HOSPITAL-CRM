-- Admin Module: Users, Roles, Permissions, Ad Engine Configurations, and Google/Meta Failure Queries

CREATE TABLE IF NOT EXISTS crm_roles (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    code            VARCHAR(64) NOT NULL,
    name            VARCHAR(120) NOT NULL,
    department      VARCHAR(64) NOT NULL,
    description     VARCHAR(500),
    is_system       BOOLEAN NOT NULL DEFAULT FALSE,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_crm_roles_org_code UNIQUE (organization_id, code)
);

CREATE INDEX IF NOT EXISTS idx_crm_roles_org ON crm_roles(organization_id);

CREATE TABLE IF NOT EXISTS crm_permissions (
    id          UUID PRIMARY KEY,
    code        VARCHAR(100) NOT NULL UNIQUE,
    module      VARCHAR(64) NOT NULL,
    name        VARCHAR(150) NOT NULL,
    description VARCHAR(500),
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crm_role_permissions (
    role_id       UUID NOT NULL REFERENCES crm_roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES crm_permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS crm_users (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    phone           VARCHAR(32),
    department      VARCHAR(64) NOT NULL,
    role_id         UUID REFERENCES crm_roles(id) ON DELETE SET NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_crm_users_org_email UNIQUE (organization_id, email)
);

CREATE INDEX IF NOT EXISTS idx_crm_users_org ON crm_users(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_users_role ON crm_users(role_id);

CREATE TABLE IF NOT EXISTS ad_engine_configs (
    id                     UUID PRIMARY KEY,
    organization_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider               VARCHAR(32) NOT NULL,
    enabled                BOOLEAN NOT NULL DEFAULT FALSE,
    account_id             VARCHAR(128),
    business_or_manager_id VARCHAR(128),
    pixel_or_conversion_id VARCHAR(128),
    webhook_url            VARCHAR(512),
    sync_interval_minutes  INTEGER NOT NULL DEFAULT 240,
    extra_config_json      TEXT,
    updated_by             VARCHAR(150),
    created_at             TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ad_engine_org_provider UNIQUE (organization_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_ad_engine_configs_org ON ad_engine_configs(organization_id);

CREATE TABLE IF NOT EXISTS integration_failure_queries (
    id                  UUID PRIMARY KEY,
    organization_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider            VARCHAR(32) NOT NULL,
    title               VARCHAR(200) NOT NULL,
    error_code          VARCHAR(64),
    description         TEXT NOT NULL,
    reported_by_user_id UUID REFERENCES crm_users(id) ON DELETE SET NULL,
    reported_by_name    VARCHAR(150),
    severity            VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    status              VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    resolution_notes    TEXT,
    resolved_by         VARCHAR(150),
    resolved_at         TIMESTAMP WITH TIME ZONE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_failure_queries_org_status ON integration_failure_queries(organization_id, status);
CREATE INDEX IF NOT EXISTS idx_failure_queries_provider ON integration_failure_queries(organization_id, provider);

-- Seed standard CRM permissions catalog
INSERT INTO crm_permissions (id, code, module, name, description) VALUES
    ('10000000-0000-0000-0000-000000000001', 'admin.config.manage', 'ADMIN', 'Manage Ad Engine Configuration', 'Configure Google and Meta ad engine settings and webhooks'),
    ('10000000-0000-0000-0000-000000000002', 'admin.failure_queries.manage', 'ADMIN', 'Resolve Integration Failure Queries', 'Review and resolve Google & Meta failure queries'),
    ('10000000-0000-0000-0000-000000000003', 'admin.users.manage', 'ADMIN', 'Manage Users', 'Create, update, activate, and deactivate CRM users'),
    ('10000000-0000-0000-0000-000000000004', 'admin.roles.manage', 'ADMIN', 'Manage Roles & Permissions', 'Create roles, assign roles to users, and configure access control'),
    ('10000000-0000-0000-0000-000000000005', 'manager.workflow.assign', 'MANAGER', 'Assign Workflows', 'Assign workflows to Service Desk and Content Marketing teams'),
    ('10000000-0000-0000-0000-000000000006', 'manager.dashboard.view', 'MANAGER', 'View Sales & Funnel Analytics', 'Access overall sales dashboard, funnel rate, and calling analytics'),
    ('10000000-0000-0000-0000-000000000007', 'manager.content.approve', 'MANAGER', 'Approve Marketing Content', 'Approve or reject blogs and marketing campaign content'),
    ('10000000-0000-0000-0000-000000000008', 'manager.leads.monitor', 'MANAGER', 'Monitor Lead Generation', 'Monitor team lead generation and individual service desk counts'),
    ('10000000-0000-0000-0000-000000000009', 'service_desk.leads.view', 'SERVICE_DESK', 'View Assigned Leads', 'View leads assigned to the service desk user'),
    ('10000000-0000-0000-0000-000000000010', 'service_desk.leads.manage', 'SERVICE_DESK', 'Manage & Convert Leads', 'Add services, enquiries, follow-ups, and convert leads'),
    ('10000000-0000-0000-0000-000000000011', 'service_desk.appointments.manage', 'SERVICE_DESK', 'Manage Appointments & Reminders', 'Schedule appointments and send follow-up reminders'),
    ('10000000-0000-0000-0000-000000000012', 'marketing.campaigns.manage', 'MARKETING_CONTENT', 'Manage Campaigns & Channels', 'Manage Google, Instagram, WhatsApp, and SEO campaigns'),
    ('10000000-0000-0000-0000-000000000013', 'marketing.content.manage', 'MARKETING_CONTENT', 'Create & Edit Content', 'Draft blogs and marketing content for manager approval'),
    ('10000000-0000-0000-0000-000000000014', 'marketing.failure_queries.report', 'MARKETING_CONTENT', 'Report Ad Engine Failure Queries', 'Submit Google and Meta failure queries to Admin')
ON CONFLICT (code) DO NOTHING;
