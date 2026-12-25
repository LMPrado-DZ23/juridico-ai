# ADR-001 — Fundação FastAPI e contexto tenant-scoped

- Status: `PARTIAL / self-verified`
- Data: 2026-12-18
- Escopo: F1-01, primeira fatia executável da API

## Contexto

O frontend possui contratos e cliente HTTP, mas o repositório não possuía
`apps/api`, runtime FastAPI, testes Python ou prova de RLS. O Plano Mestre exige
FastAPI como fronteira de domínio, tenant derivado da identidade autenticada e
PostgreSQL/RLS como defesa de isolamento.

## Decisão

1. O backend Python fica em `apps/api`, com ciclo de dependências próprio via
   `uv`, versões fixadas e lockfile local.
2. A API valida bearer JWT com assinatura, issuer, audience e expiração antes de
   construir um `Principal` imutável.
3. O registro MCP é server-driven e filtra descritores por escopo; nenhuma
   ferramenta deste bloco aprova uma decisão humana.
4. Erros de autenticação e validação usam `application/problem+json` e toda
   resposta recebe `X-Request-ID`.
5. A prova de banco começa separada da rota HTTP: PostgreSQL real, role de
   runtime sem `BYPASSRLS`, contexto transacional `app.tenant_id` e policies
   explícitas de leitura, inserção e atualização.

## Limites conhecidos

O claim `tenant_id` é transitório nesta fatia e ainda não é resolvido por uma
membership persistida no servidor. O bloco não entrega OIDC/JWKS, PKCE, MFA,
persistência de casos, integração FastAPI–frontend, execução real de ferramentas
MCP nem RLS aplicado a todas as rotas. Portanto, não se declara OAuth de
produção, MCP operacional ou isolamento global concluído.

## Evidência

- `uv run --project apps/api pytest` → 7 passed; 4 testes de PostgreSQL ficam
  fora sem `DZ23_TEST_DATABASE_URL`.
- `uv run --project apps/api pytest apps/api/tests/integration -m integration`
  contra PostgreSQL 17 em container → 4 passed.
- `uv run --project apps/api ruff check apps/api/src apps/api/tests` → PASS.
- `uv run --project apps/api ruff format --check apps/api/src apps/api/tests`
  → PASS.
- `uv lock --check --project apps/api` e build de wheel → PASS.
- workflow `Backend gates` → PASS no run `50341536903`; checks do PR #3 → PASS nos runs `50342213471` e `50342213529`.
