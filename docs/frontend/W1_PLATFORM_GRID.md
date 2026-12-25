# W1-PLATFORM-GRID — composição da Plataforma

O §14.3 do GOAL_FRONTEND e o item 5 de DESIGN_SITE pedem cinco funcionalidades em grade ou lista com âncoras, sem controles de carrossel nessa apresentação. O proprietário esclareceu que o pedido anterior de demonstração automática com linhas conectadas permanece válido.

A home apresenta primeiro a grade estática com links para Autos, Evidências, Debate, Minutas e Governança. A demonstração interativa permanece abaixo, com navegação manual, pausa e respeito à preferência de movimento reduzido. As duas apresentações reutilizam os mesmos textos ilustrativos.

Esta composição registra a divergência entre as diretrizes de movimento e a solicitação do proprietário. A grade funciona sem JavaScript e a demonstração mantém seu comportamento interativo. Nenhuma alteração foi feita na marca, autenticação, fila ou contratos.

## Verificações locais

- Vitest, `tests/platform-showcase.test.tsx` — 11 testes aprovados, incluindo âncoras, pausa e movimento reduzido.
- Playwright, cenário “grade estática oferece cinco âncoras e preserva a demonstração” — 4 testes aprovados em Chromium, Firefox, WebKit e Chromium móvel.
- `npm --workspace apps/web run typecheck` e ESLint dos quatro arquivos alterados — saída 0.
- A primeira tentativa usou dependências vinculadas a outro checkout e falhou em tipos e hidratação. A resolução local de `@dz23/contracts` foi corrigida na worktree, sem alterar o contrato, antes das verificações aprovadas.
- Revisão por inspeção do diff realizada pelo executor. Revisão independente e homologação integral do site permanecem pendentes.
