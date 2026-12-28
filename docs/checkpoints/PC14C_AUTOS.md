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

## Execução local

- npm --workspace apps/web run test -- tests/pc14c-autos.test.tsx: saída 1, vitest indisponível.
- npm --workspace apps/web run typecheck: saída 1, tsc indisponível.
- git diff --check: saída 0 após correção de espaço no fim do arquivo rastreado.
- Dependências não instaladas. Testes novos e checkpoint ainda não rastreados pelo Git.
