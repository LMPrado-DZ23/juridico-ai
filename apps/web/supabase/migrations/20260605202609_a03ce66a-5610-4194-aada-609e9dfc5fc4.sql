DROP FUNCTION IF EXISTS public.match_jurisprudence(vector, double precision, integer, text);

CREATE OR REPLACE FUNCTION public.match_jurisprudence(query_embedding vector, match_threshold double precision, match_count integer, filter_tribunal text DEFAULT NULL::text)
 RETURNS TABLE(id uuid, number text, content text, tribunal text, source_link text, similarity double precision)
 LANGUAGE plpgsql
AS $function$
BEGIN
  RETURN QUERY
  SELECT
    jd.id,
    jd.number,
    jd.content,
    jd.tribunal,
    jd.source_link,
    1 - (jd.embedding <=> query_embedding) AS similarity
  FROM public.jurisprudence_documents jd
  WHERE (filter_tribunal IS NULL OR jd.tribunal = filter_tribunal)
    AND 1 - (jd.embedding <=> query_embedding) > match_threshold
  ORDER BY jd.embedding <=> query_embedding
  LIMIT match_count;
END;
$function$;
