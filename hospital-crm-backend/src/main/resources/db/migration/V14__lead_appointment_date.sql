ALTER TABLE leads
    ADD COLUMN IF NOT EXISTS appointment_date DATE;

CREATE INDEX IF NOT EXISTS idx_leads_org_appointment_date
    ON leads (organization_id, appointment_date);
