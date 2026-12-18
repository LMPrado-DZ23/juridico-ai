-- Adicionar campos de contato extras se não existirem
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS phone_celular TEXT;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS phone_whatsapp TEXT;

-- Adicionar campo de responsável para PJ na legal_entities
ALTER TABLE public.legal_entities ADD COLUMN IF NOT EXISTS responsible_name TEXT;

-- Função para registrar eventos na timeline automaticamente
CREATE OR REPLACE FUNCTION public.fn_log_client_event()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_action TEXT;
    v_title TEXT;
    v_company_id UUID;
BEGIN
    v_user_id := auth.uid();
    v_company_id := COALESCE(NEW.company_id, OLD.company_id);
    
    IF (TG_OP = 'INSERT') THEN
        v_action := 'create';
        v_title := 'Cliente cadastrado';
    ELSIF (TG_OP = 'UPDATE') THEN
        v_action := 'edit';
        v_title := 'Dados do cliente atualizados';
    END IF;

    INSERT INTO public.client_timeline (company_id, client_id, user_id, type, title, description)
    VALUES (v_company_id, NEW.id, v_user_id, v_action, v_title, 'Ação realizada via sistema CRM');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger para log automático
DROP TRIGGER IF EXISTS tr_log_client_event ON public.clients;
CREATE TRIGGER tr_log_client_event
AFTER INSERT OR UPDATE ON public.clients
FOR EACH ROW EXECUTE FUNCTION public.fn_log_client_event();
