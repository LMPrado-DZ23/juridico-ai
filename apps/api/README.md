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

## Passkeys e reautenticação

O [Supabase Auth](https://supabase.com/docs/guides/auth/passkeys) conduz a
cerimônia WebAuthn, armazena as credenciais e emite a sessão. O suporte é
experimental e exige ativação no projeto Supabase e opt-in no SDK cliente
(`experimental.passkey`). A API valida o access token pelo OIDC/JWKS existente.
Não emite sessões nem recebe chaves privadas, respostas WebAuthn ou códigos TOTP.

Para habilitar a configuração local, use `DZ23_AUTH_MODE=oidc`, issuer do
projeto Supabase (`https://<projeto>.supabase.co/auth/v1`), audiência
`authenticated`, JWKS HTTPS do mesmo projeto e o algoritmo assimétrico
correspondente à chave configurada (`DZ23_OIDC_ALGORITHM`). Configure também
`DZ23_SUPABASE_PASSKEYS_ENABLED=true`, `DZ23_PASSKEY_RP_ID` e
`DZ23_PASSKEY_ORIGINS` com origens separadas por vírgula. O RP ID é o domínio
estável, sem esquema ou porta. As origens devem pertencer ao RP ID e usar HTTPS,
com exceção de loopback. A validação local não configura o painel Supabase nem
substitui a validação WebAuthn e de domínio público feita pelo provedor. Alterar
o RP ID invalida credenciais existentes. Configure os mesmos valores no painel
e teste a cerimônia no domínio real antes de habilitar o recurso.

`dz23_api.step_up.RecentTotpPrincipal` é uma dependência reutilizável para
rotas sensíveis. Exige JWT validado, sessão autenticada não anônima, `aal2` e
evento `totp` recente em `amr`, com `session_id` e `sub` válidos. A janela é
`DZ23_PASSKEY_STEP_UP_MAX_AGE_SECONDS`, 300 segundos por padrão. Renovar o
token não renova o instante do TOTP. A falta de prova retorna 403 com código
`recent_mfa_required`; credencial inválida retorna 401. A dependência não
substitui a autorização por empresa e papel. Nenhuma rota de negócio foi
alterada para exigir step-up nesta fatia. O consumidor deve aplicá-la junto ao
contexto autorizado quando definir a ação sensível.

Passkey de login e `userVerification: preferred` não comprovam AAL2 ou UV
obrigatória. O cliente deve usar o [desafio e verificação TOTP do
Supabase](https://supabase.com/docs/guides/auth/auth-mfa/totp) e enviar o novo
access token. A API não aceita `iat`, flags do cliente ou sessão de recuperação
como prova de segundo fator. A validação é local ao JWT e não comprova revogação
instantânea de uma sessão ou fator após a emissão. Configure expiração curta e
avalie verificação online para operações que exijam revogação imediata.

A [recuperação de senha](https://supabase.com/docs/guides/auth/passwords) usa
`resetPasswordForEmail`, URL de redirecionamento explicitamente permitida e
`updateUser` após a sessão de recuperação do Supabase. O provedor administra
tokens, expiração e uso único. Configure SMTP, limites e redirecionamentos no
projeto e valide esses comportamentos no ambiente integrado. Recuperar senha
não recupera uma passkey perdida nem substitui MFA. Recomenda-se cadastrar outro
fator TOTP; perda de todos os fatores exige procedimento de suporte autorizado.
Esta API não cria códigos de recuperação próprios nem concede sessões de
recuperação. O suporte efetivo a códigos de reserva depende do provedor e da
versão implantada e não foi homologado aqui.

### Solicitações de recuperação por códigos

O recurso permanece desligado por padrão. Exige as migrações 015 e 016,
`DZ23_RECOVERY_CODES_ENABLED=true` e `DZ23_RECOVERY_CODES_PEPPER` com pelo
menos 32 caracteres aleatórios, fornecido pelo gerenciador de segredos.
Não registre o segredo, códigos, JWTs ou corpos dessas requisições em logs.
O segredo deve ser estável e exclusivo da API. Sua troca invalida os códigos
existentes, que precisam ser reemitidos após TOTP recente.

`POST /api/v1/seguranca/codigos-recuperacao` exige sessão Supabase AAL2
com TOTP recente. Retorna dez códigos aleatórios uma única vez. A API armazena
somente HMACs vinculados à identidade. Reemitir invalida os anteriores.
`POST /api/v1/seguranca/solicitacoes-recuperacao` exige sessão AAL1
autenticada e corpo `{"codigo":"…"}`. Consome um código e invalida os demais
na mesma transação em que cria a solicitação e o evento inicial. A resposta
202 contém `id` e `status=pendente`. Há limite de cinco tentativas por quinze
minutos por identidade. Código inválido, usado ou solicitação pendente recebe
400. Limite recebe 429. O código não concede AAL2 nem altera permissões.
`GET /api/v1/seguranca/solicitacoes-recuperacao/{id}` consulta apenas a
solicitação da própria identidade. O GET sem `{id}` retorna a solicitação
mais recente ou `null`. Se a resposta do POST se perder, consulte o último
registro antes de repetir. Uma repetição pode falhar pelo consumo do código.

#### Operação de suporte

O código abre uma solicitação de suporte. Não há exclusão automática de
fatores, emissão de sessão ou desbloqueio por flag do cliente. A API de
[exclusão administrativa](https://supabase.com/docs/reference/javascript/auth-admin-deletefactor)
é externa à transação PostgreSQL. A
[revogação](https://supabase.com/docs/guides/auth/signout) não invalida
imediatamente JWTs já emitidos. Sem prova de reconciliação e de reconfiguração
do TOTP no ambiente real, uma exclusão automática não é segura.

Um operador deve verificar a identidade por procedimento aprovado, executar a
recuperação no provedor por canal administrativo autorizado e confirmar o novo
TOTP antes de registrar `concluida`. Se a identidade não for comprovada, registre
`rejeitada`. Falhas parciais permanecem pendentes para reconciliação humana.
O [procedimento operacional](RECUPERACAO_MFA.md) descreve a remoção do fator,
a revogação, a verificação e o tratamento de falhas no Supabase.
O registro de conclusão é uma declaração do operador com referência opaca de
evidência, sem efeito sobre a sessão. Nunca use o identificador da solicitação
como prova de identidade. O aplicativo continua exigindo o JWT AAL2 real para
ações protegidas. Não há bloqueio global de sessões nesta fatia.

Provisione separadamente o grupo PostgreSQL `dz23_recovery_operator` e logins
individuais de operadores membros dele. A role da API não pode pertencer ao
grupo. Conceda ao grupo SELECT e UPDATE nas solicitações, e INSERT nos eventos.
Configure políticas RLS adicionais para o grupo nas tabelas
`security_recovery_requests` e `security_recovery_events`, com `USING (true)`
para leitura/atualização e `WITH CHECK (true)` para inserção, conforme a operação.
Conceda à API somente SELECT/INSERT nas solicitações e eventos, SELECT/INSERT/UPDATE
nos códigos e tentativas. Não conceda UPDATE ou DELETE nos eventos à API ou ao
grupo. A migração não cria roles nem concede privilégios automaticamente.
Restrinja e audite o acesso administrativo ao banco. O operador deve usar
credencial individual para que `session_user` identifique a decisão.
O administrador pode aplicar as políticas abaixo após criar o grupo e antes
de conceder associação aos logins individuais. As permissões da API devem
ser concedidas à role de execução específica do ambiente.

```sql
CREATE ROLE dz23_recovery_operator NOLOGIN;
GRANT USAGE ON SCHEMA public TO dz23_recovery_operator;
GRANT SELECT ON security_recovery_requests TO dz23_recovery_operator;
GRANT UPDATE (status, decided_at, decided_by, evidence_id)
    ON security_recovery_requests TO dz23_recovery_operator;
GRANT INSERT ON security_recovery_events TO dz23_recovery_operator;
CREATE POLICY recovery_operator_read ON security_recovery_requests
    FOR SELECT TO dz23_recovery_operator USING (true);
CREATE POLICY recovery_operator_decide ON security_recovery_requests
    FOR UPDATE TO dz23_recovery_operator USING (true) WITH CHECK (true);
CREATE POLICY recovery_operator_event ON security_recovery_events
    FOR INSERT TO dz23_recovery_operator WITH CHECK (true);
```

Configure `DZ23_RECOVERY_OPERATOR_DATABASE_URL` exclusivamente no ambiente
operacional do suporte, nunca na API ou no frontend. Após confirmar a evidência,
execute com um UUID de referência do sistema de suporte, sem dados pessoais.

```powershell
uv run --project apps/api python -m dz23_api.recovery_operations decidir <uuid-solicitacao> concluida <uuid-evidencia>
uv run --project apps/api python -m dz23_api.recovery_operations decidir <uuid-solicitacao> rejeitada <uuid-evidencia>
uv run --project apps/api python -m dz23_api.recovery_operations expirar
```

Agende `expirar` diariamente no ambiente operacional e monitore falhas. Cada
execução expira até 100 solicitações com mais de sete dias. Repita até retornar
zero. A decisão e seu evento são gravados juntos. Repetir a mesma decisão com
a mesma evidência é idempotente. Decisão conflitante ou vencida é recusada.
Em caso de falha, consulte o registro e a evidência antes de repetir. Após
consumo ou expiração da solicitação, os códigos anteriores foram invalidados.
Uma nova emissão exige TOTP recente ou atendimento autorizado. A retenção
e o descarte de registros de auditoria exigem política operacional aprovada.

Os testes transacionais opcionais exigem PostgreSQL local descartável com
permissão de criar esquema e contornar RLS para as verificações administrativas.
Configure `DZ23_TEST_RECOVERY_DATABASE_URL` apenas nesse ambiente e execute
`pytest tests/integration/test_recovery_transactions.py -m integration`.
Os testes criam e removem somente seu próprio esquema aleatório. A verificação
de RLS com roles reais e o procedimento de suporte exigem homologação separada.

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
