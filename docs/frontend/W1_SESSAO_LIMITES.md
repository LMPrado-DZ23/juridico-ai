# Sessão W1

O perfil é consultado em `GET /api/v1/usuarios/me` com a identidade esperada e
sem cookies. O contrato exige identidade, empresa, papel e permissões validados.
Até W2 disponibilizar o endpoint, respostas 404/503 bloqueiam a área protegida e
preservam a sessão local. A validação usa transporte sintético nos testes.

O botão Google permanece indisponível até a integração OIDC W2 definir
início, retorno, validação de estado e estabelecimento seguro da sessão.
O callback limpa a URL e informa a indisponibilidade. Não há redirecionamento
para um fluxo sem continuidade comprovada.

A recuperação aceita token hash de recuperação validado pelo provedor ou o
retorno implícito de recuperação. O cliente é isolado, mantém a sessão em
memória e não persiste tokens. Links PKCE sem verificador disponível exigem
novo link de recuperação compatível. A troca é bloqueada até a validação.
O ambiente real do provedor e o OIDC W2 ainda exigem homologação.

A recuperação local expira em cinco minutos e é descartada no logout. Uma atualização
em andamento não invalida uma recuperação iniciada posteriormente.
