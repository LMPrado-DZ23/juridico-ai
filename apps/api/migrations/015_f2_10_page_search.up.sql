-- F2-10: acelera a busca literal do visualizador sem indexar páginas pendentes.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS f201_pages_ready_text_trgm_idx
    ON f201_document_pages USING gin (text_content gin_trgm_ops)
    WHERE status = 'pronta' AND text_content IS NOT NULL;
