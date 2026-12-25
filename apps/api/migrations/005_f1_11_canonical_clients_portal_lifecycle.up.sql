-- F1-11: entidade canônica de cliente, grants N:N do Portal e publicação explícita.
-- Expand only: f102_cases.client_id permanece intacto; nenhuma linha legada é
-- convertida ou preenchida automaticamente. A contract (remoção do legado)
-- depende de backfill autorizado e de uma versão posterior.

CREATE TABLE IF NOT EXISTS f103_clients (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    display_name text NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 240),
    legacy_client_id text CHECK (legacy_client_id IS NULL OR length(trim(legacy_client_id)) BETWEEN 1 AND 120),
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    revoked_by text,
    CONSTRAINT f103_clients_tenant_id_id_key UNIQUE (tenant_id, id),
    CONSTRAINT f103_clients_revocation_consistency CHECK (
        (status = 'active' AND revoked_at IS NULL AND revoked_by IS NULL)
        OR (status = 'revoked' AND revoked_at IS NOT NULL AND revoked_by IS NOT NULL)
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS f103_clients_tenant_legacy_id_key
    ON f103_clients (tenant_id, legacy_client_id)
    WHERE legacy_client_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS f103_clients_tenant_status_idx
    ON f103_clients (tenant_id, status, display_name, id);

CREATE TABLE IF NOT EXISTS f104_portal_client_grants (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    client_id uuid NOT NULL,
    user_id text NOT NULL CHECK (length(trim(user_id)) BETWEEN 1 AND 255),
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    revoked_by text,
    CONSTRAINT f104_grants_client_fk
        FOREIGN KEY (tenant_id, client_id) REFERENCES f103_clients(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT f104_grants_membership_fk
        FOREIGN KEY (tenant_id, user_id) REFERENCES f102_memberships(tenant_id, user_id) ON DELETE RESTRICT,
    CONSTRAINT f104_grants_status_consistency CHECK (
        (status = 'active' AND revoked_at IS NULL AND revoked_by IS NULL)
        OR (status = 'revoked' AND revoked_at IS NOT NULL AND revoked_by IS NOT NULL)
    ),
    CONSTRAINT f104_grants_tenant_client_user_key UNIQUE (tenant_id, client_id, user_id),
    CONSTRAINT f104_grants_tenant_client_id_key UNIQUE (tenant_id, client_id, id)
);

CREATE INDEX IF NOT EXISTS f104_grants_user_active_idx
    ON f104_portal_client_grants (tenant_id, user_id, client_id)
    WHERE status = 'active';

CREATE TABLE IF NOT EXISTS f104_portal_access_events (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    client_id uuid NOT NULL,
    grant_id uuid,
    actor_user_id text NOT NULL CHECK (length(trim(actor_user_id)) BETWEEN 1 AND 255),
    action text NOT NULL CHECK (action IN (
        'client.provisioned', 'client.revoked',
        'portal_access.provisioned', 'portal_access.reprovisioned', 'portal_access.revoked'
    )),
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT f104_events_client_fk
        FOREIGN KEY (tenant_id, client_id) REFERENCES f103_clients(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT f104_events_grant_fk
        FOREIGN KEY (tenant_id, client_id, grant_id)
        REFERENCES f104_portal_client_grants(tenant_id, client_id, id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS f104_access_events_tenant_created_idx
    ON f104_portal_access_events (tenant_id, created_at DESC, id DESC);

ALTER TABLE f102_cases
    ADD COLUMN IF NOT EXISTS client_uuid uuid,
    ADD COLUMN IF NOT EXISTS portal_publication_status text NOT NULL DEFAULT 'not_published',
    ADD COLUMN IF NOT EXISTS portal_published_at timestamptz,
    ADD COLUMN IF NOT EXISTS portal_published_by text,
    ADD COLUMN IF NOT EXISTS portal_revoked_at timestamptz,
    ADD COLUMN IF NOT EXISTS portal_revoked_by text;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f102_cases_client_canonical_fk'
    ) THEN
        ALTER TABLE f102_cases
            ADD CONSTRAINT f102_cases_client_canonical_fk
            FOREIGN KEY (tenant_id, client_uuid)
            REFERENCES f103_clients(tenant_id, id) ON DELETE RESTRICT;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f102_cases_portal_publication_status_check'
    ) THEN
        ALTER TABLE f102_cases
            ADD CONSTRAINT f102_cases_portal_publication_status_check
            CHECK (portal_publication_status IN ('not_published', 'published', 'revoked'));
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f102_cases_published_requires_canonical_client'
    ) THEN
        ALTER TABLE f102_cases
            ADD CONSTRAINT f102_cases_published_requires_canonical_client
            CHECK (portal_publication_status <> 'published' AND portal_published_at IS NULL
                   OR (client_uuid IS NOT NULL AND portal_published_at IS NOT NULL
                       AND portal_published_by IS NOT NULL AND deleted_at IS NULL));
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS f102_cases_portal_publication_idx
    ON f102_cases (tenant_id, client_uuid, portal_publication_status, updated_at DESC, id DESC)
    WHERE deleted_at IS NULL;

-- O administrador precisa consultar memberships do próprio tenant para
-- provisionar somente usuários leitores_cliente. O tenant e o papel continuam
-- derivados da identidade autenticada.
DROP POLICY IF EXISTS f102_memberships_select ON f102_memberships;
CREATE POLICY f102_memberships_select ON f102_memberships
    FOR SELECT USING (
        user_id = current_setting('app.user_id', true)
        OR (
            current_setting('app.role', true) = 'admin_empresa'
            AND tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        )
    );

ALTER TABLE f103_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE f103_clients FORCE ROW LEVEL SECURITY;
ALTER TABLE f104_portal_client_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE f104_portal_client_grants FORCE ROW LEVEL SECURITY;
ALTER TABLE f104_portal_access_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE f104_portal_access_events FORCE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION f104_validate_portal_grant()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    IF NEW.status = 'active' AND NOT EXISTS (
        SELECT 1 FROM f103_clients
        WHERE tenant_id = NEW.tenant_id AND id = NEW.client_id AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'grant ativo exige cliente canônico ativo';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS f104_portal_grant_validate ON f104_portal_client_grants;
CREATE TRIGGER f104_portal_grant_validate
    BEFORE INSERT OR UPDATE ON f104_portal_client_grants
    FOR EACH ROW EXECUTE FUNCTION f104_validate_portal_grant();

CREATE OR REPLACE FUNCTION f104_validate_portal_event()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.actor_user_id IS DISTINCT FROM current_setting('app.user_id', true) THEN
        RAISE EXCEPTION 'ator de evento deve ser a identidade autenticada';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS f104_portal_event_validate ON f104_portal_access_events;
CREATE TRIGGER f104_portal_event_validate
    BEFORE INSERT ON f104_portal_access_events
    FOR EACH ROW EXECUTE FUNCTION f104_validate_portal_event();

DROP POLICY IF EXISTS f103_clients_select ON f103_clients;
CREATE POLICY f103_clients_select ON f103_clients
    FOR SELECT USING (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND (
            EXISTS (
                SELECT 1 FROM f102_memberships m
                WHERE m.tenant_id = f103_clients.tenant_id
                  AND m.user_id = current_setting('app.user_id', true)
                  AND m.is_active = true AND m.role = 'admin_empresa'
            )
            OR EXISTS (
                SELECT 1 FROM f104_portal_client_grants g
                WHERE g.tenant_id = f103_clients.tenant_id
                  AND g.client_id = f103_clients.id
                  AND g.user_id = current_setting('app.user_id', true)
                  AND g.status = 'active'
            )
        )
    );

DROP POLICY IF EXISTS f103_clients_insert ON f103_clients;
CREATE POLICY f103_clients_insert ON f103_clients
    FOR INSERT WITH CHECK (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND EXISTS (
            SELECT 1 FROM f102_memberships m
            WHERE m.tenant_id = f103_clients.tenant_id
              AND m.user_id = current_setting('app.user_id', true)
              AND m.is_active = true AND m.role = 'admin_empresa'
        )
    );

DROP POLICY IF EXISTS f103_clients_update ON f103_clients;
CREATE POLICY f103_clients_update ON f103_clients
    FOR UPDATE USING (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND EXISTS (
            SELECT 1 FROM f102_memberships m
            WHERE m.tenant_id = f103_clients.tenant_id
              AND m.user_id = current_setting('app.user_id', true)
              AND m.is_active = true AND m.role = 'admin_empresa'
        )
    ) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS f104_grants_select ON f104_portal_client_grants;
CREATE POLICY f104_grants_select ON f104_portal_client_grants
    FOR SELECT USING (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND (
            (user_id = current_setting('app.user_id', true) AND status = 'active')
            OR EXISTS (
                SELECT 1 FROM f102_memberships m
                WHERE m.tenant_id = f104_portal_client_grants.tenant_id
                  AND m.user_id = current_setting('app.user_id', true)
                  AND m.is_active = true AND m.role = 'admin_empresa'
            )
        )
    );

DROP POLICY IF EXISTS f104_grants_insert ON f104_portal_client_grants;
CREATE POLICY f104_grants_insert ON f104_portal_client_grants
    FOR INSERT WITH CHECK (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND EXISTS (
            SELECT 1 FROM f102_memberships m
            WHERE m.tenant_id = f104_portal_client_grants.tenant_id
              AND m.user_id = current_setting('app.user_id', true)
              AND m.is_active = true AND m.role = 'admin_empresa'
        )
    );

DROP POLICY IF EXISTS f104_grants_update ON f104_portal_client_grants;
CREATE POLICY f104_grants_update ON f104_portal_client_grants
    FOR UPDATE USING (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND EXISTS (
            SELECT 1 FROM f102_memberships m
            WHERE m.tenant_id = f104_portal_client_grants.tenant_id
              AND m.user_id = current_setting('app.user_id', true)
              AND m.is_active = true AND m.role = 'admin_empresa'
        )
    ) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS f104_events_select ON f104_portal_access_events;
CREATE POLICY f104_events_select ON f104_portal_access_events
    FOR SELECT USING (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND EXISTS (
            SELECT 1 FROM f102_memberships m
            WHERE m.tenant_id = f104_portal_access_events.tenant_id
              AND m.user_id = current_setting('app.user_id', true)
              AND m.is_active = true AND m.role = 'admin_empresa'
        )
    );

DROP POLICY IF EXISTS f104_events_insert ON f104_portal_access_events;
CREATE POLICY f104_events_insert ON f104_portal_access_events
    FOR INSERT WITH CHECK (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND EXISTS (
            SELECT 1 FROM f102_memberships m
            WHERE m.tenant_id = f104_portal_access_events.tenant_id
              AND m.user_id = current_setting('app.user_id', true)
              AND m.is_active = true AND m.role = 'admin_empresa'
        )
    );

CREATE OR REPLACE FUNCTION f104_reject_portal_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'f104_portal_access_events é append-only';
END;
$$;

DROP TRIGGER IF EXISTS f104_portal_events_immutable ON f104_portal_access_events;
DROP TRIGGER IF EXISTS f104_portal_events_immutable_truncate ON f104_portal_access_events;
CREATE TRIGGER f104_portal_events_immutable
    BEFORE UPDATE OR DELETE ON f104_portal_access_events
    FOR EACH ROW EXECUTE FUNCTION f104_reject_portal_event_mutation();
CREATE TRIGGER f104_portal_events_immutable_truncate
    BEFORE TRUNCATE ON f104_portal_access_events
    FOR EACH STATEMENT EXECUTE FUNCTION f104_reject_portal_event_mutation();

COMMENT ON TABLE f103_clients IS
    'Cliente canônico tenant-scoped; legacy_client_id só faz ponte explícita, sem backfill automático.';
COMMENT ON TABLE f104_portal_client_grants IS
    'Grants N:N entre memberships de cliente e clientes canônicos; revogação é soft e auditada.';
COMMENT ON COLUMN f102_cases.client_id IS
    'Compatibilidade legada preservada durante expand/contract; não é autoridade do Portal.';
COMMENT ON COLUMN f102_cases.client_uuid IS
    'Referência canônica do cliente; nullable durante a expansão para não inventar associações.';
