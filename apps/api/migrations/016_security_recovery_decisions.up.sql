ALTER TABLE security_recovery_requests
    DROP CONSTRAINT IF EXISTS security_recovery_requests_status_check;
ALTER TABLE security_recovery_requests
    ADD CONSTRAINT security_recovery_requests_status_check
    CHECK (status IN ('pendente', 'concluida', 'rejeitada', 'expirada', 'encerrada'));
ALTER TABLE security_recovery_requests ADD COLUMN IF NOT EXISTS decided_at timestamptz;
ALTER TABLE security_recovery_requests ADD COLUMN IF NOT EXISTS decided_by text;
ALTER TABLE security_recovery_requests ADD COLUMN IF NOT EXISTS evidence_id uuid;

CREATE TABLE IF NOT EXISTS security_recovery_events (
    id uuid PRIMARY KEY,
    request_id uuid NOT NULL REFERENCES security_recovery_requests(id),
    subject uuid NOT NULL,
    event text NOT NULL CHECK (event IN ('pendente', 'concluida', 'rejeitada', 'expirada')),
    actor text NOT NULL,
    evidence_id uuid,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (request_id, event)
);
ALTER TABLE security_recovery_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_recovery_events FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS recovery_events_subject ON security_recovery_events;
CREATE POLICY recovery_events_subject ON security_recovery_events
    USING (subject = NULLIF(current_setting('app.user_id', true), '')::uuid)
    WITH CHECK (subject = NULLIF(current_setting('app.user_id', true), '')::uuid);
