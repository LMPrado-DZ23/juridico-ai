# AP-30 — Runtime dos executores de fila

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED / CI_VERIFIED / QWEN_REVIEWED`; não fecha G-BASE nem G-APP-2.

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

## Evidências

- `uv run --project apps/api ruff format --check ...`: PASS.
- `uv run --project apps/api ruff check apps/api/src apps/api/tests`: PASS.
- `uv run --project apps/api pytest -q apps/api/tests/test_worker_runtime.py`:
  PASS, 6 testes.
- `uv run --project apps/api pytest -q apps/api/tests --ignore=apps/api/tests/integration`:
  PASS, 48 testes; o pytest reportou apenas erro de limpeza de diretório
  temporário no encerramento do processo no Windows, sem falha de teste.
- `git diff --check`: PASS.
- PR #42, SHA `30d873486932d6d5f44b54b111813bf10f20f2fb`: CI verde em lint/
  contratos/RLS e Plano/GOAL.
- Qwen adversarial, projeto `dz23-ap30a-final-3`, sobre o SHA atual:
  `APROVADO`, nenhum achado, bloqueio não. Parecer arquivado no vault em
  `60-auditorias/2026-12-30-022426-440-f36d36-dz23-ap30a-final-3-qwen-adversarial.md`.

Ainda pendentes: teste PostgreSQL real de crash e retomada e revisão formal do
Antigravity/Claude.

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
