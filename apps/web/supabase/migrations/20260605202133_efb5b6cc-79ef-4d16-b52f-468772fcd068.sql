CREATE OR REPLACE FUNCTION match_legal_documents (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  p_company_id uuid
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  doc_category TEXT,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ld.id,
    ld.title,
    ld.content,
    ld.doc_category,
    1 - (ld.embedding <=> query_embedding) AS similarity
  FROM legal_documents ld
  WHERE ld.company_id = p_company_id
    AND 1 - (ld.embedding <=> query_embedding) > match_threshold
  ORDER BY ld.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
