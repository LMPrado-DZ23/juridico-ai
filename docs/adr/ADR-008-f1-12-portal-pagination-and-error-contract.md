# ADR-008 — F1-12: paginação e contrato de erros do Portal

**Status:** aprovado para a fatia técnica, com risco residual declarado  
**Data:** 18/12/2026  
**Escopo:** `GET /api/v1/portal/processos`, contrato OpenAPI e telas de processos

## Contexto

O Portal retornava no máximo 100 processos sem parâmetros públicos e o contrato
OpenAPI não declarava os envelopes de erro usados pela API. O frontend precisava
de uma navegação explícita sem aceitar `tenant_id` ou `client_id` como autoridade.

## Decisão

- A primeira versão operacional usa `limit` e `offset` validados pelo servidor.
- `limit` aceita de 1 a 100; `offset` aceita de 0 a 100.000.
- A consulta mantém ordenação determinística por `updated_at DESC, id DESC` e
  usa parâmetros SQL, sem interpolação de entrada.
- A identidade autenticada, o tenant e os grants continuam sendo derivados no
  backend; paginação não amplia o escopo autorizado.
- O contrato de sucesso permanece `{ items, total }` para compatibilidade com
  F1-11.
- O OpenAPI declara `400`, `401`, `403`, `404`, `409`, `422` e `503` com
  `application/problem+json`, sem detalhes internos.
- O frontend inclui usuário e empresa no namespace das queries React Query e
  impede duplo envio durante a troca de página.

## Risco residual e evolução

Offset pode pular ou repetir itens quando processos são publicados, atualizados
ou revogados entre requisições. Isso não altera autorização nem cria acesso
cross-tenant, mas pode afetar consistência da navegação. Antes de grandes
volumes ou do piloto, avaliar cursor keyset opaco baseado em `(updated_at, id)`
com semântica explícita para `total`.

O endpoint administrativo `GET /api/v1/portal/clientes` permanece fora desta
fatia e deverá receber paginação própria antes de suportar tenants de grande
volume.

## Rollback

Remover os parâmetros no frontend e retornar à chamada sem query string é
reversível. O backend preserva o payload `{ items, total }`; não há migração de
dados nesta fatia.

