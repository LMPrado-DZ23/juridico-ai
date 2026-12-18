---
tipo: decisao
agente: codex
projeto: dz23-juridico-ai
data: 2026-12-18
tags: [frontend, npm, ci, testes]
---

# Gerenciador e gates iniciais do frontend

## Decisão

Usar `npm` com `package-lock.json` como gerenciador inicial da FE-01. O workspace
raiz delega os comandos para `apps/web`; mobile, desktop e pacotes compartilhados
serão adicionados em fatias posteriores.

## Motivo

O checkout já possui `apps/web/package-lock.json`, e `npm ci` foi executado com
sucesso após alinhar a versão do TanStack Start com Vite 7. O uso de
`--legacy-peer-deps` foi recusado porque mascararia um contrato de dependências.

## Consequências

- Scripts raiz e do web possuem `build`, `lint`, `typecheck`, `test` e `test:e2e`.
- O build atual passa, mas lint e typecheck continuam gates reprovados até correção.
- Nenhuma dependência externa paga ou serviço real foi adicionado.
