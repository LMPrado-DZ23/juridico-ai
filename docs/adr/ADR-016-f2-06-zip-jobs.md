# ADR-016 — F2-06: lease e fencing para jobs ZIP

**Status:** aceito para a fatia F2-06  
**Escopo:** contrato transacional do job e reserva de quota de saída

## Decisão

Cada ZIP concluído pode gerar um job tenant-scoped em `f205_zip_jobs`. Um worker
reivindica o job com `FOR UPDATE SKIP LOCKED`, lease com expiração e um
`fencing_token` monotônico. A publicação ou finalização somente é aceita quando
o token ainda é o vigente e o lease não expirou; um worker antigo não consegue
publicar depois que outro worker tomou o job.

Bytes e arquivos extraídos são reservados atomicamente em colunas separadas da
quota de upload. A reserva é liberada ao concluir ou falhar o job. O navegador
não fornece tenant, token, contadores ou autoridade de publicação.

## Limite da decisão

Este ADR não implementa o processo de extração, sandbox/worker isolado,
antivírus ou publicação de páginas. Ele fornece a fronteira de persistência que
o worker deverá usar.
