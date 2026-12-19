DROP TABLE IF EXISTS f208_page_processing_jobs CASCADE;
ALTER TABLE f201_document_pages
    DROP COLUMN IF EXISTS processing_error,
    DROP COLUMN IF EXISTS processed_at,
    DROP COLUMN IF EXISTS ocr_confidence,
    DROP COLUMN IF EXISTS text_source,
    DROP COLUMN IF EXISTS text_content;
ALTER TABLE f201_document_pages DROP CONSTRAINT IF EXISTS f201_pages_tenant_id_id_key;
