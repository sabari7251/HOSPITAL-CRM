-- Organizations table (CRM multi-tenant ownership root)
CREATE TABLE IF NOT EXISTS organizations (
    id              UUID PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- OAuth integrations per organization & provider (GOOGLE, META, LINKEDIN)
CREATE TABLE IF NOT EXISTS marketing_oauth_integrations (
    id                          UUID PRIMARY KEY,
    organization_id             UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider                    VARCHAR(32) NOT NULL,
    status                      VARCHAR(32) NOT NULL,
    encrypted_access_token      TEXT,
    encrypted_refresh_token     TEXT,
    token_expires_at            TIMESTAMP WITH TIME ZONE,
    scopes                      VARCHAR(512),
    external_account_email      VARCHAR(255),
    connected_at                TIMESTAMP WITH TIME ZONE,
    disconnected_at             TIMESTAMP WITH TIME ZONE,
    created_at                  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_org_provider UNIQUE (organization_id, provider)
);

-- Short-lived OAuth2 CSRF state tokens
CREATE TABLE IF NOT EXISTS marketing_oauth_state_tokens (
    id              UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider        VARCHAR(32) NOT NULL,
    state_token     VARCHAR(255) NOT NULL UNIQUE,
    redirect_after  VARCHAR(512),
    expires_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    used            BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Connected Google Ads customer accounts per organization
CREATE TABLE IF NOT EXISTS google_ads_accounts (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    integration_id          UUID NOT NULL REFERENCES marketing_oauth_integrations(id) ON DELETE CASCADE,
    customer_id             VARCHAR(32) NOT NULL,
    descriptive_name        VARCHAR(255),
    currency_code           VARCHAR(16),
    time_zone               VARCHAR(64),
    test_account            BOOLEAN NOT NULL DEFAULT FALSE,
    manager_account         BOOLEAN NOT NULL DEFAULT FALSE,
    account_status          VARCHAR(32) NOT NULL,
    is_selected             BOOLEAN NOT NULL DEFAULT TRUE,
    last_synced_at          TIMESTAMP WITH TIME ZONE,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_google_ads_org_customer UNIQUE (organization_id, customer_id)
);

-- Campaign budgets
CREATE TABLE IF NOT EXISTS google_ads_campaign_budgets (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    google_ads_account_id   UUID NOT NULL REFERENCES google_ads_accounts(id) ON DELETE CASCADE,
    google_budget_id        VARCHAR(64) NOT NULL,
    resource_name           VARCHAR(255) NOT NULL,
    name                    VARCHAR(255) NOT NULL,
    amount_micros           BIGINT NOT NULL,
    delivery_method         VARCHAR(32) NOT NULL,
    explicitly_shared       BOOLEAN NOT NULL DEFAULT FALSE,
    status                  VARCHAR(32) NOT NULL,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_budget_resource UNIQUE (organization_id, resource_name)
);

-- CRM marketing campaigns mapped to Google Ads campaign resource IDs
CREATE TABLE IF NOT EXISTS marketing_campaigns (
    id                          UUID PRIMARY KEY,
    organization_id             UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    google_ads_account_id       UUID REFERENCES google_ads_accounts(id) ON DELETE SET NULL,
    budget_id                   UUID REFERENCES google_ads_campaign_budgets(id) ON DELETE SET NULL,
    provider                    VARCHAR(32) NOT NULL,
    google_campaign_id          VARCHAR(64),
    google_resource_name        VARCHAR(255),
    name                        VARCHAR(255) NOT NULL,
    advertising_channel_type    VARCHAR(64) NOT NULL,
    bidding_strategy_type       VARCHAR(64) NOT NULL,
    target_cpa_micros           BIGINT,
    target_roas                 DOUBLE PRECISION,
    status                      VARCHAR(32) NOT NULL,
    start_date                  DATE,
    end_date                    DATE,
    created_at                  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Google Ads ad groups
CREATE TABLE IF NOT EXISTS google_ads_ad_groups (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    campaign_id             UUID NOT NULL REFERENCES marketing_campaigns(id) ON DELETE CASCADE,
    google_ad_group_id      VARCHAR(64) NOT NULL,
    resource_name           VARCHAR(255) NOT NULL,
    name                    VARCHAR(255) NOT NULL,
    ad_group_type           VARCHAR(64) NOT NULL,
    cpc_bid_micros          BIGINT,
    status                  VARCHAR(32) NOT NULL,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Campaign location targeting criteria
CREATE TABLE IF NOT EXISTS google_ads_location_criteria (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    campaign_id             UUID NOT NULL REFERENCES marketing_campaigns(id) ON DELETE CASCADE,
    google_criterion_id     VARCHAR(64) NOT NULL,
    resource_name           VARCHAR(255) NOT NULL,
    geo_target_constant     VARCHAR(128) NOT NULL,
    location_name           VARCHAR(255),
    negative                BOOLEAN NOT NULL DEFAULT FALSE,
    status                  VARCHAR(32) NOT NULL,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Ad group keywords
CREATE TABLE IF NOT EXISTS google_ads_keywords (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    ad_group_id             UUID NOT NULL REFERENCES google_ads_ad_groups(id) ON DELETE CASCADE,
    google_criterion_id     VARCHAR(64) NOT NULL,
    resource_name           VARCHAR(255) NOT NULL,
    keyword_text            VARCHAR(255) NOT NULL,
    match_type              VARCHAR(32) NOT NULL,
    cpc_bid_micros          BIGINT,
    negative                BOOLEAN NOT NULL DEFAULT FALSE,
    status                  VARCHAR(32) NOT NULL,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Responsive search advertisements
CREATE TABLE IF NOT EXISTS google_ads_advertisements (
    id                      UUID PRIMARY KEY,
    organization_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    ad_group_id             UUID NOT NULL REFERENCES google_ads_ad_groups(id) ON DELETE CASCADE,
    google_ad_id            VARCHAR(64) NOT NULL,
    resource_name           VARCHAR(255) NOT NULL,
    ad_type                 VARCHAR(64) NOT NULL,
    headlines_json          TEXT NOT NULL,
    descriptions_json       TEXT NOT NULL,
    final_urls_json         TEXT NOT NULL,
    path1                   VARCHAR(30),
    path2                   VARCHAR(30),
    status                  VARCHAR(32) NOT NULL,
    approval_status         VARCHAR(64),
    policy_topics_json      TEXT,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_oauth_org_provider ON marketing_oauth_integrations(organization_id, provider);
CREATE INDEX idx_gads_accounts_org ON google_ads_accounts(organization_id);
CREATE INDEX idx_gads_budgets_org ON google_ads_campaign_budgets(organization_id);
CREATE INDEX idx_campaigns_org_status ON marketing_campaigns(organization_id, status);
CREATE INDEX idx_ad_groups_campaign ON google_ads_ad_groups(campaign_id);
CREATE INDEX idx_loc_criteria_campaign ON google_ads_location_criteria(campaign_id);
CREATE INDEX idx_keywords_ad_group ON google_ads_keywords(ad_group_id);
CREATE INDEX idx_ads_ad_group ON google_ads_advertisements(ad_group_id);
