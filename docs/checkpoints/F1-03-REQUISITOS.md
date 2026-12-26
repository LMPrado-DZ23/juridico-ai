# F1-03 — validação OIDC/JWKS no backend

**Escopo:** substituir a suposição implícita de HMAC por um modo OIDC/JWKS
configurável, sem declarar que o fluxo interativo PKCE ou MFA está pronto.

## Matriz de aceite

| ID | Prioridade | Critério | Verificação | Status |
|---|---|---|---|---|
| F103-01 | MUST | `auth_mode` aceita somente `hmac` ou `oidc` | `Settings` + Pydantic | PASS |
| F103-02 | MUST | OIDC sem `DZ23_JWT_JWKS_URL` falha na configuração | `test_oidc_settings_require_jwks_url` | PASS |
| F103-03 | MUST | OIDC resolve a chave pelo JWKS configurado e reutiliza o cliente cacheado | rota com chave RSA sintética + cliente `lru_cache` | PASS |
| F103-04 | MUST | OIDC usa somente algoritmo assimétrico allowlisted | `oidc_algorithm` + argumento `algorithms` verificado no teste | PASS |
| F103-05 | MUST | issuer, audience, `sub` e `exp` continuam obrigatórios | `jwt.decode` com `issuer`, `audience` e `require` | PASS |
| F103-06 | MUST | falha de JWKS não libera identidade e não expõe detalhe interno | rota com provedor indisponível -> 401 `problem+json` | PASS |
| F103-07 | SHOULD | validação contra um IdP/JWKS real configurado pelo proprietário | depende de endpoint e credencial do IdP | NOT_RUN |

**Progresso do bloco:** 6/7 requisitos = **86%**. O percentual é local ao
F1-03 e não é percentual global do produto.

## Limites explícitos

- HMAC continua disponível para testes locais da fundação e não representa a
  configuração de produção.
- OIDC/JWKS não implementa neste bloco o redirecionamento Authorization Code,
  PKCE, consentimento, logout federado, MFA ou revogação de sessão.
- O teste usa um cliente JWKS controlado para não depender de rede externa;
  a validação de integração com o IdP real permanece pendente.
