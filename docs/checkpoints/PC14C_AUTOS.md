# PC-14c — Visualizador de autos

## Escopo e estado

Implementação local do leitor sob demanda com transporte autorizado injetável. Sem transporte, a página mantém indisponibilidade explícita. O consumidor atual ainda não fornece transporte, portanto a leitura real permanece pendente.

## Aceite

- Navegação por página, referência com versão e offsets, destaque somente quando o trecho corresponde ao texto.
- Estados de carregamento, vazio, incompletude, baixa confiança de OCR, permissão, sessão expirada, conexão e falha.
- Texto renderizado como texto React, sem HTML externo. Requisições canceladas ao trocar página ou caso.
- Identidade e autorização pertencem ao servidor. O adaptador deve ser integrado somente após contrato e autorização verificados.

## Evidências e limites

Consultar resultados da execução local dos testes pc14c-autos e verificação do diff. Homologação visual, acessibilidade com axe, contrato real, isolamento entre empresas e desempenho em dispositivo permanecem pendentes.

## Retomada

Integrar o transporte autenticado quando disponível e executar testes de autorização e homologação visual com dados sintéticos. Nenhuma publicação realizada.

## RI01 e RI02

- RI01: a API registra a rota de inventário do caso e possui processamento interno de páginas. Não foi encontrado contrato HTTP registrado para leitura do índice, texto e referências por versão. O detalhe do processo continua sem transporte e informa indisponibilidade. A conexão depende de contrato autenticado e autorizado confirmado no servidor.
- RI02: trocar processo, identidade do transporte ou `escopoLeitura` descarta o leitor anterior e cancela suas requisições. O consumidor deverá fornecer um identificador opaco que mude com o escopo autorizado, inclusive quando reutilizar o transporte. Esse identificador serve à invalidação local e não concede acesso.

## Execução local

- npm --workspace apps/web run test -- tests/pc14c-autos.test.tsx: saída 1, vitest indisponível.
- npm --workspace apps/web run typecheck: saída 1, tsc indisponível.
- git diff --check: saída 0 após correção de espaço no fim do arquivo rastreado.
- Dependências não instaladas. Testes novos e checkpoint ainda não rastreados pelo Git.

## Reteste da revisão

- O transporte exige escopo de leitura não vazio. A prop deve usar identificador não secreto, estável na mesma autorização. O transporte também deve manter referência estável durante a mesma leitura.
- Testes focados do leitor e regressão — 18 aprovados antes dos dois cenários adicionais; reteste do arquivo PC14c — 16 aprovados, incluindo troca de escopo com resposta tardia e escopo vazio.
- TypeScript e ESLint focado passaram antes dos dois cenários adicionais. TypeScript final em execução.
- Revisão interna e Qwen realizadas. O achado sobre escopo opcional foi corrigido. A integração HTTP real e a homologação continuam pendentes.
