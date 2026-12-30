# AP-30 — Runtime dos executores de fila

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED`; não fecha G-BASE nem G-APP-2.

## Entrega

- Runtime único para executar um job de ZIP, enumeração de páginas ou
  processamento de página por chamada.
- Reutiliza claim, lease, fencing token e publicação idempotente dos módulos
  existentes; o runtime não acessa outro tenant nem publica fora de uma claim.
- Resultado explícito `idle`, `completed`, `blocked` ou `failed`, com detalhe
  sanitizado para observabilidade.
- Drenagem limitada por `max_jobs`, sem loop infinito e sem perder erro ou
  bloqueio de OCR.
- Cada job usa savepoint próprio; falha desfaz a publicação parcial, persiste
  somente o estado `failed` com fencing token e então recebe seu próprio
  `commit`, sem contaminar o próximo job.

## Evidências locais

Ainda pendentes: ruff, suíte completa, CI, teste PostgreSQL real de crash e
retomada, e revisão independente.

## Limitações

O processo supervisor/serviço Windows e a persistência de métricas ainda não
foram entregues. Esta fatia fornece o executor chamável e testável; não declara
que o instalador já inicia workers automaticamente.

## Indicador

Indicador oficial: **0/209 MUST = 0,00%**. AP-30 ainda não fecha a linha MUST
sem a prova de queda, retomada e não duplicação no ambiente Windows alvo.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
provar interrupção de processo no meio da extração e reinício real sem deixar
reserva de quota ou staging órfão.
