# Matriz de aceite — F1-06 console frontend MCP operacional

Percentual da fatia = requisitos verificáveis / requisitos definidos para esta
fatia. Não é percentual global do produto.

| REQ-ID | Prioridade | Critério de aceite | Evidência | Estado |
|---|---|---|---|---|
| F106-01 | MUST | Serviço frontend usa `apiRequest`, bearer da sessão atual e endpoint real sem tenant no payload | `mcp-service.ts`; `api-client.test.ts`; 28 testes focados | PASS |
| F106-02 | MUST | Formulário rejeita UUID inválido, campos desconhecidos, tenant forjado e combinação ferramenta/entrada incompatível | schemas MCP; `mcp-service.test.ts`; `shared-contracts.test.ts` | PASS |
| F106-03 | MUST | Execução só é habilitada para descriptor server-driven compatível, tenant-scoped, idempotente, com escopo correto e servidor pronto | `McpCentralPage.tsx`; `McpToolSchema.superRefine`; typecheck/lint | PASS |
| F106-04 | MUST | Consulta operacional envia `case_id`, valida envelope, hashes e resultado e o exibe sem HTML interpretável | `mcp-page.test.tsx`; `api-client.test.ts`; `McpOperationResponseSchema` | PASS |
| F106-05 | MUST | Escrita controlada exige confirmação explícita e nunca representa aprovação humana automática | UI de confirmação; allowlist backend F1-05; inspeção adversarial | PASS |
| F106-06 | MUST | Retry conserva a mesma chave, limpa snapshot após edição de contexto e bloqueia duplo envio durante execução | `mcp-service.test.ts`; estados disabled; revisão adversarial | PASS |
| F106-07 | SHOULD | Loading, offline, forbidden, 409/422, JSON inválido, erro de campo e acessibilidade são exercitados no navegador autenticado | teste autenticado contra API real ainda ausente | NOT_RUN |
| F106-08 | MUST | Fluxo frontend → FastAPI → PostgreSQL real comprova sessão, tenant A/B, escopo e execução no navegador | E2E autenticado e ambiente integrado ainda não disponível | NOT_RUN |

Resultado atual: **6/8 = 75%** verificado. A Central MCP agora possui execução
frontend real para os dois comandos implementados no backend, mas a fatia não
declara homologação autenticada, E2E tenant A/B ou cobertura visual completa.
