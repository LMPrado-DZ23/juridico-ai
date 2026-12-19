-- F1-02: primeiro domínio persistido e isolado por tenant.
-- Aplicar com uma role de migração; a role da aplicação recebe apenas DML.
CREATE TABLE IF NOT EXISTS f102_tenants (
    id uuid PRIMARY KEY,
    name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 200),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS f102_memberships (
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    user_id text NOT NULL CHECK (length(trim(user_id)) BETWEEN 1 AND 255),
    display_name text NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 200),
    role text NOT NULL CHECK (role IN ('admin_empresa', 'advogado', 'leitor_cliente')),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, user_id)
);

CREATE TABLE IF NOT EXISTS f102_cases (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 240),
    process_number text CHECK (process_number IS NULL OR length(process_number) <= 80),
    court text CHECK (court IS NULL OR length(court) <= 120),
    court_branch text CHECK (court_branch IS NULL OR length(court_branch) <= 160),
    status text NOT NULL DEFAULT 'active' CHECK (length(trim(status)) BETWEEN 1 AND 40),
    priority text CHECK (priority IS NULL OR length(priority) <= 40),
    client_id text CHECK (client_id IS NULL OR length(client_id) <= 120),
    responsible_user_id text,
    value_cents bigint CHECK (value_cents IS NULL OR value_cents >= 0),
    description text CHECK (description IS NULL OR length(description) <= 20000),
    area text CHECK (area IS NULL OR length(area) <= 120),
    deleted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT f102_cases_responsible_same_tenant
        FOREIGN KEY (tenant_id, responsible_user_id)
        REFERENCES f102_memberships(tenant_id, user_id)
        DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX IF NOT EXISTS f102_cases_tenant_created_idx
    ON f102_cases (tenant_id, created_at DESC, id DESC)
    WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS f102_cases_tenant_status_idx
    ON f102_cases (tenant_id, status, created_at DESC)
    WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS f102_memberships_user_tenant_idx
    ON f102_memberships (user_id, tenant_id)
    WHERE is_active = true;

ALTER TABLE f102_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE f102_tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE f102_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE f102_memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE f102_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE f102_cases FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f102_tenants_select ON f102_tenants;
CREATE POLICY f102_tenants_select ON f102_tenants
    FOR SELECT
    USING (id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f102_memberships_select ON f102_memberships;
CREATE POLICY f102_memberships_select ON f102_memberships
    FOR SELECT
    USING (user_id = current_setting('app.user_id', true));

DROP POLICY IF EXISTS f102_cases_select ON f102_cases;
CREATE POLICY f102_cases_select ON f102_cases
    FOR SELECT
    USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f102_cases_insert ON f102_cases;
CREATE POLICY f102_cases_insert ON f102_cases
    FOR INSERT
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f102_cases_update ON f102_cases;
CREATE POLICY f102_cases_update ON f102_cases
    FOR UPDATE
    USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f102_cases IS 'F1-02 synthetic-compatible domain boundary; tenant is server/RLS controlled.';
