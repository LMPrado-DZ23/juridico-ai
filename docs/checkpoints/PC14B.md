# PC14B — Inventário

## Escopo

Fatia de frontend do PC-14. Pessoa atendida é o advogado que consulta a situação dos autos. Referências são a seção 6 do GOAL do programa PC, o padrão de frontend e o desenho Inventario.html da branch de referência.

## Implementação

- Consulta somente leitura pelo contrato de inventário existente.
- Contadores separados de arquivos e páginas, estados de carregamento, vazio, acesso recusado, sessão expirada, indisponibilidade e conexão.
- Dados anteriores deixam de ser exibidos após erro de consulta. Contagens incompatíveis com os totais são recusadas.
- Falhas e ilegibilidade continuam sinalizadas mesmo quando contabilizadas.
- O contrato não fornece datas, intervalos de folhas, duplicatas ou documentos citados ausentes. Esses dados do desenho não são exibidos.

## Verificação

- `git diff --check` passou antes deste registro.
- `npm.cmd --workspace apps/web run test -- tests/pc14b-inventario.test.tsx tests/fe-f2-inventory-frontend.test.ts` terminou com código 1 porque o executável vitest não está instalado neste worktree. Os testes não foram executados.
- Homologação visual em 1440 × 900 e 390 × 844, axe e integração com API real continuam não verificadas.
- Um teste estático anterior de integridade visual espera o texto antigo para total zero. A tela agora distingue zero informado de total ausente. A expectativa precisa ser reavaliada na integração.

## Estado

IMPLEMENTED / NOT_VERIFIED. Sem publicação ou revisão independente. Próximo passo é executar testes e verificações visuais no ambiente integrado com dependências disponíveis.
