# PC-15 — Provas, ângulos, debate e simulação

## Estado

IMPLEMENTED parcialmente. A interface de provas valida a estrutura recebida e confere o identificador do caso. A visão de ângulos organiza relações existentes para revisão humana. A sala identifica o modo de simulação e informa a indisponibilidade da execução.

## Limites

O contrato proposto da matriz ainda não está homologado com a API. A conexão de debate existente exige autorização, limites e confirmação do servidor. Não há contrato homologado de execução da simulação. Nenhuma chamada cobrada ou resultado simulado é produzido pelo novo modo. O aceite real depende do G-WEB-2, incluindo contratos, isolamento entre empresas e E2E autenticado. A revisão independente permanece pendente.

## Verificações

Testes focais em tests/pc15-provas-debate.test.tsx. Consultar o resultado da execução no relatório da fatia. Não há homologação visual ou integração real comprovada nesta worktree.

- `git diff --check` passou com código 0 para arquivos rastreados.
- `npm --workspace apps/web run test -- tests/pc15-provas-debate.test.tsx` falhou com código 1. O executável vitest não está instalado nesta worktree.
- `npm --workspace apps/web run typecheck` falhou com código 1. O executável tsc não está instalado nesta worktree.
- Testes de navegador, integração e revisão independente não foram executados.
