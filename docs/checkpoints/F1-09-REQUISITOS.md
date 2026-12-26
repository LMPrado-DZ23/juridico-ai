# Matriz de aceite — F1-09 proteção da rota de produto MCP

Percentual da fatia = requisitos verificáveis / requisitos definidos para esta
fatia. Não é percentual global do produto.

| REQ-ID | Prioridade | Critério de aceite | Evidência | Estado |
|---|---|---|---|---|
| F109-01 | MUST | `/configuracoes/mcp` usa `PermissionGate` com `settings.view` antes de renderizar a Central MCP | `apps/web/src/routes/configuracoes/mcp.tsx` | PASS |
| F109-02 | MUST | Enquanto sessão/permissões carregam, a rota exibe estado acessível e não libera o conteúdo protegido | `PermissionGate.tsx`; `permission-gate.test.tsx` | PASS |
| F109-03 | MUST | Sessão sem permissão permanece deny-by-default e recebe fallback explícito | `permission-gate.test.tsx`; fallback da rota | PASS |
| F109-04 | MUST | Permissão concedida libera o conteúdo, sem criar bypass para usuário não autorizado | `permission-gate.test.tsx`; typecheck/lint/build | PASS |

Resultado do bloco: **4/4 = 100%** no escopo de proteção frontend da rota.

Limitação: os testes usam o hook de autenticação mockado para testar a fronteira
do componente. Eles não provam OIDC/PKCE, Supabase, MFA ou uma sessão real em
ambiente de produção; essa validação continua separada e exige ambiente
autorizado.
