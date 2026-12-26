# ADR-014 — F2-04 quota e reconciliação de uploads

**Status:** implementado localmente; scheduler de produção pendente  
**Data:** 19/12/2026

## Contexto

Sessões multipart reservam capacidade antes do primeiro byte. Sem reserva
transacional, duas requisições concorrentes poderiam ultrapassar a quota; sem
reconciliação, sessões expiradas deixariam bytes reservados e objetos órfãos.

## Decisão

Adicionar:

- `f204_upload_quotas`, com contadores de bytes e arquivos reservados por tenant;
- lock `FOR UPDATE` na criação da sessão;
- rejeição `429` quando a reserva excede a quota server-side;
- `quota_released_at` para tornar a liberação idempotente;
- `f204_upload_cleanup_tasks` como outbox tenant-scoped;
- reconciliação que marca sessões expiradas, libera quota e cria tarefa única;
- processamento de até 100 tarefas por chamada, removendo filesystem local ou
  abortando multipart S3/MinIO;
- endpoint administrativo `POST /api/v1/uploads/reconcile-expired`, protegido
  por `portal:manage` e membership `admin_empresa`.

## Consequências

A quota não depende do navegador e a falha do provider não perde a tarefa: o
registro fica `failed` com tentativa e erro para novo processamento. O endpoint
é um executor operacional local; agendamento, backoff, métricas e alertas de
produção ainda precisam ser conectados ao worker/scheduler autorizado.

## Evidência

`test_f2_02_upload_api.py` executa quota, expiração, liberação e cleanup local
contra PostgreSQL real. A cobertura atual é manual por endpoint, não um
scheduler automático de produção.
