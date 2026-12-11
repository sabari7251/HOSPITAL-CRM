ALTER TABLE lead_services
    ADD COLUMN IF NOT EXISTS service_id VARCHAR(100);
