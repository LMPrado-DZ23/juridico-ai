# ADR-012 — F2-02 upload multipart tenant-scoped com adaptador local

**Status:** aceito para a fatia local; não é decisão de produção  
**Data:** 19/12/2026

## Contexto

O inventário F2-01 precisava de uma entrada verificável para arquivos grandes,
com retomada, idempotência e isolamento por tenant. O ambiente atual não possui
credencial nem endpoint autorizado de S3/MinIO para homologação real.

## Decisão

Implementar uma sessão multipart server-side em `f202_upload_sessions` e
`f202_upload_parts`, com:

- `Idempotency-Key` obrigatório e único por tenant;
- nome de arquivo sanitizado e extensão allowlist;
- tamanho e quantidade de partes validados no servidor;
- partes armazenadas em adaptador local configurável, sob chave gerada pelo
  servidor;
- retry idempotente para o mesmo conteúdo e conflito para conteúdo diferente;
- finalização sequencial com SHA-256 calculado pelo servidor;
- RLS, FK composta e consultas com tenant derivado da identidade autenticada.

O endpoint retorna um template de URL interno para o adaptador local. Ele não é
uma URL presigned, não comprova integração S3/MinIO e não deve ser usado como
contrato de produção sem o adaptador de objeto, credenciais, expiração,
observabilidade e E2E de storage reais.

## Consequências

Esta fatia permite testar o protocolo e a segurança de fronteira local sem
fingir que o storage definitivo está pronto. Permanecem obrigatórios: S3/MinIO
presigned, limpeza de sessões expiradas e objetos órfãos, quotas por tenant,
antivírus, object lock/retention quando aplicável, E2E browser e integração com
enumeração/OCR.

## Evidência

`apps/api/tests/integration/test_f2_02_upload_api.py` executa três cenários
contra PostgreSQL real: idempotência/retomada/hash, retry conflitante e
isolamento negativo entre tenants. O CI remoto deve ser o gate final desta
fatia.
