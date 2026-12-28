# PC-12 — Estados e textos em português claro

- Objetivo — apresentar mensagens claras para as pessoas que usam o programa, com aviso de conexão apenas nas funções que precisam de internet.
- Escopo — componentes de autos, inventário, debate, provas, minutas e detalhes do caso, aviso global e testes de texto visível.
- Implementação local com revisão funcional independente. A revisão encontrou cinco pontos e as correções foram aplicadas. O reteste automatizado ainda depende do CI.
- A instalação local das dependências não concluiu no Windows. Os testes de renderização, tipos, lint, build e navegador permanecem pendentes até execução no CI.
- Estado parcial. Esta branch não fecha o G-WEB-1 e não foi integrada à fase.
- O primeiro CI executou os testes novos e encontrou dez falhas em oito arquivos de testes anteriores. As expectativas foram atualizadas para os textos claros, mantendo as verificações de bloqueio e acesso. Foi acrescentado teste de montagem do layout real. Novo CI pendente.

## Revisão final

Correções de estados assíncronos, foco e busca verificadas em 37 testes focados e TypeScript, exit 0. Revisão independente favorável por inspeção. CI do SHA entregue e homologação visual pendentes.
