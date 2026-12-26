# ADR-009 — F1-13: hardening do Portal com rollback e planos de consulta

**Status:** PARTIAL — verificado localmente e no CI; homologação de piloto pendente

**Data:** 2026-12-18

## Contexto

A migration `005_f1_11_canonical_clients_portal_lifecycle` adiciona a
entidade canônica de clientes, grants N:N, eventos de acesso e o estado de
publicação do Portal. A fatia F1-12 deixou como evidência pendente o ciclo
isolado `up/down/up` e a medição dos índices das consultas Portal.

O escopo desta fatia é criar verificações reproduzíveis e corrigir os bloqueios
de segurança/UX que elas reproduzirem. A migration recebeu somente a correção
necessária para remover os triggers antes das funções no `down`; o frontend
recebeu limpeza de cache sensível no logout, estabilização da troca de página e
contraste acessível no agrupador do menu.

## Decisão

Adicionar `apps/api/tests/integration/test_f1_13_portal_hardening.py` com:

1. um database PostgreSQL temporário, identificado por UUID, para aplicar as
   migrations 001–004, executar `005 up`, `005 down` e `005 up` novamente;
2. asserções de tabelas, colunas, constraints implícitas pelos objetos, índices
   e RLS após cada `up`, além da ausência dos objetos da migration 005 após o
   `down`;
3. `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` das consultas reais de listagem e
   resolução de clientes do Portal, com volume sintético e `ANALYZE`, exigindo
   o uso dos índices `f102_cases_portal_publication_idx`,
   `f103_clients_tenant_status_idx` e `f104_grants_user_active_idx`.

O database temporário é sempre removido pela fixture, inclusive após falha,
sem tocar no database configurado para as demais fixtures.

## Limitações e riscos residuais

- O teste de plano é um gate para PostgreSQL 17.6, a versão usada no CI; planos
  podem variar com versão, estatísticas e cardinalidade de produção.
- O teste usa dados sintéticos e não substitui benchmark com volume do piloto.
- O teste não altera a migration 005. O `down` aprovado remove explicitamente
  os dois triggers antes das funções dependentes; o primeiro ensaio falhou por
  `DependentObjectsStillExist` e o ensaio posterior passou após essa correção.

## Critérios de aceite

- `up/down/up` executa sem erro em database isolado.
- O `down` remove todos os objetos introduzidos pela migration 005 e preserva a
  base F1-02.
- As consultas Portal exercitadas pelo teste usam os índices declarados.
- Os testes rodam com PostgreSQL real, sem SQLite ou mock de plano.
