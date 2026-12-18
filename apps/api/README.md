# API FastAPI — fundação

Esta pasta contém a primeira fatia executável da F1. Ela valida um bearer JWT
assinado com `issuer`, `audience`, expiração, `sub` e `tenant_id`; o tenant é
derivado exclusivamente da identidade validada. O registro MCP é server-driven
e filtra ferramentas por escopo.

## Execução local

```powershell
$env:DZ23_JWT_SECRET='segredo-local-com-mais-de-32-caracteres'
$env:DZ23_JWT_ISSUER='https://issuer.local'
$env:DZ23_JWT_AUDIENCE='juridico-ai-api'
uv sync --project apps/api --group dev
uv run --project apps/api uvicorn dz23_api.main:app --app-dir apps/api/src --reload
```

## Estado desta fatia

Implementado e testado localmente: autenticação JWT local verificável, contexto
tenant-scoped derivado do token, escopos MCP, contrato de erro
`application/problem+json`, `request_id` e suíte RLS contra PostgreSQL real
(quando executada com `DZ23_TEST_DATABASE_URL`).

Ainda não implementado nesta fatia: descoberta OIDC/JWKS de um IdP, resolução de
membership em banco para substituir o claim transitório de tenant, persistência
de domínio na API, execução de ferramentas MCP, OAuth authorization server e
integração do frontend com a API real. A suíte RLS é uma fundação de banco
isolada; ela não prova ainda que todas as rotas da API usam esse contexto.
