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

# PC-15 — Provas e debate

- Escopo — estados claros, navegação acessível e contratos tipados para matriz de provas e debate. As visões simuladas permanecem identificadas como simulação.
- A interface não presume conexões de serviço inexistentes. A operação depende de conexão fornecida e homologada pelo consumidor na etapa correspondente.
- Revisão independente e Qwen encontraram resultados de validação desatualizados, rótulos ausentes e perda de mensagens específicas. Foram adicionadas correções e testes de regressão.
- Evidência local anterior à publicação — 14 testes focados e TypeScript aprovados na cópia de verificação, conforme relatório do executor. O CI do SHA entregue e a homologação visual permanecem pendentes.
- Portões G-WEB-2 e G-WEB-3 permanecem abertos. A fatia não altera os indicadores oficiais de aceite.
