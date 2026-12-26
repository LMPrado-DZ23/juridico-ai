# ADR-004 — Execução MCP operacional limitada ao domínio de casos

- Status: `PARTIAL / LOCAL_VERIFIED`
- Data: 2026-12-18
- Escopo: F1-05

## Decisão

O servidor MCP executa somente as ferramentas que possuem domínio real
implementado nesta fase: `consultar_processo` e `atualizar_processo`. O registry
não anuncia ferramentas futuras de minutas, documentos ou debates.

Cada chamada resolve tenant, papel e escopos pela identidade autenticada e pela
membership persistida. O input da ferramenta é estrito, não aceita `tenant_id`,
`company_id`, ator ou decisão humana, e a chave de idempotência é única dentro
do tenant. Um advisory lock transacional impede dois efeitos concorrentes para a
mesma chave; replay com o mesmo hash devolve o resultado original e colisão
retorna conflito.

Resultados bem-sucedidos são armazenados em tabela privada com RLS, role de
runtime sem `BYPASSRLS`, hashes SHA-256 de entrada/saída, ator, request ID e
hash do evento. A tabela é append-only. A mutação de caso e o resultado MCP
ficam na mesma transação da API.

## Limites

Esta decisão não implementa fila/outbox, efeitos externos, cotas, rate limiting,
MFA, máquina de estados de aprovação humana ou ferramentas de minutas. Esses
itens permanecem requisitos de fatias posteriores; não são anunciados pelo
registry desta fatia.

## Evidência

- `apps/api/tests/integration/test_cases_api.py`: tenant cruzado, escopo,
  replay, colisão de chave, input forjado, auditoria e RLS append-only.
- `uv run --project apps/api pytest apps/api/tests -q` -> `36 passed`.
- `uv run --project apps/api pytest apps/api/tests/integration -m integration -q`
  -> `26 passed` contra PostgreSQL real, incluindo dez chamadas concorrentes
  com a mesma chave.
