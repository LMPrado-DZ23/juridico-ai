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

## Evidências locais

Ainda pendentes neste checkpoint: ruff, typecheck, testes focais, CI e revisão
independente. PostgreSQL real, carga de 10 mil páginas e E2E autenticado ainda
não foram executados.

## Indicador

Indicador oficial: **0/209 MUST = 0,00%**. A AP-32 ainda não passa requisito
MUST para `PASS`; o percentual de conclusão oficial continua indisponível até
o fechamento da AP-10, conforme o GOAL.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
homologar o caminho real de dados e limites de escala sem abrir acesso entre
empresas.
