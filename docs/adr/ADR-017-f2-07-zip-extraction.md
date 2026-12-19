# ADR-017 — F2-07: extração ZIP e manifesto

**Status:** aceito para a fatia F2-07  
**Escopo:** extração local tenant-scoped após claim de job

## Decisão

O worker local reinspeciona o objeto ZIP, reserva a quota de saída com o job
F2-06 e extrai em um diretório de staging abaixo da raiz da empresa. Cada
entrada é lida em streaming, gravada sem seguir caminhos fora do staging e o
diretório só é publicado após a extração completa. O manifesto
`f206_zip_entries` é escrito com `tenant_id`, job, documento, nome e tamanho.

O job só é concluído se o fencing token ainda for válido. Erros liberam a
reserva e deixam o job em estado `failed`.

## Limites

Esta fatia implementa somente o backend local. S3/MinIO, sandbox de processo,
antivírus, OCR, páginas e retries com backoff ainda exigem fatias próprias.
