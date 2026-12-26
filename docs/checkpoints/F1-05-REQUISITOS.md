# Matriz de aceite — F1-05 MCP operacional tenant-scoped

Percentual da fatia = requisitos verificáveis / requisitos definidos para esta
fatia. Não é percentual global do produto.

| REQ-ID | Prioridade | Critério de aceite | Evidência | Estado |
|---|---|---|---|---|
| F105-01 | MUST | Registry anuncia somente ferramentas com executor real e escopo server-side | `mcp.py`; testes unitários e integração do registry | PASS |
| F105-02 | MUST | Central web consulta overview real, sem endpoint inventado, e valida descriptor Zod | `/api/v1/mcp/overview`; teste de integração; shared contracts 5/5 | PASS |
| F105-03 | MUST | `consultar_processo` consulta somente o tenant da membership autenticada | PostgreSQL real; tenant A/B e 404 cruzado | PASS |
| F105-04 | MUST | `atualizar_processo` exige `casos:write`, aplica patch allowlisted e audita a mutação | PostgreSQL real; role leitor negada e `case.updated.mcp` | PASS |
| F105-05 | MUST | Input estrito rejeita campos desconhecidos e qualquer tenant/ator fornecido pela IA | teste de `tenant_id` forjado -> 400 | PASS |
| F105-06 | MUST | Mesma chave/hash reproduz resultado; chave reutilizada com outro input retorna 409 | testes de replay e colisão contra PostgreSQL real | PASS |
| F105-07 | MUST | Resultado persiste hashes, ator, request ID, RLS e append-only | migration 003 + teste de DELETE negado + hashes de 64 caracteres | PASS |
| F105-08 | MUST | Dez chamadas concorrentes com a mesma chave produzem um único efeito, resultado e auditoria | `test_mcp_same_key_concurrent_update_has_one_effect`; PostgreSQL real | PASS |
| F105-09 | SHOULD | Falha após efeito, cotas/rate limit, outbox e aprovação humana/MFA comprovados | não executado nesta fatia | NOT_RUN |

Resultado: **7/9 = 78%** verificado. A fatia é operacional somente para os dois
comandos de casos acima; não declara aprovação humana, minutas ou efeitos
externos como implementados.
