-- Prazos explicitamente confirmados por advogado. Sugestões não entram nesta tabela.
CREATE TABLE IF NOT EXISTS f017_case_confirmed_deadlines (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    case_id uuid NOT NULL,
    due_date date NOT NULL,
    confirmed_by text NOT NULL,
    confirmed_at timestamptz NOT NULL DEFAULT now(),
    revoked_by text,
    revoked_at timestamptz,
    FOREIGN KEY (tenant_id, case_id) REFERENCES f102_cases(tenant_id, id) ON DELETE RESTRICT,
    CHECK ((revoked_at IS NULL) = (revoked_by IS NULL))
);
CREATE INDEX IF NOT EXISTS f017_deadlines_tenant_date_idx
    ON f017_case_confirmed_deadlines (tenant_id, due_date, case_id) WHERE revoked_at IS NULL;
-- Atos distintos podem vencer no mesmo dia. O UUID identifica a intenção de confirmação.
ALTER TABLE f017_case_confirmed_deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE f017_case_confirmed_deadlines FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS f017_deadlines_read ON f017_case_confirmed_deadlines;
CREATE POLICY f017_deadlines_read ON f017_case_confirmed_deadlines FOR SELECT
    USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f017_deadlines_insert ON f017_case_confirmed_deadlines;
CREATE POLICY f017_deadlines_insert ON f017_case_confirmed_deadlines FOR INSERT
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid
        AND current_setting('app.role', true) = 'advogado'
        AND confirmed_by = current_setting('app.user_id', true)
        AND revoked_at IS NULL AND revoked_by IS NULL);
DROP POLICY IF EXISTS f017_deadlines_revoke ON f017_case_confirmed_deadlines;
CREATE POLICY f017_deadlines_revoke ON f017_case_confirmed_deadlines FOR UPDATE
    USING (tenant_id = current_setting('app.tenant_id', true)::uuid
        AND current_setting('app.role', true) = 'advogado')
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid
        AND current_setting('app.role', true) = 'advogado'
        AND revoked_by = current_setting('app.user_id', true) AND revoked_at IS NOT NULL);
CREATE OR REPLACE FUNCTION f017_deadlines_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF (NEW.id, NEW.tenant_id, NEW.case_id, NEW.due_date, NEW.confirmed_by, NEW.confirmed_at)
        IS DISTINCT FROM
       (OLD.id, OLD.tenant_id, OLD.case_id, OLD.due_date, OLD.confirmed_by, OLD.confirmed_at)
       OR OLD.revoked_at IS NOT NULL THEN
        RAISE EXCEPTION 'Prazo confirmado é imutável; revogue e confirme um novo registro';
    END IF;
    RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS f017_deadlines_immutable ON f017_case_confirmed_deadlines;
CREATE TRIGGER f017_deadlines_immutable BEFORE UPDATE ON f017_case_confirmed_deadlines
    FOR EACH ROW EXECUTE FUNCTION f017_deadlines_immutable();
