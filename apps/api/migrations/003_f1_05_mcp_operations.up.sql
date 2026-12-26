-- F1-05: execução MCP limitada ao domínio implementado, com replay idempotente.
CREATE TABLE IF NOT EXISTS f102_mcp_operation_results (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    actor_user_id text NOT NULL CHECK (length(trim(actor_user_id)) BETWEEN 1 AND 200),
    request_id text NOT NULL CHECK (length(trim(request_id)) BETWEEN 1 AND 200),
    idempotency_key text NOT NULL CHECK (length(trim(idempotency_key)) BETWEEN 1 AND 200),
    tool text NOT NULL CHECK (length(trim(tool)) BETWEEN 1 AND 120),
    input_schema_version text NOT NULL CHECK (input_schema_version = '1'),
    input_hash text NOT NULL CHECK (input_hash ~ '^[0-9a-f]{64}$'),
    output_hash text NOT NULL CHECK (output_hash ~ '^[0-9a-f]{64}$'),
    event_hash text NOT NULL CHECK (event_hash ~ '^[0-9a-f]{64}$'),
    status text NOT NULL CHECK (status IN ('SUCCEEDED')),
    result jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT f102_mcp_operation_results_tenant_key UNIQUE (tenant_id, idempotency_key),
    CONSTRAINT f102_mcp_operation_results_tenant_fk
        FOREIGN KEY (tenant_id) REFERENCES f102_tenants (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS f102_mcp_operation_results_tenant_created_idx
    ON f102_mcp_operation_results (tenant_id, created_at DESC, id DESC);

ALTER TABLE f102_mcp_operation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE f102_mcp_operation_results FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f102_mcp_operation_results_select ON f102_mcp_operation_results;
CREATE POLICY f102_mcp_operation_results_select ON f102_mcp_operation_results
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f102_mcp_operation_results_insert ON f102_mcp_operation_results;
CREATE POLICY f102_mcp_operation_results_insert ON f102_mcp_operation_results
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f102_mcp_operation_results IS
    'Resultados MCP bem-sucedidos; a chave de idempotência impede replay com efeito duplicado.';

CREATE OR REPLACE FUNCTION f102_reject_mcp_operation_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'f102_mcp_operation_results é append-only';
END;
$$;

DROP TRIGGER IF EXISTS f102_mcp_operation_results_immutable ON f102_mcp_operation_results;
DROP TRIGGER IF EXISTS f102_mcp_operation_results_immutable_truncate ON f102_mcp_operation_results;
CREATE TRIGGER f102_mcp_operation_results_immutable
    BEFORE UPDATE OR DELETE ON f102_mcp_operation_results
    FOR EACH ROW EXECUTE FUNCTION f102_reject_mcp_operation_mutation();
CREATE TRIGGER f102_mcp_operation_results_immutable_truncate
    BEFORE TRUNCATE ON f102_mcp_operation_results
    FOR EACH STATEMENT EXECUTE FUNCTION f102_reject_mcp_operation_mutation();
