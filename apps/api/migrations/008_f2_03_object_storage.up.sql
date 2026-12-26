-- F2-03: provider de object storage e multipart presigned.
ALTER TABLE f202_upload_sessions
    ADD COLUMN IF NOT EXISTS storage_backend text NOT NULL DEFAULT 'local'
        CHECK (storage_backend IN ('local', 's3')),
    ADD COLUMN IF NOT EXISTS provider_upload_id text;

ALTER TABLE f202_upload_parts
    ADD COLUMN IF NOT EXISTS provider_etag text;

COMMENT ON COLUMN f202_upload_sessions.provider_upload_id IS
    'ID de multipart do provider; nunca é exposto como autoridade ao navegador.';
COMMENT ON COLUMN f202_upload_parts.provider_etag IS
    'ETag retornado pelo object storage após a parte presigned.';
