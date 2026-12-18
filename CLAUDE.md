# CLAUDE.md — juridico-ai

Siga `AGENTS.md` e `GOAL.md`. A sessão principal atua como **orquestrador** (GOAL §2–§3).

- Subagentes do projeto: `.claude/agents/` (executor-backend, executor-frontend, executor-ia, executor-infra, qa-testes, revisor-claude).
- Revisões por lote (GOAL §5): `/codex:review --wait`, `/qwen-review`, `node scripts/revisao/revisor-extra.mjs --lote <nome>` e o subagente `revisor-claude`; mais as versões adversariais quando a mudança tocar segurança, dados ou autorização.
- Checkpoint ao fim de cada fatia (GOAL §7): CHECKPOINT.md, tag `ck/<fase>-<nn>`, `memory_checkpoint` no dz23-subagents (projeto `dz23-juridico-ai`) e handoff no vault.
- Pare e escale nas condições do GOAL §7.
