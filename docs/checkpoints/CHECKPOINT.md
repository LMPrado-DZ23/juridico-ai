# CHECKPOINT — estado vivo do juridico-ai

**Atualizado:** 17/12/2026 por Claude (orquestrador) · **Fase atual:** F0-A · **Linha de base:** 26 semanas até o piloto (E8)

Legenda: ⬜ não iniciado · 🌗 em andamento · ✅ concluído · ⚠️ com ressalva · ❌ falhou · ➡️ adiado · 🟣 aguardando o dono

## Fase F0-A (local, somente leitura)

| Fatia | Estado | Evidência | Revisões |
|---|---|---|---|
| G1 Licenças com commit fixado | ⚠️ self-verified, falta revisão independente | `docs/f0/G1_LICENCAS.md` | autor |
| G5 Fontes de legislação (conector com vigência temporal + licença do acervo ctresb/leis) | ⬜ | — | — |
| G6 Custo e qualidade com autos sintéticos 1k/5k/20k páginas (sem teto, custo registrado — G-A5) | ⬜ | — | — |
| Wireframes das 8 telas do piloto | ⬜ | — | — |
| ROPA preliminar e mapa de fluxo de dados | ⬜ | — | — |
| Modelo de ameaças detalhado | ⬜ | — | — |
| 8 pendências da ata: resolvidas no texto do plano único | ✅ texto · ⬜ implementação (F1/F2/F5) | `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md` §26 | Codex, Gemini, DeepSeek, Qwen |
| GOAL, subagentes, hook e revisor externo | ✅ self-verified | `GOAL.md`, `scripts/revisao/` (29 testes) | Codex, Qwen, Gemini, DeepSeek — 6 rodadas |


## Decisões do dono (17/12/2026)
Dadas pelo dono na conversa; ratificação registrada pelo merge do dono, na `main`, do PR do GOAL (GOAL §10).
- ✅ G-A1 push/PR automático de `fatia/*` e `fase/*` · ✅ G-A2 repositório público · ✅ G-A4 nome do repositório não muda o projeto (`dz23-juridico-ai`) · ✅ G-A5 sem teto de gasto na construção.
- 🟣 G-A3 Ralph Loop autorizado, mas a instalação falhou (EPERM em `~/.claude/plugins`); o dono instala pelo `/plugin` ou libera a permissão.
- 🟣 Proteção da `main` no GitHub (exigir PR, CI e revisão do dono; proibir push forçado) — obrigatória antes da F1 (GOAL §6), com `GITHUB_TOKEN` só leitura e sem secrets de repositório (plano §6.1).
- 🟣 Ajustes em `.claude/` e `.githooks/` (testes do hook, `--force-with-lease`, regra de push nos 4 subagentes) dependem de PR do dono, porque essas pastas ficam bloqueadas aos agentes.

## Próxima fatia
G5 — avaliar fontes de legislação.
