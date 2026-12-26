# ADR-002 — Membership server-side e primeiro recurso de casos

**Status:** aceito para a fatia F1-02, ainda não é decisão de release
**Data:** 18/12/2026

## Contexto

O F1-01 tinha apenas validação JWT local e uma suíte SQL de RLS sintética. O
frontend já consumia `GET /api/v1/casos`, mas as mutações ainda acessavam o
Supabase diretamente. O Plano Mestre exige que o tenant venha da identidade e
que o isolamento seja provado no PostgreSQL real.

## Decisão

- `f102_tenants`, `f102_memberships` e `f102_cases` formam a primeira fronteira
  persistida e versionada do backend.
- A API consulta memberships ativas usando somente `sub` antes de definir
  `app.tenant_id`.
- Com uma única membership, o tenant efetivo é derivado do banco e qualquer
  claim de tenant é ignorado.
- Com várias memberships, um claim válido pode selecionar somente uma linha já
  autorizada; sem seleção explícita, a API responde `409`.
- O banco recebe `app.user_id` e `app.tenant_id` com `set_config(..., true)`,
  limitado à transação da requisição.
- A role de runtime é `NOSUPERUSER NOBYPASSRLS`; as tabelas têm RLS `FORCE` e
  políticas explícitas de leitura e escrita.
- O contrato HTTP inicial preserva o formato snake_case usado por
  `ProcessListItemSchema`/`ProcessDetailSchema`, sem expor `tenant_id`.
- O registry MCP não anuncia ferramentas tenant-scoped sem membership, papel e
  escopo efetivos. Ele continua sendo apenas catálogo; execução de ferramentas
  é uma fatia posterior.

## Invariantes

- `tenant_id`/`company_id` no body, query ou argumento MCP nunca é autoridade.
- Caso de outro tenant retorna `404` sem confirmar existência.
- `responsible_user_id`, quando preenchido, deve pertencer ao mesmo tenant por FK
  composta.
- Valores financeiros são armazenados como `value_cents` inteiro.
- Tabelas privadas têm `tenant_id`, FK, índices começando por tenant e RLS.

## Evidência

- Migration: `apps/api/migrations/001_f1_02_tenants_memberships_cases.up.sql`.
- Testes HTTP/RLS: `apps/api/tests/integration/test_cases_api.py`.
- Última execução local da suíte de integração: `13 passed` (testes F1-02 e
  F1-01 juntos).
- Unitários da API: `7 passed`.

## Limitações e próximos passos

Esta decisão não entrega OIDC/JWKS, PKCE, MFA, revogação de sessão, pool,
paginação por cursor, migração do Supabase legado nem execução MCP. A próxima
fatia deve definir o provedor de identidade e o fluxo de seleção server-side de
tenant para usuários com múltiplas memberships, além de migrar as mutações do
frontend para FastAPI.
