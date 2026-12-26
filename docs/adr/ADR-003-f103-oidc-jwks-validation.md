# ADR-003 — validação OIDC/JWKS por modo explícito

**Status:** aceito para a fatia F1-03

## Contexto

A fundação F1-02 validava tokens HMAC locais. O plano exige autenticação OIDC
com chave pública publicada pelo provedor e não permite que o tenant venha a
ser confiado do payload.

## Decisão

Adicionar `DZ23_AUTH_MODE` com os valores `hmac` e `oidc`. No modo OIDC:

- `DZ23_JWT_JWKS_URL` é obrigatório;
- a chave é resolvida por um `PyJWKClient` singleton por URL, com cache de 300
  segundos e timeout de 5 segundos;
- apenas `RS256`, `RS384`, `RS512`, `ES256`, `ES384` e `ES512` são permitidos;
- issuer, audience, subject e expiração permanecem obrigatórios;
- qualquer falha de descoberta, chave ou validação falha fechado com 401;
- não existe fallback para a chave HMAC local.
- issuer e JWKS devem usar HTTPS; HTTP não é aceito como exceção implícita.

O fluxo interativo OIDC/PKCE e o ciclo de vida de MFA ficam em fatias próprias,
pois exigem contrato de navegador, provedor e testes de revogação distintos.

## Consequências

O ambiente de produção precisa fornecer um IdP autorizado e sua URL JWKS por
configuração de ambiente. `DZ23_AUTH_MODE` não tem valor padrão: o processo deve
declarar explicitamente `hmac` ou `oidc`. O modo HMAC é mantido para testes
sintéticos da fundação e deve ser explicitamente substituído no ambiente de
implantação.
