# Documentação Técnica: DZ23 Jurídico.IA v1.0.0

## 1. Visão Geral
O **DZ23 Jurídico.IA** é uma plataforma de Advocacy 4.0 de nível enterprise, construída sobre uma arquitetura moderna e escalável utilizando **React**, **TanStack Start**, **Supabase** e **Stripe**. O sistema é modularizado para suportar diferentes áreas do direito e operações de grandes bancas.

## 2. Arquitetura do Sistema

### Camadas de Aplicação
1.  **Frontend (React + TanStack):** Interface de usuário reativa, utilizando TanStack Router para roteamento tipado e TanStack Query para gerenciamento de estado assíncrono.
2.  **API Gateway (Supabase + Edge Functions):** Orquestração de serviços externos (IA, Pagamentos, Assinaturas) através de Deno Edge Functions.
3.  **Backend (Supabase PostgREST):** Interface automática de banco de dados com segurança baseada em RLS (Row Level Security).
4.  **Database (PostgreSQL):** Armazenamento relacional com suporte a busca vetorial (pgvector) para a Sofia IA.

### Estrutura de Pastas (src/modules)
Seguindo o padrão de design modular:
- `components/`: Componentes de UI específicos.
- `services/`: Lógica de negócio e chamadas de API.
- `hooks/`: Abstração de estado e lógica React.
- `types/`: Definições de contratos e interfaces.

---

## 3. Fluxos Principais

### A. Fluxo de Autenticação (Auth)
- **Tecnologia:** Supabase Auth (JWT).
- **Processo:**
    1. Usuário realiza login via `src/routes/auth/login.tsx`.
    2. `useAuth` hook captura o estado da sessão.
    3. Redirecionamento automático via `beforeLoad` nas rotas protegidas (ex: `/dashboard`).
    4. Sincronização de Perfil: O sistema vincula o `auth.uid()` à tabela `public.users` e resolve a `company_id`.

### B. Dashboard Executivo & Telemetria
- **Componentes:** `SofiaCommandCenter`, `ExecutiveDashboard`, `BusinessTelemetryDashboard`.
- **Funcionalidade:** Centralização de KPIs operacionais (Documentos, Assinaturas, Prazos) e financeiros (MRR, CAC, LTV).
- **Responsabilidade:** Consolidar dados de múltiplos módulos para tomada de decisão em nível de sócio/gestor.

### C. Sofia IA (IA & RAG)
- **Serviço:** `aiService` em `src/modules/ai/services/aiService.ts`.
- **Arquitetura:**
    - **Conversas:** Histórico persistido em `ai_conversations`.
    - **Contexto:** Snapshot de entidades (processos, contratos) em `ai_context`.
    - **Memória:** Sistema de `ai_memories` para aprendizado contínuo sobre a banca.
    - **Engine:** Execução via Edge Function `sofia-rag-engine`.

### D. Faturamento & Assinaturas (Billing)
- **Serviço:** `billingService` em `src/modules/core/services/billingService.ts`.
- **Fluxo de Assinatura:**
    1. Usuário seleciona plano em `PricingPage.tsx`.
    2. Chamada à Edge Function `stripe-checkout`.
    3. Redirecionamento para Stripe Checkout.
    4. Webhook (`stripe-webhook`) processa a confirmação e atualiza `core_subscriptions`.
- **Planos:** Definidos em `core_subscription_plans` (Starter, Pro, Business, Enterprise).

### E. Sign Engine (Assinaturas Digitais)
- **Serviço:** `signatureService` em `src/modules/signatures/services/signature-service.ts`.
- **Integração:** Zapsign via Edge Function `zapsign-integration`.
- **Ciclo:** Criação de Envelope -> Envio de Assinatura -> Monitoramento de Status -> Webhook de finalização.

---

## 4. Componentes e Responsabilidades

| Camada | Tecnologia | Responsabilidade |
| :--- | :--- | :--- |
| **Roteamento** | TanStack Router | Controle de acesso, guardas de rota e carregamento de dados (loaders). |
| **Estado** | TanStack Query | Cache de dados, sincronização com o banco e otimismo na UI. |
| **Estilização** | Tailwind + Shadcn/UI | Design system consistente e responsivo. |
| **IA** | OpenAI/Claude + pgvector | Geração de petições, análise de contratos e consulta jurídica. |
| **Segurança** | Supabase RLS | Isolamento de dados entre empresas (Multi-tenant). |

## 5. Auditoria e Observabilidade
O sistema utiliza telemetria em tempo real para monitorar:
- Falhas de IA (latência e taxa de erro).
- Status das APIs de terceiros (Stripe, Zapsign).
- Integridade do Vault (Storage AES-256).

---

**Tag de Produção:** `v1.0.0-production`
**Status:** Certificado para Operação Comercial Real.
