# ADR-007 — F1-11: cliente canônico e ciclo de vida do Portal

**Status:** proposta implementada, ainda `PARTIAL` até revisão e CI do commit
**Data:** 18/12/2026
**Escopo:** Portal do Cliente, contrato FastAPI e isolamento tenant-scoped

## Contexto

O F1-10 usava `client_id` textual e uma associação única por usuário em
`f103_portal_client_access`. Isso era suficiente para fechar a primeira rota,
mas não garantia integridade referencial, não permitia uma carteira com vários
clientes e não distinguia processo publicado de processo interno.

## Decisão técnica provisória

- `f103_clients` é a entidade canônica, sempre ligada a `tenant_id`.
- `f104_portal_client_grants` é uma relação N:N entre membership Portal e
  cliente. A restrição `(tenant_id, client_id, user_id)` impede duplicidade de
  grant; revogação e reprovisionamento preservam o registro e a auditoria.
- `f102_cases.client_id` permanece somente como ponte legada durante
  expand/contract. `client_uuid` é a autoridade do Portal, mas permanece
  nullable até existir backfill autorizado; nenhuma associação é inferida.
- Um caso só aparece no Portal quando `client_uuid` aponta para cliente ativo,
  existe grant ativo e `portal_publication_status = 'published'`.
- `f104_portal_access_events` é append-only e registra concessão, revogação e
  publicação. A API deriva tenant e ator da sessão autenticada.
- A API continua sendo a autoridade de autorização; a UI não escolhe tenant,
  cliente, grant ou estado de publicação.

## Decisões ainda dependentes de confirmação do dono

- Se a carteira permitir múltiplos clientes por usuário (assumido aqui por
  compatibilidade com a persona de gestor), ou se houver limite de negócio.
- Janela e processo de backfill de `client_id` para `client_uuid`.
- Política de retenção dos eventos de acesso.
- Migração/remoção da tabela textual `f103_portal_client_access` somente após
  evidência de consumo zero e rollback disponível.

## Contrato e aceite F1-11

MUST:

1. cliente canônico e FK composta tenant-scoped;
2. grants N:N com provisionamento e revogação autorizados por `admin_empresa`;
3. publicação server-side, sem rascunhos no Portal;
4. nenhum acesso cross-tenant ou por papel sem `portal:read`;
5. frontend consome apenas `/api/v1/portal/*`, com estados de loading, vazio,
   erro, offline, sem permissão e sessão expirada;
6. testes PostgreSQL reais cobrem tenant A/B, grant, revogação, publicação e
   tentativa de papel/cliente inválidos;
7. migration `up`/`down`, contrato OpenAPI e evidências atualizados.

SHOULD:

- cursor de paginação com ordenação estável;
- paridade automatizada OpenAPI/Zod;
- medição de `EXPLAIN` da consulta Portal em volume representativo.

Fora desta fatia: documentos, notificações, contratos, solicitações e
financeiro, que permanecem indisponíveis até seus contratos backend existirem.

## Rollback

O `down.sql` é destinado a desenvolvimento/staging. Em produção, qualquer
reversão deve ser um roll-forward autorizado, preservando o modelo legado até
o backfill e a validação de paridade terminarem.

