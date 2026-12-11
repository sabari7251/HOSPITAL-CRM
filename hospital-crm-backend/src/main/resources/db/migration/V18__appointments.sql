CREATE TABLE IF NOT EXISTS appointments (
    id                  UUID PRIMARY KEY,
    organization_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    patient_id          UUID NOT NULL,
    patient_first_name  VARCHAR(120),
    patient_last_name   VARCHAR(120),
    doctor_id           VARCHAR(64),
    appointment_date    DATE NOT NULL,
    appointment_time    VARCHAR(16) NOT NULL,
    service_type        VARCHAR(100),
    room_number         VARCHAR(64),
    status              VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
    confirmation_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    notes               TEXT,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_org_date
    ON appointments(organization_id, appointment_date, appointment_time);
