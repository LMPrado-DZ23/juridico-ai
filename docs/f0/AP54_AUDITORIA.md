# AP-54 — Auditoria do debate e da simulação do rito piloto

**Fatia:** AP-54 (S)
**Escopo:** RQ-07, RQ-30a, RQ-126 e ADV-01a
**Rito alvo:** `jec-consumo-piloto` (TV-01)
**Base auditada:** `fd36dc73339a390eea822ee4ba3875689710ad6d`
**Estado:** `BLOCKED_TECHNICAL` — sem implementação nesta fatia

## Conclusão

O motor atual não possui base suficiente para implementar a AP-54 com segurança. Há
regras e contratos descritos no Plano Mestre, mas não há módulo executável de debate
ou sessão de simulação em `apps/api`. As tabelas existentes pertencem ao domínio real
de casos, uploads, documentos, portal, MCP e auditoria de casos. Reutilizá-las para
simulação criaria exatamente a mistura de estados que RQ-126 proíbe.

Por isso esta fatia registra o bloqueio e não cria rota, migration, contrato ou
placeholder. O próximo trabalho deve ser uma fatia de arquitetura/implementação que
defina e prove, antes do uso, um esquema de simulação separado, sem chave estrangeira
para tabelas graváveis do domínio real, além do gateway de execução e dos controles de
intervenção humana.

## Requisitos auditados

| Requisito | Critério relevante | Situação atual | Evidência |
|---|---|---|---|
| RQ-07 | Debate multiprovedor com ordem de rodadas, teto, pausa, retomada e decisão humana | `NOT_IMPLEMENTED` | Não há módulo de debate, executor de papéis ou estado de execução em `apps/api/src/dz23_api`. |
| RQ-30a | Versão `jec-consumo-piloto`, com Defesa, Parte contrária e Avaliador/Visão do juiz simulada; o Avaliador não decide | `NOT_IMPLEMENTED` | O Plano define o rito em §16.6/TV-01, mas não há implementação correspondente nem rota de sessão. |
| RQ-126 | Escrita somente no esquema `simulacao`; a conta não pode escrever nas tabelas reais; achado aceito é a única volta | `BLOCKED_TECHNICAL` | As migrations atuais não criam o esquema `simulacao`; as rotas existentes usam `TenantContext` e tabelas reais. |
| ADV-01a | Debate/simulação isolado, com pausa, limite e intervenção humana comprováveis | `NOT_VERIFIED` | Não há testes focais, contrato ou runtime para esses comportamentos. |
| NF-04 | Debate completo com medição p95 | `NOT_APPLICABLE_IN_THIS_FATIA` | Não existe executor real nem ambiente/provedores autorizados para medir. |

## Inventário factual

### O que existe

- `apps/api/src/dz23_api/main.py` registra routers de casos, inventário, MCP,
  portal e uploads. Não registra router de sessões ou debates.
- `apps/api/src/dz23_api/tenant_context.py` deriva a empresa da membership autenticada
  e configura `app.tenant_id` na conexão. Esse contexto protege o domínio existente,
  mas não contém um campo `ambiente` obrigatório nem um guard de escrita para
  `simulacao`.
- `apps/api/migrations/001_f1_02_tenants_memberships_cases.up.sql` e demais migrations
  criam tabelas `f102_*`, `f103_*`, `f104_*`, `f201_*` e `f20x_*`, todas do domínio
  existente. Não há `CREATE SCHEMA simulacao`.
- `apps/api/src/dz23_api/mcp.py` possui operações MCP registradas, mas não há operação
  de debate ou de sessão do Tribunal Virtual.
- `apps/api/tests/` não contém teste de `sessao`, `debate`, `simulacao`, pausa,
  teto/intervenção ou rejeição de escrita simulada nas tabelas reais.

### O que não existe

Busca executada no escopo `apps/api/src`, `apps/api/tests` e `apps/api/migrations`:

- módulo de debate/sessão/rito/simulação;
- `CREATE SCHEMA simulacao` ou migration equivalente;
- entidades `sessao`, `participante`, `evento_sessao`, `achado` ou `ata`;
- entidades de debate `debate`, `argumento` ou `objecao`;
- estado de execução com `pausada`, `aguardando_pessoa`, `teto_atingido` e
  retomada idempotente;
- gateway de modelos multiprovedor para Defesa e Crítico em origens distintas;
- fluxo de aceitação humana de achado com marca “veio de simulação”;
- exportação de ata com marca d’água e sem DOCX editável.

## Por que não foi implementado um fallback

Um estado em memória, uma tabela `f102_*` reaproveitada ou uma rota que retornasse
dados fixos seria apenas uma simulação de implementação. Não provaria isolamento de
banco, não impediria escrita real e não atenderia o contrato do Plano. Também não
seria seguro inventar um schema de produção ou um provedor de IA nesta fatia, pois o
pedido explicitamente exclui ambos.

## Bloqueio e próximo trabalho necessário

`BLOCKED_TECHNICAL`: falta a base executável e o contrato de persistência isolada.
Para abrir a AP-54, uma fatia posterior precisa, no mínimo:

1. definir o contrato versionado de sessão/debate e a fronteira de `ambiente`;
2. criar o esquema sintético `simulacao` com permissões negativas contra as tabelas
   reais e sem FK de escrita para elas;
3. implementar a máquina de estados de execução, com pausa, retomada idempotente,
   cancelamento, teto de tokens/custo/rodadas e intervenção humana;
4. implementar o rito restrito `jec-consumo-piloto`, usando somente dados sintéticos
   e papéis permitidos;
5. provar, com PostgreSQL real, que a conta de simulação não consegue inserir,
   atualizar ou apagar nas tabelas reais;
6. testar que nenhum achado de sessão vira fato/prova automaticamente e que somente
   o aceite humano o encaminha ao quadro estratégico com a marca correta;
7. somente depois conectar o gateway de modelos autorizado e medir NF-04.

Esses itens são planejamento de uma próxima fatia, não foram tratados como entregues
nesta auditoria.

## Verificações executadas

Os comandos abaixo foram executados no worktree isolado desta fatia:

- `rg` direcionado em `apps/api/src`, `apps/api/tests` e `apps/api/migrations`:
  nenhuma implementação de sessão/debate/simulação encontrada.
- `uv run --project apps/api pytest apps/api/tests/test_api.py apps/api/tests/test_mcp_registry_contract.py -q`:
  **24 testes PASS** (16 em `test_api.py` e 8 em `test_mcp_registry_contract.py`).
- `uv run --project apps/api ruff check apps/api/src apps/api/tests`:
  PASS.
- `git diff --check`: PASS.
- Varredura de padrões de segredo nas adições: nenhum segredo encontrado.

Não foram executados testes de PostgreSQL, provedor de IA, Windows ou performance,
porque a implementação auditada não existe e o pedido proíbe inventar esses
componentes. Nenhum dado real foi usado.

## Limites da entrega

- Implementação: `NOT_IMPLEMENTED` por ausência de base segura.
- Verificação local do código existente: `LOCAL_VERIFIED` para os comandos acima.
- RQ-07/RQ-30a/RQ-126/ADV-01a: não homologados.
- G-APP-2: permanece aberto.
- Nenhum push, merge ou PR foi realizado.
- Nenhum checkpoint, matriz, contrato global ou `package-lock.json` foi alterado.
