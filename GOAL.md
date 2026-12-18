# GOAL — Execução do Plano Mestre DZ23 Jurídico AI

**Repositório:** https://github.com/LMPrado-DZ23/juridico-ai · **Plano aprovado (documento único):** `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md` (versões v1.2–v1.5 só como histórico em `docs/plano/historico/`) · **Decisões do dono:** `docs/plano/DECISOES_SEMANA_0.md`
**Estado vivo:** `docs/checkpoints/CHECKPOINT.md`. Toda sessão começa lendo este GOAL e o CHECKPOINT.

---

## 1. Objetivo

Levar o Plano Mestre do estado atual (F0-A, portão G1 com evidência, aguardando revisão independente) até **"pronto para piloto"**: trilho piloto web (F0 → F5 + portões pré-piloto), com testes, auditorias e evidências, em fatias pequenas e verificáveis.

O que **não** depende só de agentes, e por isso para o loop e espera o dono:
- ações externas da F0-B (e-mails, cotações, contratos, entrevistas);
- portões humanos: G7 (advogado revisor e assessoria contratados), G8 (sign-off jurídico), G9 (pentest, restauração, RIPD);
- piloto com escritório real, merge na `main` e qualquer release;
- homologação final, que é feita por sessão independente (Prompt de Homologação v2).

**Promessa de conclusão do goal completo:** `PRONTO_PARA_PILOTO`. Só pode ser emitida quando **todos** os itens da §9 estiverem ✅ com evidência. Cada fase tem a sua promessa (§8).

## 2. Papéis

| Papel | Quem | Faz | Não faz |
|---|---|---|---|
| **Orquestrador** | Sessão principal do Claude Code (Opus) | Lê GOAL e CHECKPOINT; escolhe a próxima fatia; escreve o critério de aceite; distribui o trabalho; integra; roda as revisões; grava checkpoints | Aprovar o próprio código; pular revisão; agir fora do limite de aprovação |
| **Executores** | Subagentes Claude em worktree isolado (`.claude/agents/executor-*.md`) | Implementam uma fatia com TDD, numa branch `fatia/<fase>-<n>-<nome>` | Tocar arquivos de outra fatia; fazer push; mudar o escopo |
| **QA** | Subagente `qa-testes` | Escreve testes negativos, E2E e de carga e roda a suíte completa | Corrigir código de produção |
| **Revisor Claude** | Subagente `revisor-claude`, sem o contexto do executor | Revisão independente de correção e segurança | Editar arquivos |
| **Revisores externos** | Codex, Qwen, Gemini, DeepSeek | Auditam cada lote (§5) | Implementar |
| **Dono** | Dono do produto | Decide portões humanos, ações externas, merge na `main`, orçamento | — |

**Paralelismo:** até **4 executores ao mesmo tempo**, só em fatias **independentes**, com arquivos que não se sobrepõem, cada um no seu worktree. Fatias que mexem nos mesmos arquivos ou dependem uma da outra rodam em sequência. Escala maior (Workflow com dezenas de agentes) só com pedido explícito do dono ("ultracode").

## 3. Ciclo de cada fatia

1. **Planejar** (orquestrador): objetivo, persona beneficiada, critério de aceite ("Dado que sou P_…"), arquivos envolvidos, checagem. Registro no CHECKPOINT como 🌗.
2. **Implementar** (executor): teste primeiro, depois código; lint, formatação, typecheck e testes locais verdes.
3. **Testar** (QA): testes negativos, isolamento entre empresas quando houver dados, estados de tela quando houver interface.
4. **Revisar** (§5). Achado crítico ou alto de qualquer revisor **bloqueia**.
5. **Corrigir e revisar de novo**, até não restar crítico nem alto. Máximo de **3 ciclos**; no 4º, para e escala ao dono.
6. **Integrar** (só o orquestrador; executores nunca fazem push nem PR): commit na branch da fatia, push da branch e PR para a branch da fase `fase/<fase>` (§6), **autorizados pelo dono (G-A1, ver origem em §10)**. Com CI verde e revisões sem crítico/alto, o orquestrador integra a fatia na fase por merge local fast-forward (`git merge --ff-only`) e faz push de `fase/<fase>`; o PR da fatia é fechado como integrado. `gh pr merge` fica bloqueado para agentes. A `main` nunca recebe push direto nem merge feito por agente. Estados da fatia: `IMPLEMENTADA` → `VERIFICADA_LOCAL` → `REVISADA` → `PUBLICADA` (PR aberto) → `INTEGRADA` (merge na fase).
7. **Checkpoint** (§7) e marcação ✅ `self-verified` no CHECKPOINT. `owner-signed-off` só com o dono.

## 4. Ferramentas (MCP, skills e plugins)

| Uso | Ferramenta |
|---|---|
| Método de projeto | skill `dz23-project-governance` |
| Planejamento e execução de planos | skills `superpowers:writing-plans`, `superpowers:executing-plans`, `superpowers:subagent-driven-development`, `superpowers:test-driven-development`, `superpowers:verification-before-completion` |
| Arquitetura e dados | skills `dz23-backend-data-architect`, `dz23-postgres-prod-preflight`, `supabase:supabase-postgres-best-practices` |
| Interface | skills `frontend-design:frontend-design`, `web-design-guidelines`, `vectorlab-ux-skills:*`; MCP 21stdev para referências |
| Verificação no navegador | skill `dz23-e2e-browser-verifier`; navegador do app (`mcp__Claude_Browser__*`) |
| Documentação de bibliotecas | MCP Context7 (sempre antes de usar uma API de biblioteca) |
| Legislação com vigência temporal | MCP "Legislação Brasileira – Eutrópio" (avaliado no portão G5) |
| Revisão Codex | plugin `openai-codex`: `/codex:review --wait` e `/codex:adversarial-review --wait` |
| Revisão Qwen | `/qwen-review` (`~/.claude/dz23-reviewers/qwen-review.mjs`) |
| Revisão Gemini e DeepSeek | `node scripts/revisao/revisor-extra.mjs` (este repositório) |
| Missões e memória entre agentes | MCP `dz23-subagents`: `mission_start`, `memory_checkpoint`, `handoff_export` |
| Loop autônomo | plugin **Ralph Loop** (`/ralph-loop`, §8). Está no marketplace oficial e precisa ser instalado pelo dono antes |
| Memória compartilhada | vault `%USERPROFILE%\DZ23-Memoria` |

**Atenção:** não usar o roteamento automático do `dz23-subagents` para exigir um revisor específico. Ele troca de provedor sem avisar (incidente da rodada 1 do debate). Cada revisor é chamado pela própria CLI ou API.

## 5. Protocolo de revisão por lote

| Tipo de mudança | Revisores obrigatórios |
|---|---|
| Qualquer lote significativo | Codex (`/codex:review --wait`) + Qwen (`/qwen-review`) + Gemini + DeepSeek (`revisor-extra.mjs`) + revisor Claude independente |
| Arquitetura, autenticação, autorização, banco, migrações, dados, concorrência, segurança, LGPD, perda de dados | Todos acima, **mais** `/codex:adversarial-review --wait` e `/qwen-review --adversarial` e `revisor-extra.mjs --adversarial` |
| Somente documentação | Codex + um revisor externo |

Regras:
- Os pareceres ficam em `.revisoes/<lote>/` (fora do git) e o resumo em `docs/checkpoints/revisoes.md`.
- Falha de um revisor (código de saída 2 ou 3, resposta vazia, provedor trocado) **não conta como aprovação**. Repetir uma vez; se falhar de novo, registrar e avisar o dono.
- Achado que o orquestrador decida não corrigir: motivo por escrito e aprovação do dono antes de seguir.

## 6. Git e GitHub

- `main` protegida: só recebe merge com aprovação do dono.
- Uma branch por fase (`fase/f1-fundacao`…) e uma por fatia (`fatia/f1-03-rls`), com PR da fatia para a fase.
- Mensagens de commit em português, com o ID da fatia e as linhas de coautoria exigidas.
- CI no GitHub Actions: lint, typecheck, testes, testes de RLS com PostgreSQL real, SAST, SCA, varredura de segredos, licenças, SBOM. CI vermelho bloqueia merge.
- **Push e PR de branches `fatia/*` e `fase/*`:** autorizados pelo dono em 17/12/2026 (G-A1, ver origem e ratificação em §10), de forma automática. **Proibido para agentes:** push na `main`, merge na `main`, apagar branches remotas, alterar configurações do repositório, criar releases.
- **Bloqueio técnico (camadas):** (1) `.claude/settings.json` nega variantes conhecidas de push para a `main`, push forçado, `--no-verify`, tags, `git -c`, mudança de `core.hooksPath`, `gh pr merge`, `gh api`, `gh repo edit/delete`, `gh release`, `curl`/`wget`, e nega editar `.claude/**` e `.githooks/**` pelas ferramentas de edição; (2) o hook versionado `.githooks/pre-push` só aceita push fast-forward de `fatia/*` e `fase/*`; (3) **barreira definitiva, a cargo do dono:** proteção da `main` no GitHub (exigir PR, CI verde e revisão do dono; proibir push forçado) e token do agente sem permissão administrativa. As camadas 1 e 2 são mitigação local: um agente com terminal pode contorná-las, por isso a camada 3 é obrigatória antes da F1. Junto com ela, o dono configura: `GITHUB_TOKEN` padrão só de leitura, nenhum secret de repositório durante a construção e qualquer segredo futuro em *environment* com aprovação do dono (plano §6.1). As regras valem para a sessão principal e para os subagentes. O **dono** (não os agentes, que têm esse comando bloqueado) ativa o hook uma vez por clone: `git config core.hooksPath .githooks`. Mudanças em `.claude/` e `.githooks/` só entram por PR revisado pelo dono. O orquestrador também confere a lista de arquivos alterados de cada executor contra a lista da fatia antes de aceitar o resultado.
- **Repositório público** (decisão do dono G-A2: mais minutos de CI). Por isso: nunca versionar dado real, segredo, `.env`, parecer com conteúdo sigiloso, dados de cliente, nome ou caminho pessoal. Sem arquivo de licença, o código é "todos os direitos reservados" mesmo estando visível.

## 7. Checkpoints e retomada

Ao fim de cada fatia (e antes de qualquer parada):
1. Atualizar `docs/checkpoints/CHECKPOINT.md`: fase, fatia, estado (⬜ 🌗 ✅ ⚠️ ❌ ➡️ 🟣), evidências, revisões, bloqueios, próxima fatia.
2. Tag git `ck/<fase>-<nn>` no commit da fatia.
3. `memory_checkpoint` no MCP `dz23-subagents` (projeto `dz23-juridico-ai`, missão da fase).
4. Handoff curto no vault: `50-handoffs/AAAA-MM-DD-handoff-juridico-ai-<fatia>.md`.

**Retomada:** ler GOAL → CHECKPOINT → último handoff → `git log --oneline -20` → conferir divergência entre plano e estado. Divergência se registra antes de continuar.

**O loop para e escala ao dono quando:**
- chega a um portão humano ou a uma ação externa;
- **anomalia de custo** (controle de segurança, não teto de gasto): a mesma chamada de IA se repete em ciclo, o custo de uma fatia passa de 10× a estimativa ou o gasto do dia passa do dobro da média dos 7 dias anteriores e de um piso mínimo configurado pelo dono. Fora disso, custo acima de 3× a estimativa só gera aviso ao dono, sem parar, porque não há teto na construção (G-A5);
- há 3 ciclos de revisão sem fechar crítico ou alto;
- há teste instável, segredo exposto ou risco de perda de dados;
- plano e estado entram em conflito, ou o escopo cresce.

## 8. Fases, fatias e promessas de conclusão

| Fase | Fatias (resumo) | Aceite da fase | Promessa |
|---|---|---|---|
| **F0-A** (local) | G5 fontes de legislação · G6 custo e qualidade com autos sintéticos de 1k/5k/20k páginas · wireframes · ROPA preliminar · modelo de ameaças detalhado · revisão independente do G1 (as 8 pendências da ata já estão resolvidas no texto do plano; implementação na F1, F2 e F5) | Portões G1, G5 e G6 com evidência; documentos em `docs/f0/` revisados | `F0A_CONCLUIDA` |
| **F1** Fundação | estrutura do monorepo (FastAPI + React/Vite) · CI completo · auth OIDC/PKCE + MFA · empresas, papéis, convites · RLS em todas as tabelas privadas · trilha de auditoria assinada · contrato MCP · cotas por empresa | Suíte negativa de isolamento (RQ-01) verde, inclusive storage, fila, cache e vetores | `F1_CONCLUIDA` |
| **F2** Autos grandes | upload multipart retomável · inventário por arquivo e por página · OCR seletivo e paralelo · classificação de peças · visualizador sob demanda · ZIP seguro · deduplicação por empresa · fila justa | RQ-02, RQ-03, RQ-16 a RQ-23 verdes, RQ-24 medido no conjunto rotulado; teste no limite de 20 mil páginas, 500 arquivos e 20 GB registrado | `F2_CONCLUIDA` |
| **F3** Provas e pesquisa | Grafo do Caso · matriz Alegação × Prova · busca híbrida · validador de citações com as 3 regras temporais · pseudonimização no gateway | RQ-04, RQ-05, RQ-05b, RQ-06; detecção ≥ 95% dos erros plantados | `F3_CONCLUIDA` |
| **F4** Debate | gateway multiprovedor · papéis em provedores distintos · orçamento e cancelamento · intervenção humana · comparação com modelo único | RQ-07 e relatório exploratório debate × modelo único | `F4_CONCLUIDA` |
| **F5** Minutas e aprovação | editor · regra de exportação por estado · aprovação com hash canônico · MFA com janela · manifesto · DOCX | RQ-08, RQ-09, RQ-10 e testes de adulteração e replay | `F5_CONCLUIDA` |
| **Pré-piloto** | pentest leve, restauração testada, simulação de incidente, acessibilidade WCAG 2.2 AA, matriz de aceite fechada | G9 com evidência + sign-offs humanos G7 e G8 | `PRONTO_PARA_PILOTO` |

O trilho completo (F6 desktop/mobile, F7 carteira e acordos, F8 integrações, F9 piloto ampliado, F10 homologação) ganha um GOAL próprio depois do piloto.

**Como iniciar o loop de uma fase** (depois de instalar o Ralph Loop):

```
/ralph-loop "Você é o orquestrador do repositório juridico-ai. Leia GOAL.md e docs/checkpoints/CHECKPOINT.md e execute a próxima fatia pendente da fase F0-A seguindo o ciclo da §3, os revisores da §5 e os checkpoints da §7. Pare e escale nas condições da §7." --max-iterations 25 --completion-promise "F0A_CONCLUIDA"
```

## 9. Definição de "pronto para piloto"

- [ ] Todos os RQ P0 e P1 do piloto com teste verde e evidência.
- [ ] Zero achado crítico ou alto aberto em Codex, Qwen, Gemini, DeepSeek e revisor Claude.
- [ ] CI verde na branch de integração; SBOM gerado.
- [ ] Portões G1 a G9 fechados (G7, G8 e G9 com assinatura humana).
- [ ] README, `.env.example`, scripts `dev`/`build`/`test`/`lint`/`typecheck`, ADRs atualizados.
- [ ] Relatório por persona: o que cada uma ganhou e o que falta.
- [ ] Pré-homologação registrada (o veredito final é de sessão independente).

## 10. Decisões do dono sobre este GOAL (17/12/2026)

**Origem e ratificação:** decisões dadas diretamente pelo dono, por escrito, na conversa com o orquestrador em 17/12/2026, e transcritas aqui. Valem desde essa data como instrução do dono (inclusive G-A1, que autoriza o push e o PR que trazem este GOAL — não há impasse de bootstrap). O registro verificável no repositório é o **merge, pelo dono, na `main`, do PR que introduz este GOAL** (o merge na `main` é exclusivo do dono). Se o dono fechar esse PR sem merge ou pedir mudança, as decisões ficam suspensas e o loop para (§7). Um agente nunca registra decisão do dono que não tenha vindo dele.

- **G-A1 ✅** Push e PR de branches `fatia/*` e `fase/*` autorizados, de forma automática. Merge na `main` continua só do dono.
- **G-A2 ✅** Repositório **público** (mais minutos de CI). Regras de conteúdo da §6.
- **G-A3 ✅** Instalar o Ralph Loop: autorizado; a instalação pelo orquestrador falhou por permissão no Windows (EPERM em `~/.claude/plugins`), então o dono instala pelo `/plugin` (pendente no CHECKPOINT).
- **G-A4 ✅** O repositório se chama `juridico-ai`; o projeto continua `dz23-juridico-ai` (missões, memória, documentos). O nome do repositório não muda o nome do projeto.
- **G-A5 ✅** Sem teto de gasto com IA na construção. O custo continua registrado por fatia e por fase. Substitui o teto provisório de R$ 300 da decisão E4.
