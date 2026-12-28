# API FastAPI — fundação

Esta pasta contém as fatias executáveis iniciais da F1. Ela valida um bearer JWT
assinado com `issuer`, `audience`, expiração e `sub`. O contexto de empresa é
resolvido pela membership persistida: com uma membership ativa o claim de tenant
é ignorado; com várias memberships ele só seleciona uma associação já
autorizada. O registro MCP exige a mesma membership, papel e escopo usados pela
API.

O modo de autenticação deve ser declarado explicitamente: `DZ23_AUTH_MODE=hmac`
para testes locais compatíveis com a fundação ou `DZ23_AUTH_MODE=oidc` para um
provedor OIDC. No modo OIDC, `DZ23_JWT_JWKS_URL` é obrigatório, issuer e JWKS
precisam usar HTTPS e a chave é obtida com algoritmo assimétrico allowlisted
(`RS256` por padrão); não há fallback automático para HMAC.

## Execução local

```powershell
$env:DZ23_JWT_SECRET='segredo-local-com-mais-de-32-caracteres'
$env:DZ23_JWT_ISSUER='https://issuer.local'
$env:DZ23_JWT_AUDIENCE='juridico-ai-api'
$env:DZ23_AUTH_MODE='hmac'
$env:DZ23_UPLOAD_STORAGE_ROOT='C:\Dados\DZ23'
$env:DZ23_DATABASE_URL='postgresql://<runtime-role>:<password>@<host>:5432/<database>'
uv sync --project apps/api --group dev
uv run --project apps/api uvicorn dz23_api.main:app --app-dir apps/api/src --reload
```

Para testar a migração e o isolamento com PostgreSQL real:

```powershell
$env:DZ23_TEST_DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:55432/postgres'
$env:DZ23_TEST_ADMIN_DATABASE_URL=$env:DZ23_TEST_DATABASE_URL
uv run --project apps/api pytest apps/api/tests/integration -m integration
```

A pasta indicada por `DZ23_UPLOAD_STORAGE_ROOT` deve ser absoluta e ficar fora da pasta temporaria do sistema. Configure um volume persistente com permissao restrita ao usuario da API e backup apropriado. A API recusa a inicializacao quando a pasta nao e informada ou aponta para o temporario. Arquivos existentes nao sao movidos automaticamente.

## Estado desta fatia

Implementado e testado localmente: autenticação JWT local e validação OIDC/JWKS
verificável com chaves RSA sintéticas, tenants,
memberships, papéis, contexto transacional `app.user_id`/`app.tenant_id`,
`GET /api/v1/casos`, `GET /api/v1/casos/{id}`, `POST /api/v1/casos`,
responsáveis, registro MCP condicionado a membership, contrato de erro
`application/problem+json`, `request_id` e suíte HTTP + RLS contra PostgreSQL
real (quando executada com `DZ23_TEST_DATABASE_URL`).

Ainda não implementado nesta fatia: fluxo interativo OIDC/PKCE, MFA,
OAuth authorization server, convite/gestão de memberships, pool de conexões,
paginação por cursor, mutações de edição/arquivamento, execução de ferramentas
MCP com efeitos e integração das telas de escrita do frontend. A API de casos
usa uma tabela `f102_*` de fundação; a migração do modelo legado Supabase
`company_id/processes` permanece uma decisão e fatia própria.
