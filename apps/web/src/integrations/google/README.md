# Integrações Google — preparação frontend

Esta pasta é a única fronteira frontend para Login Google e Google Workspace.

## Princípios

- O frontend chama somente `apiRequest`, com sessão autenticada e contratos Zod.
- A empresa/tenant vem da identidade validada pelo servidor; nenhum método aceita
  `tenant_id` ou `company_id` controlado pela interface.
- Tokens, `client_secret` e credenciais Google não entram no bundle, URL persistida,
  `localStorage`, `sessionStorage` ou logs.
- A interface nunca transforma erro ou ausência de backend em status conectado ou
  sincronizado.
- Os endpoints são contratos preparados, não uma declaração de que a API existe.

## Endpoints preparados

`google-api-client.ts` centraliza autenticação, status, escopos, auditoria, Calendar,
Gmail, Drive e Contacts. Toda resposta passa pelo schema correspondente em
`google-contracts.ts`. As mutações devem receber uma chave de idempotência quando o
contrato FastAPI aprovado exigir isso; os métodos não inventam persistência local.

## Estados

`indisponivel`, `nao_conectado`, `conectando`, `conectado`, `sincronizando`,
`sincronizado`, `erro`, `token_expirado`, `revogado`, `sem_permissao` e
`sessao_expirada` são estados exibíveis. Só `conectado`/`sincronizado` vindos da
resposta validada permitem mostrar escopos, conta e última sincronização.

## Bloqueio atual

O backend OAuth tenant-scoped, os escopos mínimos, a política de revogação e os
contratos finais ainda precisam ser verificados. Até lá, a tela mostra
`Integração indisponível até o backend OAuth autorizado responder` e mantém ações
operacionais bloqueadas quando não há resposta válida.
