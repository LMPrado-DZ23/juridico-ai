# ADR-013 — F2-03 object storage S3/MinIO e URLs presigned

**Status:** implementado localmente; homologação remota pendente  
**Data:** 19/12/2026

## Contexto

F2-02 validou o protocolo multipart usando filesystem local. O produto precisa
de um storage de objetos para piloto, sem expor credenciais, bucket ou tenant ao
navegador.

## Decisão

Adicionar um `ObjectStorage` com dois backends configuráveis:

- `local`: mantém a execução determinística e a verificação SHA-256 server-side
  do bloco F2-02;
- `s3`: usa `boto3`, cria multipart no provider, emite URL presigned somente
  para a parte solicitada, registra ETag/metadados no contexto tenant-scoped e
  finaliza o multipart no servidor.

O `provider_upload_id` fica persistido apenas no servidor. O frontend recebe
somente a URL temporária, método e headers permitidos. A operação de registro é
separada do PUT presigned para que o servidor mantenha a trilha de partes e
rejeite retries com metadados divergentes.

## Limites explícitos

O backend S3 não declara `server_sha256` até existir uma verificação de checksum
do objeto completo no provider. O hash enviado no registro de parte é metadado
de protocolo e não é tratado como prova criptográfica final. A configuração real
de S3/MinIO, políticas IAM, CORS do bucket, criptografia KMS, lifecycle,
abort de multipart abandonado e E2E remoto continuam pendentes.

## Evidência

`apps/api/tests/test_storage.py` valida create/presign/complete/abort com um
cliente fake. A integração F2-02, usando a migration 008, valida a rota
presign/register/complete com tenant A. O CI deve ser o gate final do commit.
