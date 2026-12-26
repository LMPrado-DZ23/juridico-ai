# Matriz de aceite — F1-07 E2E autenticado MCP com PostgreSQL

| ID | Prioridade | Critério de aceite | Evidência | Estado |
|---|---|---|---|---|
| F107-01 | MUST | O CI prepara PostgreSQL efêmero com tenants A/B, membership, casos sintéticos, RLS e papel de runtime sem bypass | `apps/api/scripts/seed_mcp_e2e.py`; job `authenticated-mcp-e2e` | PASS |
| F107-02 | MUST | O navegador usa sessão JWT sintética assinada e o `apiRequest` real alcança FastAPI com CORS allowlist explícita | `authenticated-mcp.spec.ts`; teste de leitura no tenant A | PASS |
| F107-03 | MUST | O tenant A consulta seu caso e recebe resultado do PostgreSQL; o tenant B não consegue consultar o mesmo ID e recebe 404 | `authenticated-mcp.spec.ts`; resposta HTTP observada no navegador | PASS |
| F107-04 | MUST | O descriptor MCP do backend é compatível com o contrato Zod: `tenantScoped` e timestamp UTC RFC3339 | `mcp.py`; testes unitário/integrado; 2 testes E2E | PASS |
| F107-05 | MUST | O gate autenticado roda no GitHub junto dos gates existentes e remove os dados sintéticos mesmo em falha | `.github/workflows/frontend.yml`; runs `50381494048` e `50381503603`; job autenticado PASS | PASS |

Resultado do bloco: **5/5 = 100%**.

Escopo explícito: a rota `/e2e/mcp` é um harness de teste habilitado somente por
`VITE_E2E_AUTHENTICATED=1`; ela não é uma rota de produto nem substitui a
homologação da rota protegida `/configuracoes/mcp`, o fluxo OIDC/PKCE real ou o
perfil/permissões reais do provedor Supabase. O bearer usado na chamada FastAPI,
o banco, RLS, membership, tenant e resultado MCP são reais no ambiente efêmero.
