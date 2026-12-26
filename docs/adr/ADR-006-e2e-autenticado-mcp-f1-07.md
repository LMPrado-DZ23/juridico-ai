# ADR-006 — E2E autenticado do MCP com PostgreSQL efêmero

**Status:** aceito para a fatia F1-07 · **Data:** 18/12/2026

## Contexto

O console MCP já possuía testes de contrato e de componente, mas faltava uma
prova de navegador que atravessasse o cliente HTTP, FastAPI, membership, RLS e
PostgreSQL com dois tenants. A rota de produto também depende de Supabase para
perfil e permissões, que não pode ser substituído por credencial real no CI.

## Decisão

Criar um harness `/e2e/mcp`, habilitado somente quando
`VITE_E2E_AUTHENTICATED=1`, que renderiza a página MCP sem o shell autenticado.
O teste injeta uma sessão Supabase sintética contendo um JWT HMAC assinado pelo
segredo de teste, enquanto o request do frontend chega ao FastAPI real. Perfil,
permissões e telemetria do Supabase ficam fora do caminho do harness; não são
apresentados como prova de OIDC/PKCE, Supabase ou proteção da rota de produto.

O PostgreSQL é efêmero, recebe apenas dados sintéticos A/B e é destruído sempre
no `finally` do job. CORS aceita somente a origem local do frontend no job; sem
configuração, a API mantém CORS fechado.

## Consequências

- O teste prova execução MCP e isolamento tenant A/B no caminho web→API→DB.
- A matriz de estados da Central e a rota `/configuracoes/mcp` continuam pendentes.
- O fluxo OIDC/PKCE, MFA e a integração real do provedor Supabase exigem fatia
  posterior e não podem ser inferidos deste harness.
