# AP-10 — Indicador oficial da matriz

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED / CI_VERIFIED / QWEN_REVIEWED`.

## Entrega

O comando `npm run check:progresso` calcula o indicador oficial diretamente de
`docs/MATRIZ_ACEITE.csv`. O denominador é composto somente por linhas `MUST`;
o numerador conta somente estados `PASS` e `CI_VERIFIED`. Estados verificados
exigem SHA de 40 caracteres, evitando que uma linha sem prova seja contada. A
saída também lista os MUST cujo motor ainda está `NAO_DECLARADO`, sem escolher
um responsável por inferência.

O parser rejeita cabeçalho ou quantidade de colunas inválidos, IDs vazios ou
duplicados, aspas fora de campos CSV e estados verificados sem SHA. O comando
não altera a matriz.

## Evidências

- `npm test`: PASS, 72 testes do plano, incluindo 5 testes do indicador.
- `npm run check:progresso`: PASS; saída atual `0/209 MUST`, `0,00%`, com 15
  MUST sem motor declarado listados explicitamente.
- `npm run check:matriz`: PASS; 247 linhas conferidas nos dois sentidos.
- `git diff --check`: PASS.
- PR #43, SHA `f62037716eaf479f63df549ccee126b178a484c1`: CI verde em API,
  contratos, RLS, Plano e GOAL (run `52687794118`).
- Qwen adversarial independente sobre o SHA atual:
  `APROVADO`, nenhum achado, bloqueio não. Parecer arquivado no vault em
  `60-auditorias/2026-12-30-023701-044-5c1316-dz23-ap10-progresso-final-2-qwen-adversarial.md`.

## Limites

Esta fatia torna o cálculo reproduzível, mas não verifica requisitos de produto
por si só. A AP-10 ainda tem 15 MUST com `NAO_DECLARADO` no campo `motor`, e
nenhuma linha MUST tem evidência de execução no estado atual. O G-BASE e o
G-APP-1 permanecem abertos.

Indicador oficial neste checkpoint: **0/209 MUST = 0,00%**.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**, condicionada à
resolução documentada dos motores não declarados e à validação da matriz.
