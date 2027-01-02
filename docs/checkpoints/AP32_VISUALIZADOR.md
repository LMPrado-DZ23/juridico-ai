# AP-32 — Visualizador de páginas

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED`; não fecha G-APP-2.

## Entrega

- Rota autenticada e tenant-scoped para abrir uma página processada por número.
- Busca textual por `POST`, mantendo o termo fora da URL, limitada a 100
  resultados e apenas a páginas `pronta`.
- Resposta tipada e explícita; páginas, documentos e casos fora do tenant não
  são retornados pela consulta SQL com o contexto da identidade.
- A página não é marcada como lida por ser aberta; o estado de inventário e a
  confiança OCR continuam sendo exibidos para revisão humana.

## Correções após revisão adversarial

- `total` agora é a contagem absoluta via `count(*) over ()`, sem ser limitada
  pelo número de itens retornados.
- O termo é escapado para busca literal em `ILIKE`, evitando curingas não
  intencionais de `%`, `_` e `\\`.
- A migração `015_f2_10_page_search` cria índice GIN trigramático parcial nas
  páginas prontas, reduzindo o risco de varredura integral em autos grandes.
- Teste focal cobre a proteção contra curingas; a suíte não integrada passou
  novamente.

## Evidências locais

Ruff: PASS. Testes focais: PASS. Suíte API não integrada: 46 passed, 1
warning. `git diff --check`: PASS. CI do PR #39: PASS, incluindo PostgreSQL e
RLS. Qwen adversarial independente: **APROVADO**, sem achados e sem bloqueio.
PostgreSQL real foi executado pelo CI; carga de 10 mil páginas e E2E autenticado
de navegador ainda não foram executados.

Evidência da revisão: nota do vault
`C:\Users\lmpra\DZ23-Memoria\60-auditorias\2026-12-30-015551-532-b12c6c-dz23-ap32-independent-qwen-adversarial.md`.

## Indicador

Indicador oficial: **0/209 MUST = 0,00%**. A AP-32 ainda não passa requisito
MUST para `PASS`; o percentual de conclusão oficial continua indisponível até
o fechamento da AP-10, conforme o GOAL.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
homologar o caminho real de dados e limites de escala sem abrir acesso entre
empresas.
