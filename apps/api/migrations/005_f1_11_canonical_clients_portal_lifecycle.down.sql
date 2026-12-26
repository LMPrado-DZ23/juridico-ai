ALTER TABLE f102_cases
    DROP CONSTRAINT IF EXISTS f102_cases_published_requires_canonical_client,
    DROP CONSTRAINT IF EXISTS f102_cases_portal_publication_status_check,
    DROP CONSTRAINT IF EXISTS f102_cases_client_canonical_fk;

DROP INDEX IF EXISTS f102_cases_portal_publication_idx;

DROP TRIGGER IF EXISTS f104_portal_event_validate ON f104_portal_access_events;
DROP TRIGGER IF EXISTS f104_portal_grant_validate ON f104_portal_client_grants;
DROP FUNCTION IF EXISTS f104_validate_portal_event();
DROP FUNCTION IF EXISTS f104_validate_portal_grant();

ALTER TABLE f102_cases
    DROP COLUMN IF EXISTS portal_revoked_by,
    DROP COLUMN IF EXISTS portal_revoked_at,
    DROP COLUMN IF EXISTS portal_published_by,
    DROP COLUMN IF EXISTS portal_published_at,
    DROP COLUMN IF EXISTS portal_publication_status,
    DROP COLUMN IF EXISTS client_uuid;

DROP TABLE IF EXISTS f104_portal_access_events;
-- CASCADE remove as policies de f103_clients que dependem do grant; a ordem
-- evita deixar objetos de RLS referenciando uma tabela já removida.
DROP TABLE IF EXISTS f103_clients CASCADE;
DROP TABLE IF EXISTS f104_portal_client_grants;
