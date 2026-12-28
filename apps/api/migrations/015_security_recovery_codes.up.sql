-- Códigos pertencem à identidade do provedor, independentemente da empresa.
CREATE TABLE IF NOT EXISTS security_recovery_codes (
    id uuid PRIMARY KEY,
    subject uuid NOT NULL,
    digest text NOT NULL CHECK (length(digest) = 64),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    invalidated_at timestamptz,
    UNIQUE (subject, digest)
);
CREATE TABLE IF NOT EXISTS security_recovery_attempts (
    subject uuid PRIMARY KEY,
    window_start timestamptz NOT NULL DEFAULT now(),
    attempts integer NOT NULL CHECK (attempts >= 0)
);
CREATE TABLE IF NOT EXISTS security_recovery_requests (
    id uuid PRIMARY KEY,
    subject uuid NOT NULL,
    code_id uuid NOT NULL REFERENCES security_recovery_codes(id),
    status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'encerrada')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (code_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS security_recovery_pending_subject
    ON security_recovery_requests(subject) WHERE status = 'pendente';

ALTER TABLE security_recovery_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_recovery_codes FORCE ROW LEVEL SECURITY;
ALTER TABLE security_recovery_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_recovery_attempts FORCE ROW LEVEL SECURITY;
ALTER TABLE security_recovery_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_recovery_requests FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS recovery_codes_subject ON security_recovery_codes;
CREATE POLICY recovery_codes_subject ON security_recovery_codes
    USING (subject = NULLIF(current_setting('app.user_id', true), '')::uuid)
    WITH CHECK (subject = NULLIF(current_setting('app.user_id', true), '')::uuid);
DROP POLICY IF EXISTS recovery_attempts_subject ON security_recovery_attempts;
CREATE POLICY recovery_attempts_subject ON security_recovery_attempts
    USING (subject = NULLIF(current_setting('app.user_id', true), '')::uuid)
    WITH CHECK (subject = NULLIF(current_setting('app.user_id', true), '')::uuid);
DROP POLICY IF EXISTS recovery_requests_subject ON security_recovery_requests;
CREATE POLICY recovery_requests_subject ON security_recovery_requests
    USING (subject = NULLIF(current_setting('app.user_id', true), '')::uuid)
    WITH CHECK (subject = NULLIF(current_setting('app.user_id', true), '')::uuid);
