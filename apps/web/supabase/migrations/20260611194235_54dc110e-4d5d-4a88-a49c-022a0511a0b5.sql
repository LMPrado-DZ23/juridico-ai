-- 1. Data Sources Management
CREATE TABLE IF NOT EXISTS public.legal_data_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    category TEXT NOT NULL, -- 'Legislação', 'Jurisprudência', 'Diário Oficial', etc.
    frequency TEXT DEFAULT 'daily', -- 'hourly', 'daily', 'weekly'
    status TEXT DEFAULT 'active',
    last_sync TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Ingestion Logs for Audit and Control
CREATE TABLE IF NOT EXISTS public.legal_ingestion_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID REFERENCES public.legal_data_sources(id),
    status TEXT NOT NULL, -- 'success', 'failed', 'partial'
    items_processed INTEGER DEFAULT 0,
    items_created INTEGER DEFAULT 0,
    items_updated INTEGER DEFAULT 0,
    error_message TEXT,
    duration_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Intelligent Cache for External Queries
CREATE TABLE IF NOT EXISTS public.legal_search_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type TEXT NOT NULL, -- 'ViaCEP', 'BrasilAPI', 'STF', etc.
    query_params JSONB NOT NULL,
    response_data JSONB NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Enrich existing legal_base with versioning and source tracking
ALTER TABLE public.legal_base ADD COLUMN IF NOT EXISTS source_id UUID REFERENCES public.legal_data_sources(id);
ALTER TABLE public.legal_base ADD COLUMN IF NOT EXISTS version TEXT DEFAULT '1.0';
ALTER TABLE public.legal_base ADD COLUMN IF NOT EXISTS external_id TEXT; -- ID from source system
ALTER TABLE public.legal_base ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'published'; -- 'draft', 'published', 'archived'

-- 5. Seed initial public sources
INSERT INTO public.legal_data_sources (name, url, category, frequency, metadata)
VALUES 
('BrasilAPI', 'https://brasilapi.com.br', 'API Pública', 'daily', '{"types": ["CEP", "CNPJ", "Bancos"]}'),
('ViaCEP', 'https://viacep.com.br', 'Endereçamento', 'weekly', '{"types": ["CEP"]}'),
('IBGE', 'https://servicodados.ibge.gov.br', 'Geografia', 'monthly', '{"types": ["Municípios", "Estados"]}'),
('STF Jurisprudência', 'https://portal.stf.jus.br', 'Jurisprudência', 'daily', '{"types": ["Súmulas", "Acórdãos"]}'),
('STJ Jurisprudência', 'https://www.stj.jus.br', 'Jurisprudência', 'daily', '{"types": ["Repetitivos", "Súmulas"]}'),
('Planalto Legislação', 'http://www4.planalto.gov.br', 'Legislação', 'daily', '{"types": ["Leis", "Decretos", "Constituição"]}');

-- 6. Grants
GRANT SELECT ON public.legal_data_sources TO authenticated;
GRANT SELECT ON public.legal_search_cache TO authenticated;
GRANT ALL ON public.legal_ingestion_logs TO service_role;
GRANT ALL ON public.legal_search_cache TO service_role;
GRANT ALL ON public.legal_data_sources TO service_role;

-- 7. RLS
ALTER TABLE public.legal_data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_ingestion_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_search_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sources are readable by authenticated" ON public.legal_data_sources FOR SELECT TO authenticated USING (true);
CREATE POLICY "Cache is readable by authenticated" ON public.legal_search_cache FOR SELECT TO authenticated USING (true);

-- 8. Performance Indices
CREATE INDEX IF NOT EXISTS idx_legal_search_cache_lookup ON public.legal_search_cache (source_type, query_params);
CREATE INDEX IF NOT EXISTS idx_legal_base_source ON public.legal_base (source_id, external_id);
CREATE INDEX IF NOT EXISTS idx_legal_base_category ON public.legal_base (category);
