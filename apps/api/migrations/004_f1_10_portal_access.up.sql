-- F1-10: vínculo server-side da identidade autenticada ao cliente do Portal.
-- client_id nunca é recebido do navegador como autoridade; esta tabela é
-- administrada pelo escritório e lida pela API sob RLS.
CREATE TABLE IF NOT EXISTS f103_portal_client_access (
    tenant_id uuid NOT NULL,
    user_id text NOT NULL CHECK (length(trim(user_id)) BETWEEN 1 AND 255),
    client_id text NOT NULL CHECK (length(trim(client_id)) BETWEEN 1 AND 120),
    client_name text NOT NULL CHECK (length(trim(client_name)) BETWEEN 1 AND 240),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, user_id),
    CONSTRAINT f103_portal_access_membership_fk
        FOREIGN KEY (tenant_id, user_id)
        REFERENCES f102_memberships(tenant_id, user_id)
        ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS f103_portal_access_client_idx
    ON f103_portal_client_access (tenant_id, client_id)
    WHERE is_active = true;

ALTER TABLE f103_portal_client_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE f103_portal_client_access FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f103_portal_access_select ON f103_portal_client_access;
CREATE POLICY f103_portal_access_select ON f103_portal_client_access
    FOR SELECT
    USING (
        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        AND user_id = current_setting('app.user_id', true)
        AND is_active = true
    );

COMMENT ON TABLE f103_portal_client_access IS
    'Vínculo administrado server-side entre membership autenticada e cliente visível no Portal.';
