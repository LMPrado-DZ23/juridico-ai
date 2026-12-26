DROP TABLE IF EXISTS f205_zip_jobs CASCADE;
ALTER TABLE f204_upload_quotas
    DROP COLUMN IF EXISTS reserved_extraction_files,
    DROP COLUMN IF EXISTS reserved_extraction_bytes;
