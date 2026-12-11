ALTER TABLE crm_users
    ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255),
    ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS admin_profiles (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL UNIQUE REFERENCES crm_users(id) ON DELETE CASCADE,
    is_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
    can_manage_integrations BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS manager_profiles (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL UNIQUE REFERENCES crm_users(id) ON DELETE CASCADE,
    department_scope VARCHAR(100),
    supervised_team_name VARCHAR(120),
    can_approve_ads BOOLEAN NOT NULL DEFAULT TRUE,
    can_assign_workflows BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_desk_profiles (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL UNIQUE REFERENCES crm_users(id) ON DELETE CASCADE,
    employee_code VARCHAR(50),
    shift_window VARCHAR(80),
    max_active_leads INT NOT NULL DEFAULT 50,
    specialization VARCHAR(150),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content_manager_profiles (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL UNIQUE REFERENCES crm_users(id) ON DELETE CASCADE,
    primary_channel VARCHAR(50),
    specialization VARCHAR(150),
    portfolio_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Backfill role profiles for any existing crm_users
INSERT INTO admin_profiles (id, organization_id, user_id, is_super_admin, can_manage_integrations)
SELECT u.id, u.organization_id, u.id, TRUE, TRUE
FROM crm_users u
WHERE u.department = 'ADMIN'
  AND NOT EXISTS (SELECT 1 FROM admin_profiles p WHERE p.user_id = u.id);

INSERT INTO manager_profiles (id, organization_id, user_id, department_scope)
SELECT u.id, u.organization_id, u.id, 'ALL'
FROM crm_users u
WHERE u.department = 'MANAGER'
  AND NOT EXISTS (SELECT 1 FROM manager_profiles p WHERE p.user_id = u.id);

INSERT INTO service_desk_profiles (id, organization_id, user_id, max_active_leads)
SELECT u.id, u.organization_id, u.id, 50
FROM crm_users u
WHERE u.department = 'SERVICE_DESK'
  AND NOT EXISTS (SELECT 1 FROM service_desk_profiles p WHERE p.user_id = u.id);

INSERT INTO content_manager_profiles (id, organization_id, user_id, primary_channel)
SELECT u.id, u.organization_id, u.id, 'ALL'
FROM crm_users u
WHERE u.department = 'CONTENT_MANAGER'
  AND NOT EXISTS (SELECT 1 FROM content_manager_profiles p WHERE p.user_id = u.id);
