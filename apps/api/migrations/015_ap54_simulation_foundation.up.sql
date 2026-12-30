-- AP-54a: fundação mínima e isolada para sessões de simulação.
-- Não cria rota, não referencia tabelas reais e não concede acesso ao PUBLIC.
-- A role dz23_simulacao_app é criada/configurada fora da migração, pelo ambiente.

CREATE SCHEMA IF NOT EXISTS simulacao;
REVOKE ALL ON SCHEMA simulacao FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA simulacao FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA simulacao FROM PUBLIC;

CREATE TABLE IF NOT EXISTS simulacao.sessoes (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    contract_version text NOT NULL DEFAULT 'v1'
        CHECK (contract_version IN ('v1')),
    state text NOT NULL DEFAULT 'preparada'
        CHECK (state IN (
            'preparada', 'bloqueada', 'em_fase', 'aguardando_advogado',
            'pausada', 'em_revisao', 'concluida', 'cancelada'
        )),
    rounds_used integer NOT NULL DEFAULT 0 CHECK (rounds_used >= 0),
    tokens_used bigint NOT NULL DEFAULT 0 CHECK (tokens_used >= 0),
    max_rounds integer NOT NULL CHECK (max_rounds BETWEEN 1 AND 100),
    max_tokens bigint NOT NULL CHECK (max_tokens BETWEEN 1 AND 2000000),
    pause_reason text CHECK (pause_reason IS NULL OR pause_reason IN ('solicitada', 'teto_atingido')),
    human_intervention_required boolean NOT NULL DEFAULT false,
    last_command_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (rounds_used <= max_rounds),
    CHECK (tokens_used <= max_tokens),
    UNIQUE (tenant_id, id)
);

CREATE TABLE IF NOT EXISTS simulacao.eventos (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    session_id uuid NOT NULL,
    command_id text NOT NULL,
    command text NOT NULL CHECK (length(trim(command)) BETWEEN 1 AND 80),
    from_state text,
    to_state text NOT NULL CHECK (to_state IN (
        'preparada', 'bloqueada', 'em_fase', 'aguardando_advogado',
        'pausada', 'em_revisao', 'concluida', 'cancelada'
    )),
    actor_id text NOT NULL CHECK (length(trim(actor_id)) BETWEEN 1 AND 255),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT simulacao_eventos_session_fk
        FOREIGN KEY (tenant_id, session_id)
        REFERENCES simulacao.sessoes (tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT simulacao_eventos_idempotency_unique UNIQUE (tenant_id, session_id, command_id)
);

CREATE TABLE IF NOT EXISTS simulacao.achados (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    session_id uuid NOT NULL,
    summary text NOT NULL CHECK (length(trim(summary)) BETWEEN 1 AND 20000),
    source_ref jsonb NOT NULL,
    accepted_by_human text,
    accepted_at timestamptz,
    veio_de_simulacao boolean NOT NULL DEFAULT true CHECK (veio_de_simulacao = true),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT simulacao_achados_session_fk
        FOREIGN KEY (tenant_id, session_id)
        REFERENCES simulacao.sessoes (tenant_id, id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS simulacao_sessoes_tenant_updated_idx
    ON simulacao.sessoes (tenant_id, updated_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS simulacao_eventos_session_created_idx
    ON simulacao.eventos (tenant_id, session_id, created_at, id);
CREATE INDEX IF NOT EXISTS simulacao_achados_session_created_idx
    ON simulacao.achados (tenant_id, session_id, created_at, id);

ALTER TABLE simulacao.sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulacao.sessoes FORCE ROW LEVEL SECURITY;
ALTER TABLE simulacao.eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulacao.eventos FORCE ROW LEVEL SECURITY;
ALTER TABLE simulacao.achados ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulacao.achados FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS simulacao_sessoes_tenant ON simulacao.sessoes;
CREATE POLICY simulacao_sessoes_tenant ON simulacao.sessoes
    USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
    WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS simulacao_eventos_tenant ON simulacao.eventos;
CREATE POLICY simulacao_eventos_tenant ON simulacao.eventos
    USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
    WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS simulacao_achados_tenant ON simulacao.achados;
CREATE POLICY simulacao_achados_tenant ON simulacao.achados
    USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
    WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- A guarda de aplicação e a role dedicada formam duas barreiras. A função é
-- invoker para não adquirir privilégios. Ela não concede acesso a tabelas reais.
CREATE OR REPLACE FUNCTION simulacao.assert_write_target(target_schema text, target_table text)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = simulacao, pg_catalog
AS $$
BEGIN
    IF target_schema <> 'simulacao'
       OR target_table NOT IN ('sessoes', 'eventos', 'achados') THEN
        RAISE EXCEPTION 'escrita_fora_do_schema_simulacao' USING ERRCODE = '42501';
    END IF;
END;
$$;

REVOKE ALL ON FUNCTION simulacao.assert_write_target(text, text) FROM PUBLIC;

-- Não falha em uma instalação que ainda não criou a role dedicada. Sem ela,
-- nenhum processo recebe acesso às tabelas; isso é deliberadamente fail-closed.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dz23_simulacao_app') THEN
        GRANT USAGE ON SCHEMA simulacao TO dz23_simulacao_app;
        GRANT SELECT, INSERT, UPDATE ON simulacao.sessoes TO dz23_simulacao_app;
        GRANT SELECT, INSERT ON simulacao.eventos, simulacao.achados TO dz23_simulacao_app;
        GRANT EXECUTE ON FUNCTION simulacao.assert_write_target(text, text)
            TO dz23_simulacao_app;
    END IF;
END
$$;

COMMENT ON SCHEMA simulacao IS
    'Domínio sintético isolado; não possui FK para tabelas reais e é negado ao PUBLIC.';
COMMENT ON TABLE simulacao.achados IS
    'Achado de simulação; nunca é fato/prova sem aceite humano explícito.';
