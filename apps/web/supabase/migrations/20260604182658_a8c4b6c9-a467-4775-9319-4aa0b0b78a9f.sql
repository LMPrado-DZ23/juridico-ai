-- 1. Categorias do Marketplace
CREATE TABLE public.marketplace_categories (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    icon TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Itens do Marketplace
CREATE TABLE public.marketplace_items (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID REFERENCES public.companies(id),
    category_id UUID REFERENCES public.marketplace_categories(id),
    type TEXT NOT NULL CHECK (type IN ('contract_template', 'petition', 'checklist', 'workflow', 'playbook', 'legal_library', 'sofia_template')),
    visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'company', 'marketplace')),
    title TEXT NOT NULL,
    description TEXT,
    content JSONB NOT NULL, -- O conteúdo real do template/modelo
    price_estimated NUMERIC(10, 2) DEFAULT 0.00, -- Para futuro marketplace pago
    tags TEXT[],
    avg_rating FLOAT DEFAULT 0.0,
    install_count INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Avaliações e Favoritos
CREATE TABLE public.marketplace_ratings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    item_id UUID NOT NULL REFERENCES public.marketplace_items(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(item_id, user_id)
);

CREATE TABLE public.marketplace_favorites (
    item_id UUID NOT NULL REFERENCES public.marketplace_items(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY(item_id, user_id)
);

-- 4. Inserção de Categorias Iniciais
INSERT INTO public.marketplace_categories (name, slug, icon, description) VALUES
('Contratos e Peças', 'contratos-e-pecas', 'FileText', 'Modelos de contratos, procurações e documentos diversos.'),
('Petições e Judiciário', 'peticoes', 'Scale', 'Modelos de petições iniciais, contestação e recursos.'),
('Fluxos e Workflows', 'workflows', 'Zap', 'Processos estruturados para gestão de demandas.'),
('Playbooks Jurídicos', 'playbooks', 'BookOpen', 'Guias de conduta e teses jurídicas.'),
('Prompts e Sofia', 'sofia-templates', 'Brain', 'Modelos de interação avançada com a Sofia IA.')
ON CONFLICT DO NOTHING;

-- 5. Grants e RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketplace_categories TO authenticated;
GRANT ALL ON public.marketplace_categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketplace_items TO authenticated;
GRANT ALL ON public.marketplace_items TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketplace_ratings TO authenticated;
GRANT ALL ON public.marketplace_ratings TO service_role;
GRANT SELECT, INSERT, DELETE ON public.marketplace_favorites TO authenticated;
GRANT ALL ON public.marketplace_favorites TO service_role;

ALTER TABLE public.marketplace_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_favorites ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Categories are public" ON public.marketplace_categories FOR SELECT TO authenticated USING (true);

CREATE POLICY "Marketplace items visibility" ON public.marketplace_items 
FOR SELECT TO authenticated 
USING (
    visibility = 'marketplace' OR 
    (visibility = 'company' AND company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())) OR
    (owner_id = auth.uid())
);

CREATE POLICY "Users can manage own items" ON public.marketplace_items 
FOR ALL TO authenticated 
USING (owner_id = auth.uid());

CREATE POLICY "Users can rate items" ON public.marketplace_ratings 
FOR ALL TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "Users can manage favorites" ON public.marketplace_favorites 
FOR ALL TO authenticated 
USING (user_id = auth.uid());

-- Trigger para atualizar avg_rating
CREATE OR REPLACE FUNCTION public.update_marketplace_item_rating() RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.marketplace_items
    SET avg_rating = (SELECT AVG(rating) FROM public.marketplace_ratings WHERE item_id = NEW.item_id)
    WHERE id = NEW.item_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_update_item_rating AFTER INSERT OR UPDATE ON public.marketplace_ratings FOR EACH ROW EXECUTE FUNCTION public.update_marketplace_item_rating();