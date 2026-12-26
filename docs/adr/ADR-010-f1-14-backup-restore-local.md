# ADR-010 — F1-14 verificação local de backup/restore PostgreSQL

- **Status:** `LOCAL_VERIFIED` no escopo sintético local; não é homologação de
  backup remoto ou de Supabase.
- **Data:** 2026-12-18
- **Task-ID:** `F1-14-OPS`

## Contexto

O plano exige restauração testada antes do piloto e define RPO de 4 horas e RTO
de 8 horas para o piloto. O repositório tinha testes de migrations e RLS, mas
não tinha um fluxo reproduzível que executasse `pg_dump` e `pg_restore` em uma
base vazia. Não há autorização nem evidência para afirmar qualquer coisa sobre
um projeto Supabase remoto.

## Decisão

Foi criado `apps/api/scripts/verify_backup_restore.py`. O verificador:

1. recebe um DSN administrativo local já configurado pelo executor;
2. cria exclusivamente dois bancos temporários com nomes `dz23_f114_*`;
3. aplica todas as migrations `apps/api/migrations/*.up.sql` na origem;
4. insere apenas tenants, cliente, grant, caso e eventos sintéticos;
5. captura o catálogo de tabelas, colunas, RLS e policies relevantes;
6. executa `pg_dump --format=custom --no-owner`;
7. restaura em um banco temporário vazio com `pg_restore --exit-on-error`;
8. compara schema, RLS/policies e os registros sintéticos; e
9. usa uma role não-superuser temporária para provar que a policy restaurada
   continua filtrando o caso por tenant.

O banco de origem e o banco restaurado são removidos no `finally`, inclusive em
caso de falha. O dump fica em um diretório temporário e também é removido ao
final. O script nunca recebe nem inventa um DSN Supabase.

## Evidência e reprodução

Com cliente PostgreSQL no `PATH`:

```powershell
$env:DZ23_TEST_ADMIN_DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:55432/postgres'
$env:DZ23_TEST_DATABASE_URL=$env:DZ23_TEST_ADMIN_DATABASE_URL
uv run --project apps/api python apps/api/scripts/verify_backup_restore.py
```

Para rodar os clientes dentro de um container local, mantendo o Python e o
DSN administrativo no host, use um DSN que o container consiga alcançar e o
prefixo do executor:

```powershell
uv run --project apps/api python apps/api/scripts/verify_backup_restore.py `
  --admin-dsn 'postgresql://postgres:postgres@127.0.0.1:55432/postgres' `
  --pg-dsn 'postgresql://postgres:postgres@host.docker.internal:55432/postgres' `
  --pg-client-prefix 'docker exec -i dz23-api-test'
```

O teste de integração executa o mesmo script quando `pg_dump` e `pg_restore`
estão disponíveis no executor:

```powershell
uv run --project apps/api pytest apps/api/tests/integration/test_f1_14_backup_restore.py -m integration -q
```

`exit code 0` significa que todas as comparações e a checagem negativa de RLS
passaram. `exit code 2` significa falha ou bloqueio concreto, por exemplo DSN
ausente, binário não encontrado, erro de dump/restore ou divergência no
catálogo. O teste não transforma ausência de cliente em sucesso.

### Execução desta fatia

Execução local realizada em PostgreSQL `postgres:17.6-alpine`, com os clientes
PostgreSQL executados pelo container `dz23-api-test` e dados sintéticos gerados
exclusivamente pelo script:

```text
comando: uv run --project apps/api python apps/api/scripts/verify_backup_restore.py
        --admin-dsn <DSN local do host>
        --pg-dsn <DSN local alcançável pelo container>
        --pg-client-prefix "docker exec -i dz23-api-test"
exit code: 0
```

Evidência observada: a origem continha 9 tabelas públicas, 9 tabelas de domínio
com RLS e 18 policies; o dump custom-format produzido tinha 53.688 bytes. Após
o restore, passaram `schema/tabelas`, `schema/colunas`, `RLS
habilitado/forçado`, `policies relevantes` e `registro sintético`. A checagem
com role temporária não-superuser retornou `tenant A=1, tenant B=0`.

O gate automatizado também passou:

```text
comando: uv run --project apps/api pytest \
  apps/api/tests/integration/test_f1_14_backup_restore.py -m integration -q
resultado: 1 passed
exit code: 0
```

A suíte completa `apps/api/tests/integration -m integration` também terminou
com `exit code 0`. O `ruff check` e o `ruff format --check` dos dois arquivos
do F1-14 passaram. O lint global do backend não foi usado como evidência de
aprovação desta fatia porque encontrou três erros em um arquivo paralelo,
`test_f1_14_session_revocation_integration.py`, que não pertence a este ADR e
não foi alterado nesta tarefa.

## Limites e riscos residuais

- O fluxo prova apenas um PostgreSQL local alcançável pelo executor; não prova
  backup agendado, retenção, criptografia/KMS, janela operacional, RPO ou RTO
  medidos.
- O fluxo não acessa, restaura, inspeciona nem representa um backup de
  Supabase. Esses gates exigem ambiente, credenciais, janela e autorização
  próprios.
- O tempo observado do dump/restore não é um RTO de piloto: o conjunto é
  sintético e pequeno.
- A role criada para a checagem de RLS é temporária e é removida no `finally`;
  grants de um ambiente preexistente não são alterados.
- Nenhuma base fora dos dois nomes temporários criados pelo processo é apagada.

## Alternativas rejeitadas

- Declarar “backup configurado” por existência de migration, sem executar
  `pg_dump` e `pg_restore`.
- Usar um dump existente ou dados de produção.
- Afirmar que o restore de PostgreSQL local equivale ao restore de Supabase.
