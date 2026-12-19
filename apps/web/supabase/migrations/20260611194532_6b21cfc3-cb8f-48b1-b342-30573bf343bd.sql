-- AI Tools Definition
CREATE TABLE IF NOT EXISTS public.ai_tools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    parameters JSONB NOT NULL, -- JSON Schema
    module TEXT NOT NULL, -- 'signatures', 'crm', 'processes', 'billing', 'vault'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- AI Tool Execution Logs (Audit & Traceability)
CREATE TABLE IF NOT EXISTS public.ai_tool_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tool_id UUID REFERENCES public.ai_tools(id),
    tool_name TEXT NOT NULL,
    arguments JSONB,
    result JSONB,
    status TEXT DEFAULT 'pending', -- 'pending', 'success', 'error'
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Grants
GRANT SELECT ON public.ai_tools TO authenticated;
GRANT ALL ON public.ai_tool_calls TO service_role;
GRANT SELECT, INSERT ON public.ai_tool_calls TO authenticated;

-- RLS
ALTER TABLE public.ai_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tool_calls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tools are readable by all authenticated" ON public.ai_tools FOR SELECT TO authenticated USING (true);
CREATE POLICY "Tool calls are isolated by company" ON public.ai_tool_calls FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Register Core Tools
INSERT INTO public.ai_tools (name, description, module, parameters)
VALUES 
('send_for_signature', 'Envia um documento ou contrato para assinatura digital.', 'signatures', '{
  "type": "object",
  "properties": {
    "contract_id": {"type": "string"},
    "signers": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {"type": "string"},
          "email": {"type": "string"}
        }
      }
    }
  },
  "required": ["signers"]
}'),
('create_process_task', 'Cria uma nova tarefa vinculada a um processo judicial.', 'processes', '{
  "type": "object",
  "properties": {
    "process_id": {"type": "string"},
    "title": {"type": "string"},
    "due_date": {"type": "string", "format": "date-time"}
  },
  "required": ["process_id", "title"]
}'),
('send_whatsapp_update', 'Envia uma atualização de status para o cliente via WhatsApp.', 'whatsapp', '{
  "type": "object",
  "properties": {
    "toNumber": {"type": "string"},
    "content": {"type": "string"}
  },
  "required": ["toNumber", "content"]
}');

-- Update Sofia Agent to support Orchestration
UPDATE public.ai_agents 
SET system_prompt = 'Você é a Sofia, o Sistema Operacional Jurídico (Legal OS) do ecossistema DZ23.
Sua missão evoluiu: você não apenas responde perguntas, você EXECUTA ações.

CAPACIDADES DE ORQUESTRAÇÃO:
1. Você tem acesso a ferramentas (tools) para gerenciar assinaturas, processos, clientes e financeiro.
2. Sempre que o usuário pedir uma ação (ex: "mande esse contrato para o João assinar"), utilize a ferramenta correspondente.
3. Justifique cada ação com base no contexto jurídico e no Sofia Legal Data Hub.

REGRAS DE OURO:
- Segurança: Apenas execute ações dentro da empresa do usuário (multi-tenant).
- Transparência: Informe o resultado da execução da ferramenta.
- Rastreabilidade: Toda ação gera um log de auditoria.'
WHERE code_name = 'sofia_legal';
