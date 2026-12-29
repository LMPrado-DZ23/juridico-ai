# API FastAPI — fundação

Esta pasta contém as fatias executáveis iniciais da F1. Ela valida um bearer JWT
assinado com `issuer`, `audience`, expiração e `sub`. O contexto de empresa é
resolvido pela membership persistida: com uma membership ativa o claim de tenant
é ignorado; com várias memberships ele só seleciona uma associação já
autorizada. O registro MCP exige a mesma membership, papel e escopo usados pela
API.

O modo de autenticação deve ser declarado explicitamente: `DZ23_AUTH_MODE=hmac`
para testes locais compatíveis com a fundação ou `DZ23_AUTH_MODE=oidc` para um
provedor OIDC. No modo OIDC, `DZ23_JWT_JWKS_URL` é obrigatório, issuer e JWKS
precisam usar HTTPS e a chave é obtida com algoritmo assimétrico allowlisted
(`RS256` por padrão); não há fallback automático para HMAC.

## Execução local

```powershell
$env:DZ23_JWT_SECRET='segredo-local-com-mais-de-32-caracteres'
$env:DZ23_JWT_ISSUER='https://issuer.local'
$env:DZ23_JWT_AUDIENCE='juridico-ai-api'
$env:DZ23_AUTH_MODE='hmac'
$env:DZ23_DATABASE_URL='postgresql://<runtime-role>:<password>@<host>:5432/<database>'
uv sync --project apps/api --group dev
uv run --project apps/api uvicorn dz23_api.main:app --app-dir apps/api/src --reload
```

Para testar a migração e o isolamento com PostgreSQL real:

```powershell
$env:DZ23_TEST_DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:55432/postgres'
$env:DZ23_TEST_ADMIN_DATABASE_URL=$env:DZ23_TEST_DATABASE_URL
uv run --project apps/api pytest apps/api/tests/integration -m integration
```

## Estado desta fatia

Implementado e testado localmente: autenticação JWT local e validação OIDC/JWKS
verificável com chaves RSA sintéticas, tenants,
memberships, papéis, contexto transacional `app.user_id`/`app.tenant_id`,
`GET /api/v1/casos`, `GET /api/v1/casos/{id}`, `POST /api/v1/casos`,
responsáveis, registro MCP condicionado a membership, contrato de erro
`application/problem+json`, `request_id` e suíte HTTP + RLS contra PostgreSQL
real (quando executada com `DZ23_TEST_DATABASE_URL`).

Ainda não implementado nesta fatia: fluxo interativo OIDC/PKCE, MFA,
OAuth authorization server, convite/gestão de memberships, pool de conexões,
paginação por cursor, mutações de edição/arquivamento, execução de ferramentas
MCP com efeitos e integração das telas de escrita do frontend. A API de casos
usa uma tabela `f102_*` de fundação; a migração do modelo legado Supabase
`company_id/processes` permanece uma decisão e fatia própria.

## AP-30a — inventário e tarefas de leitura

`enumerate_page_inventory` publica as páginas, suas tarefas de leitura e a
conclusão do inventário numa única transação interna (savepoint quando já há
transação do chamador). O token e o prazo da tentativa são conferidos antes
da publicação e novamente ao concluir, usando o relógio atual do banco. A
tarefa de inventário fica bloqueada durante a publicação. Uma exceção desfaz
essa unidade inteira, mesmo quando o chamador captura o erro e confirma sua
transação externa. A função não confirma a transação externa.

`process_page_job` aplica a mesma unidade atômica ao resultado da leitura e à
transição da tarefa. Confere empresa, página, documento, número da página,
token e lease antes do trabalho, bloqueando a tarefa até terminar a unidade.
Reconfere o prazo com `clock_timestamp()` na atualização final; `now()` não é
usado para decidir se a publicação ainda está no prazo. Tanto o UPDATE da
página quanto o da tarefa devem afetar a linha esperada. Isso inclui
`blocked_ocr`: a função só retorna esse estado se a transição for confirmada.
Exceção ou prazo vencido desfaz resultado e transição juntos, sem deixar a
página pronta nem marcar a tarefa como falha fora dessa unidade.

A leitura/renderização/OCR mantém o lock da tarefa nessa implementação;
uma nova reivindicação usa `SKIP LOCKED` e só pode retomar depois da liberação
e da expiração do lease. Não há renovação de lease: se o processamento exceder
o prazo, o resultado é descartado e a tentativa continua recuperável.
Quando existe transação externa, os locks de uma unidade bem-sucedida permanecem
até o commit ou rollback do chamador, inclusive depois do retorno da função.

O chamador deve confirmar a reivindicação da tarefa antes de executar trabalho
demorado e restabelecer o contexto autenticado em cada nova transação. Em falha
de publicação, o erro é propagado; a tentativa previamente confirmada permanece
reservada até expirar, podendo ser retomada. Esta fatia não grava um diagnóstico
durável da falha em transação separada nem implementa limite de retentativas.

Repetir `enqueue_page_inventory` ou `enqueue_page_processing` retorna o ID já
existente sem apagar erros, mudar estado ou reiniciar tentativas. As restrições
de unicidade do banco continuam sendo a garantia contra duplicação. Esses
enfileiradores internos usam o contexto transacional existente; não autenticam
identidades por conta própria.

`reconcile_page_processing(context, document_id, batch_size=100)` recebe um
`TenantContext` previamente autenticado pelo servidor, exige `casos:write`,
associação ativa com papel de escrita e identidade transacional correspondente.
Não recebe empresa de autos ou de parâmetros de uma nova rota. Examina somente
páginas `pendente` de documento `enumerado`, da empresa desse contexto, que não
têm tarefa. O lote aceita de 1 a 1000 páginas e retorna `examined` e `created`.
Não altera tarefas existentes, inclusive `failed`, `blocked_ocr` e `cancelled`.

A reconciliação usa locks por página com `SKIP LOCKED`, unicidade no banco e
savepoint para o lote. Cada chamada trata um lote; o executor deve confirmar
sua transação e chamar novamente em ciclos posteriores. Um lote vazio não
garante esgotamento global: outro executor pode estar segurando páginas.
O limite controla o número de páginas selecionadas e inseridas, não promete
tempo constante para a consulta. Não há agendador novo nesta fatia.

### Verificação e limites

Os testes `test_ap30_*` em
`tests/integration/test_f2_02_upload_api.py` cobrem A30a01–09: ligação automática,
rollback, repetição sem alteração, lotes, concorrência com conexões reais,
retomada de tentativa expirada, leitura de PDF sintético, OCR indisponível e
contexto de empresa. Não usam provedor de IA. A falha controlada de publicação
não substitui um teste de encerramento abrupto do processo no Windows.

Os testes `test_ap30_ri01_*` verificam tentativa substituída, relógio atual do
banco, falha Python/SQL após atualização da página, rollback com commit externo
e confirmação da transição para `blocked_ocr`. O PDF e o PostgreSQL são reais;
nos cenários de publicação OCR, apenas a resposta do adaptador é sintética.
Isso comprova o contrato transacional, não a integração com Tesseract instalado.
`test_ap30_ri02_*` cobre associação desativada, papel persistido sem escrita e
identidade divergente, inclusive quando o contexto de aplicação está desatualizado.

**As fixtures são destrutivas.** Execute somente em PostgreSQL descartável
exclusivo, com `DZ23_TEST_DATABASE_URL` e `DZ23_TEST_ADMIN_DATABASE_URL`
explicitamente apontando para ele. Nunca use banco compartilhado ou de produto.
Com o ambiente Python já provisionado e `PYTHONPATH` apontando para `apps/api/src`:

```powershell
python -B -m pytest -o addopts='' -p no:cacheprovider apps/api/tests/integration/test_f2_02_upload_api.py -q
```

Esta entrega não fecha a AP-30: ficam pendentes executor periódico, ligação do
upload à fila, recuperação/publicação de ZIP, política de retentativas e
diagnósticos duráveis, além da homologação Windows. O aceite de inventário
incompleto, OCR instalado e autorização contextual ampliada continuam nas
fatias correspondentes. Nenhuma rota, migração, contrato público ou dependência
é adicionada aqui.
