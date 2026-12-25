# DZ23 Jurídico AI — Mapa do Frontend (Bloco 0)

Gerado a partir da árvore real do repositório. Data da auditoria: 2026-12-18.
Escopo: frontend Lovable (React + TypeScript + TanStack Router/Start + TanStack Query + Tailwind + Supabase).

## 1. Stack confirmada

| Camada | Evidência no repo |
| --- | --- |
| React + TypeScript | `src/**/*.tsx`, `tsconfig.json` |
| TanStack Router (file-based) | `src/routes/*`, `src/routeTree.gen.ts` (gerado — não editar) |
| TanStack Query | `src/services/query-client.ts`, hooks em `src/modules/**/hooks` |
| Tailwind + shadcn/ui | `tailwind.config.ts`, `src/components/ui/*` |
| Supabase (Auth, DB, Edge Functions) | `src/integrations/supabase/*`, `supabase/functions/*`, `supabase/migrations/*` |
| Build | `vite.config.ts`, `package.json`, `bun.lock` / `package-lock.json` |

## 2. Rotas existentes (`src/routes`)

### Autenticação
- `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password` (layout em `/auth/route.tsx`)

### Operação
- `/dashboard`
- `/processos`, `/processos/$processId`
- `/agenda`
- `/crm`, `/crm/$clientId`

### Análise
- `/jurisprudencia`
- `/biblioteca-juridica`
- `/ia`, `/ia/gestora`

### Produção
- `/documentos`
- `/pecas-juridicas`
- `/contratos`, `/contratos/$contractId`, `/contratos/novo`
- `/assinaturas`
- `/ocr`

### Administração
- `/configuracoes`, `/configuracoes/diagnostico`, `/configuracoes/master`, `/configuracoes/planos`
- `/configuracoes/google-workspace`
- `/configuracoes/projuris-adv`
- `/relatorios`, `/bi`, `/workflow`, `/marketplace`, `/whatsapp`
- `/minha-empresa`, `/perfil`, `/planos`

### Portal do cliente (isolado — CLIENTE_PORTAL)
- `/portal-cliente`, `/portal-cliente/contratos`, `/portal-cliente/documentos`, `/portal-cliente/financeiro`, `/portal-cliente/notificacoes`, `/portal-cliente/processos`, `/portal-cliente/solicitacoes`

### Público
- `/`, `/privacidade`, `/termos`, `/sitemap.xml`, `/imobiliaria`

## 3. Módulos (`src/modules`)

agenda, ai (Sofia + agentes de contrato e processo), bi, contracts, core (telemetria, dashboard executivo, imobiliário), crm, documents (data room + vault), finance, integrations (Google Workspace, Projuris), jurisprudence, knowledge-base, legal-documents (minutas), legal-process, marketplace, ocr, reports, signatures, whatsapp, workflow.

Cada módulo segue `pages/`, `components/`, `hooks/`, `services/`, `types/` — exceto `ai/agents/*` e `core/` que têm subpastas próprias.

## 4. Serviços e integrações

- Supabase client: `src/integrations/supabase/client.ts` (+ `client.server.ts`, `auth-attacher.ts`, `auth-middleware.ts`, `types.ts`).
- Lovable: `src/integrations/lovable/index.ts`.
- Serviços de domínio: `src/modules/**/services/*` e `src/services/*` (auth, dashboard, audit, admin, marketplace, signatures, telemetry, whatsapp, external API).
- Camada de repositório: `src/repositories/base-repository.ts`, `supabase-repository.ts`.
- API externa (ViaCEP/CNPJ): `src/hooks/external/use-external-api.ts` — usada no `ClientFormDialog`.

### Edge Functions (`supabase/functions`)
`legal-data-ingestion`, `legal-pdf-processor`, `process-knowledge-document`, `production-audit-check`, `sofia-expert-test`, `sofia-rag-engine`, `stripe-checkout`, `stripe-webhook`, `zapsign-integration`, `_shared/auth`.

## 5. Permissões e feature flags

- `src/components/auth/PermissionGate.tsx`
- `src/hooks/use-auth.ts`, `src/lib/auth/guards.ts`, `src/types/auth.ts`
- `src/hooks/use-feature-flags.ts`

Observação de auditoria: a autorização efetiva depende de RLS no banco e das Edge Functions; o `PermissionGate` é apenas camada de UI. As personas do Bloco 1 (advogado, revisor, analista, admin_empresa, auditor, leitor_cliente) ainda não estão mapeadas para papéis concretos no frontend.

## 6. Simulações / fluxos não reais encontrados

- `GoogleWorkspaceCentral`: botão "Conectar" usa `setTimeout` + toast; não há OAuth real. Exibe selo "OAuth 2.0 Ativo" e status fixo "Desconectado" — precisa virar estado vindo do servidor (Bloco 1/7/9).
- `ClientFormDialog`: auto-preenchimento por CEP/CNPJ depende de API pública externa; tratamento de erro não auditado.
- Integrações Google (Gmail, Calendar, Drive, Contacts) e Projuris: serviços existem, mas o fluxo de conexão na UI é simulado.
- Sofia / agentes de IA, marketplace, WhatsApp, OCR e assinaturas: dependem de Edge Functions e chaves de provedor; não foram validados em execução nesta auditoria.
- Pagamentos: `stripe-checkout` e `stripe-webhook` existem; planos exibidos na landing são valores estáticos em `src/routes/index.tsx`.

## 7. Migrações

`supabase/migrations` contém ~110 arquivos (junho a julho de 2026). Não foram lidas integralmente nesta fatia. Pendência: conferir RLS por tabela, isolamento por empresa e presença de `service_role` em qualquer chamada do cliente.

## 8. Dependências de backend (resumo — detalhe em BACKEND_PENDENCIAS)

- Motor FastAPI/Python (E1) ainda não existe no repo: tudo hoje roda em Supabase + Edge Functions Deno.
- Upload multipart com URLs temporárias, retomada e fila (Bloco 3) não existe.
- Validador de citações (RQ-05), estados CONFIRMADA/SUBSTITUÍVEL/etc. (Bloco 4) não existe.
- Sala de debate multi-IA com teto de custo e idempotência (Bloco 5) não existe.
- Decisão humana com MFA, hash canônico e alçada (Bloco 6) não existe.
- Auditoria append-only/WORM e âncora externa (Bloco 8) não existe.
- Servidor MCP (Bloco 9) não existe.

## 9. Pendências de verificação

- Executar `build`, `lint` e checagem de TypeScript no Editor e registrar a saída real (não houve execução nesta fatia).
- Confirmar que nenhum `.env` ou segredo está versionado e se há necessidade de rotação.
- Auditar permissões reais no ambiente (RLS por tabela) em vez de confiar na documentação.
