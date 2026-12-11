ALTER TABLE google_lead_forms
    ADD COLUMN IF NOT EXISTS business_name VARCHAR(64),
    ADD COLUMN IF NOT EXISTS headline VARCHAR(64),
    ADD COLUMN IF NOT EXISTS description VARCHAR(255),
    ADD COLUMN IF NOT EXISTS call_to_action VARCHAR(64),
    ADD COLUMN IF NOT EXISTS call_to_action_description VARCHAR(64),
    ADD COLUMN IF NOT EXISTS privacy_policy_url TEXT,
    ADD COLUMN IF NOT EXISTS fields_json TEXT,
    ADD COLUMN IF NOT EXISTS custom_questions_json TEXT;
