# Matriz de aceite — F1-02

Percentual da fatia = requisitos verificados / requisitos da fatia.

| REQ-ID | Critério | Estado | Evidência |
|---|---|---|---|
| F102-01 | Migration up reproduzível do banco vazio | PASS | `001_f1_02_tenants_memberships_cases.up.sql`; fixture de integração |
| F102-02 | Migration down/rollback ensaiado | PASS | `down.sql` → `up.sql` no container `dz23-api-test`; `to_regclass` confirmou as 3 tabelas |
| F102-03 | FK, unicidade, checks e FK composta de responsável | PASS | DDL + criação/seed da fixture |
| F102-04 | Role runtime sem `SUPERUSER`/`BYPASSRLS` | PASS | role criada com `NOSUPERUSER NOBYPASSRLS`; policy exercitada |
| F102-05 | Tenant resolvido por memberships do `sub` | PASS | `tenant_context.py`; testes de membership única |
| F102-06 | Claim forjado ignorado quando há uma membership | PASS | `test_api_ignores_a_forged_tenant_claim...` |
| F102-07 | Múltiplas memberships exigem seleção autorizada | PASS | `test_multiple_memberships_require...` |
| F102-08 | Listagem isolada por tenant | PASS | teste HTTP A/B + RLS real |
| F102-09 | ID de outro tenant retorna 404 | PASS | `test_api_returns_404_for...` |
| F102-10 | Criação grava tenant do contexto, não do payload | PASS | payload extra rejeitado + consulta administrativa |
| F102-11 | Role somente leitura não cria | PASS | `test_reader_role_cannot_create...` |
| F102-12 | Registry MCP exige membership, papel e scope | PASS | `test_mcp_registry_requires_membership...` |
| F102-13 | Erros de validação/autorização/recurso em problem+json | PASS | testes unitários e HTTP de casos |
| F102-14 | RLS direto bloqueia leitura/escrita cruzada | PASS | `test_database_role_cannot_cross_tenant...` + suíte F1-01 |
| F102-15 | Cadeia HTTP → auth → membership → RLS exercitada | PASS | `test_cases_api.py`, 9 testes F1-02 |
| F102-16 | Contrato FastAPI comparado automaticamente ao Zod compartilhado | PARTIAL | resposta Pydantic validada; fixture Zod ainda não ligada ao CI backend |
| F102-17 | Frontend de leitura integrado ao servidor FastAPI real | NOT_RUN | cliente ainda depende de ambiente/proxy e sessão real |
| F102-18 | Escritas do frontend migradas de Supabase para FastAPI | NOT_RUN | criação/edição/arquivamento legados ainda existem |
| F102-19 | Execução MCP com schema, efeito, idempotência e auditoria | NOT_RUN | esta fatia só endurece o registry |
| F102-20 | OIDC/JWKS/PKCE/MFA e revogação | NOT_RUN | dependência de provedor/decisão posterior |
| F102-21 | Typecheck Python executado | NOT_RUN | ferramentas testadas não foram funcionais neste Windows |

Resultado: **15/21 = 71%** da fatia F1-02 verificado. O item F102-16 é parcial e
os itens NOT_RUN não são tratados como PASS. Esse percentual não é percentual
global do produto e não autoriza release ou piloto.
