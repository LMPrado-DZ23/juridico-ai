ALTER TABLE f202_upload_sessions
    DROP COLUMN IF EXISTS part_size_bytes;
DROP POLICY IF EXISTS f201_documents_update ON f201_documents;
