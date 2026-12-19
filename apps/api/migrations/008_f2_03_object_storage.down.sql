ALTER TABLE f202_upload_parts DROP COLUMN IF EXISTS provider_etag;
ALTER TABLE f202_upload_sessions
    DROP COLUMN IF EXISTS provider_upload_id,
    DROP COLUMN IF EXISTS storage_backend;
