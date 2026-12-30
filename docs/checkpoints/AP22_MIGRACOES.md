# AP-22 — Executor de migrations aditivas

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED`; não fecha G-BASE nem promove linha
da matriz a `PASS`. A verificação PostgreSQL real depende de um banco local
configurado e não foi contada nesta fatia.

## Entrega

- `apps/api/src/dz23_api/migration_runner.py`: descoberta versionada, ordem,
  ledger, lacunas, duplicidade e rejeição de alteração destrutiva.
- `apps/api/scripts/apply_migrations.py`: backup `pg_dump` obrigatório antes de
  escrever, lock transacional, checksum no ledger e uma transação atômica para
  todas as migrations pendentes. Falha faz rollback completo e preserva o
  backup; não usa `pg_restore --clean` no banco em uso.
- `apps/api/tests/test_migration_runner.py`: testes negativos/positivos para
  nomes, ordem, duplicidade, lacunas e variações de SQL destrutivo.

## Evidências

| Verificação | Resultado |
|---|---|
| `uv run --project apps/api ruff check apps/api/src apps/api/scripts apps/api/tests` | PASS, exit 0 |
| `uv run --project apps/api pytest --basetemp .artifacts/pytest-ap22-final5 apps/api/tests --ignore=apps/api/tests/integration` | 50 passed, 1 warning, exit 0 |
| teste focal `test_migration_runner.py` | 8 passed, exit 0 |
| descoberta das migrations reais | 14 migrations (`001`–`014`) validadas, exit 0 |
| `git diff --check` | PASS, exit 0 |
| CI do PR #37 (`API — lint, contratos e RLS PostgreSQL`; `Plano e GOAL`) | PASS nas duas execuções observadas; CodeRabbit `skipping` |

## Limitações e riscos

- Não houve conexão com PostgreSQL neste ambiente; backup/restore, lock,
  ledger em banco e restauração real continuam `NOT_TESTED`.
- O rollback é transacional; o backup fica preservado para recuperação
  operacional. O próximo gate deve testar queda durante uma migration e
  backup/restore em banco sintético isolado, fora do banco em uso.
- O CI existente executa lint e testes, mas a integração AP-22 ainda precisa
  ser submetida à revisão independente antes de qualquer merge.
- A revisão independente final via Claude não foi concluída nesta sessão:
  o host recusou a configuração de permissões na primeira tentativa e a
  segunda excedeu o limite de contexto antes de ler os arquivos. Isso é
  `NOT_VERIFIED`, não aprovação.

## Indicador do projeto

O indicador oficial do produto não muda nesta fatia: **0/209 MUST = 0,00%**
verificados na matriz vigente. AP-22 tem implementação local, mas nenhum
requisito da matriz é marcado `PASS` por documentação ou teste unitário.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**, condicionada à
disponibilidade de PostgreSQL para o teste de backup/restore. O maior risco é a
restauração real ainda não demonstrada.
