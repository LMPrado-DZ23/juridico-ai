# CHECKPOINT — estado vivo do juridico-ai

## Estado atual — 22/12/2026

- Branch `fase/web`, SHA base `47e8b659282d77502d313897779f61537de0fa80`. Há trabalho local não commitado em autenticação, sessão, cache de histórico, testes e matrizes. As alterações existentes foram preservadas.
- `docs/frontend/ACEITE.csv` contém 112 MUST. Destes, 55 estão `CI_VERIFIED` em SHAs históricos (49,1% do total da matriz), 45 `LOCAL_VERIFIED` e 12 `PARTIAL`. Em G-WEB-1 são 22/29 com CI histórica, 6 locais e 1 parcial. Nenhum dos 55 registros tem SHA igual ao HEAD atual. O histórico não comprova CI para este SHA nem para o trabalho local.
- F0A-07: `docs/MATRIZ_ACEITE.csv` existe, com 62 linhas `PENDENTE`. A matriz permanece sem aprovação. Sua existência e testes estruturais locais não aprovam a fatia.
- Preferência do dono para revisão registrada sem alterar o GOAL: Qwen com `DZ23_QWEN_REVIEW_MODEL=qwen3.7-flash` e Antigravity. Qwen Flash retornou HTTP 404 no endpoint configurado. Antigravity forneceu apenas revisão estrutural parcial. Gemini e DeepSeek permanecem bloqueados por decisão do dono. Nenhum desses resultados constitui aprovação.
- Nenhum portão foi aprovado nesta rodada. CI no SHA atual e revisões exigidas continuam pendentes. Sem push, PR, merge ou publicação.

## CI iOS: diagnóstico e ajuste de startup — 22/12/2026

- Evidência remota consultada: Frontend gates run `50942540211`, SHA `ced34f8eedd4323fe620ef80862393a09afd7806`. Web, E2E autenticado (Chromium/Firefox/WebKit), Android Maestro, Mobile estrutural e Desktop passaram; o job iOS `157277178792` falhou antes do smoke flow ao inicializar XCTest.
- Log: simulador permaneceu migrando contas por ~6m50 e aguardando System App até ~7m38; Maestro reportou `iOS driver not ready in time`. O limite configurado era `360000` ms.
- Alteração local somente em `.github/workflows/frontend.yml`: timeout do job iOS para `900000` ms, sem alteração no job Android. O job tem limite de 35 minutos. Parse YAML com PyYAML, `git diff --check` e teste da matriz frontend (`2/2`) passaram; `actionlint` não instalado; reteste remoto pendente.
- FE-01-07 segue `LOCAL_VERIFIED`; não promover enquanto o job iOS atualizado não passar. Sem push/reexecução remota pelo executor, conforme instruções do repositório. Próxima ação autorizada: revisão do workflow alterado e registrar CI quando o dono integrar a mudança.

## E2E público multiprojeto — 22/12/2026

- Branch `fatia/f1-01-api-foundation`; SHA base local `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree contém mudanças concorrentes/preexistentes, preservadas.
- `npm run test:e2e -- --workers=1 tests/e2e/public-site.spec.ts` (cwd `apps/web`) passou **48/48**, exit 0, em 11,2 min: Chromium 12, Firefox 12, WebKit 12, mobile Chromium 12. Evidência e limitação autenticada registradas no topo de `docs/frontend/PROGRESSO.md`.
- Dependências Playwright locais foram recuperadas para os navegadores da versão existente no lockfile; nenhum manifest/lockfile foi editado. A tentativa completa incluiu 116 testes autenticados ignorados por falta de ambiente autenticado; não são PASS.
- Progresso oficial permanece frontend `55/112 MUST = 49,1%`; W-1 `22/29 MUST = 75,9%`. Evidência local não promove estado de CI.
- Pendência principal: executar gates CI autorizados no SHA integrado para F0A-07 e os requisitos Web locais; depois avançar somente pela ordem W-1 → W-2 → W-3. Mobile/Desktop não iniciados nesta etapa.
- Nenhum push, PR, merge, publicação ou alteração de backend foi feito.

**Atualizado:** 22/12/2026 por Codex (orquestrador) · **Fase atual:** F0-A · **Linha de base:** 26 semanas até o piloto (E8)

Legenda: ⬜ não iniciado · 🌗 em andamento · ✅ concluído · ⚠️ com ressalva · ❌ falhou · ➡️ adiado · 🟣 aguardando o dono

## 🌗 Execução frontend retomada — 22/12/2026

O dono esclareceu que a instrução anterior era para Claude revisar o Plano Mestre e o `GOAL.md`, não para encerrar o trabalho frontend. Goal ativo novamente; continuar pelo Web, depois Mobile e por último Desktop. Preservar `GOAL.md` e `docs/plano/**` enquanto Claude os atualiza.

- Branch `fatia/f1-01-api-foundation`; HEAD `564a93f`; PR #3 aberto, sem merge.
- Matriz vigente: MUST gerais `61/112 = 54,5%`; Web completo (site + piloto + telas herdadas + FE-20) `60/85 = 70,6%`; Web piloto FE-01–FE-12 `47/66 = 71,2%`. Apenas estados `PASS` e `CI_VERIFIED` contam no percentual formal; Web permanece incompleto.
- CI PR [50937533441](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50937533441), SHA `564a93f`: workflow completo `success`; Web (typecheck, testes/contratos, lint, build, E2E público, axe/teclado e Lighthouse), E2E autenticado Chromium/Firefox/WebKit, Android Maestro, iOS Simulator, Mobile estrutural e Desktop passaram. O job Web sustentou sete promoções FE-14; FE-14-10 e FE-14-11 ficaram `LOCAL_VERIFIED` por cobertura de teste incompleta.
- Limites: endpoints jurídicos reais, OIDC/Supabase e motor/provedores de debate não foram homologados por esses testes; FE-04-02 permanece `PARTIAL`, pois o contrato não define campo nem semântica do filtro de prazo.
- Preservar `.gitignore` modificado e itens untracked em `.claude/`, `.github/`, `.playwright-mcp/`, `apps/web/artifacts/`, `artifacts/` e `pnpm-lock.yaml`. Não limpar nem incluir esses arquivos sem inspeção.
- Servidor local iniciado para inspeção visual foi encerrado; não houve alteração em serviço de produção.

**Handoff para Claude:** continue a revisão e os ajustes do Plano Mestre e do `GOAL.md` solicitados pelo dono. A execução frontend do Codex está ativa em paralelo, limitada ao escopo Web atual e sem editar esses dois documentos. Ao terminar, informe ao dono as mudanças e os critérios atualizados para a sequência Web → Mobile → Desktop.

## Snapshot histórico de progresso — 21/12/2026 (substituído pela matriz vigente)

- Matriz frontend: `174` requisitos (`112 MUST`, `62 SHOULD`).
- Progresso oficial do projeto (MUST): `33/112 = 29,5%` em `PASS` ou `CI_VERIFIED`. FE-15-02 continua `PARTIAL`; FE-01-06, FE-13-01, FE-04-00, FE-04-22, FE-05-01, FE-06-01, FE-06-03 e FE-06-04 foram verificados nos jobs Web/E2E autenticado de push e PR; FE-06-03 cobre arquivo aceito ainda não enumerado.
- Cobertura verificada de toda a matriz (MUST + SHOULD): `49/174 = 28,2%`.
- Requisitos com evidência parcial ou completa: `173/174 = 99,4%`; isso inclui
  `111 LOCAL_VERIFIED`, `15 STATIC_VERIFIED` e `7 PARTIAL`, que não equivalem a homologação.
- Fatias FE-20-41 a FE-20-44: `STATIC_VERIFIED`; CI remoto pendente.
- FE-20-55: metadados Mobile/Expo e Desktop/Tauri alinhados à marca oficial;
  testes Mobile/Android E2E e build iOS Simulator passaram na CI; o bloco Desktop funcional ainda não foi iniciado.
- FE-20-56: superfícies de administração/identidade; testes focados de
  diagnóstico/perfil e fronteira Core Engine passaram `5/5`; Core Engine ainda
  não tem teste visual focado, por isso permanece `PARTIAL`.
- FE-20-57: teste focado passou `2/2`; typecheck, lint, suíte e build agregados
  passaram; o aceite permanece `STATIC_VERIFIED` sem E2E autenticado.
- FE-20-58: ficha de processo recebeu título dinâmico com hierarquia editorial;
  status, número, ações e módulos preservados; diff check passou; CI/E2E pendentes.
- FE-20-59: login Mobile rola com teclado/viewport reduzido; teste Node `2/2`,
  typecheck/lint e E2E Maestro Android passaram na CI; build iOS Simulator passou; VoiceOver/TalkBack em dispositivo permanece pendente.
- FE-20-60: `LOCAL_VERIFIED`; teste React `14/14`, typecheck, lint, suíte e
  build locais passaram; E2E autenticado e homologação assistiva pendentes.
- SEO técnico: favicon, manifest e apple-touch-icon corrigidos no head; E2E
  público Chromium `10/10` e teste focado de logo `5/5` passaram localmente.
- Gates locais da frente Web: `117 arquivos / 328 testes PASS`, typecheck, lint e
  build Web `PASS`. E2E público `40 PASS`; E2E autenticado local `69/69 PASS`
  em Chromium/Firefox/WebKit com FastAPI/PostgreSQL sintéticos, isolamento A/B,
  paginação, upload multipart com retomada após recarga e matriz de 21 telas em desktop/tablet/mobile com
  todas as regras Axe ativas. A matriz espera permissões concluídas e exige
  500 ms de conteúdo autenticado estável antes de capturar/analisar cada viewport.
  Isso não valida
  Supabase/OIDC real nem equivale a CI. O build mantém avisos de importação
  mista/circular e diretivas `use client` de dependências.
- FE-06: upload multipart e leitura do inventário foram exercitados com FastAPI,
  PostgreSQL e storage locais sintéticos em Chromium/Firefox/WebKit (`3/3`);
  estado completed, tamanho e SHA-256 do servidor conferidos e arquivo visível
  no inventário. Retomada após recarga, storage remoto e CI permanecem pendentes.
- Previsão: `3–5 dias úteis` para fechar a frente visual e os gates, dependendo
  da integração autorizada da branch; `7–12 dias úteis` para `RELEASE_READY`,
  condicionados a OIDC/MFA, FastAPI/MCP, E2E e revisão independente. Publicação
  não está autorizada nem possui data estimável neste momento.

## Fase F0-A (local, somente leitura)

| Fatia                                                                                           | Estado                                       | Evidência                                         | Revisões                           |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------- | ---------------------------------- |
| G1 Licenças com commit fixado                                                                   | ⚠️ self-verified, falta revisão independente | `docs/f0/G1_LICENCAS.md`                          | autor                              |
| G5 Fontes de legislação (conector com vigência temporal + licença do acervo ctresb/leis)        | ⬜                                           | —                                                 | —                                  |
| G6 Custo e qualidade com autos sintéticos 1k/5k/20k páginas (sem teto, custo registrado — G-A5) | ⬜                                           | —                                                 | —                                  |
| Wireframes das 9 telas do piloto (plano §18)                                                    | ⬜                                           | —                                                 | —                                  |
| ROPA preliminar e mapa de fluxo de dados                                                        | ⬜                                           | —                                                 | —                                  |
| Modelo de ameaças detalhado                                                                     | ⬜                                           | —                                                 | —                                  |
| 8 pendências da ata: resolvidas no texto do plano único                                         | ✅ texto · ⬜ implementação (F1/F2/F5)       | `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md` §26 | Codex, Gemini, DeepSeek, Qwen      |
| GOAL (documento único), subagentes, hook e revisor externo                                      | ✅ self-verified                             | `GOAL.md`, `npm test` (29 testes)                 | ver `docs/checkpoints/revisoes.md` |
| Plano mestre em documento único                                                                 | ✅ self-verified                             | `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md`     | Codex e DeepSeek aprovam           |

## Decisões do dono (17/12/2026)

Dadas pelo dono na conversa; ratificação registrada pelo merge do dono, na `main`, do PR do GOAL (GOAL §10).

- ✅ G-A1 push/PR automático de `fatia/*` e `fase/*` · ✅ G-A2 repositório público · ✅ G-A4 nome do repositório não muda o projeto (`dz23-juridico-ai`) · ✅ G-A5 sem teto de gasto na construção.
- 🟣 G-A3 Ralph Loop autorizado, mas a instalação falhou (EPERM em `~/.claude/plugins`); o dono instala pelo `/plugin` ou libera a permissão.

## Checkpoint frontend — F2-01 / FE-04 (SHA `b2d4e06`)

- Branch: `fatia/f1-01-api-foundation`; commits `b7382c1` e `b2d4e06` publicados no GitHub.
- Objetivo: alinhar o inventário frontend ao contrato real e impedir filtro de prazo sem endpoint; criar matriz executável das nove telas sem fingir estados não provados.
- Arquivos funcionais: `InventoryTab.tsx`, serviços/tipos/lista de casos e `tests/pilot-screen-state-matrix.test.ts`.
- Gates locais: 62 arquivos / 219 testes PASS; typecheck PASS; ESLint focalizado PASS; build PASS; `git diff --check` PASS.
- Gates CI no SHA: Frontend `50496799294` e Backend `50496799283`, ambos `success`.
- Pendências: upload multipart, storage/hash/OCR/quotas, E2E autenticado por tela, homologação visual/assistiva e demais blocos do piloto. Projeto continua `PARTIAL`, indicador global `44%` provisório; `FRONTEND_10_DE_10` não emitida.

## Checkpoint frontend — F2-02 UX (SHA `1a7c78c`)

- Objetivo: corrigir acessibilidade e claims da Central Documental sem habilitar um upload cuja integração ainda não é comprovada.
- Alterações: seleção de arquivo com teclado e descrição; `aria-label` no remover e ações; labels/selects associados; `.pdfa` incluído; afirmação `Criptografado` removida.
- Evidência local: 3 arquivos / 9 testes PASS; ESLint focalizado, typecheck e `git diff --check` PASS.
- Bloqueios: multipart real, storage local/S3 explícito, metadados, CORS, retry, cancelamento, tenant-scoped lookups e E2E browser permanecem pendentes. Botão de upload continua desabilitado.
- CI: Frontend gates [50500026730](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026730) e [50500022542](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022542); Backend gates [50500026703](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026703) e [50500022568](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022568), todos `success` para o SHA `145f933`.
- 🟣 Proteção da `main` no GitHub (exigir PR, CI e revisão do dono; proibir push forçado) — obrigatória antes da F1 (GOAL §4 e §9), com `GITHUB_TOKEN` só leitura e sem secrets de repositório (plano §6.1).
- 🟣 Ajustes em `.claude/` e `.githooks/` (testes do hook, `--force-with-lease`, regra de push nos 4 subagentes) dependem de PR do dono, porque essas pastas ficam bloqueadas aos agentes.

## Publicação

- PR #1 (`fatia/f0a-00-goal-e-plano` → `main`) aguardando merge do dono, que ratifica as decisões G-A1 a G-A5.

## Próxima fatia

F0A-01 — revisão independente do G1; depois F0A-02 (G5, fontes de legislação). Antes de iniciar o loop, itens do GOAL §4.

## Continuação do trilho frontend (execução local, sem publicação)

| Fatia                                                            | Estado           | Evidência                                                                                                                                                                                                        | Revisões                                                                                                                                                                                     |
| ---------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FE-09 editor de minuta                                           | 🌗 self-verified | `docs/frontend/PROGRESSO.md`; `npm test -- --run` (32 testes), `npm run typecheck`, ESLint focado, build web e E2E público isolado                                                                               | revisão independente pendente                                                                                                                                                                |
| FE-10 fila de aprovação e manifesto                              | 🌗 self-verified | `apps/web/src/modules/legal-documents/contracts/draft.ts`; `apps/web/tests/draft.test.ts`; 32 testes, typecheck, build e lint focado                                                                             | revisão adversarial interna executada; aprovação/devolução e backend real pendentes                                                                                                          |
| FE-11 auditoria e privacidade                                    | 🌗 self-verified | `apps/web/src/modules/audit/contracts/audit.ts`; `apps/web/tests/audit.test.ts`; 40 testes, typecheck, build e lint focado                                                                                       | revisão independente e API real pendentes                                                                                                                                                    |
| FE-12 painel administrativo                                      | 🌗 self-verified | `apps/web/src/routes/configuracoes/index.tsx`; 40 testes, typecheck, build e lint focado                                                                                                                         | contratos administrativos, E2E e revisão independente pendentes                                                                                                                              |
| FE-15–17 mobile jornada do piloto                                | 🌗 self-verified | `apps/mobile/src/screens/LoginScreen.tsx`, `ApprovalQueueScreen.tsx`, `CaseSummaryScreen.tsx`, `CitationPageScreen.tsx`; 7 testes estruturais e typecheck PASS                                                   | API/MFA/RLS reais, E2E nativo, builds Android/iOS e backend pendentes                                                                                                                        |
| FE-15-03 expiração de MFA no mobile                              | 🌗 self-verified | `validUntil` do servidor invalida evento e ações após vencimento; 8 testes estruturais e typecheck PASS                                                                                                          | MFA/FastAPI real, replay/concorrência server-side, E2E nativo, builds Android/iOS e acessibilidade em dispositivo pendentes                                                                  |
| FE-15-04 semântica acessível da fila mobile                      | 🌗 self-verified | ScrollViews não agrupam controles, cabeçalhos têm semântica, decisão usa `mfaIsValid`, StatePanel anuncia mudanças; 8 testes e typecheck PASS                                                                    | VoiceOver/TalkBack, foco, teclado físico, Dynamic Type, alto contraste e dispositivo/emulador pendentes                                                                                      |
| FE-15-05 contraste dos estados desabilitados                     | 🌗 self-verified | login e aprovação usam texto de primeiro plano em controles desabilitados; 9 testes e typecheck PASS                                                                                                             | medição em dispositivo, modo escuro e alto contraste pendentes                                                                                                                               |
| FE-16-01 ficha do caso sem consultas legadas                     | 🌗 self-verified | serviços relacionados e tarefas/anotações não acessam Supabase diretamente; indisponibilidade explícita; suíte web 87/87, typecheck e build PASS                                                                 | contratos FastAPI relacionados, autos/inventário, E2E autenticado e isolamento A/B pendentes                                                                                                 |
| FE-16-02 fronteiras legadas restantes de processos               | 🌗 self-verified | AutosViewer, sincronização e lookups de classe/assunto sem consultas legadas ou dados fictícios; 9 testes focados, typecheck e lint PASS                                                                         | contratos FastAPI reais, inventário/upload, E2E autenticado A/B e revisão visual pendentes                                                                                                   |
| FE-16-05 inventário sem completude fictícia                      | 🌗 self-verified | resposta 0/0 sem itens não declara autos completos; 5 testes focados, typecheck e lint PASS                                                                                                                      | contrato FastAPI de inventário, ingestão real e isolamento A/B pendentes                                                                                                                     |
| FE-17-02 Central Documental sem ações fictícias                  | 🌗 self-verified | upload, filtros, exclusão e Data Room explicitamente indisponíveis/desabilitados sem contrato; 2 testes focados, typecheck e lint PASS                                                                           | API multipart/documentos/Data Room, confirmação administrativa e E2E A/B pendentes                                                                                                           |
| FE-17-03 Portal do Cliente sem escopo legado ou sucesso fictício | 🌗 self-verified | hook fail-closed e sete rotas sem Supabase, sem client_id frontend e com indisponibilidade acessível; teste estrutural 3/3, suíte web 103/103, typecheck, lint focalizado, Prettier e build PASS                 | contratos FastAPI Portal, identidade/ACL server-side, guard de rota, E2E A/B, upload/download e homologação visual pendentes                                                                 |
| F1-10 Portal backend tenant/client-scoped                        | 🌗 partial       | f103_portal_client_access com FK/RLS; /api/v1/portal/resumo e /processos; leitor_cliente sem casos:read; API unitária 15/15, web 105/105, Ruff, typecheck, lint, Prettier e build PASS; cache privado endurecido | integração PostgreSQL real ainda não executada localmente; CI deve provar A/B; entidade canônica de cliente, cardinalidade, publicação/revogação, contratos restantes e E2E Portal pendentes |
| Contratos compartilhados web/mobile                              | 🌗 self-verified | `packages/contracts/src/index.ts`; web 40 testes, mobile 4 testes, typecheck web/mobile, build web e lint focado PASS                                                                                            | contrato OpenAPI/FastAPI, testes contra servidor real e compatibilidade de release pendentes                                                                                                 |
| FE-18–19 desktop Tauri                                           | 🌗 self-verified | 85% local; build estático desktop com chunks, shell no navegador sem erros de console, ícone, `cargo metadata`, `cargo fmt/check/test --offline` e validador PASS                                                | `cargo-tauri` indisponível; empacotamento Tauri, WebView nativo, assinatura, chunk >1 MB e warning de linker pendentes                                                                       |

EVIDENCE: o frontend usa `apiRequest` e schemas Zod para minutas, fila, decisão, manifesto e exportação; nenhuma aprovação, MFA, assinatura ou protocolo é concedido localmente.
ABSENCE: integração FastAPI real, E2E autenticado, isolamento entre tenants e revisão independente ainda não verificados nesta branch.

EVIDENCE: E2E público isolado `--project=chromium --grep "páginas legais"` -> PASS, 1/1; E2E `--project=mobile-chromium` -> PASS, 5/5; axe da home -> PASS nas execuções isoladas.
ABSENCE: execução completa cross-browser em uma única rodada não foi considerada PASS devido à instabilidade intermitente do servidor de desenvolvimento compartilhado.

EVIDENCE: após a introdução de `@dz23/contracts`, `npm test -- --run` -> PASS (9 arquivos, 40 testes), `npm --workspace apps/mobile run typecheck` -> PASS, `npm --workspace apps/mobile run test` -> PASS (7/7), `npm run typecheck` -> PASS, `npm run build` -> PASS e `git diff --check` -> PASS (exit code 0).
RISK: `npm install --ignore-scripts` reportou vulnerabilidades no grafo de dependências; nenhuma correção automática foi aplicada sem triagem.
EVIDENCE: `npm run build:desktop` com variáveis Supabase sintéticas não secretas -> PASS; smoke browser em `http://127.0.0.1:4178/` renderizou a shell pública, navegação, CTAs, conteúdo e aviso de cookies. Sem configuração, a aplicação exibiu erro honesto de configuração, sem simular sucesso.
EVIDENCE: desktop após correção do ícone -> `cargo check --offline` PASS, `cargo test --offline` PASS e `validate-scaffold.ps1` PASS; isso ainda não comprova empacotamento Tauri nem WebView nativo.
EVIDENCE: probe estático do client chunk sem SSR -> HTTP 200, mas conteúdo vazio e dois erros `Cannot read properties of undefined (reading 'get')`; protótipo removido, portanto não é PASS.
EVIDENCE: build experimental TanStack SPA com shell `/index.html` -> FAIL no prerender (`TypeError: matchedRoutes is not iterable`); configuração revertida, sem alterar o caminho normal do web.
EVIDENCE: Vite desktop com vendors e módulos separados -> build PASS; runtime no navegador PASS, console sem erros/avisos; maior chunk aproximadamente 1,34 MB, portanto otimização por rota permanece pendente.
ABSENCE: `cargo-tauri`/CLI Tauri não encontrado no PATH; empacotamento nativo não foi executado.
EVIDENCE: requisito atualizado pelo dono -> Central MCP e landing page agora descrevem MCP operacional tenant-scoped, com escrita controlada pela IA, tenant derivado da identidade, escopos/limites/idempotência e solicitação de aprovação sem aprovação automática.
ABSENCE: nenhum servidor MCP/FastAPI real conectado nesta branch; efeitos operacionais, OAuth e isolamento negativo entre tenants permanecem não verificados.
EVIDENCE: registry MCP server-driven -> overview exige `tools[]` validado por `McpToolSchema`; a UI exibe somente ferramentas retornadas pelo servidor e informa ausência quando nenhum escopo foi concedido.
EVIDENCE: SEO -> layout `/auth` e `/auth/reset-password` com `noindex,nofollow`; canonical presente nas rotas públicas auditadas; `npm run typecheck`, `npm test -- --run` (9/37), `npm run build`, mobile typecheck/test PASS após alinhamento dos tipos React.
EVIDENCE: acessibilidade incremental no formulário de caso -> labels associados por `htmlFor`/`id`, diálogo diferencia criação/edição e submissão bloqueia criação/atualização simultâneas; lint focalizado, typecheck, 40 testes e `git diff --check` PASS.
NOT_VERIFIED: revisão independente automatizada solicitada nesta continuação retornou conteúdo inválido (`#`) em todas as respostas; Gemini reportou cobrança, DeepSeek resposta vazia e Qwen timeout. Nenhuma aprovação foi inferida.
EVIDENCE: FE-14 Google Workspace -> removido status OAuth não comprovado e fluxo de conexão com `setTimeout`; estado de integração indisponível e botões desabilitados sem backend autorizado; lint focalizado, typecheck e 40 testes PASS.
EVIDENCE: FE-14 Sofia Gestora -> superfície padrão agora informa indisponibilidade e não exibe indicadores fictícios; fluxo legado perdeu `setTimeout` e mensagens de sucesso fabricadas; lint focalizado e typecheck PASS.
EVIDENCE: CI GitHub Actions run `50290017052` no commit `9912c2f` -> PASS nos jobs Web, Mobile e Desktop; anotações somente sobre depreciação do runtime Node 20 interno das actions.
EVIDENCE: commits `cf60682`, `6fe5113` e `59d0904` publicados em `fatia/fe-01-baseline`; runs `50295471328`, `50295848188` e `50296621309` -> PASS nos jobs Web, Mobile e Desktop.
EVIDENCE: desktop smoke `npm --workspace apps/desktop test` -> PASS; 13 arquivos em `dist`, capability sem permissões nativas e CSP/plugin checks aprovados.
STATUS: branch remoto atualizado no último SHA `59d0904`; nenhuma alteração local pendente após este checkpoint.
EVIDENCE: FE-29 adicionou ao job Mobile o gate `npx --yes expo@58.1.4 install --check`, alinhado ao SDK declarado; execução local -> `Dependencies are up to date`; mobile typecheck PASS e testes estruturais PASS (7/7).
NOT_VERIFIED: `expo-doctor@1.21.9` não foi adotado como gate porque reportou expectativas de outro ciclo de SDK; emulador/WebView nativo, builds Android/iOS e E2E nativo continuam não executados.
EVIDENCE: FE-30 diagnosticou duas medições Lighthouse no mesmo SHA (`0,65` e `0,91`) enquanto os demais gates Web, Mobile e Desktop passaram; `vite preview` foi testado e descartado porque retornou HTTP `500` para `/` no runner.
CORREÇÃO: Lighthouse voltou a `vite dev` com `startServerReadyPattern: "Local:"`, preservando o orçamento `0,95` e eliminando o timeout falso do detector.
CORREÇÃO: launcher `apps/web/scripts/lighthouse-server.mjs` inicia e aquece o Vite por polling HTTP antes de emitir `LHCI_READY`; o Lighthouse voltou à configuração desktop padrão e o orçamento `0,95` permanece obrigatório.
EVIDENCE: commit `5f38ba6da5a1a3afd5ffd173cb2fd022d3ae9593`; run GitHub Actions `50335141713` -> PASS nos jobs Web `155272876584`, Mobile `155272875909` e Desktop `155272876507`.
EVIDENCE: no job Web, o launcher emitiu `LHCI_READY` após resposta HTTP 2xx, o Lighthouse concluiu `Run #1...done`, processou todas as asserções sem falhas e publicou `.lighthouseci`; E2E público: `21 passed`.
STATUS: FE-30 concluído em `100%` no escopo do gate Lighthouse/CI. Permanecem pendentes backend FastAPI/MCP/OAuth/RLS, isolamento negativo entre tenants, execução nativa, homologação visual independente e revisão independente.
EVIDENCE: F1-01 fundação FastAPI em `apps/api` -> `uv run --project apps/api pytest` PASS (7 testes), Ruff PASS, `uv lock --check` PASS e wheel Python construída.
EVIDENCE: F1-01 PostgreSQL 17 real em container -> `uv run --project apps/api pytest apps/api/tests/integration -m integration` PASS (4 testes); role de runtime sem `BYPASSRLS`, policies bloquearam leitura cruzada, inserção forjada e mudança de tenant.
DECISION: ADR-001 registra que o claim `tenant_id` é transitório nesta fatia; membership persistida, OIDC/JWKS, rota HTTP ligada ao banco, CI Python e MCP com efeitos reais continuam pendentes.
STATUS: F1-01 `🌗 PARTIAL / LOCAL_VERIFIED`, progresso `80%` no escopo implementado; não equivale a `F1_CONCLUIDA`, produção ou isolamento global.

## F1-02 — membership server-side, casos e RLS através da API

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `71%` (15/21
requisitos da matriz verificados).

EVIDENCE: matriz `docs/checkpoints/F1-02-REQUISITOS.md`; migration
`apps/api/migrations/001_f1_02_tenants_memberships_cases.up.sql`;
`uv run --project apps/api pytest apps/api/tests/integration -m integration` ->
`13 passed`; unitários -> `7 passed`; Ruff, format e `uv lock --check` -> PASS.

EVIDENCE: testes HTTP reais contra PostgreSQL demonstram listagem isolada A/B,
404 para ID de outro tenant, claim forjado ignorado quando há uma membership,
seleção controlada com múltiplas memberships, criação sem tenant no payload,
role somente leitura negada, FK composta do responsável e registry MCP exigindo
membership/papel/escopo.

REVISÕES: três subagentes independentes apontaram riscos de origem do tenant,
MCP sem membership, ausência de migration, erro não padronizado e ausência de
IDOR HTTP; os pontos foram tratados nesta fatia. A revisão não é aprovação de
produção e não substitui os revisores externos exigidos pelo GOAL.

NÃO VERIFICADO: OIDC/JWKS, PKCE, MFA, revogação de sessão, pool/limites,
migração do modelo legado Supabase, mutações do frontend e execução MCP com
efeitos reais. Typecheck Python adicional não foi colocado no CI porque as
ferramentas testadas não foram funcionais neste Windows.

## F1-03 — validação OIDC/JWKS configurável

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `86%` (6/7
requisitos da matriz verificados).

EVIDENCE: `apps/api/src/dz23_api/config.py` exige modo explícito, `DZ23_JWT_JWKS_URL`
e HTTPS no modo OIDC; `apps/api/src/dz23_api/auth.py` resolve a chave por JWKS
cacheado com timeout e allowlist assimétrica; `uv run --project apps/api pytest
apps/api/tests` -> `13 passed, 13 skipped`; Ruff e format -> PASS.

EVIDENCE: `apps/api/tests/test_api.py` cobre configuração sem JWKS, HTTPS,
assinatura RSA real, claims inválidos, token HMAC rejeitado, rota HTTP 401 em
falha do JWKS e ausência de detalhe interno; ADR-003 registra a decisão e os
limites.

NÃO VERIFICADO: endpoint JWKS de um IdP real, fluxo Authorization Code + PKCE,
MFA, logout federado e revogação de sessão. O teste usa cliente JWKS controlado
para permanecer determinístico e sem dependência externa.

## F1-04 — transporte autenticado e mutações de casos

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (5/5
requisitos verificáveis no escopo; o requisito de IdP real permanece `NOT_RUN`).

EVIDENCE: `apps/web/src/services/api-client.ts` obtém a sessão Supabase e
anexa `Authorization: Bearer` sem aceitar tenant do navegador;
`npm run test -- --run tests/api-client.test.ts tests/process-service.test.ts`
-> `19 passed`.

EVIDENCE: `apps/api/src/dz23_api/cases.py` implementa PATCH, arquivamento e
reativação com `CasesWriteContext`; PostgreSQL real -> `18 passed` na suíte
de casos/RLS, incluindo tenant cruzado, papel somente leitura e ciclo de
arquivamento/reativação.

EVIDENCE: `apps/web/src/modules/legal-process/services/process-service.ts`
usa FastAPI para as quatro mutações; typecheck web, ESLint focalizado, Ruff,
format e `git diff --check` -> PASS.

NÃO VERIFICADO: OIDC/PKCE com IdP real, MFA, revogação, migração das relações
de partes/eventos/lembretes/honorários e lint global do frontend. O lint global
segue vermelho por 12.107 violações preexistentes fora dos arquivos desta
fatia; o gate focalizado da fatia passou.
EVIDENCE: gates locais do F1-04: Ruff/pytest unitário `13 passed, 18 skipped`, integração PostgreSQL `18 passed`, ESLint focalizado, Vitest `19 passed`, typecheck e build web -> PASS.
EVIDENCE: commit `3df5421`; Backend gates run `50362434404` -> PASS; Frontend gates run `50362434418` -> PASS em Web `155367688810`, Mobile `155367688086` e Desktop `155367688712`, incluindo E2E público, axe, teclado e Lighthouse.

## F1-05 — MCP operacional tenant-scoped para casos

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `78%` (7/9
requisitos da matriz verificados; falhas, cotas e aprovação humana ficam
explicitamente pendentes).

EVIDENCE: `apps/api/src/dz23_api/mcp.py` executa somente
`consultar_processo` e `atualizar_processo`, com tenant/membership server-side,
schemas estritos, overview real e chave de idempotência; integração PostgreSQL
-> `26 passed`, unitários -> `36 passed`, Ruff e format -> PASS. O teste de
dez chamadas concorrentes confirmou um único efeito, resultado e auditoria.

EVIDENCE: `apps/api/migrations/003_f1_05_mcp_operations.up.sql` cria resultado
privado com RLS/FORCE RLS, unicidade tenant+chave, hashes SHA-256, ator,
request ID, trigger append-only e down migration; testes cobrem replay,
colisão, tenant cruzado e tentativa de DELETE.

EVIDENCE: `apps/web/src/modules/mcp/pages/McpCentralPage.tsx` consulta
`/api/v1/mcp/overview`; contratos Zod aceitam descritores operacionais
compatíveis; testes compartilhados `5 passed` e typecheck/ESLint focalizado ->
PASS.

NÃO VERIFICADO: falhas após efeito antes da resposta, cotas/rate limiting,
outbox/worker, aprovação humana com MFA e
ferramentas de minutas/documentos/debate. O MCP está operacional apenas para o
domínio de casos implementado nesta fatia.
RISK: a primeira execução do mesmo SHA reprovou Lighthouse em `0,92`; a reexecução passou. A variabilidade permanece aberta e não é tratada como ganho de performance.
EVIDENCE: commit `961680c`; Backend gates `50367607653` e `50367622324` -> PASS; Frontend gates `50367607637` -> PASS nos jobs Web `155385762676`, Mobile `155385762663` e Desktop `155385762304`, incluindo E2E público, axe, teclado e Lighthouse. O segundo run de API `50367622324` também permaneceu verde.

## F1-06 — console frontend MCP operacional

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `75%` (6/8
requisitos da matriz verificados). A matriz completa está em
`docs/checkpoints/F1-06-REQUISITOS.md`.

EVIDENCE: `apps/web/src/modules/mcp/services/mcp-service.ts` envia operações
reais pelo cliente autenticado, elimina o marcador interno `kind`, preserva a
chave de idempotência no retry e valida resposta com hashes; `api-client.test.ts`,
`mcp-service.test.ts`, `mcp-page.test.tsx` e `shared-contracts.test.ts` -> 28
testes focados PASS.

EVIDENCE: `McpCentralPage.tsx` bloqueia operação até overview/servidor/descriptor
compatíveis, exige confirmação para escrita, limpa resultado e retry ao alterar
o contexto, anuncia loading/erro e associa validações aos campos; URL MCP remota
sem HTTPS é rejeitada por `McpBaseUrlSchema`; rota exige `settings.view`.

EVIDENCE: commit `878711a`; `npm run test` -> 54/54 testes PASS; typecheck,
lint focado e build de produção -> PASS; Frontend gates `50374133731` e Backend
gates `50374123579` -> PASS. O gate frontend executou E2E público, axe, teclado,
Lighthouse e upload de evidências nos jobs Web, Mobile e Desktop.

NÃO VERIFICADO: E2E autenticado frontend → FastAPI → PostgreSQL com tenants A/B,
matriz completa de offline/forbidden/409/422 no DOM, duplo clique no navegador
real e homologação visual independente. A fatia permanece parcial e não declara
aprovação humana/MFA.

## F1-07 — E2E autenticado MCP com PostgreSQL A/B

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (5/5
requisitos verificados no escopo aprovado). A matriz está em
`docs/checkpoints/F1-07-REQUISITOS.md`.

EVIDENCE: `apps/api/scripts/seed_mcp_e2e.py` prepara banco efêmero com tenants
A/B, membership, casos sintéticos, migrations F1-02/F1-04/F1-05, RLS e papel de
runtime sem `BYPASSRLS`; cleanup remove tabelas e papel.

EVIDENCE: `authenticated-mcp.spec.ts` injeta sessão JWT sintética assinada,
renderiza o harness habilitado por flag, executa leitura real pelo
`apiRequest`/FastAPI/PostgreSQL e comprova resultado do tenant A e 404 do tenant
B para o ID do caso A: execução local -> **2 passed**.

EVIDENCE: commit `5302667`; runs de CI `50381494048` (push) e `50381503603`
(pull request) -> PASS em Desktop, Mobile, Web, API e E2E autenticado MCP. O
job autenticado executou o seed/cleanup sintético e os dois cenários de tenant
A/B no GitHub.

EVIDENCE: CORS foi tornado allowlist configurável e fechado por padrão; o
descriptor MCP passou a emitir `tenantScoped` e `lastTestAt` em UTC `Z`, alinhado
ao contrato Zod. Unitários -> 13 passed, integração PostgreSQL -> 24 passed,
Vitest -> 54 passed, typecheck e Ruff/format -> PASS.

NÃO VERIFICADO: rota de produto `/configuracoes/mcp` com PermissionGate/Supabase
real, OIDC/PKCE, estados DOM completos, MFA e homologação visual independente.
O harness é evidência de integração web→API→DB com identidade JWT sintética,
não de autenticação externa de produção.

## F1-08 — estados do console MCP

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (6/6
requisitos verificados no escopo do componente). A matriz está em
`docs/checkpoints/F1-08-REQUISITOS.md`.

EVIDENCE: `McpCentralPage.tsx` agora diferencia títulos para sessão expirada,
sem permissão, processo inexistente, conflito, validação, limite temporário,
serviço indisponível, contrato inválido e offline. O `useRef` de voo único
impede duplo envio mesmo antes da atualização visual do botão.

EVIDENCE: `npm --workspace apps/web run test -- --run tests/mcp-page.test.tsx`
-> **14 passed**; suíte web completa -> **12 arquivos / 67 testes passed**;
typecheck, lint focalizado, Prettier, `git diff --check` e build de produção ->
PASS.

NÃO VERIFICADO: revisão externa independente, E2E autenticado da rota de produto
`/configuracoes/mcp`, OIDC/PKCE/Supabase reais, MFA, homologação visual e estados
de autos incompletos. Os 14 testes são de componente React e não são apresentados
como prova de produção.

## F1-09 — proteção da rota de produto MCP

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (4/4
requisitos verificados no escopo da proteção frontend). A matriz está em
`docs/checkpoints/F1-09-REQUISITOS.md`.

EVIDENCE: `/configuracoes/mcp` exige `settings.view` via `PermissionGate`.
O gate passou a aceitar `loadingFallback`; a rota exibe “Validando sua sessão”
com `role=status` e não renderiza `McpCentralPage` antes da autorização.

EVIDENCE: `npm run test -- --reporter=dot` -> **13 arquivos / 70 testes
passed**; testes focados do gate e MCP -> **17 passed**; typecheck, build de
produção, Prettier e `git diff --check` -> PASS.

NÃO VERIFICADO: sessão OIDC/PKCE/Supabase real, MFA, autorização backend em
produção, homologação visual independente e E2E da rota protegida em ambiente
real. O mock do hook valida a fronteira do componente, não uma identidade real.

## FE-31 — autenticação sem vazamento no login

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da tela de
login. A matriz está registrada em `docs/frontend/ACEITE.csv` como `FE-31-01`.

EVIDENCE: `apps/web/src/routes/auth/login.tsx` não registra e-mail, usuário,
mensagem interna de provedor nem access token; erros exibidos ao usuário são
genéricos e acessíveis via `role=alert`; a navegação não usa atraso artificial.

EVIDENCE: Prettier, ESLint focalizado, `npm --workspace apps/web run typecheck`,
suíte web (`13 arquivos / 70 testes`) e build de produção -> PASS.

NÃO VERIFICADO: login contra IdP/OIDC/PKCE real, MFA, revogação de sessão e E2E
de autenticação em ambiente autorizado.

## FE-14-03 — remoção de métricas executivas demonstrativas

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da remoção de
métricas fixas do dashboard executivo. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-03`.

EVIDENCE: `ExecutiveDashboard.tsx` não contém mais métricas, percentuais,
receita, risco ou economia hardcoded; a UI informa indisponibilidade até existir
contrato de métricas tenant-scoped autorizado. Teste estrutural -> `1 passed`;
suíte web -> `15 arquivos / 73 testes passed`; typecheck, ESLint focalizado,
Prettier e build -> PASS.

ABSENCE: `npm run lint` global continua FAIL por 11.953 erros preexistentes em
arquivos fora desta fatia; não foi usado como PASS. Contrato backend, dados reais,
E2E autenticado e homologação visual permanecem não verificados.

## FE-14-04 — remoção de telemetria de negócio demonstrativa

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da remoção de
gráficos e indicadores fixos de telemetria. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-04`.

EVIDENCE: `BusinessTelemetryDashboard.tsx` não contém mais funil, MRR, CAC, LTV,
churn, retenção, account mix ou insight fixos; o selo `Live Telemetry Active` foi
removido e a indisponibilidade do contrato autorizado é comunicada. Teste
estrutural -> `1 passed`; suíte web -> `16 arquivos / 74 testes passed`; typecheck,
ESLint focalizado, Prettier e build -> PASS.

NÃO VERIFICADO: contrato backend tenant-scoped, dados reais, E2E autenticado,
isolamento A/B e homologação visual.

## FE-14-05 — Centro de Comando sem fallback silencioso ou status fictício

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de honestidade
dos estados do Centro de Comando. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-05`.

EVIDENCE: `useExecutiveDashboard` não usa mais `Promise.race`, timeout ou objeto
de zeros; o erro é preservado para a camada visual. `SofiaCommandCenter` não
declara mais insight fixo, `OPERACIONAL`, `PROTEGIDO` ou progresso 100% sem
verificação; valores ausentes aparecem como `—` e a indisponibilidade é
comunicada. Teste estrutural -> `1 passed`; suíte web -> `17 arquivos / 75
testes passed`; ESLint focalizado, Prettier, typecheck, build e `git diff --check`
-> PASS.

NÃO VERIFICADO: migração da consulta Supabase legada para contrato FastAPI
tenant-scoped, sessão autenticada, isolamento A/B e homologação visual.

## FE-14-06 — BI sem dados parciais ou fallback para zero

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da remoção da
superfície BI não autorizada. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-06`.

EVIDENCE: `BiDashboardPage` não chama mais RPCs Supabase legados, não renderiza
gráficos vazios como resultado e não mantém exportação CSV parcial; a rota
comunica indisponibilidade até existir contrato FastAPI tenant-scoped. Teste
estrutural -> `1 passed`; suíte web -> `18 arquivos / 76 testes passed`; ESLint
focalizado, Prettier, typecheck e build -> PASS.

NÃO VERIFICADO: contrato BI oficial, sessão autenticada, isolamento A/B,
exportação validada e homologação visual.

## FE-14-07 — relatórios sem sucesso fictício

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de integridade
dos relatórios Sofia/Beta e da exportação genérica. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-07`.

EVIDENCE: `SofiaMetricsDashboard` e `BetaUsageDashboard` não declaram mais
`GATEWAY ONLINE`, provedores ativos, métricas ou telemetria legada sem contrato;
`reportService.exportReport` não retorna mais sucesso sem gerar arquivo validado.
Teste estrutural -> `1 passed`; suíte web -> `19 arquivos / 77 testes passed`;
ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato oficial de telemetria/exportação, autenticação,
isolamento A/B e homologação visual.

## FE-14-08 — exports CSV honestos e conteúdo preservado

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da integridade
dos downloads locais de CRM, Financeiro e Processos.

EVIDENCE: `apps/web/src/lib/csv.ts` centraliza escaping CSV, BOM UTF-8 e ciclo
de vida do object URL. As três telas bloqueiam loading, erro e dataset vazio;
toast de sucesso foi substituído por “download iniciado”. `tests/fe14-csv-export.test.ts`
-> `2 passed`; suíte web -> `20 arquivos / 79 testes passed`; ESLint do helper e
teste, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: exportação server-side tenant-scoped, autenticação, isolamento
A/B e homologação visual do arquivo baixado em navegador real.

## FE-14-09 — Sofia Gestora sem superfície legada fictícia

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de remoção da
superfície legada não consumida.

EVIDENCE: `SofiaManagerDashboard.tsx` mantém somente a indisponibilidade explícita;
`SofiaManagerLiveDashboard`, `useSofiaManager.ts` e `SofiaManagerComponents.tsx`
foram removidos após busca sem consumidores. `tests/fe14-sofia-manager.test.ts`
-> `2 passed`; suíte web -> `21 arquivos / 81 testes passed`; ESLint focalizado,
Prettier, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato FastAPI de IA tenant-scoped, autenticação, execução
verificável, isolamento A/B e homologação visual.

## FE-14-10 — análises Sofia sem confiança ou fontes fabricadas

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da integridade
da resposta de análise.

EVIDENCE: `useGenerateAnalysis` não usa mais `Math.random`, fonte jurídica
genérica ou conteúdo de fallback; confiança ausente vira `null`, fontes são
validadas antes da persistência e a UI mostra `—` sem confiança. `tests/
fe14-sofia-analysis-integrity.test.ts` -> `2 passed`; suíte web -> `22 arquivos /
83 testes passed`; ESLint focalizado, Prettier, typecheck, build e `git diff --check`
-> PASS.

NÃO VERIFICADO: contrato FastAPI de IA tenant-scoped, fontes verificáveis,
autenticação, isolamento A/B e homologação visual.

## FE-14-11 — chat Sofia sem confiança padrão ou alerta processual fictício

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de honestidade
do chat e das ações rápidas da Sofia.

EVIDENCE: `SofiaPage` exige conteúdo textual verificável, não usa mais `0.95`
como confiança padrão e removeu a sugestão fixa de prazo crítico; agenda fica
indisponível sem contexto autorizado. `tests/fe14-sofia-chat-integrity.test.ts`
-> `1 passed`; suíte web -> `23 arquivos / 84 testes passed`; ESLint focalizado,
Prettier, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato FastAPI de IA tenant-scoped, autenticação, contexto
processual verificável, isolamento A/B e homologação visual.

## FE-14-02 — remoção de simulação de IA e login duplicado

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da limpeza de
superfícies herdadas. A matriz está registrada em `docs/frontend/ACEITE.csv` como
`FE-14-02`.

## FE-14-12 — checkpoint da central Enterprise

STATUS: `🌗 LOCAL_VERIFIED`; progresso do bloco: `100%` no escopo da central Enterprise legada.

EVIDENCE: `SofiaEnterpriseCentral.tsx` não consulta hooks legados nem renderiza contexto,
métricas, progresso ou ações sem contrato. Testes estruturais FE-14-12 e atualização
FE-14-10; suíte web -> `24 arquivos / 85 testes PASS`; typecheck, ESLint focalizado,
Prettier, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato FastAPI de agentes/contexto, autorização por ação, sessão
autenticada, tenant isolation A/B, MCP operacional real e homologação visual.

EVIDENCE: `ContractEditorPage.tsx` não contém mais `setTimeout` nem cláusula
gerada localmente; o serviço Sofia indisponível é comunicado em aviso acessível.
`apps/web/src/pages/auth/LoginPage.tsx` foi removida após busca sem consumidores;
a rota oficial permanece em `apps/web/src/routes/auth/login.tsx`.

EVIDENCE: teste estrutural FE-14 -> `2 passed`; suíte web -> `14 arquivos / 72
testes passed`; typecheck, ESLint focalizado, Prettier, build e `git diff --check`
-> PASS.

NÃO VERIFICADO: contratos FastAPI para contratos/Sofia e migração de outros
módulos legados Supabase; esta fatia não inventa esses endpoints.
EVIDENCE: FE-20 commit `fcff984` e correção CI `89d2ba4`; run `50303010137` -> PASS nos jobs Web, Mobile e Desktop. Web executou Chromium, E2E público, axe e teclado; Desktop executou build e smoke test.
EVIDENCE: execução local `npm --workspace apps/web run test:e2e -- --project=chromium --grep teclado` -> PASS; typecheck e lint do spec -> PASS.
ABSENCE: WebKit/mobile cross-browser no CI, Lighthouse, E2E autenticado, API FastAPI real, RLS e tenant isolation continuam não verificados.
EVIDENCE: FE-21 commit `a4e7090`; run `50303836904` -> PASS. Playwright executou `chromium`, `webkit` e `mobile-chromium`, com axe e teclado incluídos no job Web.
STATUS: cross-browser público está coberto no CI; permanecem pendentes Lighthouse, visual formal, backend real, autenticação e isolamento entre tenants.

EVIDENCE: FE-22 (`fa38ee9`) falhou no Lighthouse com performance 0,93; FE-23 (`4881e85`) falhou com 0,83; FE-24 (`fa0f813`) falhou com 0,84. Nenhum desses runs foi contado como verde.
EVIDENCE: FE-25 (`4155a1e`) separou `SidebarLayout` por `React.lazy`/`Suspense` e manteve a carga Supabase fora do caminho público; run `50313816816` -> PASS em Web, Mobile e Desktop, incluindo Lighthouse.
STATUS: FE-25 concluído em `100%` no escopo do bloco; branch remota atualizada no SHA `4155a1e`. O percentual global do produto não é elevado para 100% porque backend FastAPI/MCP/OAuth/RLS, empacotamento nativo e revisão independente continuam sem evidência.
EVIDENCE: FE-26 (`89d3aa4`) adicionou teste público de ausência de erros de runtime e overflow horizontal; Chromium/mobile locais passaram 2/2, mas o CI `50318079855` reprovou Lighthouse em `0,90`, sem mascarar o gate.
EVIDENCE: FE-27 (`8f4cc3b`) adiou `Toaster`, `CookieBanner` e `OnboardingTour` no `__root`; CI `50320454169` -> PASS em Web, Mobile e Desktop, incluindo Lighthouse.
STATUS: FE-27 concluído em `100%` no escopo do bloco. Último SHA de código `8f4cc3b`; documentação será publicada em bloco separado e revalidada pelo pipeline.
EVIDENCE: FE-28 (`2f48b34`) captura `landing.png` por projeto Playwright e publica `test-results`, `playwright-report` e `.lighthouseci` como `public-frontend-evidence`; run `50323472985` -> PASS, incluindo o upload.
STATUS: FE-28 concluído em `100%` no escopo do bloco. Artefatos de evidência estão preservados no GitHub Actions; isso não equivale à homologação visual independente ou ambiente publicado.

## F1-11 — cliente canônico, publicação e integração Portal

STATUS: `🌗 LOCAL_VERIFIED`; progresso verificado do bloco: `80%` do escopo formalizado.

EVIDENCE: ADR-007 define o contrato provisório: `f103_clients`, grants N:N,
`client_uuid`, publicação explícita e lifecycle server-side. Migration 005,
rotas FastAPI de cliente/grant/publicação, políticas legadas tenant-safe e
frontend Portal foram implementados. API unitária -> `15 PASS`; integração
PostgreSQL sintética -> `36 PASS`, incluindo os `11` testes F1-11; web ->
`33 arquivos / 112 testes PASS`; typecheck, Ruff, compileall e build -> PASS.
EVIDENCE: GitHub Actions no SHA `c7a2756` -> Backend `50421627146` e
`50421634451`, Frontend `50421627115` e `50421634292`; todos os checks do PR
`#3` -> PASS, incluindo E2E autenticado MCP tenant A/B, Mobile e Desktop.

NÃO VERIFICADO: CI do novo commit, rollback `up/down/up` reproduzido pelo
orquestrador em banco isolado, homologação visual, paginação do Portal,
OpenAPI formal de erros e execução da migração Supabase em projeto remoto.
A decisão de cardinalidade N:N e o backfill de `client_id` para `client_uuid`
permanecem propostas, não `owner-signed-off`.

## F1-12 — paginação e contrato de erros do Portal

STATUS: `🌗 LOCAL_VERIFIED`; progresso verificado do bloco: `80%`.

EVIDENCE: `GET /api/v1/portal/processos` aceita `limit` 1–100 e `offset` 0–100.000,
usa SQL parametrizado e ordenação `updated_at DESC, id DESC`; os endpoints Portal
e publicação declaram `400/401/403/404/409/422/503` com
`application/problem+json`. Integração Portal PostgreSQL -> `18 passed`; API
unitária/contrato -> `17 passed`; web focalizado -> `11 passed`; Ruff, compileall
e typecheck -> PASS.

EVIDENCE: frontend envia somente os parâmetros de paginação permitidos, inclui
usuário/empresa no namespace das queries e oferece navegação acessível com
estado de atualização; nenhum `tenant_id` ou `client_id` é aceito como autoridade.

EVIDENCE: commit `17425b7`; GitHub Actions -> Backend gates `50424467757` e
`50424477862`, Frontend gates `50424468128` e `50424477863`; todos concluíram
`success`, incluindo Web, Mobile, Desktop, E2E autenticado MCP tenant A/B,
axe, teclado, Lighthouse, typecheck, contratos, PostgreSQL e upload de evidências.

NÃO VERIFICADO: E2E autenticado específico com navegação de páginas, EXPLAIN com
volume representativo, homologação visual e
rollback. RISCO RESIDUAL: offset pode repetir ou pular itens se o conjunto mudar
entre requisições; ADR-008 registra a evolução para cursor keyset. O endpoint
administrativo de clientes continua sem paginação e está fora desta fatia.

## F1-13 — hardening do Portal, E2E e cache de sessão

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado do bloco: `75%` (6/8
critérios técnicos verificados).

EVIDENCE: `apps/api/tests/integration/test_f1_13_portal_hardening.py` executa
rollback isolado `up/down/up` e `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` em
PostgreSQL real; a suíte focalizada -> `2 passed`, integração completa e
Ruff/format -> PASS. O `down` foi corrigido para remover os triggers antes das
funções dependentes.

EVIDENCE: cache `portal-summary` e `portal-processes` é removido no `SIGNED_OUT`;
regressão estrutural -> PASS. A navegação paginada mantém a página solicitada
durante o loading, evitando retorno prematuro à página 1. E2E autenticado de
browser -> `2 passed`, incluindo anterior/próxima, página vazia após mudança,
Bearer, ausência de `tenant_id`/`client_id` e Axe sem violações; suíte web ->
`35 arquivos / 117 testes PASS`; typecheck e build -> PASS.

EVIDENCE: contraste do agrupador do menu corrigido após Axe detectar `2.77:1`;
o rótulo passou a usar a cor sem transparência do token de texto secundário.

EVIDENCE: GitHub Actions do SHA `640800a` verdes nos runs Frontend `50434390686`
e `50428994422`, Backend `50428999710` e `50428994460`; a reexecução do job
Lighthouse também passou no run `50428999748`.

NÃO VERIFICADO: E2E de logout/reautenticação com revogação real, homologação
visual autenticada independente em desktop/tablet/mobile, benchmark
com volume de piloto, backup/restore e Supabase remoto. RISCOS RESIDUAIS:
offset continua sujeito a salto/repetição sob concorrência; o endpoint
administrativo de clientes permanece sem paginação; o namespace de cache ainda
usa identidade/empresa do perfil como contexto auxiliar, nunca como autoridade.

## F1-14 — backup/restore local e homologação visual autenticada do Portal

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado do bloco: `75%` (3/4
critérios locais do bloco verificados).

EVIDENCE: `apps/api/scripts/verify_backup_restore.py` cria somente bancos
temporários `dz23_f114_*`, aplica as migrations, executa `pg_dump` custom-format
e `pg_restore`, compara schema/colunas/RLS/policies/registros sintéticos e
verifica isolamento com role não-superuser. Execução local com clientes
PostgreSQL do container -> exit code 0; dump 53.689 bytes; RLS restaurado com
tenant A=1 e tenant B=0. O gate foi incluído no workflow backend com instalação
explícita de `postgresql-client`.

EVIDENCE: E2E autenticado do Portal -> `5 passed` em Chromium, cobrindo
1280x720, 768x1024 e 390x844, com screenshots nomeados, Axe sem violações,
console/pageerror sem ocorrências, sem respostas 4xx/5xx e sem `tenant_id` ou
`client_id` nas requisições. A violação Axe `scrollable-region-focusable` foi
corrigida tornando os contêineres de rolagem focáveis e rotulando a tabela.

EVIDENCE: suíte de integração PostgreSQL -> `46 passed`; API unitária/contrato
-> `17 passed`; web -> `117 passed`; typecheck, build, Ruff, compileall,
Prettier e `git diff --check` -> PASS.

EVIDENCE: Backend gates do SHA `06d1289` verde no run `50434152355`; Frontend
gates do SHA `640800a` verde no run `50434390686`, incluindo E2E autenticado
tenant A/B, Mobile, Desktop, Web, Axe e Lighthouse.

NÃO VERIFICADO: revisão independente final após a última correção, backup/restore
em Supabase remoto, RPO/RTO medidos, retenção/criptografia/KMS, agendamento de
backup e logout/reautenticação OIDC real. O restore local não equivale ao
restore remoto do piloto.

## F2-01 — inventário tenant-scoped de arquivos e páginas

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: migration/RLS, contrato API, isolamento negativo e
integração do caminho frontend).

EVIDENCE: migration `006_f2_01_documents_inventory.up.sql` cria documentos e
páginas com `tenant_id`, FK composta, RLS `ENABLE/FORCE` e estados explícitos.
`GET /api/v1/casos/{case_id}/inventario` devolve arquivos, estados de páginas e
contadores separados de completude; o frontend passou a usar esse caminho real.

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/integration/test_f2_01_inventory_api.py -m integration -q`
-> `2 passed`; o caso do Tenant B consultado com identidade do Tenant A retorna 404. Ruff, format, compileall e `git diff --check` -> PASS.

NÃO VERIFICADO: upload multipart, armazenamento de objetos, hash calculado pelo
servidor, enumeração/worker OCR, URLs assinadas, quotas e processamento real.
Esta fatia não declara upload funcional.

## F2-02 — sessão multipart tenant-scoped e adaptador local

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: sessão idempotente, partes retomáveis, finalização com
hash server-side e isolamento negativo entre tenants).

EVIDENCE: migration `007_f2_02_upload_sessions.up.sql` cria sessões e partes
com RLS `ENABLE/FORCE`, unicidade de idempotência por tenant e FK composta.
`POST /casos/{case_id}/uploads`, `PUT /uploads/{id}/parts/{n}` e
`POST /uploads/{id}/complete` validam identidade, tamanho, sequência, retry e
SHA-256 calculado no servidor.

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/integration/test_f2_02_upload_api.py -m integration -q`
-> `3 passed`; cobertura inclui retry igual idempotente, retry divergente 409,
parte ausente 409, nome inseguro 422 e caso do Tenant B inacessível para
identidade A.

NÃO VERIFICADO: S3/MinIO presigned, object storage de produção, limpeza de
expirados/órfãos, quotas, antivírus, object lock/retention, worker OCR,
enumeração, E2E browser do upload e revisão independente pós-correção. O
adaptador local é evidência de protocolo, não prontidão de produção.

## F2-03 — object storage S3/MinIO e URLs presigned

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: adapter provider, persistência do multipart, rotas de
presign/registro/finalização e contrato frontend fail-closed).

EVIDENCE: `boto3==1.43.87` foi adicionado ao ambiente da API. O
`ObjectStorage` suporta backend local e S3; a migration 008 persiste
`storage_backend`, `provider_upload_id` e `provider_etag`. As rotas presign,
register e complete usam a sessão/tenant derivados no servidor.

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/test_storage.py -q`
-> `2 passed`; integração F2-02 com migration 008 -> `4 passed`; contrato web
F2-03 -> `1 passed`; Ruff, typecheck e `git diff --check` -> PASS.

NÃO VERIFICADO: endpoint S3/MinIO real, IAM/policies, CORS do bucket, KMS,
lifecycle/abort de multipart abandonado, checksum SHA-256 do objeto completo,
E2E browser com PUT presigned, quotas, antivírus, OCR e revisão independente.
O fake S3 comprova o contrato do adapter, não a disponibilidade do provider.

## F2-04 — quota tenant-scoped e reconciliação de uploads

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: reserva transacional, rejeição de overage, expiração com
liberação idempotente e cleanup local por outbox).

EVIDENCE: migration `009_f2_04_upload_reconciliation.up.sql` cria quota e fila
de cleanup com RLS `ENABLE/FORCE`. A criação bloqueia concorrência com
`FOR UPDATE`, reserva bytes/arquivos no servidor e responde `429` quando excede
o limite. A reconciliação marca expirados, libera a reserva uma única vez e
processa limpeza local ou abort S3/MinIO.

EVIDENCE: integração F2-02/F2-04 -> `6 passed`, incluindo overage de quota,
sessão expirada, tarefa `completed` e autorização `admin_empresa`; contrato web
F2-03/F2-04, Ruff e typecheck -> PASS.

NÃO VERIFICADO: scheduler/worker automático, backoff e alertas, provider S3 real,
IAM/CORS/KMS/lifecycle, quotas administráveis por plano, antivírus, OCR,
benchmark concorrente e revisão independente. O endpoint de reconciliação é um
executor operacional, não prova que o agendamento de produção esteja ligado.

## F2-05 — admissão segura de ZIP

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(6/6 critérios locais: leitura em streaming, limite efetivo de bytes,
traversal/caminho absoluto, symlink, profundidade/entradas e razão de
compressão).

EVIDENCE: `apps/api/src/dz23_api/zip_safety.py` inspeciona ZIP sem extrair,
contando os bytes efetivamente lidos por entrada e no total. A política rejeita
caminhos inseguros, links simbólicos, excesso de entradas, profundidade acima
do limite, overage comprimido/descompactado e razão de compressão suspeita.
Os limites são configurações do servidor (`DZ23_UPLOAD_ZIP_*`).

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/test_zip_safety.py -q`
-> `8 passed`; Ruff e `git diff --check` -> PASS.

NÃO VERIFICADO: extração em worker isolado, reserva de quota por entrada,
lease/fencing token, publicação de inventário, antivírus, S3/MinIO real,
reconciliação de órfãos, benchmark de ZIP grande e revisão independente. Esta
fatia é uma barreira de admissão, não uma declaração de ZIP processado.

## F2-06 — job ZIP com lease, fencing e quota de saída

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(migration, contrato do serviço e teste de integração executados no PostgreSQL
real do GitHub Actions; o PostgreSQL local continua indisponível porque
`DZ23_TEST_DATABASE_URL` não está configurada).

EVIDENCE: migration `010_f2_06_zip_jobs.up.sql` cria `f205_zip_jobs` com RLS,
lease, contador de tentativas e `fencing_token`; amplia a quota com reservas de
bytes/arquivos extraídos. `zip_jobs.py` implementa enqueue idempotente, claim
com `FOR UPDATE SKIP LOCKED`, reserva atômica, conclusão e falha protegidas pelo
token vigente.

EVIDENCE: a integração `test_zip_job_fencing_rejects_stale_worker_and_releases_reservation`
cobre worker antigo, token novo, rejeição do token vencido e liberação da quota.
Ruff, compileall, `git diff --check` e testes unitários de ZIP -> PASS. O
Backend gates `50441698644` e `50441705028` concluíram `success`, incluindo
PostgreSQL RLS integration tests.

NÃO VERIFICADO localmente: execução da integração PostgreSQL (`7 skipped` por
ausência de `DZ23_TEST_DATABASE_URL`). Ainda não há worker físico de extração,
sandbox, antivírus, retry/backoff, inventário de páginas ou S3/MinIO real.

## F2-07 — worker local de extração ZIP e manifesto

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(extração local, staging tenant-scoped, manifesto e fencing executados no CI).

EVIDENCE: migration `011_f2_07_zip_extraction.up.sql` cria o manifesto
`f206_zip_entries` com RLS e FK composta por tenant/job. `zip_extractor.py`
reinspeciona o arquivo, reserva quota, extrai em staging, publica o diretório e
insere as entradas somente antes de concluir o job. A integração
`test_zip_worker_extracts_to_tenant_staging_and_publishes_manifest` verificou
duas entradas, estado `completed` e manifesto persistido.

EVIDENCE: Backend gates `50442584646` e Frontend gates `50442584745` no commit
`0825216` -> `success`, incluindo PostgreSQL RLS integration tests, E2E tenant
A/B, Web, Mobile e Desktop.

NÃO VERIFICADO: S3/MinIO, sandbox de processo, antivírus, OCR, inventário de
páginas, retry/backoff, fila justa, deduplicação por empresa e benchmark de
capacidade. A extração local não é evidência de prontidão de produção para
objetos remotos ou conteúdo malicioso.

## F2-08 — inventário determinístico de páginas

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(job tenant-scoped, parser local de PDF/imagem e publicação de páginas pendentes
executados no CI).

EVIDENCE: dependência `pypdf==7.4.1` fixada no `pyproject.toml` e `uv.lock`.
Migration `012_f2_08_page_inventory_jobs.up.sql` cria jobs com RLS, lease e
fencing token. `page_inventory.py` conta páginas de PDF, trata imagem suportada
como uma página, cria `f201_document_pages` idempotentemente em `pendente` e
marca o documento como `enumerado` somente após a persistência.

EVIDENCE: o teste
`test_page_inventory_enumerates_pdf_without_marking_pages_ready` gerou um PDF
de duas páginas, executou o job contra PostgreSQL real e verificou duas linhas
`pendente` e job `completed`. Backend gates `50443441425`/`50443444940` e
Frontend gates `50443441539`/`50443444949` -> `success` no commit `70f52e3`.

NÃO VERIFICADO: OCR, texto por página, confiança/coordenadas, parser de TIFF
multi-página, S3/MinIO, sandbox, antivírus, fila justa e benchmark de autos
grandes. Enumeração concluída não equivale a página processada.

## F2-09 — processamento seletivo e bloqueio explícito de OCR

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(seleção de camada de texto, jobs tenant-scoped e bloqueio seguro de OCR sem
engine foram executados no CI).

EVIDENCE: migration `013_f2_09_selective_page_processing.up.sql` adiciona
metadados de texto/confiança e `f208_page_processing_jobs` com RLS, lease e
fencing token. `page_processing.py` usa a camada de texto do PDF quando há pelo
menos 20 caracteres normalizados; caso contrário, deixa a página `pendente` e
marca o job como `blocked_ocr`.

EVIDENCE: `test_selective_processing_blocks_ocr_without_marking_page_ready`
executou PDF sem camada de texto contra PostgreSQL real, verificando página
`pendente` e job `blocked_ocr`. Backend gates `50444354808` e Frontend gates
`50444354778` no commit `3fdfb77` -> `success`.

NÃO VERIFICADO: engine OCR, texto OCR, confiança/coordenadas OCR, TIFF
multipágina, S3/MinIO, sandbox, antivírus, fila justa e benchmark. A barreira
`blocked_ocr` é deliberada e não equivale a OCR disponível.

## F2-10 — adapter OCR local e resultado estruturado

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `80%`
(contrato, parser TSV, limites de execução e estados de confiança verificados;
execução do binário OCR ainda depende de infraestrutura externa/configuração).

EVIDENCE: `ocr.py` implementa `TesseractOcrEngine` sem shell, com caminho
absoluto, timeout, limite de saída, ambiente mínimo e parser de TSV para texto,
confiança e caixas. `page_processing.py` integra o adapter: baixa confiança
vira `ilegivel`, confiança suficiente vira `pronta`, e ausência de engine vira
`blocked_ocr` sem alterar a página para pronta. Configuração do servidor inclui
`DZ23_OCR_TESSERACT_BINARY`, timeout, limite de saída e limiar.

EVIDENCE: `test_ocr.py`, `test_page_processing.py` e `test_zip_safety.py` ->
`10 passed`; Ruff, compileall e `git diff --check` -> PASS.

NÃO VERIFICADO: Tesseract real no ambiente, renderização OCR de PDF, corpus
rotulado, calibração de confiança, OCR em TIFF multipágina, sandbox,
antivírus, S3/MinIO e benchmark de capacidade. Não há declaração de OCR
operacional até o binário e o corpus serem homologados.

## F2-11 — renderização controlada de página PDF para OCR

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `80%`
(renderer local, orçamento de pixels, limpeza por contexto temporário e
integração no caminho OCR foram verificados; OCR real ainda depende de
Tesseract e corpus homologado).

EVIDENCE: `pdf_render.py` usa `pypdfium2` e Pillow para renderizar somente a
página solicitada em PNG. DPI, número de página, existência do arquivo e
orçamento máximo de pixels são validados antes da renderização. O processamento
PDF cria staging temporário e passa a imagem ao `TesseractOcrEngine`; o caminho
de imagem continua direto. Configuração inclui
`DZ23_PDF_RENDER_DPI` e `DZ23_PDF_RENDER_MAX_PIXELS`.

EVIDENCE: `test_pdf_render.py` verificou PNG e dimensões esperadas e rejeição
por orçamento de pixels; Ruff, pytest direcionado, compileall e
`git diff --check` -> PASS local.

EVIDENCE: Backend gate `50445809942` e Frontend gate `50445809924` no commit
`5e0b07e` -> `success`. Os gates incluíram lint/format, testes unitários e
contratuais, integração PostgreSQL/RLS, E2E autenticado tenant A/B, web,
mobile, desktop, acessibilidade e Lighthouse conforme os workflows.

NÃO VERIFICADO: execução do Tesseract no runner, idiomas OCR, corpus jurídico
rotulado, calibração de confiança, PDFs adversariais, TIFF multipágina,
S3/MinIO, sandbox, antivírus e benchmark. A fatia não declara OCR operacional
sem essas verificações.

## FE-14-13 — FinOps sem consultas legadas ou medição fictícia

STATUS: `🌗 self-verified / CI_VERIFIED`; progresso verificado da fatia: `100%`
no escopo de integridade da superfície de relatórios.

EVIDENCE: `FinOpsDashboard.tsx` não importa mais Supabase, React Query ou
Recharts e exibe indisponibilidade explícita até haver contrato FastAPI
tenant-scoped. `report-service.ts` não executa consultas legadas e bloqueia
leitura/exportação sem arquivo validado. `tests/fe14-finops-integrity.test.ts`
-> 2 testes; suíte web -> 38 arquivos/122 testes; typecheck, ESLint focalizado,
Prettier, build e `git diff --check` -> PASS local.

EVIDENCE: commit `68c90e6`; Frontend gates `50450630749` e Backend gates
`50450630759` -> `success`, incluindo Web, E2E tenant A/B, Mobile, Desktop e
Lighthouse.

REVISÃO: auto-revisão adversarial local e reteste após falha inicial de
expectativa textual do teste existente. Revisão externa independente não foi
executada nesta fatia.

NÃO VERIFICADO: contrato FastAPI de FinOps, autorização real, conciliação de
fatura, E2E específico da rota, homologação visual/assistiva e atendimento do
RQ-12. O bloco não equivale a `PRONTO_PARA_PILOTO`.

## FE-16-06 — ficha do caso sem ações fictícias

STATUS: `🌗 self-verified / CI_VERIFIED`; progresso verificado da fatia: `100%`
no escopo de integridade dos controles sem contrato verificável.

EVIDENCE: ações de partes, gerenciamento de partes, criação de prazos e ações
de honorários foram desabilitadas com títulos e nomes acessíveis explícitos;
`tests/fe16-process-actions-integrity.test.ts` +
`tests/fe16-process-details-integrity.test.ts` -> 2 arquivos/4 testes; suíte
web -> 39 arquivos/124 testes; typecheck, ESLint focalizado, Prettier, build e
`git diff --check` -> PASS local.

EVIDENCE: commit `cefc648`; Frontend gates `50452274232` e Backend gates
`50452274191` -> `success`; Web `155672891618`, E2E `155672891610`, Mobile
`155672891650` e Desktop `155672891308` -> `success`.

REVISÃO: auto-revisão adversarial local; revisão independente externa não foi
executada nesta fatia.

NÃO VERIFICADO: contratos FastAPI e autorização server-side para partes,
prazos, honorários, tarefas e anotações; E2E específico da ficha e homologação
visual/assistiva. O bloco não equivale a `FRONTEND_10_DE_10`.

## FE-16-07 — ficha sem dados fictícios de valor ou cliente

STATUS: `🌗 self-verified / CI_VERIFIED`; progresso verificado da fatia: `100%`
no escopo de impedir fallback monetário enganoso e navegação para cliente sem
identificador verificável.

EVIDENCE: valor nulo/ausente exibe `Não informado`; zero explícito permanece
zero; o link do cliente só existe com `client_id` e nome, e ausência mostra
`Não vinculado`. `tests/fe16-07-process-data-integrity.test.ts` + regressão
focalizada -> 3 arquivos/6 testes; suíte web -> 40 arquivos/126 testes;
typecheck, ESLint, Prettier, build e `git diff --check` -> PASS local.

EVIDENCE: commit `97acfdd`; Frontend gate `50453923819` e Backend gate
`50453923862` -> `success`; gates de PR `50453927727` e `50453927680` ->
`success`.

REVISÃO: auto-revisão adversarial local; a capacidade de novos subagentes estava
no limite da sessão e revisão independente externa não foi executada nesta
fatia.

NÃO VERIFICADO: contratos FastAPI e autorização server-side do domínio, E2E
específico da ficha e homologação visual/assistiva. O bloco não equivale a
`FRONTEND_10_DE_10`.

## FE-17-05 — Central Documental fail-closed e sem Storage legado

STATUS: `🌗 LOCAL_VERIFIED`; progresso verificado da fatia: `100%` no escopo
frontend de impedir leitura, download e ações documentais sem contrato operacional
tenant-scoped verificável.

EVIDENCE: `useDataRoom.ts` não consulta Supabase nem grava logs/compartilhamentos;
`document-service.ts` não consulta tabelas, Storage, `auth` ou deriva
`company_id`; `DataRoomBrowser.tsx` bloqueia visualização, download,
compartilhamento, histórico e revogação; `DocumentsListPage.tsx` bloqueia
download, OCR e versões e diferencia erro de indisponibilidade do estado vazio.

EVIDENCE: `tests/fe17-05-central-documental.test.ts` +
`tests/fe17-document-actions-integrity.test.ts` -> 2 arquivos / 7 testes PASS;
suíte web -> 41 arquivos / 131 testes PASS; typecheck, ESLint focalizado,
Prettier, build de produção e `git diff --check` -> PASS local.

REVISÃO: revisão adversarial independente antes da implementação confirmou os
achados FE17-05-01 a FE17-05-12; novo agente independente pós-correção ainda
não foi executado nesta fatia.

NÃO VERIFICADO: contrato FastAPI genérico de documentos/Data Room, autorização
server-side, E2E autenticado tenant A/B da Central, homologação visual/assistiva
e revisão independente pós-correção. O bloco não equivale a
`FRONTEND_10_DE_10` ou `PRONTO_PARA_PILOTO`.

## FE-14-14 — rota Google Workspace sem contrato OAuth

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de remover a consulta Supabase sem efeito e a duplicidade visual da rota.

EVIDENCE: rota sem importação Supabase, `beforeLoad` ou banner duplicado; central
mantém ações de conexão e abas dependentes desabilitadas e declara que tokens não
são simulados. `tests/fe14-14-google-workspace.test.ts` -> 3 testes estruturais;
verificação estática e `git diff --check` PASS. Execução local completa não foi
verificada porque o `pnpm exec` tentou buscar `@dz23/contracts` do registry
público e recebeu 404.

EVIDENCE: SHA `d0ff03c`; Frontend `50458193697` e Backend `50458193559` ->
`success`, incluindo Web, Mobile, Desktop e E2E autenticado.

REVISÃO: auditoria independente apontou que autenticação/tenant, escopos mínimos,
estado do conector, hierarquia de headings e responsividade ainda exigem contrato
ou homologação específica. Esses pontos permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: selecionar a próxima superfície legada pelo inventário, sem ativar
OAuth antes do contrato FastAPI tenant-scoped.

## FE-15-07 — Central WhatsApp fail-closed sem contrato operacional

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir consulta Supabase, derivação de `company_id` e ações fictícias.

EVIDENCE: rota e serviço sem Supabase/`company_id`; Central substituída por estado
explícito de indisponibilidade; envio, histórico, instâncias, templates,
configuração e automações não são apresentados como operacionais; hook sem toast
de sucesso e serviço com `WhatsAppUnavailableError`. Teste estrutural 4/4 e
`git diff --check` PASS; execução local completa não verificada por 404 de
`@dz23/contracts` no registry público.

EVIDENCE: SHA `6879ce8`; Frontend `50459466351` e Backend `50459461788` ->
`success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado.

REVISÃO: duas auditorias independentes confirmaram os riscos da superfície
legada. Contrato FastAPI/MCP, autorização server-side, idempotência, confirmação
do provedor e homologação visual/assistiva permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: continuar pelo inventário de integrações/Finanças/OCR, mantendo
qualquer conector sem contrato em estado fail-closed.

## FE-13-08 — OCR fail-closed sem contrato operacional

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir consultas, mutações e confirmações fictícias de OCR.

EVIDENCE: rota e serviço sem Supabase; nenhum fluxo deriva tenant no cliente. OCR
widget substituído por estado explícito de indisponibilidade; extrações,
confiança, sugestões, validação, cadastro e processamento não são exibidos como
dados reais. Serviço lança `OCRUnavailableError`; hooks sem toast de sucesso,
retry automático ou refetch em foco. Teste estrutural 4/4 e `git diff --check`
PASS; execução local completa não verificada por 404 de `@dz23/contracts` no
registry público.

EVIDENCE: SHA `ee664df`; Frontend `50460612090` e Backend `50460612072` ->
`success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado.

REVISÃO: inspeção adversarial confirmou Supabase direto, `company_id`, toasts de
sucesso, cadastro automático fictício e estados vazios ambíguos. Contrato OCR,
autorização server-side, workers, validação de saída, custo e homologação visual
permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: auditar Finanças e rotas de configurações legadas, mantendo os
fluxos sem contrato em estado fail-closed.

## FE-14-15 — Financeiro operacional fail-closed sem contrato tenant-scoped

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir leitura, mutação, exportação e confirmação financeira fictícias.

EVIDENCE: rota, serviço e hooks sem Supabase ou derivação de `company_id`; queries
desabilitadas; mutações fail-closed com `FinanceUnavailableError`; dashboard e
diálogo declaram indisponibilidade sem saldo, transação, exportação ou pagamento
simulado. Teste estrutural 3/3 e `git diff --check` PASS; execução local completa
não verificada por 404 de `@dz23/contracts` no registry público.

EVIDENCE: SHA `a927314`; Frontend `50461593707` e Backend `50461593811` ->
`success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado.

REVISÃO: inventário adversarial confirmou Supabase direto, tenant client-side,
toasts de sucesso e controles sem contrato. Planos/checkout não foram incluídos
nesta fatia. Contrato financeiro tenant-scoped, autorização server-side,
integridade transacional, idempotência, auditoria, exportação validada e
homologação visual permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: auditar planos/checkout e configurações legadas como fatias
separadas, mantendo efeitos financeiros sem contrato em estado fail-closed.

## FE-14-16 — Planos, assinatura e checkout fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir catálogo, status, checkout e confirmação financeira fictícios.

EVIDENCE: `PricingPage`, rota de planos e `billingService` sem Supabase,
`company_id`, preços, benefícios ou redirecionamento; serviço com
`BillingUnavailableError`. `minha-empresa` sem `subscription_usage_stats` e sem
“Assinatura Verificada”; health check sem `core_subscription_plans`; Configurações
alinhada ao estado indisponível. Teste focalizado 4/4, suíte Web 46 arquivos /
149 testes, typecheck, lint, build, E2E autenticado, Mobile, Desktop e Lighthouse
PASS no SHA `ae9b2a8`.

EVIDENCE: Frontend `50463153148` e Backend `50463153146` -> `success`.

## FE-14-17 — Projuris fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir credenciais e ações Projuris fictícias.

EVIDENCE: `ProjurisIntegration.tsx` e a rota não usam Supabase ou `company_id`,
não solicitam credenciais e não exibem salvar, sincronizar, escopos ou histórico.
`git diff --check` -> PASS; teste estrutural `tests/fe14-17-projuris-integrity.test.ts`
adicionado. Execução local ficou NOT_VERIFIED pela dependência privada ausente no
registry público.

EVIDENCE: commits `2734e2c` e `6267c5a` publicados na branch
`fatia/f1-01-api-foundation`; Frontend gate #242 e Backend gate #207 no commit
`6267c5a` -> `success`, incluindo Web, E2E autenticado, Mobile, Desktop e
Lighthouse.

NÃO VERIFICADO: contrato FastAPI/MCP Projuris, autorização server-side, credenciais
seguras, sincronização idempotente, reconciliação, E2E por papel/tenant e
homologação visual/assistiva.

PRÓXIMO PASSO: seguir para a próxima superfície do inventário, mantendo a
integração Projuris bloqueada até existir contrato backend autorizado.

REVISÃO: auditorias independentes confirmaram a superfície fail-closed e
identificaram bloqueadores da Edge Function Stripe para qualquer ativação futura:
autorização específica de billing, allowlist de origem, idempotência, catálogo
server-side, confirmação por webhook e CORS. Não há checkout funcional homologado.

NÃO VERIFICADO: contrato FastAPI/MCP de billing, autorização server-side,
catálogo/preço oficial, idempotência, confirmação de pagamento, estados de
assinatura, testes negativos A/B, integração Stripe real e homologação visual.

PRÓXIMO PASSO: seguir para a próxima superfície frontend do inventário; não
reativar planos ou checkout antes de todos os requisitos backend de cobrança.

## FE-14-18 — componentes e serviços Google fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir ações, consultas, mutações e escopos OAuth fictícios.

EVIDENCE: componentes Google Calendar, Contacts, Drive e Gmail renderizam
indisponibilidade explícita; serviços não usam Supabase, `company_id`, consultas
ou mutações e falham com erro de domínio. A central não exibe escopos OAuth
hardcoded e mantém heading/status acessíveis. Teste estrutural
`tests/fe14-18-google-components-integrity.test.ts` adicionado e
`git diff --check` -> PASS; suíte local completa ficou NOT_VERIFIED por 404 da
dependência privada `@dz23/contracts` no registry público.

EVIDENCE: SHA `100c87b`; Frontend gate #248 (`50465896424`) e Backend gate #213
(`50465899025`) -> `success`; gate de PR Frontend #249 -> `success`.

REVISÃO: Avicenna auditou componentes, Godel auditou serviços/consumidores e
Tesla auditou testes/contratos antes da implementação. Não foi inventado
endpoint, token, escopo aprovado ou autorização.

NÃO VERIFICADO: contrato FastAPI/MCP OAuth tenant-scoped, menor privilégio,
autorização server-side, máquina de estados, E2E por papel/tenant e homologação
visual/assistiva. Código legado fora da superfície fechada permanece pendente.

PRÓXIMO PASSO: auditar Configurações Master e Diagnóstico como fatia separada,
mantendo qualquer operação sem contrato backend em estado fail-closed.

## FE-14-19 — Configurações Master e Diagnóstico fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir acesso administrativo não autorizado, estados operacionais
fictícios e leitura direta de logs sensíveis sem contrato backend.

EVIDENCE: `/configuracoes/master` exige `master.view` e só mostra
indisponibilidade explícita; `/configuracoes/diagnostico` exige
`settings.diagnostic` e não consulta Supabase, `auth_event_logs`, metadata, URLs,
identificadores ou polling. A mensagem MCP da configuração raiz foi alinhada à
Central MCP existente. Teste estrutural
`tests/fe14-19-master-diagnostic-integrity.test.ts` adicionado; `git diff --check`
-> PASS. No CI, typecheck, testes, lint, build, E2E autenticado MCP, Mobile,
Desktop e Lighthouse -> PASS.

EVIDENCE: SHA final `8a01adf`; Frontend gate #256
(`50467819347`) e Backend gate #221 (`50467819322`) -> `success`; gates de PR
Frontend #257 (`50467822672`) e Backend #222 (`50467822666`) -> `success`.

REVISÃO: Hegel auditou Master e Diagnóstico, Volta auditou segurança e
privacidade do Diagnóstico e Locke auditou contratos, MCP e lacunas de testes.
Não foi criado endpoint administrativo fictício.

NÃO VERIFICADO: contratos FastAPI/MCP de Core Engine, Vault, Sign, Workflow e
Diagnóstico; autorização server-side real, DTO redigido, isolamento tenant,
testes negativos por papel/tenant, E2E específico e homologação visual/assistiva.

PRÓXIMO PASSO: seguir para a próxima superfície do inventário mantendo
operações administrativas sem contrato em estado fail-closed.

## FE-14-20A — Conta, empresa e convites fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir operações legadas de empresa, perfil e convite sem contrato
oficial.

EVIDENCE: `/minha-empresa` e `/perfil` não consultam nem alteram Supabase, não
derivam ou exibem `company_id`, não publicam avatar e exigem `settings.view`.
Registro com token não consulta `user_invites` nem aceita convite no navegador;
informa indisponibilidade até existir consumo transacional pelo serviço autorizado.
`tests/fe14-20-account-integrity.test.ts` -> 3 testes focados PASS no CI;
`git diff --check` e Prettier -> PASS; teste local -> `NOT_VERIFIED` por ausência
local de `vitest`.

EVIDENCE: SHA final `a1b9e1c`; Frontend gate
`50470042226` e Backend gate `50470042233` -> `success`. Web, Desktop, Mobile,
E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Feynman auditou conta/empresa/convites; Archimedes auditou Sign Engine;
Aristotle auditou Workflow/Agenda. Nenhum endpoint novo foi inventado.

NÃO VERIFICADO: contrato FastAPI de `/me`, empresa, memberships, convites e
avatar privado; autorização server-side, DTOs mínimos, hash/consumo idempotente,
RLS, testes A/B, MFA e homologação visual/assistiva.

PRÓXIMO PASSO: definir com o proprietário se o próximo bloco será o contrato
backend de identidade/empresa/convites ou o fail-closed de Sign Engine/Workflow;
não reativar superfícies legadas sem contrato aprovado.

## FE-14-21 — Sign Engine fail-closed e entradas legadas bloqueadas

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir assinatura, atualização, cancelamento, consulta de provedor e
emissão de certificado sem contrato oficial.

EVIDENCE: `/assinaturas`, `SignatureManager`, hooks e providers não consultam
Supabase, não expõem signatários, e-mails, IDs, URLs, provedores ou status e não
executam mutações. `ContractsListPage` não cria `contract_signatures`, não envia
`company_id` e não usa e-mail sintético. `coreService`, `useCoreSign` e
`contractIAService` não chamam ZapSign. A Edge Function legada retorna `503`
`application/problem+json` sem aceitar `external_id` ou chamar o provedor.

EVIDENCE: `tests/fe14-21-signature-integrity.test.ts` -> 5 testes focados PASS;
`git diff --check` e Prettier -> PASS; teste local -> `NOT_VERIFIED` por ausência
local de dependências. SHA final `ee2c432`; Frontend gate `50471665066` e
Backend gate `50471665071` -> `success`. Web, Desktop, Mobile, E2E autenticado
MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Pauli auditou a superfície principal; Zeno auditou consumidores;
Ohm auditou contratos, permissões e MFA. Nenhum contrato de assinatura,
aprovação ou MFA foi inventado.

NÃO VERIFICADO: Sign Engine real tenant-scoped, DTOs versionados, hash canônico,
MFA, idempotência, reconciliação, máquina de estados, trilha append-only,
testes A/B e homologação visual/assistiva.

PRÓXIMO PASSO: auditar e fechar Workflow/Agenda ou iniciar a definição autorizada
do contrato backend de identidade e Sign Engine; não reativar ações legadas.

## FE-14-22 — Workflow e Agenda

EVIDENCE: `/workflow` e `/agenda` exigem `workflow.view`/`agenda.view`, não
consultam Supabase nem executam mutations, polling ou ações sem contrato. O teste
`tests/fe14-22-workflow-agenda-integrity.test.ts` tem 3 testes focados PASS no CI.
`git diff --check` e Prettier -> PASS; teste local -> `NOT_VERIFIED` por ausência
local de dependências. SHA final `400572e`; Frontend gate `50472536767` e
Backend gate `50472536755` -> `success`. Web, Desktop, Mobile, E2E autenticado
MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Wegener e Pasteur auditaram Workflow/Agenda e contratos; Ampere auditou
Agenda e confirmou ausência de contrato FastAPI/MCP suficiente. Nenhum contrato
foi inventado.

NÃO VERIFICADO: contratos tenant-scoped, autorização server-side, paginação,
estados, idempotência, realtime/polling autorizado, testes A/B, acessibilidade e
homologação visual/assistiva.

PRÓXIMO PASSO: auditar a superfície de aprovações/minutas e bloquear entradas
legadas sem contrato; manter Workflow/Agenda indisponíveis até contrato real.

## FE-14-23 — Minutas e Aprovações

EVIDENCE: `LegalDraftsPage`, usada por `/aprovacoes` e `/pecas-juridicas`, exige
`draft.view`, não consulta hooks, serviços, API ou Supabase e não oferece criação,
edição, decisão, revisão, manifesto ou exportação. O teste
`tests/fe14-23-legal-drafts-integrity.test.ts` tem 3 testes focados PASS no CI.
`git diff --check` -> PASS; teste local -> `NOT_VERIFIED` por ausência local de
dependências. SHA final `67cf7e2`; Frontend gate `50473557848` e Backend gate
`50473557884` -> `success`. Web, Desktop, Mobile, E2E autenticado MCP, typecheck,
testes, build e Lighthouse passaram.

REVISÃO: Bernoulli auditou aprovações; Godel the 2nd auditou LegalDrafts; Nietzsche
auditou contratos, API, MCP e testes. Não existem endpoints FastAPI/MCP reais para
minutas/aprovações no escopo pesquisado; nenhum contrato foi inventado.

NÃO VERIFICADO: DTOs, escopos server-side, MFA, alçada, hash canônico,
idempotência, trilha append-only, invalidação após edição, exportação autorizada,
testes A/B e homologação visual/assistiva. Contratos e IA Contratual continuam
como superfície legada adjacente a auditar.

PRÓXIMO PASSO: auditar e fechar a superfície adjacente de Contratos e IA
Contratual, preservando o bloqueio de Minutas/Aprovações até contrato real.

## FE-14-24 — Contratos

EVIDENCE: `/contratos`, `/contratos/novo` e `/contratos/:contractId` exigem
`contract.view`/`contract.create`, exibem indisponibilidade e não consultam hooks,
serviços, Supabase ou Storage. Nenhuma criação, edição, exclusão, download ou
assinatura é executada. O teste `tests/fe14-24-contracts-integrity.test.ts` tem 2
testes focados PASS no CI. `git diff --check` -> PASS; teste local ->
`NOT_VERIFIED` por ausência local de dependências. SHA final `e6566f9`; Frontend
gate `50474909280` e Backend gate `50474909291` -> `success`. Web, Desktop,
Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Hegel the 2nd auditou Contratos; Plato the 2nd auditou Sofia Contratual;
Franklin the 2nd auditou API, MCP e consumidores. Confirmaram ausência de contrato
FastAPI/MCP oficial e riscos legados, sem contrato inventado.

NÃO VERIFICADO: DTOs, Storage privado autorizado, escopos server-side, tenant,
idempotência, concorrência, auditoria, análise IA estruturada, limites de custo,
prompt injection, testes A/B e homologação visual/assistiva.

PRÓXIMO PASSO: fechar Sofia Contratual e seus consumidores indiretos (entrevista,
análise, geração de minuta e auditoria), preservando Contratos fail-closed.

## FE-14-25 — Sofia Contratual

EVIDENCE: `SofiaInterview` exige `ai.view`, exibe indisponibilidade e não usa
hooks de entrevista/geração, Supabase ou Edge Function. `ContractAgentTab` não
consulta análise, não exibe score/cláusulas e não executa ação de agente. O teste
`tests/fe14-25-sofia-integrity.test.ts` tem 2 testes focados PASS no CI.
`git diff --check` -> PASS; teste local -> `NOT_VERIFIED` por ausência local de
dependências. SHA final `b8bd572`; Frontend gate `50475777363` e Backend gate
`50475777447` -> `success`. Web, Desktop, Mobile, E2E autenticado MCP, typecheck,
testes, build e Lighthouse passaram.

REVISÃO: Plato the 2nd auditou Sofia; Hegel the 2nd e Franklin the 2nd haviam
confirmado os consumidores legados de Contratos/IA. Nenhum endpoint, ferramenta
MCP ou resultado de IA foi inventado.

NÃO VERIFICADO: contratos FastAPI/MCP, DTOs, escopos, tenant, validação
estruturada, prompt injection, redaction, custos/tokens, timeout, idempotência,
auditoria append-only, testes A/B e homologação visual/assistiva.

PRÓXIMO PASSO: auditar a Central MCP e garantir que ela exponha somente as
ferramentas realmente registradas pela API atual.

## FE-14-26 — Central MCP

EVIDENCE: a Central usa `/api/v1/mcp/overview` e `/api/v1/mcp/executar`, removeu
descrições e ferramentas planejadas hardcoded, e não exibe o comando não verificado
`python -m dz23_mcp`. O teste `tests/fe14-26-mcp-registry-integrity.test.ts`
passou no CI. SHA final `8228ecb`; Frontend gate `50477303347` e Backend gate
`50477303371` -> `success`. Web, Desktop, Mobile, E2E autenticado MCP,
typecheck, testes, build e Lighthouse passaram.

REVISÃO: Cicero the 2nd e Euclid the 2nd auditaram API e frontend; Meitner the
2nd realizou auditoria adversarial somente leitura. O registry atual foi
confirmado com duas ferramentas operacionais: `consultar_processo` e
`atualizar_processo`.

NÃO VERIFICADO: catálogo compartilhado de ferramentas planejadas ainda diverge
do registry operacional; `configured/tested` depende do contrato atual do
overview; adaptador externo, confirmação server-side de escrita, igualdade
registry/dispatch e homologação visual/assistiva permanecem pendentes.

PRÓXIMO PASSO: fechar a divergência do contrato compartilhado sem ampliar o
runtime, após mapear consumidores e definir o contrato operacional autorizado.

## FE-14-27 — Contrato compartilhado MCP

EVIDENCE: `MCP_READ_TOOLS` e `MCP_WRITE_TOOLS` foram reduzidos às duas
ferramentas registradas pela API; `McpToolNameSchema` tornou-se a fonte usada
por request, descriptor, formulário e resposta. `McpConnectionSchema` legado,
com `tenantId` e sem consumidor ativo, foi removido. A matriz negativa de
ferramentas planejadas está em `tests/shared-contracts.test.ts` e passou no CI.
SHA final `44cd104`; Frontend gate `50479015232` e Backend gate `50479015219`
-> `success`. Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes,
build e Lighthouse passaram.

REVISÃO: Wegener the 2nd auditou consumidores; Boole the 2nd auditou a
igualdade entre API e contratos; Raman the 2nd auditou UX e segurança. A
allowlist operacional foi confirmada como segura, sem consumidores legítimos
das ferramentas planejadas.

NÃO VERIFICADO: ainda não há teste estrutural backend que prove
`registry = schemas = dispatch`; o dispatch mantém condições duplicadas; a
semântica de `configured/tested`, confirmação server-side, `settings.view`,
rota `/e2e/mcp` em produção e WCAG permanecem pendentes.

PRÓXIMO PASSO: criar o gate backend de consistência do registry e eliminar o
fallback implícito do dispatch, sem ampliar o conjunto de ferramentas.

## FE-14-28 — Gate backend do registry MCP

EVIDENCE: `apps/api/src/dz23_api/mcp.py` passou a manter mapas explícitos de
definições, schemas e handlers. O executor valida os três mapas antes de
executar e não tem fallback `else` para encaminhamento de ferramenta. O teste
`apps/api/tests/test_mcp_registry_contract.py` verifica unicidade, igualdade
com `McpToolName`, presença de schema/handler, metadados e exposição por
escopo. Ruff e 17 testes backend locais passaram. SHA `96f88f7`; Backend gate
`50479987516` e Frontend gate `50479987552` -> `success`, incluindo RLS
PostgreSQL, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes,
build e Lighthouse passaram.

REVISÃO: Boole the 2nd definiu os gaps e critérios do contrato; a implementação
foi integrada pelo orquestrador e validada pelos gates independentes. Nenhuma
ferramenta nova foi criada e o conjunto operacional permaneceu limitado às
duas ferramentas reais.

NÃO VERIFICADO: o `Literal` de nomes ainda é uma declaração separada do
registry, a igualdade completa de payload entre `/ferramentas` e `/overview`
ainda não tem teste direto, e permanecem pendentes confirmação server-side,
MFA, permissão de overview, conexão externa e homologação WCAG.

PRÓXIMO PASSO: adicionar comparação de contrato entre os endpoints MCP e
endurecer os estados/linguagem da Central sem afirmar conexão ou aprovação não
comprovadas.

## FE-14-29 — Igualdade dos endpoints do registry MCP

EVIDENCE: `apps/api/tests/integration/test_cases_api.py` compara o payload
completo de `GET /api/v1/mcp/ferramentas` com `GET /api/v1/mcp/overview.tools`
para a mesma identidade `user-a`, tenant A e três combinações de escopo:
leitura, escrita e leitura+escrita. Ruff passou; sem banco local a suíte fica
`SKIP`, mas o PostgreSQL real do CI executou o teste. SHA `c95c3ba`; Backend
gate `50480718473` e Frontend gate `50480718464` -> `success`, incluindo RLS,
E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e
Lighthouse.

REVISÃO: Banach the 2nd confirmou a fixture, autenticação sintética,
membership, escopos e comparação integral. McClintock the 2nd identificou
linguagem incompatível na Central para a próxima fatia.

NÃO VERIFICADO: a interface ainda contém linguagem que pode sugerir aprovação
humana deliberativa, OAuth exclusivo ou conexão externa testada. Confirmação
server-side/MFA, autorização específica do overview e WCAG permanecem
pendentes.

PRÓXIMO PASSO: corrigir a linguagem e os estados da Central MCP para descrever
somente o que a API atual comprova, sem ampliar o contrato.

## FE-14-30 — Central MCP sem claims não comprovadas

EVIDENCE: a Central passou a exibir somente linguagem compatível com o overview e o registry MCP autenticados. O teste `apps/web/tests/fe14-30-mcp-copy-integrity.test.ts` rejeita textos de conexão externa, OAuth exclusivo, operação geral e aprovação humana não comprovados. SHA `6cc64ba`; Frontend gate `50482105432` e Backend gate `50482105447` -> `success`, com 179 testes frontend PASS no CI.

REVISÃO: McClintock the 2nd e Banach the 2nd forneceram os achados adversariais; as duas primeiras falhas foram reproduzidas como fragilidade de matcher perante quebra de linha e corrigidas sem alteração de contrato.

NÃO VERIFICADO: Vitest local não iniciou por instalação sem `apps/web/node_modules/vitest`; CI executou a suíte completa. Confirmação server-side/MFA, permissão de overview, conector externo e WCAG permanecem pendentes.

PRÓXIMO PASSO: avançar para a próxima lacuna somente após definir contrato autorizado; estado textual não é prova de integração externa.

## FE-14-31 — Autorização explícita da Central MCP e matriz negativa

EVIDENCE: `ROLE_SCOPES` agora contém `mcp:read` para `admin_empresa` e
`advogado`, e `McpRegistryContext` exige esse escopo em overview, catálogo e
execução. A API rejeita token sem `mcp:read`, `leitor_cliente`, ferramenta
desconhecida (`400`) e atualização com patch vazio (`422`) antes de persistir
resultado. A rota de produto diferencia sessão, erro de autorização e ausência
de permissão; o harness E2E continua fechado sem `VITE_E2E_AUTHENTICATED=1`.
SHA final `2f7bd0b`; Backend gate `50484771473` e Frontend gate `50484771389`
-> `success`, incluindo PostgreSQL/RLS, E2E MCP A/B, Web, Desktop, Mobile,
typecheck, testes, build e Lighthouse.

REVISÃO: Lovelace the 2nd encontrou a falha de autorização server-side e o
patch vazio; Feynman the 2nd auditou a fronteira frontend/backend; Curie the
2nd definiu negativos de registry, escopo e rota. Duas falhas de CI foram
reproduzidas: status real `400` para ferramenta desconhecida e incompatibilidade
do gate de sessão com o harness sintético. Ambas foram corrigidas e retestadas.

NÃO VERIFICADO: integração PostgreSQL local foi `SKIP` sem
`DZ23_TEST_DATABASE_URL`; dependências web locais não permitem typecheck/Vitest.
O CI executou os gates reais. MFA/aprovação, política de alçada, conector
externo, rota de produto com identidade FastAPI real e WCAG independente ainda
não estão comprovados.

PRÓXIMO PASSO: fechar a decisão de MFA/alçada para escrita de campos de caso ou
seguir para a próxima superfície do inventário, preservando `mcp:read` como
autorização server-side independente da UI.

## FE-14-32 — Nomes do registry MCP tipados estaticamente

EVIDENCE: `McpToolName` deixou de usar `Literal[*TOOL_NAMES]`, que falhava no
`mypy`, e passou a usar valores estáticos com constantes `Final`. `McpTool.name`,
`TOOL_DEFINITIONS`, `TOOL_INPUT_SCHEMAS` e `TOOL_HANDLERS` agora carregam o
contrato tipado. Mypy do módulo, Ruff, formatação e 17 testes backend focados ->
PASS. SHA final `f2ea13d`; Backend gate `50486226566` e Frontend gate
`50486226560` -> `success`, incluindo os gates de CI do repositório.

REVISÃO: auditorias independentes reproduziram a incompatibilidade de análise
estática e confirmaram que o runtime Pydantic/OpenAPI permanecia correto. A
correção foi limitada à tipagem e às referências dos nomes, sem ampliar
autorização ou capacidade operacional.

NÃO VERIFICADO: este bloco não cria fonte única cross-language; o frontend ainda
mantém seu contrato TypeScript independente. MFA/alçada, conector externo,
identidade FastAPI real na rota de produto e WCAG independente permanecem
pendentes.

PRÓXIMO PASSO: decidir e implementar, em fatia própria, um gate ou manifesto
versionado de compatibilidade entre registry Python e contrato TypeScript antes
de adicionar novas ferramentas MCP.

## FE-14-33 — Gate cross-language do registry MCP

EVIDENCE: o `TOOL_REGISTRY` Python agora gera deterministicamente as allowlists
e metadados básicos em `apps/web/src/contracts/mcp-registry.generated.ts`.
`McpToolSchema` consome os metadados gerados para validar categoria, escopo
obrigatório e tenant scope. O Backend gate regenera o arquivo em temporário e
executa `cmp`, falhando quando o artefato rastreado está desatualizado. Backend
local: Ruff e 19 testes PASS. Frontend local: typecheck, 11 testes focados e
Prettier PASS. SHA final `956a3b1`; Backend gate `50487964036` e Frontend gate
`50487964035` -> `success`, incluindo E2E MCP A/B, E2E público, axe, Lighthouse,
Web, Desktop e Mobile.

REVISÃO: Hilbert the 2nd apontou que o gate textual isolado seria incompleto;
Jason the 2nd auditou fail-closed, tenant e escopos; Beauvoir the 2nd avaliou o
workflow. O gate passou a verificar o caminho CLI em checkout, e o frontend
passou a consumir efetivamente os metadados gerados.

NÃO VERIFICADO: o artefato ainda não representa schemas completos de request e
response, limites detalhados ou política de MFA/alçada. A escrita MCP continua
dependendo das autorizações server-side existentes; a checkbox da UI não é
prova de aprovação. Conector externo, identidade FastAPI real na rota de
produto e WCAG independente permanecem pendentes.

PRÓXIMO PASSO: em fatia própria, decidir se schemas de entrada/saída devem ser
incluídos no manifesto ou se serão protegidos por contratos versionados
separados, sem declarar equivalência além do que o gate comprova.

## FE-14-34 — Invariantes completas do descriptor MCP

EVIDENCE: `McpTool` passou a ser a fonte dos defaults operacionais do descriptor
e `tools_for_scopes` não repete mais modo, fronteira, versão, limites,
idempotência ou logging de hashes. O manifesto TypeScript gerado inclui
descrição, `requiredScope`, `write`, `requiresHumanApproval`, `tenantScoped`,
modo, fronteira, versão, limites, idempotência e hashes. `McpToolSchema` exige
os metadados publicados e compara cada campo com o manifesto. Mypy, Ruff,
formatação, 19 testes backend, typecheck frontend e 11 testes frontend focados
-> PASS. SHA final `f6d4d9b`; Backend gate `50489147459` e Frontend gate
`50489147440` -> `success`, incluindo os gates E2E, RLS, Lighthouse, Web,
Desktop e Mobile.

REVISÃO: as auditorias de arquitetura e segurança identificaram que o Zod
descartava metadados de segurança e que o backend repetia defaults fora do
registry. A implementação fechou essas duas divergências sem criar aprovação
humana fictícia ou ampliar autorização.

NÃO VERIFICADO: o manifesto ainda não representa schemas completos de entrada e
saída nem prova equivalência de todos os payloads `kind` do formulário com
Pydantic. MFA/alçada/aprovação server-side, conector externo, identidade
FastAPI real na rota de produto e WCAG independente permanecem pendentes.

PRÓXIMO PASSO: criar corpus sintético de request/response MCP e testar a
transformação do formulário TypeScript para os modelos Pydantic, sem dados reais
e sem declarar cobertura além dos casos incluídos no corpus.

## FE-14-35 — Corpus cross-language de request/response MCP

ESTADO: `LOCAL_VERIFIED / CI_VERIFIED`; progresso do bloco `100%` no escopo dos
casos sintéticos versionados em `packages/contracts/fixtures/mcp-contract-corpus.json`.

IMPLEMENTAÇÃO: o corpus cobre dois requests válidos, dois inválidos por tentativa
de injetar tenant e uma resposta válida com duas respostas inválidas. O frontend
valida a entrada com Zod, transforma `kind` em payload snake_case e rejeita os
casos inválidos; o backend valida os mesmos `apiInput` com Pydantic. A resposta
Pydantic exige hashes SHA-256 e `result.case`. O executor aplica `maxBytes` e
persiste a versão de schema do descriptor.

EVIDENCE: typecheck web, 12 testes frontend focados, Ruff check/format, 23 testes
backend focados, Prettier e `git diff --check` -> PASS. SHA `77f5053`; Backend
gate `50490725731` e Frontend gate `50490725725` -> `success`, incluindo RLS,
E2E autenticado MCP A/B, E2E público, axe, Lighthouse, Web, Desktop e Mobile.

REVISÃO: Socrates the 2nd e Dirac the 2nd fizeram auditoria adversarial. Foram
mantidas como riscos explícitos a divergência de política de `idempotencyKey`, a
semântica divergente de `title: null`, a ausência de teste independente de
`maxItems`, MFA/alçada/aprovação server-side, conector externo, identidade
FastAPI real na rota de produto e WCAG independente.

PRÓXIMO PASSO: decidir formalmente as políticas divergentes e ampliar o corpus
somente após essa decisão, sem tratar os casos sintéticos como integração
completa ou homologação global. O indicador global permanece `44%` provisório.

## FE-36-GOOGLE — Preparação profissional para Google OAuth e Workspace

ESTADO: `LOCAL_VERIFIED`; progresso do bloco `100%` no escopo frontend. O
funcionamento OAuth/Workspace permanece `BLOQUEADO_POR_BACKEND`.

IMPLEMENTAÇÃO: `apps/web/src/integrations/google/` centraliza contratos Zod,
cliente API e adaptadores para Login, Calendar, Gmail, Drive e Contacts. Os
estados `indisponivel`, `nao_conectado`, `conectando`, `conectado`,
`sincronizando`, `sincronizado`, `erro`, `token_expirado`, `revogado`,
`sem_permissao` e `sessao_expirada` têm rótulos explícitos. A tela de login usa
somente a URL de autorização devolvida pelo backend; o painel só exibe conta,
escopos, auditoria e sincronização após resposta validada.

EVIDENCE: typecheck, lint focalizado, build e suíte web completa (60 arquivos,
193 testes) -> PASS. Testes Google/CSV focados (16 testes) -> PASS. Scan dos
chunks Google nomeados não encontrou `client_secret`, `service_role`, tokens,
`localStorage` ou `sessionStorage`. `ACEITE.csv` agora é validado por teste com
sete colunas e estados permitidos.

NÃO VERIFICADO: API OAuth real, callback, escopos finais, revogação, sincronização,
MFA, E2E contra Google e publicação externa. Não há declaração de Google Login,
Calendar, Gmail, Drive ou Contacts funcionando.

PRÓXIMO PASSO: confirmar os contratos FastAPI com o dono/backend e executar uma
integração autorizada; até lá, manter a superfície fail-closed e não adicionar
credenciais ao frontend.

## Checkpoint frontend — F2-02 contrato multipart (implementação parcial)

- Objetivo: fechar o protocolo de sessão/partes/resume/cancel sem ativar a UI antes dos metadados e E2E.
- Alterações: contrato `dz23.multipart.v1`, migration 014, CORS, idempotência por payload, GET resume, DELETE cancel, estados fail-closed, cliente binário/presigned, AbortController, retry limitado e schemas Zod.
- Evidência: API contract/storage 20 PASS; frontend focal 23 PASS; typecheck, ESLint, Ruff, build e suíte web local verificados; suíte web completa 64 arquivos / 225 testes PASS; integração F2-02 PostgreSQL `12 skipped` por `DZ23_TEST_DATABASE_URL` ausente.
- Bloqueios: metadados de categoria/cliente/processo/descrição ainda não possuem contrato FastAPI tenant-scoped; hash server-side S3, ETag validada pelo provider, CORS do bucket, versionamento/object lock, MIME/magic bytes e E2E browser A/B permanecem pendentes. `UPLOAD_CONTRACT_AVAILABLE` continua `false`.
- CI final do SHA `370c1fc`: Frontend [50504234836](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234836), [50504228505](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228505); Backend [50504234759](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234759), [50504228551](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228551); todos `success`.

## Checkpoint frontend — FE-01 composição dos gates (local)

- Objetivo: fazer os scripts raiz verificarem Web, Mobile e Desktop sem declarar builds nativos ou lint global como concluídos.
- Alterações: `package.json` passou a compor build Web/Desktop, typecheck dos três apps, testes Web/Mobile/Desktop e E2E Web/Mobile; ADR-0001 e ACEITE.csv foram atualizados.
- Evidência: `npm run typecheck` PASS; `npm test` PASS (Web 225, Mobile 11, Desktop build + smoke); `npm run build` PASS (Web + Desktop).
- Pendências: lint global Web continua FAIL com 13.329 problemas herdados; Mobile nativo, E2E autenticado completo e Lighthouse ainda não foram homologados.
- CI do SHA `1f70a58`: Frontend [50507783046](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783046) e [50507778925](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778925); Backend [50507783041](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783041) e [50507778913](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778913), todos `success`.

## Checkpoint frontend — FE-01 inventário incremental de lint

- Objetivo: reduzir o ruído de formatação e remover tipagens explícitas inseguras sem declarar o gate global aprovado.
- Alterações: formatação canônica nos arquivos do frontend e tipagem incremental em contratos centrais, autenticação, integração Projuris, checklist e layout; o teste estático do Diagnóstico foi preservado após a formatação.
- Evidência: inventário `eslint . --format json` -> `131` erros e `7` avisos; antes desta fatia eram `10.201` problemas. `npm run typecheck` PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop smoke); `npm run build` PASS; `npm run test:e2e` PASS (Web 21 pass/21 skipped por ausência de autenticação e Mobile 11 pass); `git diff --check` PASS.
- Pendências: os 125 `no-explicit-any` restantes exigem tipagem por domínio em múltiplos módulos; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 tipagem incremental de domínios

- Objetivo: remover tipagens explícitas inseguras dos domínios de AI, workflow, OCR, CRM e marketplace sem alterar autorização ou inventar integração.
- Alterações: contratos de metadata passaram a `unknown`/`Json`; logger normaliza contexto serializável; workflow ganhou `WorkflowRunInput`; marketplace usa tipos de item/categoria e inserts compatíveis com o schema; entrevista e formulário CRM usam tipos de mensagem/campos; o artefato MCP gerado permanece excluído do lint e validado pelo gerador.
- Evidência: inventário `eslint . --format json` -> `89` erros e `7` avisos (`82` `no-explicit-any`); `npm --workspace apps/web run typecheck` PASS; lint focalizado dos arquivos da fatia PASS, exceto aviso preexistente de dependência do hook CRM registrado; CI do commit anterior `778f96c` Frontend e Backend `success`.
- Pendências: eliminar os 82 `no-explicit-any` restantes e os avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 telemetria e serviços AI

- Objetivo: fortalecer os contratos de telemetria e AI sem aceitar `any` explícito nem ampliar o escopo funcional.
- Alterações: metadata usa `Json`, inserts de auditoria/FinOps usam o schema tipado, contexto de Sofia e mensagens AI têm normalização de tipos, e erros de mutação usam `unknown` com mensagem segura.
- Evidência: inventário `eslint . --format json` -> `79` erros e `7` avisos (`72` `no-explicit-any`); typecheck Web PASS; lint focalizado PASS; CI do commit `843dfa3` Frontend e Backend `success`.
- Pendências: eliminar os 72 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 hooks e visualização de dados

- Objetivo: remover tipagens explícitas inseguras de hooks de contratos/CRM e componentes de gráficos.
- Alterações: erros de mutação usam `unknown` com mensagem segura; séries de receita, distribuição e produtividade têm contratos de dados explícitos.
- Evidência: inventário `eslint . --format json` -> `71` erros e `7` avisos (`64` `no-explicit-any`); typecheck Web PASS; lint focalizado PASS.
- Pendências: eliminar os 64 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 serviço de autenticação

- Objetivo: remover casts explícitos inseguros do serviço de autenticação sem alterar o contrato de sessão ou permissões.
- Alterações: role e permissões são extraídos com tipos estreitos, permissões ausentes são filtradas e o perfil é convertido via `unknown` para o contrato `UserProfile`.
- Evidência: typecheck Web PASS; lint focalizado `src/services/auth/auth-service.ts` PASS; inventário esperado após a remoção: `68` erros e `7` avisos (`61` `no-explicit-any`).
- Pendências: eliminar os 61 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 core, automações e QueryClient

- Objetivo: remover casts explícitos de serviços de infraestrutura e respeitar os tipos reais do Supabase.
- Alterações: `coreService` usa o schema de `documents`, automações usam `Json` e inserts tipados, e o QueryClient trata erros como `unknown`.
- Evidência: typecheck Web PASS; lint focalizado PASS; inventário esperado após a remoção: `59` erros e `7` avisos (`52` `no-explicit-any`).

## Checkpoint frontend — FE-01 serviços jurídicos, cofre, CRM e Projuris

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover escapes de tipagem em serviços de domínio sem alterar contratos de produto.
- Alterações: pesquisa jurídica, cofre documental, CRM, sincronização Projuris e ErrorBoundary passaram a usar `unknown`, `Json` e contratos do schema; upload preserva o contrato real de `documents` (`file_size`, sem campos inexistentes).
- Evidência: typecheck Web PASS; lint focalizado PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint executado via API -> `37` erros, `7` avisos e `31` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 E2E público e contrato de indisponibilidade

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: validar o comportamento renderizado do site público e manter integrações sem contrato em estado honesto.
- Alterações: Marketplace sem tabela tipada agora falha explicitamente com `IntegrationDisabledError`; diagnóstico mantém mensagem fail-closed; ajustes de lint e contratos não introduzem dados fictícios.
- Evidência: `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); `npm run test:e2e -- --project=chromium` PASS (21 públicos em Chromium/WebKit/mobile Chromium, 21 autenticados skipped sem credencial/API real); axe, teclado, SEO/robots e overflow público PASS; Mobile E2E estrutural 11/11 PASS.
- Limite: E2E autenticado permanece NOT_VERIFIED, não foi convertido em PASS por ausência de credencial e API autorizadas.
- Pendências: lint amplo ainda não PASS (Edge Functions e Tailwind legado); inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 Fast Refresh e contratos de componentes base

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: eliminar avisos da aplicação sem desativar regras de lint.
- Alterações: variantes de Button foram isoladas em módulo não-componente; exports de variantes/hooks internos foram separados ou removidos após busca de consumidores; `ClientFormDialog.resetForm` usa `useCallback` com dependência declarada.
- Evidência: `npm --workspace apps/web exec -- eslint src` PASS sem erros/avisos; `npm --workspace apps/web run typecheck` PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); `git diff --check` PASS.
- Limite: lint amplo ainda reporta 11 erros exclusivamente nas Edge Functions, fora do escopo frontend; não foram alteradas.

## Checkpoint frontend — FE-20 evidência visual pública e Lighthouse CI

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: obter evidência renderizada independente para a superfície pública.
- Evidência CI: run `50519818865`, job Web `155882432823` -> `21 passed` no E2E público em Chromium/WebKit/mobile Chromium; axe, teclado, SEO/robots e overflow passaram; Lighthouse executou sem falha e o artefato `public-frontend-evidence` (`17322617219`) foi publicado.
- Evidência visual local: screenshots `landing.png` gerados pelos testes em Chromium e mobile Chromium foram inspecionados; hierarquia do hero, CTA, grid de recursos, seções de disponibilidade/planos, footer, menu móvel e ausência de overflow são coerentes com o guia visual.
- Limite: esta inspeção cobre somente o site público; telas autenticadas, leitor de tela manual, ambiente publicado e comparação visual das nove telas do piloto permanecem NOT_VERIFIED.

## Checkpoint frontend — FE-01 contratos, telemetria e superfícies auxiliares

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: concluir a tipagem dos contratos internos sem inventar a tabela Marketplace ausente no schema gerado.
- Alterações: telemetria usa `Json` e sessão autenticada; criação de contrato resolve `company_id` pelo perfil autenticado; histórico jurídico e checklists usam contratos JSON/relacionais; cliente Supabase, agenda, automações, rota IA, health audit e assinaturas removeram escapes de tipo.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); `npm --workspace apps/web exec -- eslint .` -> `11` erros e `7` avisos no inventário amplo, sendo 10 em Edge Functions fora do escopo e 1 `require()` legado em `tailwind.config.ts`; `src` não possui erros; `git diff --check` PASS.
- ABSENCE: contrato tipado para `marketplace_templates` não existe em `apps/web/src/integrations/supabase/types.ts`; a busca foi feita por `marketplace_templates` no schema gerado. O escape permanece até o contrato de dados ser definido e gerado.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 CRM e núcleo imobiliário

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover casts arbitrários de rotas, endereço JSON e assinatura do núcleo sem ampliar o escopo do módulo imobiliário.
- Alterações: links CRM usam rota tipada com `params`; endereço do cliente é estreitado como objeto JSON; signatários usam `unknown[]`; módulo imobiliário reutiliza `Input` do design system e remove helpers locais sem tipagem.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `18` erros, `7` avisos e `12` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 hooks e janela de chat

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover `any` dos hooks de domínio e da renderização de mensagens sem aceitar erro ou payload arbitrário.
- Alterações: erros de mutação usam `unknown`; `ChatWindow` renderiza um contrato explícito de mensagem; mensagens vazias e campos opcionais são tratados de modo seguro.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `24` erros, `7` avisos e `18` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 chat e agenda

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover tipagem implícita dos hooks de chat e agenda sem aceitar payloads arbitrários.
- Alterações: attachments e payload de sala usam os tipos derivados do schema; autenticação do criador da sala falha explicitamente; erros de mutação usam `unknown` com mensagem segura.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `30` erros, `7` avisos e `24` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 serviço de contratos IA

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: tipar o serviço de seleção de cláusulas e geração de minuta sem alterar o fluxo de indisponibilidade do Sign Engine.
- Alterações: `updateInterviewData` usa `Json`; regras de seleção usam o tipo derivado do schema; variáveis coletadas são estreitadas como objeto JSON; cláusulas nulas são ignoradas com segurança.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `34` erros, `7` avisos e `28` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.
- Pendências: eliminar os 52 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## FE-20-10 — matriz visual autenticada em WebKit

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da
homologação WebKit local das telas autenticadas do piloto.

EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=webkit
apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"`
com API base, CORS allowlist e harness sintético explicitamente configurados ->
**3/3 PASS** em WebKit; cada teste percorreu as nove telas em um viewport,
com Axe sem violações, sem overflow, sem erros de runtime e screenshots.
Typecheck/ESLint do spec, Prettier e `git diff --check` -> PASS; cleanup do
seed -> exit code 0.

REVISÃO: auto-revisão da causa da falha inicial (preflight CORS e base da API
ausentes) e reteste na configuração final. Consenso externo foi tentado, mas
não é aprovação independente: as respostas foram não conclusivas (`#`), com
Gemini exigindo billing, DeepSeek sem conteúdo e Qwen em timeout/indisponível.

NÃO VERIFICADO: WebKit contra OIDC/MFA/Supabase remotos, leitor de tela,
mobile/Tauri nativos, Lighthouse, revisão visual independente e CI remoto.

## FE-20-11 — WebKit autenticado incorporado ao gate CI

STATUS: `🌗 IMPLEMENTED`; progresso da fatia: `100%` implementado, `0%`
verificado remotamente neste SHA.

EVIDENCE: `.github/workflows/frontend.yml` foi ajustado para instalar
`chromium firefox webkit` no job `authenticated-mcp-e2e` e executar os três
projetos Playwright. O teste WebKit equivalente já possui evidência local
`3/3 PASS` em FE-20-10, mas o novo workflow ainda precisa executar no GitHub.

NÃO VERIFICADO: workflow/status remoto do novo commit, OIDC/MFA/Supabase
remotos, leitor de tela, mobile/Tauri nativos, Lighthouse autenticado e revisão
visual independente.

## FE-20-12 — fronteira fail-closed da Central de Comunicação

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/ia`.

EVIDENCE: `apps/web/src/routes/ia/index.tsx` não monta `useChatRooms`,
`ChatWindow`, Supabase ou `company_id`; `SofiaPage.tsx` permanece somente
editorial e fail-closed. Testes estruturais `2/2 PASS`, typecheck, ESLint focal,
build e `git diff --check` passaram. A matriz visual autenticada Chromium foi
executada após preparar o seed sintético autorizado: `3/3 PASS` nos viewports
desktop, tablet e mobile, percorrendo 10 rotas, incluindo `/ia`, com axe,
overflow e runtime sem falhas. Cleanup do seed -> exit code `0`.

REVISÃO: auto-revisão de segurança da fronteira tenant/client-side e reteste
E2E. A consulta paralela a agentes retornou conteúdo inválido (`#`/`##`) e não
constitui revisão independente. O primeiro E2E foi bloqueado pelo schema ausente
no banco local (`f102_memberships`); após o setup autorizado do seed, o reteste
passou.

NÃO VERIFICADO: gateway FastAPI de Sofia/Chat real, pseudonimização,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-13 — fronteira fail-closed da pesquisa jurídica

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/jurisprudencia`.

EVIDENCE: `JurisprudencePage.tsx` não monta hooks, Supabase, Edge Function,
fallback textual ou `company_id`; os quatro módulos legados da pesquisa foram
removidos após `rg` confirmar que só eram consumidos pela própria página. Testes
focados `4/4 PASS` (incluindo a matriz CSV), typecheck, ESLint focal, Prettier,
build e `git diff --check` passaram. A matriz visual autenticada Chromium passou
`3/3` em desktop, tablet e mobile, percorrendo 11 rotas, incluindo
`/jurisprudencia`, com axe, overflow e runtime sem falhas. Suíte web completa:
`82 arquivos / 262 testes PASS`; cleanup do seed -> exit code `0`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: conector jurídico real, vigência temporal, validador de citações,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-14 — fronteira fail-closed do Marketplace

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/marketplace`.

EVIDENCE: `MarketplacePage.tsx` não monta catálogo legado, Supabase, hooks de
Marketplace, `company_id`, instalação ou publicação client-side. Os serviços e
hooks sem consumidores foram removidos após `rg` confirmar ausência de
referências. Testes focados `3/3 PASS`, typecheck, ESLint focal, Prettier e
build passaram. Suíte web completa: `83 arquivos / 263 testes PASS`. A matriz
visual autenticada Chromium passou `3/3` em desktop, tablet e mobile,
percorrendo 12 rotas, incluindo `/marketplace`, com axe, overflow e runtime sem
falhas; cleanup do seed foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: catálogo, instalação e publicação reais; contrato FastAPI
tenant-scoped; OIDC/MFA/Supabase remotos; leitor de tela; clientes nativos; CI
remoto e revisão visual independente.

## FE-20-15 — fronteira fail-closed da Biblioteca Jurídica

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/biblioteca-juridica`.

EVIDENCE: `KnowledgeBasePage.tsx` não monta consultas de documentos, Supabase,
Storage, Edge Function, upload ou estatísticas inventadas. Hooks, serviço, tipos
e diálogo sem consumidores foram removidos após busca no repositório. Teste
estrutural `1/1 PASS`, typecheck, ESLint focal, Prettier e build passaram. Suíte
web completa: `84 arquivos / 264 testes PASS`. A matriz visual autenticada
Chromium passou `3/3` em desktop, tablet e mobile, percorrendo 13 rotas,
incluindo `/biblioteca-juridica`, com axe, overflow e runtime sem falhas; cleanup
do seed foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: biblioteca, upload e indexação reais; contrato FastAPI
tenant-scoped; OIDC/MFA/Supabase remotos; leitor de tela; clientes nativos; CI
remoto e revisão visual independente.

## FE-20-16 — limpeza fail-closed da Agenda Jurídica

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/agenda`.

EVIDENCE: `AgendaPage.tsx` permanece protegido por `agenda.view`, não monta
consultas, eventos ou `EventFormDialog`; componentes, hook, tipos e serviço
Supabase legados sem consumidores foram removidos. Testes focados `4/4 PASS`,
typecheck, ESLint focal, Prettier, build, CSV de aceite e `git diff --check`
passaram. Suíte web completa: `85 arquivos / 265 testes PASS`. A matriz visual
autenticada Chromium passou `3/3` em desktop, tablet e mobile, percorrendo 14
rotas, incluindo `/agenda`, com axe, overflow e runtime sem falhas; cleanup do
seed foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, atualização
do teste legado FE-14-22 e reteste E2E local. Revisão independente externa não
executada nesta fatia.

NÃO VERIFICADO: Agenda operacional real, contrato FastAPI/MCP tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-17 — limpeza fail-closed de Workflow

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/workflow`.

EVIDENCE: `WorkflowPage.tsx` permanece protegido por `workflow.view`, não monta
consultas, hooks ou diálogos legados; serviço Supabase, hooks, componentes e
tipos sem consumidores foram removidos. Testes focados `4/4 PASS`, typecheck,
ESLint focal, Prettier, build, CSV de aceite e `git diff --check` passaram. Suíte
web completa: `86 arquivos / 266 testes PASS`. A matriz visual autenticada
Chromium passou `3/3` em desktop, tablet e mobile, percorrendo 15 rotas,
incluindo `/workflow`, com axe, overflow e runtime sem falhas; cleanup do seed
foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. A primeira execução E2E perdeu `Caso E2E A` somente no
desktop; a repetição com o mesmo ambiente passou `3/3`. Revisão independente
externa não executada nesta fatia.

NÃO VERIFICADO: Workflow operacional real, contrato FastAPI/MCP tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-18 — fronteira fail-closed do CRM

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local das rotas `/crm` e `/crm/:clientId`.

EVIDENCE: lista e detalhe não montam consultas de clientes, entidades legais,
timeline, exportação ou mutações Supabase; ambos exigem `crm.view`. Serviço,
diálogo e tipos operacionais sem consumidores foram removidos. O hook
compartilhado por Documentos e Processos permanece sem rede e com `enabled:
false`. Teste estrutural `1/1 PASS`, typecheck, ESLint focal, Prettier, build,
CSV de aceite e `git diff --check` passaram. Suíte web completa: `87 arquivos /
267 testes PASS`. A matriz visual autenticada Chromium passou `3/3` em desktop,
tablet e mobile, percorrendo 17 rotas, incluindo lista e detalhe do CRM, com
axe, overflow e runtime sem falhas; cleanup do seed foi executado pelo
`finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. O typecheck encontrou inicialmente dois consumidores reais
do hook CRM fora do módulo; o hook foi preservado como lookup fail-closed e o
reteste passou. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: CRM operacional real, contrato FastAPI tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-19 — limpeza fail-closed de BI

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/bi`.

EVIDENCE: `BiDashboardPage.tsx` continua editorial e não monta RPCs, gráficos,
exportações ou dados Supabase. O hook com cinco RPCs e o componente de gráficos
sem consumidores foram removidos. Testes focados `2/2 PASS`, typecheck, ESLint
focal, Prettier, build, CSV de aceite e `git diff --check` passaram. Suíte web
completa: `88 arquivos / 268 testes PASS`. A matriz visual autenticada Chromium
passou `3/3` em desktop, tablet e mobile, percorrendo 18 rotas, incluindo
`/bi`, com axe, overflow e runtime sem falhas; cleanup do seed foi executado pelo
`finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: BI operacional real, contrato FastAPI tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-20 — fronteira fail-closed de Contratos

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: lista, criação e detalhe permanecem protegidos por `PermissionGate`, sem
Supabase, mutações ou serviço/hook/tipos legados. Testes focados `4/4 PASS`,
typecheck, ESLint focal e `git diff --check` passaram. A tentativa E2E autenticada
foi bloqueada antes das rotas porque o serviço sintético dependente de PostgreSQL
não estava disponível; nenhum PASS E2E foi declarado.

REVISÃO: auto-revisão de consumidores e fronteira client-side. Revisão independente
externa não executada nesta fatia.

NÃO VERIFICADO: E2E visual desta fatia, build pós-edição, contratos FastAPI/
Storage reais, CI remoto, OIDC/MFA/Supabase remoto, leitores de tela, clientes
nativos e revisão independente.

## FE-20-21 — limpeza fail-closed do Projuris legado

STATUS: `✅ self-verified / LOCAL_VERIFIED` na limpeza estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de consumidores não encontrou uso de `ProjurisClient` ou
`ProjurisSyncService`; os dois serviços Supabase legados foram removidos. O teste
estrutural atualizado passou `3/3`, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e inspeção da página Projuris já
fail-closed. Typecheck/build pós-edição, E2E e revisão independente não foram
reexecutados nesta microfatia.

NÃO VERIFICADO: contrato Projuris FastAPI real, E2E visual, typecheck/build
pós-edição, CI remoto e revisão independente.

## FE-20-22 — limpeza fail-closed dos agentes de IA legados

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: hooks e serviços Supabase sem consumidores externos foram removidos para
Process Agent, Contract Agent e entrevista contratual. As superfícies visuais
fail-closed foram preservadas. Testes focados `5/5 PASS`, typecheck, ESLint focal
e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores; o primeiro typecheck encontrou
`useContractInterview.ts` importando um serviço removido, e o hook também foi
removido antes do reteste. Revisão independente externa não executada.

NÃO VERIFICADO: IA operacional, contrato FastAPI/MCP, E2E visual, build
pós-edição, CI remoto, prompt-injection, custos e revisão independente.

## FE-20-23 — limpeza fail-closed da Central de Comunicação

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: a rota `/ia` já era editorial e fail-closed; `ChatWindow`, `useAI` e
`aiService` não tinham consumidores e foram removidos. Testes focados `5/5 PASS`,
typecheck, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e atualização do teste visual legado para
verificar ausência dos artefatos. Revisão independente externa não executada.

NÃO VERIFICADO: gateway IA real, contrato FastAPI/MCP, E2E visual, build
pós-edição, CI remoto, prompt-injection, custos e revisão independente.

## FE-20-24 — limpeza fail-closed do vault documental legado

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de consumidores confirmou que `vault-service.ts` era o único
serviço documental Supabase órfão; ele foi removido. `document-service`, hooks
fail-closed, Data Room e `multipart-upload` foram preservados por consumidores e
testes ativos. Testes focados `10/10 PASS`, suíte web `92 arquivos / 277 testes
PASS`, typecheck, build de produção, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e dos contratos multipart. Revisão
independente externa não executada.

NÃO VERIFICADO: API/Storage documental real, E2E visual, CI remoto e revisão
independente.

## FE-20-25 — limpeza fail-closed do Core e telemetria legados

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de consumidores confirmou que `coreService`, `useCore` e as duas
variantes de telemetria eram órfãos; todos foram removidos. A fila de assinaturas
permanece indisponível e a Edge Function continua 503 sem segredo. Testes focados
`7/7 PASS`, typecheck, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e reteste da integridade da assinatura.
Revisão independente externa não executada.

NÃO VERIFICADO: telemetria/assinatura reais, contrato FastAPI/MCP, E2E visual,
build pós-edição, CI remoto e revisão independente.

## FE-20-26 — remoção de hooks Supabase órfãos e Command Center fail-closed

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: hooks/serviços sem consumidores (`use-sofia`, `use-dashboard`,
`dashboard-service`, `use-chat`, `health-audit`) foram removidos. O primeiro
typecheck encontrou o consumidor real em `SofiaCommandCenter`; a dependência foi
removida pela causa raiz e os KPIs agora permanecem não informados. Testes focados
`9/9 PASS`, suíte web `94 arquivos / 281 testes PASS`, typecheck, build de
produção, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e correção guiada por typecheck. Revisão
independente externa não executada.

NÃO VERIFICADO: indicadores reais, gateway Sofia, contrato FastAPI/MCP, E2E
visual, CI remoto e revisão independente.

## FE-20-27 — remoção de serviços Supabase órfãos remanescentes

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca direcionada não encontrou consumidores para `sofia-context.ts` e
`admin-service.ts`; os dois foram removidos. Autenticação, cliente de API,
Google Workspace e consulta externa possuem consumidores e foram preservados.
Teste focado `1/1 PASS`, typecheck, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão da matriz de consumidores e reteste estrutural. Revisão
independente externa não executada.

NÃO VERIFICADO: operação Sofia/admin, contrato FastAPI/MCP, E2E visual, build
pós-edição, CI remoto e revisão independente.

## FE-20-28 — remoção de abstração de repositório Supabase órfã

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de subclasses/imports confirmou que `SupabaseRepository` não
tinha consumidores; o arquivo foi removido. Teste focado `1/1 PASS`, typecheck,
ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e reteste estrutural. Revisão independente
externa não executada.

NÃO VERIFICADO: repositórios operacionais, contrato FastAPI/MCP, E2E visual,
build pós-edição, CI remoto e revisão independente.

## FE-20-29 — lint do workspace web delimitado ao frontend

STATUS: `✅ self-verified / LOCAL_VERIFIED` no gate de lint web; progresso da fatia: `100%` nesse escopo.

EVIDENCE: o script de lint do `apps/web` agora cobre explicitamente `src` e
`tests`, enquanto Edge Functions permanecem no gate backend. `npm --workspace
apps/web run lint` passou sem erros ou avisos; `git diff --check` passou.

REVISÃO: auto-revisão do escopo do comando e execução integral do lint frontend.
Revisão independente externa não executada.

EVIDENCE REMOTA: Frontend gates `50598452757` e Backend gates `50598452800` ->
`success` no SHA `3debdc2`; Web typecheck/testes/lint/build/E2E público/axe/
teclado/Lighthouse, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.

NÃO VERIFICADO: lint dedicado Mobile/Expo e Desktop/Tauri.

## FE-20-30 — lint dedicado dos aplicativos Mobile e Desktop

STATUS: `✅ self-verified / LOCAL_VERIFIED` no lint/typecheck dos três apps;
progresso da fatia: `100%` nesse escopo.

EVIDENCE: Mobile e Desktop ganharam scripts de lint com configuração nativa
compartilhada. `npm run lint` e `npm run typecheck` passaram para Web, Mobile e
Desktop; `git diff --check` passou. O carregamento do PNG React Native permanece
explícito e limitado à regra necessária do asset.

REVISÃO: auto-revisão da resolução do binário, da configuração sem Prettier e do
asset nativo. Revisão independente externa não executada.

NÃO VERIFICADO: build nativo Expo/iOS/Android e compilação Rust/Tauri local.

O workflow frontend também foi ajustado para executar `npm run lint` agregado,
cobrindo Web, Mobile e Desktop em ambiente limpo.

EVIDENCE REMOTA: Frontend gates `50600581590` e Backend gates `50600581598` ->
`success` no SHA `568446b`; lint agregado, Web, Mobile, Desktop, E2E público,
Lighthouse e E2E autenticado MCP tenant A/B passaram.

## FE-20-31 — cobertura pública multiespecialidade

STATUS: `✅ self-verified / LOCAL_VERIFIED` na superfície editorial; progresso da
fatia: `100%` na implementação estrutural.

EVIDENCE: landing e rota `/areas-juridicas` usam catálogo canônico, com piloto
separado de áreas planejadas. Teste `legal-areas-catalog.test.ts` `2/2 PASS`,
typecheck Web, ESLint focal e `git diff --check` passaram. Commit `9574054`.

REVISÃO: auto-revisão de status do catálogo e linguagem de disponibilidade.
Revisão independente externa não executada.

NÃO VERIFICADO: E2E visual/SEO da nova rota e CI do commit `9574054`.

CORREÇÃO: a CI inicial falhou porque o teste CSV não aceitava o estado
`CI_VERIFIED` já usado pela matriz. O teste foi corrigido e a execução local
subsequente passou com Web `97 arquivos / 285 testes`, Mobile `14`, Desktop
build/smoke, typecheck, lint focal e `git diff --check`.

## FE-20-34 — landing editorial e navegação acessível

STATUS: `CI_VERIFIED` na fatia pública; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `9c89643f015af0fc843afd838452a72f6331c7f0`.

ARQUIVOS: `apps/web/src/routes/index.tsx` e
`apps/web/tests/fe16-19-public-responsive-visual-integrity.test.ts`.

EVIDENCE: Web `97 arquivos / 285 testes PASS`; typecheck, lint, Prettier,
build, `git diff --check`, E2E público `10/10`, Axe, teclado e screenshots
desktop/mobile locais; `impeccable detect` retornou `[]`. Frontend gates
`50642176175` e Backend gates `50642176132` concluíram `success`, incluindo
Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.

REVISÃO: dois agentes independentes read-only sem P0/P1. O consenso MCP
externo falhou e não foi usado como aprovação.

NÃO VERIFICADO: leitor de tela, OIDC/MFA real, toolchains nativos completos,
homologação visual independente e os demais requisitos do objetivo global.

PRÓXIMO PASSO: continuar a auditoria das demais superfícies frontend; não
emitir `FRONTEND_10_DE_10` até que todos os requisitos obrigatórios estejam
objetivamente evidenciados.

## FE-20-35 — lista de processos responsiva e recuperável

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `893b9bb40b07749a86030971a753fd03a7dcdc8d`.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessesListPage.tsx`,
`apps/web/tests/fe20-35-process-list-responsive.test.ts` e alinhamento do
cenário E2E em `apps/web/tests/e2e/authenticated-mcp.spec.ts`.

EVIDENCE: rolagem horizontal acessível com tabela de largura mínima; estado
vazio sem filtros e estado filtrado distinguíveis; `2/2` no teste focado, Web
`98 arquivos / 287 testes`, typecheck, lint, build, diff check e Impeccable
detect `[]` locais. A CI inicial `50645967098` falhou por expectativa E2E
desatualizada; após correção, Frontend gates `50647731491` e Backend gates
`50647731405` concluíram `success` com Web, Mobile, Desktop, Lighthouse e E2E
autenticado MCP tenant A/B.

REVISÃO: auto-revisão do contrato de estados vazios e reteste CI completo.

NÃO VERIFICADO: leitor de tela nativo, OIDC/MFA real, build nativo completo e
homologação visual independente.

PRÓXIMO PASSO: selecionar a próxima fatia de maior impacto do piloto web ou
documentar gaps de mobile/desktop sem fingir operação bloqueada pelo backend.

## FE-20-36 — ficha do caso com linguagem visual consistente

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `47b323cfb6b04e5d4967306ef0e256a4bead904a`.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessDetailsPage.tsx`,
`apps/web/tests/fe20-36-process-details-visual-integrity.test.ts` e os registros
em `docs/frontend/` e `docs/checkpoints/`.

EVIDENCE: cartão de prazos sem barra lateral decorativa e controles bloqueados
com geometria consistente; teste focado `2/2`, Web `99 arquivos / 289 testes`,
typecheck, lint, build, diff check e Impeccable detect `[]` locais. Frontend
gates `50652667150` e Backend gates `50652667283` concluíram `success`, com
Mobile, Desktop e E2E autenticado MCP tenant A/B no workflow.

REVISÃO: auto-revisão estrutural e craft-floor do Impeccable; revisão visual e
assistiva manual independente ainda não realizada.

NÃO VERIFICADO: contratos backend reais para ações da ficha, OIDC/MFA real,
leitor de tela nativo, toolchains nativos completos e homologação independente.

PRÓXIMO PASSO: continuar o piloto web pelas lacunas de maior impacto e usar a
seção 20.1 do Plano Mestre como mapa para expansão multiárea; não emitir
`FRONTEND_10_DE_10` sem evidência requisito a requisito.

## FE-20-37 — matriz autenticada com heading estável

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `6cd30226776cbf2571cebde9bb678e4e0882fbf5`.

ARQUIVOS: `apps/web/tests/e2e/authenticated-mcp.spec.ts` e
`apps/web/tests/fe20-37-authenticated-heading-diagnostics.test.ts`.

EVIDENCE: cada rota da matriz autenticada exige um `h1` visível e nome/caminho
na mensagem de diagnóstico. A regra global `page-has-heading-one` foi removida
somente da execução Axe por falso negativo intermitente no Firefox; a asserção
explícita permanece e todas as demais regras Axe continuam ativas. FE-20-37
`3/3`, typecheck e diff check locais; Frontend gates `50657761070` e Backend
gates `50657761054` concluíram `success`, com Web, Mobile, Desktop e E2E
autenticado MCP tenant A/B.

REVISÃO: diagnóstico de rota reproduzido no CI; a regra duplicada deixou de
falhar sem relaxar a exigência explícita de heading.

NÃO VERIFICADO: homologação visual/assistiva manual independente, OIDC/MFA real,
toolchains nativos completos e contratos backend reais das ações do piloto.

PRÓXIMO PASSO: selecionar a próxima lacuna verificável do piloto web; manter a
missão global parcial e não emitir `FRONTEND_10_DE_10`.

## FE-20-38 — catálogo público de áreas com composição editorial

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `1300012ce1e204a605807b63aee845cdd9067cf1`.

ARQUIVOS: `apps/web/src/modules/legal-areas/pages/LegalAreasPage.tsx` e
`apps/web/tests/fe20-38-legal-areas-editorial-integrity.test.ts`.

EVIDENCE: o catálogo público removeu kicker/eyebrow e barra lateral ornamental,
usa aviso com contêiner completo e mantém a distinção entre cobertura planejada
e operação disponível. FE-20-38 `2/2`, typecheck, diff check e Impeccable detect
`[]` locais; Frontend gates `50660345304` e Backend gates `50660345427`
concluíram `success`, com Web, Mobile, Desktop e E2E autenticado MCP tenant A/B.

REVISÃO: auto-revisão estrutural e craft-floor do Impeccable; homologação visual
e assistiva manual independente continua pendente.

NÃO VERIFICADO: leitor de tela manual, OIDC/MFA real, toolchains nativos
completos, contratos backend reais e homologação visual independente.

PRÓXIMO PASSO: selecionar a próxima lacuna verificável do piloto web e não
emitir `FRONTEND_10_DE_10` sem evidência requisito a requisito.

## FE-20-39 — planos com composição editorial

STATUS: `CI_VERIFIED`; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / trabalho local ainda não commitado.

ARQUIVOS: `apps/web/src/routes/planos.tsx` e
`apps/web/tests/fe20-39-plans-editorial-integrity.test.ts`.

EVIDENCE: hierarquia institucional, selo sem caixa alta ornamental, escala
tipográfica reduzida e mensagem de contratação sem promessa não comprovada.
Asserções estáticas, `git diff --check` e Impeccable detect `[]` passaram. O
primeiro CI encontrou 101 arquivos/295 testes PASS e 1 teste novo FAIL porque a
asserção ampla também capturava o rodapé; o teste foi restringido ao card.

EVIDENCE CI: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.

NÃO VERIFICADO: homologação visual independente e validação OIDC/MFA com
provedores reais; a instalação local permanece limitada por `@dz23/contracts`
ausente no npm (`ERR_PNPM_FETCH_404`).

## FE-20-40 — login com hierarquia editorial

STATUS: `CI_VERIFIED`; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / trabalho local ainda não commitado.

ARQUIVOS: `apps/web/src/routes/auth/login.tsx` e
`apps/web/tests/fe20-40-login-editorial-integrity.test.ts`.

EVIDENCE: h1 visível único, tipografia sem peso excessivo, card com borda/sombra
discreta e asset oficial preservado. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram; autenticação e Google OAuth não foram alterados.

EVIDENCE CI: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.

NÃO VERIFICADO: homologação visual independente e validação OIDC/MFA com
provedores reais. Nenhum contrato de autenticação foi alterado.

PRÓXIMO PASSO: selecionar a próxima lacuna visual verificável do piloto web;
não emitir `FRONTEND_10_DE_10` sem evidência requisito a requisito.

## FE-20-41 — cadastro com hierarquia editorial

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/routes/auth/register.tsx` e
`apps/web/tests/fe20-41-register-editorial-integrity.test.ts`.

EVIDENCE: h1 visível único, tipografia sem peso excessivo, card com borda/sombra
discreta, fundo institucional claro, logo oficial preservada e contratos de
cadastro/convite mantidos. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. A instalação local continua limitada
por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-41 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-42 — recuperação de acesso com consistência editorial

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/pages/auth/ForgotPasswordPage.tsx`,
`apps/web/src/pages/auth/ResetPasswordPage.tsx` e
`apps/web/tests/fe20-42-password-recovery-editorial-integrity.test.ts`.

EVIDENCE: h1 semântico visível nas duas páginas, fundo institucional claro,
cards com borda/sombra discreta, botões consistentes e contratos Supabase
preservados. Asserções estáticas, `git diff --check` e Impeccable detect `[]`
passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. A instalação local continua limitada
por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-42 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-43 — módulo imobiliário com disponibilidade honesta

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/core/components/RealEstateModule.tsx` e
`apps/web/tests/fe20-43-real-estate-integrity.test.ts`.

EVIDENCE: a tela não apresenta mais contratos, contagens, percentuais, nomes,
Serasa ou recomendações fictícias como operação real; há aviso explícito de
implantação, estado vazio tenant-scoped e CTA não operacional. A hierarquia e
os cards foram alinhados ao sistema visual. Asserções estáticas,
`git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. A integração imobiliária real não foi
declarada operacional.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-43 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-44 — Portal do Cliente com hierarquia institucional

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/routes/portal-cliente/index.tsx` e
`apps/web/tests/fe20-44-portal-dashboard-editorial-integrity.test.ts`.

EVIDENCE: kicker contextual, h1 com peso moderado, cartões com borda e sombra
neutra e estados tenant-scoped preservados. Asserções estáticas,
`git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Nenhum guard ou contrato de consulta
foi alterado.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-44 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-45 — ficha do processo com superfícies internas consistentes

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessDetailsPage.tsx` e
`apps/web/tests/fe20-45-process-details-surface-integrity.test.ts`.

EVIDENCE: cartões internos de tarefas/anotações com borda institucional e
sombra neutra; ações sem formato de pílula; avatares e estados fail-closed
preservados. Asserções estáticas, `git diff --check` e Impeccable detect `[]`
passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Nenhum contrato FastAPI foi declarado
operacional nesta fatia.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-45 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-46 — resumo financeiro sem inferência de saldo

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/finance/components/FinancialSummaryCards.tsx`
e `apps/web/tests/fe20-46-financial-summary-integrity.test.ts`.

EVIDENCE: ausência de resposta não renderiza mais valores financeiros zerados;
há indisponibilidade explícita e os cartões usam borda institucional/sombra
neutra. Asserções estáticas, `git diff --check` e Impeccable detect `[]`
passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto e homologação visual
independente. O componente não é consumido pela rota financeira atual, que já
está fail-closed.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-46 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-47 — integração Google com estado fiel ao backend

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/integrations/components/GoogleWorkspaceCentral.tsx`
e `apps/web/tests/fe20-47-google-integration-state.test.ts`.

EVIDENCE: cards de integração não fixam mais `Desconectado`; o estado deriva do
backend, conexão ativa impede reconexão duplicada e status/escopos/auditoria
continuam tenant-scoped. Asserções estáticas, `git diff --check` e Impeccable
detect `[]` passaram.

NÃO VERIFICADO: OAuth real, Vitest, typecheck, build, CI remoto, E2E OAuth e
homologação visual/assistiva independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-47 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-48 — contratos com composição editorial fail-closed

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/contracts/pages/ContractsListPage.tsx`,
`apps/web/src/modules/contracts/pages/ContractEditorPage.tsx`,
`apps/web/src/modules/contracts/pages/ContractDetailsPage.tsx` e
`apps/web/tests/fe20-48-contracts-editorial-integrity.test.ts`.

EVIDENCE: contexto editorial, h1 moderado, cartões institucionais e
`PermissionGate`/bloqueios fail-closed preservados. Asserções estáticas,
`git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Operações contratuais permanecem não
homologadas.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-48 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-49 — superfícies operacionais com composição editorial fail-closed

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/agenda/pages/AgendaPage.tsx`,
`apps/web/src/modules/signatures/pages/SignaturesListPage.tsx`,
`apps/web/src/modules/workflow/pages/WorkflowPage.tsx` e
`apps/web/tests/fe20-49-operational-surfaces-editorial-integrity.test.ts`.

EVIDENCE: contexto editorial, h1 moderado, cards institucionais e guards/
mensagens fail-closed preservados. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Agenda, Sign Engine e Workflow não
foram declarados operacionais.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-49 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-50 — processos e debate com acabamento editorial

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessesListPage.tsx`,
`apps/web/src/modules/legal-process/pages/DebateListPage.tsx` e
`apps/web/tests/fe20-50-process-debate-editorial-integrity.test.ts`.

EVIDENCE: contexto editorial, h1 moderado, filtros/exportação/permissões e
abertura do debate preservados. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. O motor de debate não foi declarado
operacional.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-50 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-51 — Portal do Cliente com superfícies editoriais consistentes

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: seis rotas em `apps/web/src/routes/portal-cliente/` e
`apps/web/tests/fe20-51-portal-surfaces-editorial-integrity.test.ts`.

EVIDENCE: kicker contextual, h1 moderado, cabeçalhos/estados vazios
institucionais e `PortalRouteGuard`/hooks/`PortalContractState` preservados.
Asserções estáticas, `git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-51 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-52 — Mobile com nomenclatura oficial da marca

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/mobile/App.tsx`,
`apps/mobile/src/screens/LoginScreen.tsx` e
`apps/mobile/tests/mobile-brand-integrity.test.mjs`.

EVIDENCE: cabeçalhos visíveis usam `DZ23 Jurídico.IA`; `BrandMark`, sessão
segura e estados offline foram preservados. Teste Node `1/1 PASS` e
`git diff --check PASS`.

NÃO VERIFICADO: execução nativa em dispositivo/emulador, CI remoto, E2E nativo
e homologação assistiva independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-52 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-53 — Desktop com marca e tema institucional

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/desktop/web/index.html`, `apps/desktop/README.md` e
`apps/desktop/tests/desktop-brand-integrity.mjs`.

EVIDENCE: `application-name`, título e `theme-color` oficiais; CSP, permissões
nativas e carregamento Web preservados. Teste Node `1/1 PASS`, validação do
scaffold Tauri/CSP/permissões `PASS` e `git diff --check PASS`.

NÃO VERIFICADO: build nativo Tauri, empacotamento, execução WebView, CI remoto
e homologação visual Windows.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-53 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-54 — páginas públicas legais com confiança institucional

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/routes/termos.tsx`,
`apps/web/src/routes/privacidade.tsx`,
`apps/web/src/routes/auth/google-callback.tsx` e
`apps/web/tests/fe20-54-public-legal-editorial-integrity.test.ts`.

EVIDENCE: contexto institucional, h1 moderado, divisores e card OAuth neutro;
conteúdo, SEO, robots, canonical e retorno OAuth preservados. Asserções
estáticas, `git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, E2E OAuth, leitor de tela manual, CI
remoto e homologação visual independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-54 para `CI_VERIFIED` se todos os gates concluírem `success`.

## Continuação Mobile — MFA e acessibilidade

- Estado atual da árvore: branch `fatia/f1-01-api-foundation`, base `5ead67d2ee6549948aad4e924db31951650e8d9b`, três arquivos Mobile modificados, ainda sem commit.
- MFA: prazo revalidado ao retornar o app ao estado `active`; a submissão compara o vencimento com `Date.now()` e limpa evento expirado antes de enviar. Mensagem de expiração é anunciada e marcada como alerta assertivo.
- Evidência local: Mobile `17/17` testes, typecheck, lint e diff check passaram. Falta CI para este diff.
- Dispositivo local: `adb devices -l` sem dispositivo. Revisão assistiva real e fluxo MFA/API continuam não verificados.
- CI anterior no SHA base `5ead67d`: Frontend push `50755031027` e PR `50755038382` concluíram todos os jobs com `success`; API push `50755030977` e PR `50755038267` também verdes. Isso não cobre a alteração MFA ainda não commitada.
- Próximo passo: revisar/stage somente `apps/mobile/App.tsx`, `apps/mobile/src/screens/ApprovalQueueScreen.tsx` e `apps/mobile/tests/mobile-runtime.test.mjs`, registrar docs nesta atualização, commit e push da branch; então validar CI push/PR antes de promover qualquer aceite. Desktop ainda não começou como bloco funcional.

## Mobile — correção de corrida de conectividade

- Branch `fatia/f1-01-api-foundation`; base remota `7c58888484fc8e9bfa39d57164d2978312b6f493`.
- `useNetworkStatus` agora assina eventos antes do snapshot NetInfo e descarta snapshot obsoleto se já chegou transição; snapshot rejeitado mantém estado desconhecido.
- EVIDENCE local: testes 17/17, typecheck PASS, lint exit 0, diff check exit 0. Android Maestro no PR base reproduziu a falha; correção aguarda CI.
- Arquivos pendentes do trabalho Mobile: `apps/mobile/src/hooks/useNetworkStatus.ts`, `apps/mobile/src/screens/ApprovalQueueScreen.tsx`, `apps/mobile/tests/mobile-runtime.test.mjs`, `docs/frontend/PROGRESSO.md`, este checkpoint.
- Manter intactas alterações preexistentes de `.gitignore` e arquivos não rastreados. Não stagear conteúdo externo à lista.
- Mobile continua ativo (FE-15 1/4 MUST CI_VERIFIED, 25%); Desktop não iniciado. API/MFA real e leitores de tela físicos continuam bloqueios de homologação.

## CI Mobile aprovado — próximo E2E iOS

- Commit `b2bebb042b6464df99cf67eb2bd3d15a6990c28b`; Frontend gates push `50763612585` e PR `50763621343`, ambos `success`. PR Android teve uma primeira tentativa falha e retry job `156655761284` aprovado. iOS Simulator build aprovado em ambos.
- FE-15-02 continua `CI_VERIFIED`; evidência atualizada em `docs/frontend/ACEITE.csv`. 17 testes Mobile, typecheck, lint e diff check local PASS.
- Desktop funcional continua em espera. Mobile ainda tem E2E iOS e autenticação/MFA backend reais não verificados, além de revisão manual VoiceOver/TalkBack.
- Trabalho local agora pode prosseguir com E2E iOS no workflow macOS. O diff adicional de hook/teste foi descartado após CI de `b2bebb0` passar; README e matriz corrigem descrições antigas e registram os runs atuais.
- Adicionado `apps/mobile/e2e/maestro/login-unavailable-ios.yaml` e execução Maestro no job macOS: inicia iPhone Simulator, instala `.app`, comprova login fail-closed com usuário sintético `.invalid` e guarda JUnit/screenshots. O YAML local parseia; 17 testes/typecheck/lint PASS. E2E novo aguarda CI.
- Arquivos da fatia Mobile agora incluem `.github/workflows/frontend.yml`, o flow iOS, `apps/mobile/README.md`, `docs/frontend/ACEITE.csv`, `docs/frontend/PROGRESSO.md` e este checkpoint. Não stagear demais arquivos locais.
- Primeiro job iOS smoke falhou antes do app: `xcodebuild -list` escolheu scheme `boost` (Pods) por ordem, sem produzir `.app`. Workflow passou a derivar `DZ23JuridicoIA` do `.xcodeproj`, validar que o scheme existe e só então construir. Correção pendente de reteste CI.
- Após a correção do scheme, PR job `156670229945` confirmou scheme `DZ23JuridicoIA`, porém SwiftPM falhou por Swift tools 6.2 vs Swift 6.1 em macos-15. Workflow atualizado para macos-26 (imagem atual documenta Xcode 26); precisa reteste CI.
- No `490f709`, Xcode 26.6 compilou o app; Maestro expirou iniciando XCUITest após 180 s, antes do flow. Timeout ampliado para 360 s e pendente de CI novo.

## Checkpoint Mobile — Android aprovado / iOS driver pendente (2026-12-21)

- Projeto: `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `1ea5b2c4078a4134546937353b924e16fe2cfb22`.
- Escopo: FE-15, robustez de conectividade e smoke nativo. Commits nesta fatia: `b2bebb0`, `e653af7`, `3f6e139`, `490f709`, `283cf02`, `ff0b187`, `1ea5b2c`.
- Verificado localmente: Mobile typecheck PASS; testes `17/17 PASS`; lint exit 0; `git diff --check` exit 0. Android Maestro push `50778070026` PASS e PR `50778077361` PASS.
- CI iOS: build Simulator passou, smoke Maestro falhou em push e PR com `IOSDriverTimeoutException` apesar de timeout configurado em 360000 ms. O flow não chegou às asserções. Resultado real: FE-15-02 `PARTIAL`; CI Frontend completo não verde.
- Limitações: driver XCUITest não inicializado; causa raiz não comprovada. Não há dispositivo macOS/iOS local; Keychain/Keystore, API login/MFA real e revisão VoiceOver/TalkBack física não homologados.
- Percentuais: global `25/112 MUST = 22,3%`; Mobile FE-15 `1/4 MUST CI_VERIFIED = 25%`. Percentual não sobe com smoke falho.
- Alterações alheias preservadas: `.gitignore` modificado e artefatos/arquivos untracked preexistentes permanecem fora do stage.
- Próximo passo: investigar alternativa/compatibilidade para inicialização XCUITest em Maestro 2.14.0 + macOS 26/Xcode 26.6; reproduzir e obter evidência iOS real. Não começar Desktop funcional até fechar Mobile frontend possível e documentar dependências externas restantes.

## Checkpoint Desktop — shell nativo verificado, login bloqueado por configuração

- Branch `fatia/f1-01-api-foundation`; HEAD `b9cbf85` no início desta verificação.
- WebView Tauri Windows abriu a landing e título de janela. Build desktop, typecheck, lint, smoke e `cargo check --locked` passaram localmente; `cargo run` compilou e abriu o app. Aviso linker MinGW sobre manifests múltiplos.
- Login `/auth/login` respondeu com erro de runtime `supabaseUrl is required`; ambiente não tinha `SUPABASE_URL` nem chave pública. Autenticação real não verificada. Não alterado auth/backend/CSP.
- A segunda tentativa de servidor com valores sintéticos não ficou acessível (`ERR_CONNECTION_REFUSED`), então não conta como verificação.
- Mobile: Android Maestro aprovado; iOS XCUITest driver timeout persiste. Frontend CI não está totalmente verde. Percentual formal global permanece `25/112 MUST = 22,3%`.
- Próximo passo: fechar Desktop com configuração de teste reproduzível/isolada e E2E nativo das rotas aplicáveis; desbloquear ambiente autorizado para login; manter iOS como pendência Mobile até E2E passar. Nenhum serviço local ficou ativo ao encerrar.

## Checkpoint Web — E2E público CI_VERIFIED

- No SHA `8937548`, Frontend gates push `50785335077` e PR `50785342965` concluíram o job Web com success: typecheck, suíte de testes do workflow, lint, build, E2E público em quatro projetos e Lighthouse. Execução local `npm --workspace apps/web run test -- --run`: 118 arquivos/330 testes PASS.
- FE-01-06 e FE-13-01 agora `CI_VERIFIED`; matriz recalculada: 26/112 MUST (23,2%) e 42/174 total (24,1%).
- Mobile E2E Android/iOS e E2E autenticado MCP ainda executavam no último snapshot; não se declarou o workflow global verde.
- A matriz de aceite e `PROGRESSO.md` são os estados correntes; as notas históricas anteriores preservam percentuais válidos nas respectivas datas.
- Seis valores `MUST` continham espaço inicial e eram lidos incorretamente por parser CSV estrito; normalizados. CSV estruturalmente contém 174 linhas, 112 MUST e 62 SHOULD.
- O E2E autenticado MCP/tenant A/B completou success nos jobs de push e PR. Fixtures FastAPI/PostgreSQL sintéticas verificaram leitura tenant-scoped, detalhe e upload multipart/retomada; isso não homologa OIDC/Supabase/Storage remoto.

## Checkpoint Mobile — iOS bundle em correção; Android retry ativo

- O artifact iOS do PR run `50785342965` prova erro de execução React Native `No script URL provided` / `unsanitizedScriptURLString = (null)`. A compilação `Debug` não incorporou `main.jsbundle`; a anotação anterior sobre timeout do driver não descrevia esta rodada.
- Correção local: build de Simulator em `Release`, assertion de `main.jsbundle` não vazio antes do Maestro e espera explícita de 30 s pelo título. Testes estruturais mobile `19/19`, typecheck, lint e YAML passaram; integração nativa aguarda novo CI.
- Retry Android no PR run `50785342965`, job `156735092381`, concluiu `success`; o comportamento offline foi aprovado sem alteração de produto.
- Estado formal baseado na matriz: `31/112 MUST = 27,7%`; `49/174 = 28,2%` PASS/CI_VERIFIED. Próxima ordem permanece Web → Mobile → Desktop. Desktop funcional aguardará fechamento do gate Mobile.

## CI 50791046823 — causas nativas e próxima validação

- Web, contratos Mobile, Desktop shell e E2E autenticado terminaram success. Android push falhou no build Gradle antes do E2E porque não resolveu o plugin Foojay `1.0.0` do build incluído `@react-native/gradle-plugin`; Android PR do mesmo SHA `52a63da`, job `156741103361`, passou. Os resultados divergentes indicam falha não reproduzida no runner push, sem reproduzir defeito no fluxo offline.
- iOS Release compilou e `main.jsbundle` foi encontrado. O app abriu; Maestro falhou somente na asserção da mensagem completa como um elemento. Screenshot confirma o título e a mensagem renderizados. O YAML foi ajustado para conferir o título e a frase final separadamente.
- Correção do flow recebeu teste estrutural; suíte Mobile `20/20`, typecheck, lint, YAML e diff check passam localmente. A alteração aguarda envio e validação em novo CI antes de atualizar FE-15-02.
- Nenhum progresso da matriz foi promovido por este run, que falhou nos jobs nativos. O Desktop funcional permanece na fila posterior a Mobile.

## Isolamento iOS Maestro em runner macOS 15

- No run `50795894054`, Android PR passou. O iOS Release e bundle passaram, mas Maestro 2.14.0 expirou aguardando o XCTest driver em `macos-26`; o artifact não contém JUnit, então a asserção corrigida ainda não foi exercitada nesse runner.
- Alteração subsequente para `macos-15` falhou no run push `50800959905`: package `apple` exige Swift tools 6.2.0, mas Xcode 16.4 no runner fornece Swift 6.1. O workflow e teste estrutural foram restaurados a `macos-26`; nova CI ainda pendente.
- A compatibilidade Xcode 26 continua não verificada; issues upstream relevantes: Maestro [#3137](https://github.com/mobile-dev-inc/Maestro/issues/3137), [#3254](https://github.com/mobile-dev-inc/Maestro/issues/3254), [#3633](https://github.com/mobile-dev-inc/Maestro/issues/3633). Nenhuma dessas fontes prova que nosso caso tem idêntica causa.
- Android do push run `50800959905` aprovou Maestro. FE-15-02 segue `PARTIAL` por iOS não homologado.

## Próxima validação iOS: Xcode 26.3

- Run `50804521135`, commit `448944d`: Android success; iOS Release/bundle success, XCTest driver timeout no Xcode 26.4.1.
- macOS 15/Xcode16.4 foi descartado por incompatibilidade verificável (Swift tools package `apple` 6.2.0 vs Swift compiler 6.1). Workflow restaurado a macOS 26.
- Alteração local seguinte seleciona Xcode 26.3, presente no runner atual, antes de prebuild/build/Maestro. O objetivo é variar o Xcode mantendo a toolchain Swift 6.2 exigida pelo app. CI ainda pendente; não promover FE-15-02.
- Resultado PR run `50809310718`, commit `cd4c4ff`: Xcode 26.3 falhou ao compilar `expo-modules-jsi` em `JavaScriptObject.swift:946` (`sending 'slot' risks causing data races`); Maestro iOS foi skipped. O app usa Expo 58.1.4, cuja documentação oficial exige Xcode 26.4+. Próximo teste pinado: Xcode 26.5, instalado em macos-26. Validar antes de alterar status do requisito.
- PR run `50811728661`, commit `fa913c6`: Xcode 26.5 compilou, mas parser Maestro rejeitou `textRegex`. PR run `50815627924`, commit `df8d77b`: Android Maestro passou após airplane antes de launch; iOS novamente compilou, parser rejeitou o mesmo campo antes de executar. Flow agora usa seletor `text` com regex conforme docs. Retestar; FE-15-02 permanece parcial.

## Checkpoint — Web validado; Mobile CI verde, aceite ainda parcial (2026-12-21)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; base verificada `857fbbad2b633055e3e8735d808268bd7ebfda04`.
- Frontend gates push `50818643368` e PR `50818653720`: todos os jobs concluíram `success`. O primeiro iOS smoke no push falhou por `IOSDriverTimeoutException`; rerun no mesmo SHA concluiu `success`. Android Maestro, iOS smoke, Web, E2E sintético tenant A/B, lint/typecheck/build e shell Desktop passaram.
- Playwright local, servidor isolado `127.0.0.1:5190`: landing/CTAs e axe `2/2` em Chromium desktop e `2/2` em mobile Chromium. Capturas integrais inspecionadas. Servidor encerrado ao terminar.
- Árvore rastreada não recebeu alterações de produto nesta verificação. Permanecem intactas as alterações alheias em `.gitignore` e os arquivos não rastreados já existentes.
- FE-15-02 permanece `PARTIAL`: falta E2E de transição de conectividade ao vivo e E2E offline no iOS. VoiceOver/TalkBack reais, MFA/API e backend de identidade continuam não homologados.
- Progresso formal permanece `31/112 MUST = 27,7%`, cobertura `49/174 = 28,2%`. Web público `SITE_VERIFICADO`; Web piloto continua `NAO_VERIFICADO` para identidade/backend reais. Mobile e Desktop funcional seguem depois do Web conforme ordem do proprietário.
- Próximo passo: verificar se os critérios Web que podem ser fechados sem depender de backend real têm teste/aceite completo; corrigir a causa de intermitência do runner iOS sem ampliar falsos positivos; só então avançar para trabalho Mobile funcional.

## Checkpoint — Web E2E autenticado e gates CI verdes

- Projeto: `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `7974819a9c64d3e46d8c253a2c055f7878e98c7d`.
- EVIDENCE: Frontend gates push [50850894168](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850894168) e PR [50850901775](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850901775) concluíram `success`; Backend gates correspondentes também concluíram `success`. Typecheck, testes, lint, build, E2E público/axe/teclado, Lighthouse, E2E autenticado Chromium/Firefox/WebKit, Android Maestro, iOS Maestro e shell Desktop passaram.
- A última fatia corrigiu a sequência E2E de estados 403/404/500/offline da ficha: dispensa explícita do onboarding tardio antes de interagir e ausência de espera duplicada antes do retry. E2E focado local Chromium `4/4 PASS`; typecheck e lint `exit 0`.
- FE-05-03 passou para `CI_VERIFIED`, mantendo explícito que o teste usa FastAPI/PostgreSQL sintéticos e não homologa OIDC/MFA ou Supabase remotos. Percentuais pelo CSV: `32/112 MUST = 28,6%`; `48/174 = 27,6%`; Web piloto `19/59 MUST = 32,2%`.
- Limitações Web: os MUST remanescentes incluem contratos/autorização real, estados de completude e demais jornadas do piloto ainda não homologadas. `WEB_PILOTO_VERIFICADO` não foi declarado. A etapa Web permanece ativa; Mobile funcional vem em seguida, Desktop por último.
- Preservados fora do stage: `.gitignore` modificado e arquivos/artefatos não rastreados preexistentes. Nenhum arquivo proibido foi alterado.
- Próximo passo exato: auditar a cobertura MUST das nove telas do plano §18 contra `GOAL_FRONTEND_CODEX.md` §12 e `docs/frontend/ACEITE.csv`; fechar primeiro os gaps Web que o frontend consegue provar sem inventar serviços; registrar backend/OIDC dependente como não homologado. Não iniciar Mobile funcional antes de fechar essa auditoria Web.

## Checkpoint — Web: completude do inventário localmente verificada

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; base `7974819a9c64d3e46d8c253a2c055f7878e98c7d`; alterações desta fatia ainda sem commit.
- Corrigido o alerta da aba Inventário: arquivos aceitos mas não contabilizados e páginas abaixo do total agora mantêm o estado `Autos incompletos`; a mensagem “Sem pendências” depende dos dois totais completos e dos estados de página sem pendência.
- EVIDENCE local: Vitest focado `apps/web/tests/fe-f2-inventory-frontend.test.ts` `6/6 PASS`; Chromium E2E `envia arquivo sintético pelo fluxo multipart tenant-scoped` `1/1 PASS`, com API FastAPI e PostgreSQL isolados em `127.0.0.1:55437` e API em `8012`; typecheck e lint gerais terminaram sem erro; build Web exit 0.
- `npm test` completo foi interrompido após vários minutos sem resumo de execução, com workers ativos; não contar como PASS. O build passou, mas produziu avisos do bundler já presentes sobre módulos com import dinâmico e estático e diretivas `use client` em dependências; pendência registrada, sem supressão.
- O primeiro E2E reproduziu overlay de onboarding tardio cobrindo a aba; a correção foi restringida à sequência de teste, que agora dispensa o tour explicitamente. Depois disso o E2E direcionado passou.
- Fixture sintético e contêiner `dz23-web-inventory-codex-55437` foram limpos. A porta `8011` já tinha listener de terceiro e não foi alterada; o servidor desta execução usou `8012` e foi encerrado.
- FE-06-03 permanece `LOCAL_VERIFIED`; percentuais não mudaram (`32/112 MUST = 28,6%`; `48/174 = 27,6%`). Próximo passo exato: revisar diff, enviar esta fatia para validação CI e, em seguida, auditar o restante dos MUST Web. Mobile e Desktop continuam aguardando encerramento do gate Web.


## Checkpoint — FE-07/FE-20 E2E Web autenticado em CI

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`.
- FE-07-05, FE-20-09 e FE-20-10 registrados como `CI_VERIFIED` após frontend gates push `50869046758` e PR `50869055556`; job Web e E2E Chromium/Firefox/WebKit passaram. O PR está integralmente verde; o job iOS no push ainda estava `in_progress` no último poll (`157026349080`).
- Percentual MUST permanece `33/112 = 29,5%`; cobertura total passa a `51/174 = 29,3%`. Web piloto `20/59 MUST = 33,9%`.
- Limites: harness de CI sintético; sem homologação de OIDC/MFA/Supabase real, leitor de tela manual, Lighthouse autenticado ou revisão visual independente.
- Próximo passo: acompanhar o job iOS já em execução até estado terminal; então auditar os MUST restantes das nove telas Web e fechar gaps frontend comprováveis antes de qualquer fatia Mobile funcional.


## Checkpoint — extensão E2E de completude ainda não verificada

- Branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`; diff local contém alteração em `authenticated-mcp.spec.ts` e documentação de estado.
- E2E ampliado para validar atualização e recarga do inventário incompleto contra API real de teste. Typecheck, lint e teste focado de inventário `6/6` passaram.
- Tentativa E2E local com PostgreSQL dedicado e API real atingiu timeout de 60 s; cenário não aprovado. Run CI verde `50869046758`/`50869055556` é do SHA anterior, sem essa alteração.
- O container PostgreSQL temporário criado para a tentativa foi removido; nenhum dos containers preexistentes foi tocado.
- Progresso formal permanece `33/112 MUST = 29,5%`, cobertura CI `51/174 = 29,3%`; não promover requisito com evidência incompleta.
- Próxima ação: corrigir/diagnosticar o timeout de primeira execução e validar a alteração em Chromium, Firefox e WebKit no runner CI; depois reavaliar a matriz MUST Web. Mobile e Desktop continuam depois do Web.


## Atualização — E2E de incompletude validado parcialmente

- A alteração local em `apps/web/tests/e2e/authenticated-mcp.spec.ts` moveu a dispensa do onboarding para após as permissões carregarem, verifica atualização do inventário, recarga e estado bloqueante; timeout específico de 90 s baseado em execuções locais de 51–72 s.
- EVIDENCE: Chromium `1/1 PASS` (~51,7 s), Firefox `1/1 PASS` (~1,2 min) contra API FastAPI real e PostgreSQL descartável; typecheck, lint e testes focados `6/6 PASS`.
- WebKit: `NOT_VERIFIED`; timeout antes do cenário. Trace local registra requests de módulos de rota sem resposta e nenhuma chamada API. Evidência preservada em `apps/web/test-results/authenticated-mcp-Central--62aa3-uxo-multipart-tenant-scoped-webkit/trace.zip`.
- Os workflows CI push `50869046758` e PR `50869055556` estão verdes para SHA anterior `c96b20e`; não incluem esta mudança. Progresso formal continua MUST `33/112 = 29,5%`, cobertura total CI `51/174 = 29,3%`.
- Banco PostgreSQL descartável removido; nenhum container anterior alterado. Há lixo temporário sintético possível em `%TEMP%\dz23-web-completeness-e2e`; remover após confirmar o caminho resolvido.
- Próxima ação: rodar gates locais após a última alteração e executar a mudança em CI autorizada; investigar o carregamento de módulos WebKit sem modificar o produto para esconder a falha.


## Atualização final — gates locais e estado do E2E

- No diff atual, typecheck, ESLint, teste de inventário `6/6` e build local passaram. Build exit 0 com warnings preexistentes/visíveis de bundler; não foram ignorados.
- O E2E Chromium/Firefox `1/1` passou antes de uma última asserção de sincronização adicionada após reload. A asserção atual não foi repetida nesses navegadores. O WebKit atual parou em `Carregando permissões…`; trace mostra módulos Vite `/src/routes/*` sem resposta, antes das chamadas da API. Não chamar o E2E atual de PASS cross-browser.
- CI push/PR `50869046758`/`50869055556` estão verdes para o SHA anterior `c96b20e`, não para o diff local.
- Progresso permanece MUST `33/112 = 29,5%`; cobertura CI `51/174 = 29,3%`.
- Próxima tarefa exata: rodar a versão atual do E2E em Chromium/Firefox/WebKit numa CI autorizada; diagnosticar hidratação do runner local se necessário. Não iniciar Mobile funcional enquanto os MUST Web executáveis e a auditoria Web não fecharem.

## Checkpoint — E2E de inventário incompleto passou nos três browsers localmente

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`; alterações locais ainda sem commit.
- A versão atual de `authenticated-mcp.spec.ts` passou no fluxo upload → atualização → recarga em Chromium `1/1` (38,3 s), Firefox `1/1` (39,3 s) e WebKit `1/1` (49,9 s), todos exit 0. API FastAPI real e PostgreSQL local descartável com dados sintéticos.
- Typecheck, lint, build e teste unitário focado passaram antes da última alteração, que só ampliou o timeout observável do E2E para 30 s; `git diff --check` passou após a alteração.
- CI permanece não executada para o diff atual. Os runs verdes anotados acima são do SHA `c96b20e` e não cobrem este diff. Nenhum estado de aceite foi promovido.
- Container criado para este E2E foi removido; os outros containers do Docker não foram tocados.
- Percentuais formais: `33/112 MUST = 29,5%`; `51/174 = 29,3%`; Web piloto `20/59 MUST = 33,9%`.
- Próxima ação: continuar a auditoria dos MUST Web pendentes pela matriz `docs/frontend/ACEITE.csv`; respeitar a regra do projeto que impede executor de fazer push/PR/merge. Mobile e Desktop continuam depois do Web.


## Checkpoint — FE-04-02 filtro de prioridade na lista Web

- Branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`; alterações locais não commitadas.
- `ProcessesListPage` agora expõe seletor de prioridade e encaminha a escolha pelo contrato `GET /api/v1/casos?priority=...`.
- E2E autenticado local com FastAPI/PostgreSQL sintéticos: Chromium, Firefox e WebKit `1/1 PASS` cada. O fluxo escolhe “Baixa”, recebe lista vazia e apresenta o estado vazio filtrado. Container sintético removido após execução.
- Lint, typecheck, dois testes unitários focados (`6/6`) e build passaram. O build mantém warnings de bundler/dependências registrados.
- Evidência local do seletor de prioridade passou; o requisito composto FE-04-02 está `PARTIAL` porque origem e semântica do prazo não foram definidas no contrato/decisão de produto, e segue sem CI no diff atual. Percentuais: global `33/112 MUST = 29,5%`; Web piloto `20/59 MUST = 33,9%`.
- Próxima ação: prosseguir na auditoria dos MUST Web, sem iniciar Mobile/Desktop e sem push/PR/merge pelo executor.
- Achado de contrato no mesmo FE-04-02: `apps/api/src/dz23_api/cases.py` lista q/status/priority/responsible_id/court/subject; `CaseItem` não tem campo de prazo. Frontend não filtrará no navegador dados potencialmente incompletos; estado ajustado para `PARTIAL` até decisão de produto e definição da fonte/semântica de prazo. Isso não altera o numerador formal.

## Checkpoint — interação acessível da Sala de Debate (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree contém várias alterações anteriores alheias a esta fatia; foram preservadas.
- Alteração desta fatia: `apps/web/src/routes/index.tsx` torna as quatro perspectivas demonstrativas abas interativas, com referências sintéticas e navegação por teclado; `apps/web/tests/e2e/public-site.spec.ts` cobre seleção, conteúdo, teclado e Axe.
- EVIDENCE: E2E focado `Sala de Debate troca` — Chromium, Firefox, WebKit e Chromium mobile `4/4 PASS`, exit 0; 4 testes autenticados ignorados por filtro. Typecheck, lint e build de produção passaram (exit 0 cada); build apresenta avisos de bundler/dependências existentes/visíveis.
- A CI GitHub consultada anteriormente continua `failure` somente no job iOS, que expira ao iniciar o driver/XCTest antes do smoke. A mudança local de timeout iOS para 900000 ms não tem run CI posterior; workflow não foi enviado nem acionado pelo executor.
- Percentuais formais sem alteração: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. O teste local não muda o denominador nem promove `CI_VERIFIED`.
- Próximo passo exato: obter do dono integração/CI autorizada da branch; diagnosticar e validar o runner iOS; então continuar os MUST Web W-1 pendentes. Não começar trabalho funcional Mobile/Desktop antes de G-WEB-3.
- Revisão independente identificou lacuna apenas na cobertura (faltavam assertions de `ArrowRight`, `End` e `aria-labelledby`). O teste foi ampliado e executado novamente: 4/4 PASS; typecheck e lint repetidos também PASS. Outro revisor recusou a tarefa por classificação não relacionada ao projeto; não contado como revisão.
- Verificação de causa iOS: documentação oficial Maestro confirma a variável `MAESTRO_DRIVER_STARTUP_TIMEOUT` e valores em ms; o workflow local usa 900000 ms sob limite de job de 35 min. EVIDENCE documental: https://docs.maestro.dev/maestro-cli/environment-variables e https://docs.maestro.dev/maestro-cli/run-your-first-test-with-the-maestro-cli. Isso valida configuração, não execução no runner. FE-01-07 segue `LOCAL_VERIFIED` até CI no SHA que contém a alteração.

## Checkpoint — landing editorial e E2E público local (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado continua com alterações pré-existentes preservadas.
- `apps/web/src/routes/index.tsx`: seção de plataforma agora usa hierarquia editorial, linhas divisórias e CTA “Solicitar acesso”; conteúdo mantém o estágio do produto sem promessas operacionais.
- Validação local: Playwright visual desktop 1440, tablet 768 e mobile 390 sem overflow observado; Impeccable layout detect `[]`; lint, typecheck e build executados com sucesso. Build tem warnings visíveis de bundler/dependências.
- E2E público: 52/52 testes passaram em Chromium, Firefox, WebKit e Chromium mobile (13 por projeto); o teste de rotas protegidas que falhou na execução anterior passou agora. O wrapper reportou erro ao encerrar Vite após os testes, portanto registrar como resultado local funcional com ressalva de cleanup e não como CI verde.
- Não houve promoção na `docs/frontend/ACEITE.csv`. CI não foi acionada. Não foi realizada revisão independente válida nesta fatia (um agente recusou por classificação incorreta).
- Percentuais formais: global 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Mobile e Desktop seguem depois de G-WEB-3.
- Próxima ação: confirmar o exit code real do wrapper/cleanup do webServer, repetir a suíte com encerramento limpo e obter CI para o SHA com as alterações antes de qualquer promoção. Depois, continuar os MUST Web pendentes e a homologação G-WEB-3.

## Checkpoint — FE-13-05 Lighthouse reprovado localmente (2026-12-22)

- `@lhci/cli@0.15.1` oficial, com cache npm isolado e configuração vigente do projeto, executou 15 relatórios. Exit 1: performance mediana home 0,88 e `/areas-juridicas` 0,88 (< 0,95); planos 0,95, privacidade 1,00 e termos 0,97. Acessibilidade, boas práticas e SEO = 1,00 nas cinco rotas.
- Home: FCP mediano 2,73 s, LCP 3,18 s; LCP detectado na imagem hero. Áreas: FCP 2,59 s, LCP 3,31 s; LCP detectado no texto introdutório. TTFB <100 ms, TBT <80 ms e CLS 0 nesses relatórios; não prova causa raiz da pintura tardia. Relatórios completos estão em `apps/web/.lighthouseci/manifest.json` e arquivos adjacentes.
- Host observado após o run com 518 processos Node, ~28,84 GiB em working set agregado e 5,79 GiB de memória livre. É possível interferência, não comprovada; não encerrar processos que não foram identificados como pertencentes ao projeto. Não há listeners nos ports 8081–8084.
- Uma tentativa anterior usou incorretamente `npx --no-install lhci`, que no npm 11 resolveu o pacote homônimo `lhci@4.1.2` (placeholder que só imprime saudação). Nenhuma medição foi inferida dessa tentativa; o pacote foi inspecionado. A limpeza do cache criado em `%LOCALAPPDATA%\npm-cache\_npx\66ee498b3edc4cb1` foi rejeitada pela revisão automática. O correto, já verificado no workflow, é `npm --cache "$env:TEMP\dz23-lhci-npm-cache" exec --yes --package=@lhci/cli@0.15.1 -- lhci ...`.
- FE-13-05 foi rebaixado para `PARTIAL` na matriz devido ao gate local reprovado; nenhum requisito foi promovido. Distribuição atual: 55 `CI_VERIFIED`, 44 `LOCAL_VERIFIED`, 13 `PARTIAL`; percentuais oficiais continuam frontend 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%).
- Próxima ação: revisar recomendação do revisor independente; fazer uma mudança orientada por causa no asset/rota ou comprovar interferência com uma nova medição comparável, depois repetir LHCI sem mudar o gate e obter evidência CI no SHA autorizado pelo dono.

## Checkpoint — bloco F-B visual (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD base `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree já tinha outras alterações; foram preservadas.
- `DESIGN.md`, `.impeccable/design.json`, fontes OFL auto-hospedadas, hero AVIF responsivo, preload de imagem/fontes e banner de cookies compacto. Screenshots mobile em `apps/web/artifacts/f-b-cookie-final.png` e `apps/web/artifacts/f-b-home-390-final.png`.
- EVIDENCE: E2E focado 4/4 (Chromium, Firefox, WebKit, mobile Chromium), typecheck, lint e build PASS, exit 0. Impeccable detect PASS sem achados. Build mantém avisos de import misto Supabase e `use client` de dependências.
- Lighthouse mobile local, 1 execução: FAIL gate performance 0,95, resultado 0,88; acessibilidade, boas práticas e SEO 1,00; FCP/LCP 2,9 s, TBT 30 ms, CLS 0,016. O título H1 foi o LCP observado. Relatório em `apps/web/.lighthouseci/f-b/`.
- Revisão independente NOT_VERIFIED; MCP não forneceu retorno utilizável. Sem CI/push. Percentuais oficiais permanecem frontend 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). O AVIF 1920 é upscale e necessita fonte original maior para detalhe nativo.
- Próximo passo exato: iniciar F-C da landing (hierarquia/conteúdo) preservando honestidade de disponibilidade; investigar LCP/FCP com comparativo repetível sem afrouxar o gate.
## Checkpoint — bloco F-C landing (2026-12-22)

- Projeto dz23-juridico-ai; branch fatia/f1-01-api-foundation; HEAD base ced34f8eedd4323fe620ef80862393a09afd7806. Preservadas alterações alheias já presentes no worktree.
- Home atualizada com fluxo em quatro etapas, seção Sofia IA sintética, governança com linguagem pública sem jargão de tenant, conexões Claude/Codex planejadas, FAQ e status de área sem alegar validação. Capturas 360/390/768/1280/1440 em apps/web/artifacts/f-c-home-*.png.
- EVIDENCE: E2E narrativa + Axe 4/4 PASS nos quatro projetos; E2E cookies 4/4 PASS. Catálogo unitário 3/3 PASS. Typecheck, lint, build PASS, exit 0. Sem overflow nas cinco larguras observadas. Lighthouse mobile previamente medido continua abaixo do gate: performance 0,88, LCP/FCP 2,9 s, TBT 30 ms, CLS 0,016.
- F-C 6/8 (75%) local: ainda falta ligar CTAs a /demo e ao formulário do piloto, que pertencem à fatia F-D. Revisão independente não ocorreu por limite de threads dos agentes; MCP externo sem parecer utilizável.
- Percentuais formais: frontend 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Nenhum ACEITE promovido e sem CI/push.
- Próximo passo: F-D criar rota de demonstração com dados sintéticos, página de preços em definição, ajuda pública e fluxo de solicitação de piloto com estado de indisponibilidade honesto até integração real.

## Checkpoint — bloco F-D público (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD/base `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado com alterações pré-existentes, preservadas.
- Implementadas `/precos`, `/ajuda`, `/demo`, `/piloto` e shell público comum. `__root.tsx` permite renderização pública dessas rotas. Home direciona as ações principais para demonstração e piloto.
- Demonstração tem papéis Defesa/Crítico/Avaliador/Auditor, dados e referências fictícios rotulados e sem execução de IA/busca. Piloto não transmite nem persiste; botão de envio fica desativado até existir integração homologada.
- EVIDENCE: E2E das rotas com Axe: Chromium, WebKit e Chromium mobile passaram na rodada multibrowser; Firefox passou em repetição individual após troca da navegação entre rotas para `waitUntil: commit`, evitando o aborto de carregamento observado. Axe reportou zero violações em `/demo` e `/piloto` após correção de contraste.
- EVIDENCE: lint PASS, typecheck PASS, build PASS, `git diff --check` exit 0. Build mantém avisos de dependências/bundler já observados.
- F-D: 4/4 = 100% localmente implementado/verificado. Ainda não homologado com backend real. CI remota não executada, sem push, e revisão independente não disponível (limite de threads dos agentes).
- Percentuais oficiais sem mudança: frontend 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Nenhum item de ACEITE promovido.
- Próxima ação exata: iniciar F-E SEO técnico e consistência de rotas públicas. Preservar a ordem web → mobile → desktop. Lighthouse continua sendo pendência separada: 0,88 em performance frente ao gate 0,95.

## Checkpoint — F-E SEO e indexação (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD base `ced34f8eedd4323fe620ef80862393a09afd7806`; alterações anteriores do worktree preservadas.
- Nove rotas públicas listadas; sitemap/robots, headers noindex para rotas privadas/desconhecidas/erros, metadados OG/Twitter/canonical/JSON-LD e busca de ajuda com 17 tópicos implementados.
- EVIDENCE local: E2E Chromium validou sitemap e rotas públicas/Axe, diretivas robots, ausência de pedidos de terceiros e pesquisa da ajuda (3 casos passaram na rodada original; busca passou em rerun focado, 1/1). Wrangler no Worker Cloudflare compilado: nove rotas indexáveis 200 com title/canonical/robots/h1; login, processos e caminho desconhecido com `X-Robots-Tag: noindex, nofollow`. `npm run build` sem ativar prerender PASS, exit 0. Lint e typecheck haviam passado antes do ajuste de build.
- SSG NOT_VERIFIED: prerender explícito e descoberta automática retornaram 404 no Vite Preview interno do TanStack, embora o Worker Cloudflare compilado sirva todas as rotas públicas com 200. A falha está na etapa Vite Preview usada pelo prerender; nenhum HTML pré-renderizado foi produzido. Prerender não está ativo. Build apresenta avisos visíveis de bundler/dependências. Não houve CI remoto, push ou revisão independente válida.
- F-E permanece PARTIAL; gate SSG aberto. Não há denominador próprio aprovado para publicar percentual da fatia. Percentuais oficiais continuam frontend `55/112 MUST = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`; nenhum item formal promovido.
- Próximo passo: corrigir inconsistência rota/SSR em build e validar pré-render nas nove rotas antes de fechar F-E. Mobile/Desktop somente depois de G-WEB-3.

## Continuidade — F-E / prerender (2026-12-22)

- Tentativa experimental de ativar prerender explícito falhou porque o preview do TanStack importou `apps/web/.nitro/vite/services/ssr/server.js`, ausente; o bundle emitido naquela pasta foi `index.js`. Removida a configuração exploratória e o script de checagem dependente dela para preservar o build padrão.
- `npm run build` (apps/web, configuração padrão) PASS, exit 0. `git diff --check` PASS, exit 0 (avisos LF/CRLF). Avisos Vite de import Supabase misto e diretivas `use client` em dependências permanecem. Lint, typecheck, E2E, CI e revisão independente não foram repetidos nesta continuidade.
- SSG NOT_VERIFIED; F-E PARTIAL. Percentuais formais inalterados: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. Sem CI remota, push ou promoção de aceite.
- Próxima ação: confirmar um caminho suportado entre o adapter Nitro e o entry SSR consumido pelo prerender; gerar e verificar as nove páginas públicas, além de comprovar que páginas privadas ficam fora do artefato. Manter Mobile/Desktop aguardando G-WEB-3.

## Checkpoint — diagnóstico de prerender F-E (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree compartilhado preservado.
- Prerender TanStack com os nove caminhos públicos explícitos falha em `/areas-juridicas` com 404. Wrangler no Worker do mesmo ciclo responde 200 para a URL canônica sem barra e 307 para a forma com barra. O middleware temporário do Vite Preview confirmou a reescrita para a rota canônica, mas o 404 permaneceu; não é causa de barra final comprovada. Código de diagnóstico removido.
- `vite.config.ts` está igual ao HEAD. Build padrão Web passou, exit 0, e substituiu a saída parcial; `.output/public` tem zero `index.html`, portanto SSG continua NOT_VERIFIED. Avisos de bundler/dependências permanecem visíveis.
- Percentuais oficiais sem alteração: `55/112 MUST = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`. Sem promoção de aceite, CI, push ou revisão independente.
- Próximo passo exato: obter evidência do status/corpo das respostas no Vite Preview SSR sem rebuild integral e comparar com o Worker Nitro; corrigir apenas com integração suportada, preservar URLs canônicas e manter rotas privadas fora do prerender. Mobile/Desktop aguardam G-WEB-3.
- Resultado da reprodução isolada: Vite Preview serve `/`, `/planos`, `/privacidade` e `/termos` com 200, mas devolve o `NotFoundComponent` do app nas rotas `/areas-juridicas`, `/precos`, `/ajuda`, `/demo` e `/piloto`. Todas constam em `routeTree.gen.ts`, `rootRouteChildren` e no manifesto SSR; os arquivos não têm loader nem chamada explícita a `notFound()`. Próximo diagnóstico: comparar `router.matchRoutes` e a URL normalizada no server-entry com um caminho que serve, sob o mesmo Vite Preview. Não reativar prerender no build até esse teste passar.

## Correção de checkpoint — saída de preview F-E (2026-12-22)

- Corrige a hipótese registrada acima: o 404 era do `vite preview` apontado para `dist/client`/`dist/server`, artefatos antigos de 18/12, não da saída compilada atual. `npm --workspace apps/web run build` PASS, exit 0, gerou `.output`; importando o router SSR compilado, `getMatchedRoutes()` encontrou todas as nove URLs.
- `npx wrangler dev --config .output/server/wrangler.json --local --ip 127.0.0.1 --port 4400` serviu as nove rotas públicas com 200 e conteúdo atual. A verificação em `vite preview` não é válida para julgar a saída Nitro atual sem selecionar o diretório/runtime correto.
- SSG permanece NOT_VERIFIED: `.output/public` não contém HTML de rota. Próximo passo é validar um mecanismo suportado de prerender contra a saída Nitro atual e provar as nove páginas públicas, preservando exclusão de privadas. Percentuais oficiais inalterados; sem promoção de aceite, CI, push, revisão independente ou publicação.
- E2E adicional no Worker de `.output`: teste Chromium `--grep=catálogo` PASS 1/1 e `--grep=sitemap` PASS 1/1. Uma tentativa anterior com regex contendo `|` encerrou em erro de quoting de `cmd.exe` (exit 255); os dois filtros simples seguintes passaram. Isso é validação local focal, não CI nem cobertura multibrowser.

## Continuidade — FAQ WebKit e hidratação (2026-12-22)

- Projeto `dz23-juridico-ai`, branch `fatia/f1-01-api-foundation`, HEAD-base `ced34f8eedd4323fe620ef80862393a09afd7806`; alterações pré-existentes preservadas.
- Reprodução no Worker `.output`: primeiro clique no resumo da FAQ após `goto` foi perdido no WebKit durante hidratação; atraso de 500 ms fazia o clique funcionar. Corrigida a causa de UX: região FAQ sinaliza `aria-busy` e fica `inert` até hidratar. Teste aguarda a região ficar pronta.
- EVIDENCE: typecheck PASS (exit 0); ESLint dos dois arquivos tocados PASS (exit 0); build Vite/Nitro Cloudflare PASS (exit 0); E2E “explica o fluxo...” PASS 4/4 (Chromium, Firefox, WebKit e Chromium mobile; 1,9 min, inclui Axe). Avisos de bundler/dependências permanecem.
- Worker local interrompido após o teste. `git diff --check` PASS, exit 0. Nenhuma alteração em `ACEITE.csv`, sem CI remota, push, publicação ou revisão independente.
- Percentuais oficiais inalterados: frontend `55/112 MUST = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`.
- Próximo passo: `git diff --check` e inventário contínuo dos MUSTs Web ainda sem CI; ordem Web → Mobile → Desktop mantida.

## Continuidade — Lighthouse e listener local (2026-12-22)

- Identificado e encerrado o servidor Vite do workspace em `127.0.0.1:8082` (`vite dev --host 127.0.0.1`), conforme autorização histórica do dono para gerenciar os listeners 8081–8084. Verificação posterior: nenhum listener nesses quatro ports. Nenhum outro processo foi encerrado.
- Ambiente ainda reporta 651 processos Node; sem inferir causalidade.
- Lighthouse focal da home, três runs mobile simulados na saída `.output`, com cache oficial existente do `@lhci/cli@0.15.1`, escrita temporária fora do repositório: scores `0,79 / 0,82 / 0,96`, mediana `0,82`, exit 1 frente a 0,95. LCP = H1 (2,58–4,12 s), render delay = 80–87%, TBT = 14,5–47,5 ms; o AVIF móvel transferiu 20.363 bytes; oportunidade `unused-javascript` estimou 167 KiB/750 ms em dois runs. Causa raiz ainda não provada.
- Sem mudança de código de performance nem atualização de `ACEITE.csv`. Percentuais: 55/112 (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%).
- E2E público completo no Worker Wrangler da saída `.output`: `npx playwright test tests/e2e/public-site.spec.ts --reporter=line` — 80/80 PASS, exit 0, 8,8 min; 20 casos em cada Chromium, Firefox, WebKit e Chromium mobile; nenhum skip. Worker local encerrado depois.
- Próximo passo: investigar JS/hidratação da home com hipótese testável e medir contra baseline; depois repetir Lighthouse nas rotas públicas, sem afrouxar limite.

## Checkpoint — bundle público e regressão (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree contém alterações compartilhadas e não relacionadas, preservadas.
- `src/routes/__root.tsx`: QueryClientProvider carregado lazy na fronteira privada. Build Web PASS (exit 0); avisos conhecidos de bundler permanecem.
- Worker Wrangler local do build: GET `/` 200; coleta de requests no Chromium encontrou 22 scripts e zero chunks com `query`/`tanstack`. React Query não foi carregado na home pública.
- E2E público completo PASS 80/80, exit 0, Chromium/Firefox/WebKit/mobile Chromium, 5,1 min. Worker local encerrado.
- Não foi feito Lighthouse após a alteração; ganho em performance/scores permanece NOT_VERIFIED. Sem CI remota, ACEITE promovido, revisão independente, push ou publicação.
- Percentuais formais preservados: frontend `55/112 = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`.
- Próxima ação: Lighthouse A/B focal no build atual, depois otimizar só causa medida; investigar solução suportada para SSG e validar nove páginas públicas. Mobile/Desktop seguem aguardando G-WEB-3.

## Checkpoint — Lighthouse e refinamento de bundle Web (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree compartilhado preservado.
- E2E público completo no Worker do artefato atual: `npx playwright test tests/e2e/public-site.spec.ts --reporter=line` — 80/80 PASS, exit 0, Chromium/Firefox/WebKit/mobile Chromium. Build final `npm run build` PASS, exit 0; warnings Vite conhecidos de imports mistos e diretivas `use client` em dependências permanecem.
- Lighthouse CLI `0.15.1`: 27 coletas (3 x 9 rotas), saída em `%TEMP%\dz23-lhci-codex-current`; gates acessibilidade e boas práticas ≥0,95 e SEO 1,00 passaram em todas. Performance mediana: home 0,78; áreas 0,84; planos 0,85 (reprovaram); ajuda, demo, piloto e preços 0,99; privacidade e termos 1,00.
- Home: LCP 4,33 s; TBT 21 ms; CLS 0; LCP element H1; atraso de renderização do elemento ~729 ms; estimativa de JS não usado 171 KB, concentrada em `index-*.js`; transferência do bundle principal ~269,5 KB. Resultado não demonstra causalidade do split anterior. Tentativa experimental de lazy-load do toast Sonner mediu 0,94/0,80/0,77 e não reduziu bundle principal (703,9 KB bruto); foi revertida. Provider React Query permanece lazy na fronteira privada; verificação Chromium anterior para o mesmo código constatou zero scripts query/tanstack na home.
- `npm run typecheck` e ESLint focal de `src/services/query-client.ts` passaram antes da reversão do experimento de toast; a fonte voltou exatamente ao import estático previamente compilado/testado. Não há mudança funcional remanescente nesse serviço.
- Percentuais oficiais ainda `55/112 MUST = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`; nenhum item promovido. Site público não cumpre gate Lighthouse integral. Estimativa Web `5–9 semanas` permanece hipótese dependente de backend, CI e homologação, não uma previsão recalculada.
- EVIDENCE: `npm run build` | PASS | exit 0 | Worker `.output` atual. `npx playwright test tests/e2e/public-site.spec.ts --reporter=line` | PASS 80/80 | exit 0. CLI LHCI | FAIL no limiar de performance | exit 1; relatórios JSON preservados fora do repositório.
- Próximo passo exato: perfilar em conjunto o bundle compartilhado (source map/treemap somente temporário) e o atraso de renderização da H1, escolher uma divisão que remova código público comprovadamente não usado sem mudar autenticação/SSR, depois medir home e páginas em mediana comparável. Em paralelo dentro do Web, resolver bloqueio de CI e dependências de backend/homologação que impedem G-WEB-1/2/3; não abrir Mobile ou Desktop ainda.

## Checkpoint — redução do bundle público e gate Lighthouse (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree compartilhado preservado.
- `routes/auth/login.tsx` e `routes/auth/register.tsx` agora fazem import dinâmico do SDK Supabase somente quando a autenticação configurada é consultada ou quando o usuário envia credenciais. `services/query-client.ts` traz Sonner dinamicamente só ao mostrar falha de mutation, com falha de chunk registrada em console. Fluxos de autenticação configurados não foram exercitados por falta de ambiente real; nenhum contrato/segredo foi alterado.
- Source map temporário revelou Supabase (`230,21 KB`) como um chunk separado; bundle de entrada caiu de `703,91 KB` para `473,75 KB` bruto. Build final normal não tem source maps. Network check Chromium da home HTTP 200 requisitou 18 scripts e nenhum `client-*`, Supabase, Sonner ou QueryProvider.
- `npm run typecheck` PASS, ESLint focal de produção PASS; build normal PASS. E2E público completo após o split: `npx playwright test tests/e2e/public-site.spec.ts --reporter=line` PASS 80/80, Chromium/Firefox/WebKit/mobile Chromium (4,5 min). Uma primeira rodada 79/80 expôs condição de rolagem/hidratação no teste da FAQ; o WebKit focal falhou reproduzivelmente, após esperar a rolagem para o resumo e dois `requestAnimationFrame` passou; a rodada integral subsequente ficou verde.
- Lighthouse 27 runs/9 rotas pós-split (antes do experimento de preload): home 0,80; áreas 0,92; planos 0,92; piloto 0,93; ajuda/demo/preços 0,99; privacidade/termos 1,00. Acessibilidade, boas práticas e SEO 1,00 nas nove. Gate geral FAIL por quatro rotas. Home focal, após remover preload explícito do AVIF (a imagem continua no `picture` responsivo): 0,97/0,83/0,96, mediana 0,96, LCP 2,58 s, FCP 2,00 s, TBT 3 ms, CLS 0 e JS não usado ~83 KB. A mediana passa, mas a variabilidade e os outros três gates mantêm FE-13-05 PARTIAL.
- `ACEITE.csv` FE-13-05 continua PARTIAL, atualizado com dados do build atual; teste `npm test -- --run tests/frontend-acceptance-csv.test.ts` PASS 2/2; `git diff --check` PASS exit 0 após a atualização (Git emitiu somente avisos de conversão LF/CRLF). Depois de corrigir tipos do helper de frames, `npm run typecheck` PASS, ESLint focal PASS e WebKit FAQ focal PASS 1/1 contra o build final. E2E focal contra o build pós-preload: mobile Chromium hero 1/1 PASS. Percentuais oficiais confirmados: global 55/112=49,1%; W-1 22/29=75,9%; W-2 33/79=41,8%; nenhum item promovido.
- Próxima ação exata: repetir três medições da home para avaliar a estabilidade da mediana atual; depois investigar LCP/JS de `/areas-juridicas`, `/planos` e `/piloto`. Em paralelo no Web: resolver os MUSTs do CI e dependências de backend/homologação. Não iniciar Mobile/Desktop até G-WEB-3.

### Continuidade Web — regressão final do bundle e E2E (2026-12-22)

- Estado conferido: branch `fatia/f1-01-api-foundation`, HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado contém alterações de múltiplas frentes, preservadas.
- `npm run build` em `apps/web` PASS, exit 0. `npm run typecheck` PASS, exit 0. Permanecem avisos do bundler sobre imports dinâmicos/estáticos de Supabase, diretivas `use client` ignoradas em dependências e configuração Nitro `platform`; esses avisos não foram ocultados nem usados para promover gates.
- `E2E_START_SERVER=1 npm run test:e2e -- tests/e2e/public-site.spec.ts --reporter=line` PASS 80/80, exit 0, 9,6 min, em Chromium, Firefox, WebKit e Chromium mobile, 20 casos por projeto. A tentativa inicial de Playwright sem `E2E_START_SERVER` falhou por `ERR_CONNECTION_REFUSED` em `127.0.0.1:3000`; foi encerrada e substituída pela execução com o runner oficial iniciando o servidor. Não conta como falha de produto.
- O preload do AVIF da home está restaurado. Duas séries sem preload tiveram resultados instáveis (0,97/0,83/0,96; depois 0,84/0,79/0,96); não há evidência de ganho estável. O baseline das nove rotas permanece reprovado em performance em home (0,80), áreas (0,92), planos (0,92) e piloto (0,93). Acessibilidade, boas práticas e SEO passaram nas nove rotas nas medições registradas. FE-13-05 permanece PARTIAL.
- `git diff --check` PASS, exit 0, com avisos Git de conversão LF/CRLF no worktree. Nenhum item foi promovido em `ACEITE.csv`; sem CI remota, revisão independente, push, PR, merge ou publicação.
- Percentuais oficiais mantidos pela matriz: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. Mobile e Desktop seguem aguardando G-WEB-3.
- Próximo passo: corrigir as rotas públicas abaixo do gate de performance com medições repetíveis e verificar a saída de build/prerender; paralelamente, avançar os MUSTs de backend/CI e homologação exigidos por W-2/W-3. Não abrir Mobile antes de G-WEB-3.

## Checkpoint — isolamento de queries e Lighthouse Web (2026-12-22)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree compartilhado e alterações alheias preservados.
- Mudanças desta fatia: QueryClient e provider migrados para componente `PrivateArea` carregado lazy; a raiz pública não recebe query context. Listener de auth preservado dentro da área privada. Teste E2E novo comprova ausência dos scripts privados no público e carregamento ao abrir `/processos` sem sessão.
- Gates locais: typecheck PASS exit 0; ESLint focal PASS exit 0; `git diff --check` PASS exit 0; build produção PASS exit 0; E2E focal PASS 4/4 (Chromium/Firefox/WebKit/mobile Chromium), exit 0. Processo Vite reportou falha durante teardown após os passes. Auth real/backend não testados.
- Artefato final: entrada JS 446.577 bytes; chunk `PrivateArea` 28.845 bytes; nenhum `.map` em `.output/public/assets`.
- Lighthouse oficial: 27 runs/9 rotas. Performance mediana home 0,88, áreas 0,92, planos 0,88, preços 0,93, ajuda/demo/piloto 0,99, privacidade 0,93 e termos 0,94; gate 0,95 FAIL (exit 1). Acessibilidade, best practices e SEO 1,00 em todas. LCP mediano home 2.581 ms, áreas 2.844 ms, planos 3.508 ms, preços 2.855 ms, privacidade 2.809 ms; CLS 0. Home variou 0,88/0,99/0,79. JSONs em `%TEMP%\dz23-lhci-web-current-20261222-final`.
- ACEITE e progresso formal permanecem 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). FE-13-05/G-WEB-3 não promovidos. Sem CI, revisão independente válida, push ou publicação.
- Observação de ferramenta: um binário cacheado homônimo `lhci@4.1.2` foi executado durante descoberta e, após inspeção, apenas imprime uma saudação; a coleta usou o `@lhci/cli@0.15.1` oficial. Tentativa multiagente não entregou revisão válida: sete respostas de marcador, um só provedor após failover, `deadline_exceeded`, custo não confirmado.
- Próxima ação: medir/corrigir render delay e CSS bloqueante das páginas reprovadas sem afrouxar o gate; executar E2E público amplo; revisar os gates de backend/CI/homologação antes de qualquer início de Mobile. Nenhuma decisão de release solicitada ou executada.

## Checkpoint — diagnóstico de performance e próxima verificação (2026-12-23)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree amplamente compartilhado e dirty, preservado. Nenhum push/PR/merge/deploy.
- A página pública está com LCP text-based nas nove rotas. LHCI móvel simulado 27/27 concluiu e reprova performance nas rotas `/`, `/areas-juridicas`, `/planos`, `/precos`, `/privacidade`. Acessibilidade, boas práticas e SEO 1,00. Consulte `docs/frontend/perf/diagnosis-report.md` e comparativo para números por rota.
- Evidência de `/planos`: 171,5 KB de entry JS transferido, 24,4 KB CSS, fontes ~97 KB; um run teve 461 ms script evaluation e 1.194 ms element render delay, com outros runs de 485–528 ms. CSS global é 108,4 KB raw; audit reportou oportunidade 681 ms numa amostra. Variabilidade alta. A página já possui chunk de rota separado; o request log não mostra scripts privados. Nenhuma alteração adicional de performance foi feita.
- Tentativa diagnóstica com JavaScript bloqueado não foi válida: scripts ainda foram requisitados; LHCI encerrou exit 1 por ausência de assertions. Não conta como prova. Source map temporário gerado para inspecionar composição do entry, sem editar produto; executar build normal e confirmar zero `.map` antes de finalizar esta fatia.
- Revisão independente via agentes não ocorreu: ferramenta recusou novas threads pelo limite da sessão. E2E focal do `PrivateArea` 4/4 e typecheck/lint/build anteriores passaram; a suíte pública completa depois dessa alteração ainda falta.
- Percentuais inalterados: global 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%; G-WEB-3 não passou. `5–9 semanas` é hipótese anterior, não previsão confiável atual. Mobile/desktop não iniciados.
- Próximo passo: build normal, confirmar maps removidos, `npm test -- --run`, typecheck/lint e E2E público completo contra o runner oficial. Em seguida, coletar trace e Coverage real em `/planos` e `/areas-juridicas` para decidir uma alteração de renderização com evidência.

## Checkpoint — revalidação E2E WebKit (2026-12-23)

- Branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`. Worktree compartilhado e dirty; preservado.
- Matriz pública E2E integral: 83/84 PASS; um teste de sitemap + Axe sobre nove rotas excedeu 60 s apenas no WebKit. Aumentado o timeout específico para 120 s sem remover/ver reduzir assertions. Reexecução focal WebKit 1/1 PASS, exit 0, em 2,8 min. A suíte integral subsequente passou 84/84, exit 0, em 15,4 min (21 casos por projeto).
- Vitest 122 arquivos/346 testes PASS; typecheck PASS; build PASS (entry 446.577 bytes, chunk privado 28.845 bytes, zero `.map` público). LHCI 27 medições reprova performance em cinco rotas; as demais categorias passam.
- Percentuais sem alteração: frontend 55/112 (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). Sem G-WEB-3, CI remota ou revisão independente. Sem push/PR/merge/deploy.
- Próxima ação: investigar LCP nas rotas reprovadas sem relaxar gate e conferir diff/whitespace final. Não iniciar Mobile/Desktop antes do G-WEB-3.

## Checkpoint — análise de preload, LCP e trace (2026-12-23)

- Branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado e amplamente dirty preservado.
- Experimento removeu temporariamente o preload Source Serif, rodou LHCI 27 vezes e o restaurou. A fonte ainda é requisitada por `h1/h2/h3` globais; resultados comparativos não causais e sem benefício consistente. Decisão: manter preload.
- Trace CDP real contra build Worker: `/planos` LCP de texto em 504 ms nesta amostra sem throttling; CSS encerrou 430 ms, fontes ~396–399 ms, entry JS 513 ms. Trace JSON em `%TEMP%\dz23-planos-lcp-trace.json`; spec temporária de coleta removida. O dado não substitui trace sob throttling.
- `npm run build` e `npm run typecheck` PASS exit 0 após restaurar preload. `git diff --check` PASS exit 0. Lighthouse no experimento sem preload: gate performance FAIL em home (0,80), áreas (0,86), planos (0,87), privacidade (0,94); não promover FE-13-05.
- Progresso oficial inalterado: global 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%). Sem CI remoto, revisão independente, push/PR/merge/deploy.
- Próximo: trace comparável sob throttling e teste focal de CSS crítico/fontes; só depois alteração isolada e repetição do gate completo. Mobile/Desktop continuam dependentes de G-WEB-3.

## Checkpoint — rollback do experimento `content-visibility` (2026-12-23)

- Branch `fatia/f1-01-api-foundation`, SHA `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado e dirty, preservado.
- Experimento de sete seções com `content-visibility:auto` removido após sinais conflitantes: E2E candidata 88/88, CLS <0,1; LHCI 27 runs, performance abaixo de 0,95 em oito rotas; trace throttled mostrou LCP melhor na home, pior em planos e Layout mais alto nas duas. Não há causalidade demonstrada. Fonte final volta ao estado da E2E 84/84.
- `npm run build` PASS (CSS 108,44 KB raw), typecheck PASS, lint PASS, `git diff --check` PASS exit 0. Testes temporários removidos e nenhum sourcemap público. Lighthouse final correspondente ao rollback não foi repetido; as 27 medições citadas são da candidata rejeitada.
- MCP multiagente: três papéis tentados; respostas não utilizáveis de um caractere e só um provedor observado. Sem revisão independente. Provider indicou custo em dinheiro desconhecido.
- Percentuais formais sem promoção: 55/112 MUST global (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). Próximo: parear trace Lighthouse e examinar CSS/fonts sem mudar threshold; G-WEB-3 permanece pendente.


## Atualização do checkpoint — rebaseline Web (2026-12-23)

- Build de produção local recompilado após rollback das regras content-visibility; branch fatia/f1-01-api-foundation, HEAD ced34f8eedd4323fe620ef80862393a09afd7806, worktree compartilhado e dirty. Lighthouse @lhci/cli 0.15.1 sobre Worker do .output, 27 runs (3x9), exit 1 por performance minScore 0,95. Medianas: / 0,81/LCP 4.267 ms; /areas-juridicas 0,86/3.687 ms; /planos 0,87/3.644 ms; /precos 0,99/1.866 ms; /ajuda 0,93/2.892 ms; /demo 0,92/2.963 ms; /piloto 0,99/1.891 ms; /privacidade 0,99/1.845 ms; /termos 0,94/2.708 ms. Só 8/27 amostras individuais atingiram performance >=0,95; 3/9 medianas de rota passaram. Acessibilidade, boas práticas e SEO passaram em todas as rotas. Relatórios em apps/web/.lighthouseci/lhr-*.json.
- Baseline renovado no build após rollback. Build, typecheck, lint e whitespace gate passaram; LHCI falhou no requisito de performance, não por indisponibilidade da ferramenta. Sem mudança de código nesta coleta.
- ACEITE.csv inalterado: frontend 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). G-WEB-3 continua reprovado. Web permanece ativo; Mobile/Desktop não iniciados conforme ordem do GOAL.
- Próximo passo: trace/coverage pareado da home e /planos, isolar atraso de renderização e bundle inicial, aplicar uma alteração mensurável por vez e repetir gates públicos. Nenhum push/PR/merge/deploy.


## Trace CDP complementar (2026-12-23)

- Trace local Chromium/CDP do build final, mobile viewport 390x844, CPU 4x, RTT 150 ms, download 1,6 Mbps, três navegações em cada rota. Home LCP = H1: 1.584/1.504/1.564 ms, mediana 1.564 ms; FCP igual ao LCP nas três. /planos LCP = parágrafo: 1.300/1.320/1.380 ms, mediana 1.320 ms; FCP igual ao LCP nas três. Home teve 5–6 long tasks por run, 50–224 ms; /planos 3–4, 53–127 ms. São medições CDP e não equivalem aos scores LHCI simulados; não usar a diferença entre instrumentos como ganho ou regressão. A leitura de cobertura V8 não produziu bytes usados válidos (ranges incluem módulo inteiro), por isso foi descartada.
- Extração V8 de bytes usados descartada: ranges em nível de módulo não permitem uma soma válida. Lighthouse continua o gate, CDP é diagnóstico complementar; métricas entre instrumentos não são comparáveis.
- O Worker local na porta 3302 foi encerrado após a coleta. Nenhuma alteração de produto. Progresso e G-WEB-3 inalterados.

## Candidato de logos responsivas e gate E2E (2026-12-23)

- Branch `fatia/f1-01-api-foundation`; HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado e amplamente dirty, preservado.
- Variantes WebP transparentes 160×51, 320×101 e 480×152 adicionadas e usadas em dez `<img>` em nove arquivos. Build, typecheck e lint passaram (exit 0). Playwright confirmou `srcset` responsivo e inspeção visual em 390px/mobile e desktop. Lighthouse transferiu 8.232 bytes para variante 320px vs 25.372 bytes da marca original no baseline; ganho comprovado restrito a esse recurso.
- LHCI 27 amostras completadas, exit 1; quatro medianas de rota falharam performance (home .80, áreas .92, ajuda .93, privacidade .94). Amostras inconsistentes não demonstram causalidade nem melhora geral. A11y, boas práticas e SEO passaram nas rotas medidas.
- E2E público candidato inicialmente 83/84; falha isolada reproduzida em Firefox ao navegar para `/processos` no teste de carregamento do cliente privado. Inspeção do snapshot mostrou erro de import dinâmico no HMR; o H1 SSR aparecia antes da hidratação e a próxima navegação abortava o carregamento. O teste agora aguarda `networkidle` antes de recolher os scripts públicos e iniciar a navegação privada; nenhuma assertion foi removida. Teste focal Firefox 1/1 PASS e suíte integral seguinte 84/84 PASS (exit 0) em 6 min.
- Progresso oficial sem mudança: global 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). Sem CI remota, revisão independente ou aprovação G-WEB-3. Nenhum push/PR/merge/deploy.
- Próximo passo: continuar investigação de performance Lighthouse, pois quatro rotas ainda não atendem ao mínimo. Mobile/Desktop aguardam G-WEB-3.

## Revalidação após sincronização de hidratação (2026-12-23)

- `node scripts/run-e2e.mjs tests/e2e/public-site.spec.ts --project=firefox --grep "carrega o cliente de consultas" --reporter=line`: 1/1 PASS, exit 0.
- `node scripts/run-e2e.mjs tests/e2e/public-site.spec.ts --reporter=line`: 84/84 PASS, exit 0, 6,0 min, cobrindo Chromium, Firefox, WebKit e Chromium mobile. Mudança de teste: aguardar estado networkidle depois do H1 SSR para garantir que os módulos de hidratação terminem antes de outra navegação.
- Isso remove a falha de teste desta candidata, mas não altera o resultado Lighthouse: quatro rotas seguem abaixo do gate de performance. Logo reduz bytes do próprio recurso; não existe evidência de ganho sistêmico de Lighthouse. Revisão independente/CI remota/G-WEB-3 seguem ausentes.

## Triagem de prioridade da imagem e gate completo (2026-12-23)

- Hipótese testada: imagem principal com preload/fetchPriority high compete com CSS/JS apesar de LCP móvel textual. Preload e prioridade alta removidos temporariamente. Triagem home 3x variou 0,81–0,98 (mediana .96; LCP mediano 2.555 ms), sem estabilidade.
- Gate LHCI completo do build candidato logo responsiva + alteração de prioridade: 27/27 coleta, assertions exit 1. Medianas perf/LCP (ms): `/` .81/4.139; `/areas-juridicas` .93/2.863; `/planos` .87/3.635; `/precos` .99/1.899; `/ajuda` .94/2.776; `/demo` .92/2.970; `/piloto` .94/2.734; `/privacidade` .94/2.721; `/termos` .94/2.742. Só `/precos` passou a meta. Baseline tinha .80/4.253 ms na home e três rotas de performance aprovadas; esta comparação não comprova causalidade.
- Preload e `fetchPriority="high"` restaurados. No estado final: build PASS (exit 0; entry 446,58 KB; zero sourcemaps públicos), lint PASS (exit 0), typecheck PASS (exit 0) e `git diff --check` PASS (exit 0, com avisos de normalização CRLF em arquivos tracked). A E2E pública 84/84 PASS foi executada antes da alteração temporária, com o estado de produto restaurado; a única mudança depois foi corrigir a sincronização de hidratação do teste.
- Próximo: investigar bundle/layout e repetibilidade Lighthouse sem relaxar o gate. G-WEB-3 e os MUSTs pendentes continuam impedindo avançar Mobile/Desktop.

## Candidato hero `fetchPriority=low` (2026-12-23)

- Chromium aplicava `High` à imagem mesmo sem preload explícito; por isso o teste isolado anterior era inconclusivo. Novo candidato remove preload do hero e usa `fetchPriority="low"`, sem mudar dimensões, source set ou conteúdo visual. LHCI confirmou prioridade `Low`, 20.363 transfer bytes por run.
- Home Lighthouse triagem 3x: scores .80/.89/.83, mediana .83; LCP mediano 3.729 s. Gate integral: 27/27 runs, exit 1. Medianas performance/LCP (ms): `/` .86/3.628; `/areas-juridicas` .89/3.390; `/planos` .89/3.411; `/precos` .94/2.729; `/ajuda` .93/2.816; `/demo` .92/2.968; `/piloto` .94/2.776; `/privacidade` .95/2.683; `/termos` 1,00/1.710. Duas rotas passaram; sete abaixo da meta. Frente ao build anterior sem prioridade explícita, home subiu .81→.86/LCP 4.139→3.628 s, planos .87→.89 e áreas caíram .93→.89; os demais scores oscilaram. Não promove FE-13-05.
- `node scripts/run-e2e.mjs tests/e2e/public-site.spec.ts --reporter=line`: 84/84 PASS, exit 0, 6,2 min, quatro projetos. E2E focal confirmou priority low, nenhum preload para `hero-office` e imagem carregada com largura natural >0. Logo responsiva permanece e é verificada.
- `npm run build`, `npm run lint`, `npm run typecheck` passaram; `npm test -- --run` passou com 122 arquivos/346 testes, exit 0; E2E pública passou 84/84, exit 0. `git diff --check` passou, exit 0; warnings apenas de conversão LF→CRLF de arquivos existentes no working copy. LHCI exit 1 continua impedindo G-WEB-3; manter progresso oficial sem promoção de requisito. Sem CI remota, push, PR ou deploy.
- Próximo: seguir work items Web pendentes e medir performance/LCP com variação controlada; não iniciar Mobile/Desktop antes de G-WEB-3.

## Experimento tipográfico rejeitado e trace atualizado (2026-12-23)

- `text-wrap: pretty` foi removido e restaurado. CDP mediano mudou só 24–60 ms nas rotas mobile avaliadas; Lighthouse home scores .81/.81/.86 (LCP 4.283/4.259/3.622 s; TBT 33/4,5/10 ms; CLS 0). Screenshots quase iguais; sem ganho, preservado acabamento original.
- Trace controlado candidato hero low (3 execuções/rota, viewport 390×844, CPU 4x, RTT 150 ms, download 1,6 Mbps, cache desabilitado): LCP/FCP mediano `/` 1.392 ms (H1), `/planos` 1.228 ms (P), `/areas-juridicas` 1.236 ms (P). Home CSS acaba ~767 ms; fontes ~1.993 ms; entry JS ~2.212 ms; imagem hero baixa prioridade termina ~1,55 s.
- Worker da porta 3304 parado. Depois da restauração, `npm run build`, `npm run lint` e `npm run typecheck` passaram (exit 0). Sem mudar `ACEITE.csv`; progresso oficial 49,1% global, W-1 75,9%, W-2 41,8%. Próximo: localizar o render delay Lighthouse com profiling antes de nova otimização; G-WEB-3 ainda falha.

## 2026-12-23 — triagem da discrepância Lighthouse/LCP
- Inspecionados os três JSONs LHR recentes da home (hero low, tipografia original, porta 3000). LCP clássico 3,204/3,628/4,303 ms; render delay do audit element 2,577/3,117/3,813 ms, mas `lcp-phases-insight` registra 923/680/749 ms. Main-thread work total 1,927/1,849/1,469 ms; maior tarefa 261/288/152 ms.
- Os dados sumarizados divergem e não provam a causa raiz. Não foi feita alteração de produto nem promoção de aceite. Próximo passo: trace bruto de uma execução controlada para conciliar eventos. Gate Lighthouse continua FAIL; progresso global 49,1%, W-1 75,9%, W-2 41,8%. ETA não confiável.

- Trace bruto de uma amostra Lighthouse isolada (home, mobile, simulate) executado e coletado com `--save-assets`: CLI exit 0, score 0,96, LCP Lighthouse 2.313 ms; evento Chromium `largestContentfulPaint::Candidate` para H1 a 1.155,5 ms; fontes carregadas a 1.350,7/1.450,2 ms. Hipótese de espera por fonte não é sustentada nesta amostra. Divergência entre métrica Lighthouse transformada e evento do trace permanece; uma amostra não permite aceitar o gate. Trace temporário extraído e removido; Worker encerrado.

## 2026-12-23 — candidato `content-visibility` abaixo do hero
- Branch/HEAD não alterados por esta fatia. Mudança apenas em `apps/web/src/styles.css` para conteúdo principal inferior ao hero, dentro de suporte do navegador. Baseline trace mostrou Layout 432,9 ms com 515 dirty objects/772 elementos.
- `npm run build`, `npm run lint`, `npm run typecheck`: PASS, exit 0; E2E `npm run test:e2e -- tests/e2e/public-site.spec.ts --reporter=line`: 84/84 PASS, exit 0 em 5 min; screenshots e navegação inspecionados em desktop/mobile, sem overflow.
- Triagem DevTools 3x: score 0,95/0,96/0,95; LCP 2.155/2.334/2.252 ms; TBT 103/89/101 ms; style/layout 391/561/574 ms; baseline 0,87/0,87/0,88; LCP 2.640/2.380/2.442 ms; TBT 272/335/286 ms; style/layout 1.054/911/904 ms.
- LHCI full `simulate`: 27 runs, exit 1. Medianas perf/LCP: home 0,81/4.274 ms, áreas 0,92/2.832, planos 0,88/3.562, preços 0,94/2.732, ajuda 0,93/2.782, demo 0,92/2.896, piloto 0,93/2.774, privacidade 0,95/2.655, termos 1,00/1.766. Performance 2/9, accessibility/best practices/SEO 9/9. FE-13-05 continua PARTIAL; G-WEB-1/G-WEB-3 sem aprovação. Aceite, percentagem e ordem de plataforma permanecem sem promoção.
- Servidores de diagnóstico encerrados; sem push/PR/merge/deploy. Agente revisor independente não executado, pois a sessão informou limite de threads de agentes alcançado. Próximo: medir scroll/placeholder área em viewport estreita e continuar causa de discrepância entre trace paint e métrica Lighthouse.

## 2026-12-23 — placeholder responsivo
- `apps/web/src/styles.css`: reserva intrínseca da seção jurídica agora tem valores por breakpoint, com objetivo de aproximar a altura provisória da seção ativada.
- Build/lint/typecheck PASS, exit 0; E2E público repetido após a alteração: 84/84 PASS, quatro projetos de browser, exit 0 (4,2 min). `git diff --check` PASS, exit 0, avisos LF/CRLF.
- Medida exploratória de scrollHeight em 320/390/768/1024px variou durante ativação de conteúdo lazy em todo o documento e não isolou a seção. Não declarar estabilidade visual comprovada.
- LHCI completo não foi repetido após os novos valores; gate de performance e FE-13-05 seguem sem validação para este estado. Percentual oficial não muda: global 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%).
- Sem commit, push, PR, merge ou deploy. Revisão independente indisponível pelo limite de threads. Próximo passo: capturar métrica isolada da seção antes/depois da ativação e executar o gate Lighthouse completo do estado atualizado.

## 2026-12-23 — placeholder refinado e LHCI
- Reserva intrínseca da seção `#areas-juridicas` ajustada: 2634px até 359px; 2438px entre 360–639px; 1325px entre 640–1023px; 966px a partir de 1024px.
- Build, lint e typecheck PASS, exit 0. Medida direta placeholder/ativado: 320px 0px; 360px +136px; 390px 0px; 768px 0px; 1024px 0px; 1440px −48px. Há variação residual na faixa 360–639px e no desktop largo.
- E2E pública: 84 casos em quatro projetos; `test-results/.last-run.json` PASS e zero falhas. O servidor de teste reportou falha de lifecycle no encerramento; o exit code do wrapper não ficou preservado (NOT_VERIFIED).
- LHCI 0.15.1, 27 coletas, exit 1. Medianas performance/LCP: home .82/4168ms; áreas .88/3514ms; planos .88/3585ms; preços .99/1911ms; ajuda .93/2844ms; demo .92/2880ms; piloto .94/2729ms; privacidade 1.00/1744ms; termos .95/2654ms. A11y, boas práticas e SEO = 1,00 nas nove rotas. Só 3/9 passam performance; FE-13-05 permanece PARTIAL.
- Percentual oficial permanece global 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%). Nenhum commit/push/PR/merge/deploy. Revisão independente não disponível nesta sessão. Próximo passo: localizar o atraso de LCP nas rotas home/áreas/planos nos relatórios LHCI e propor um experimento causal do critical path, antes de ajustar mais CSS de placeholder.

## 2026-12-23 — diagnóstico comparativo do LCP
- No build atual, uma amostra Lighthouse `simulate` na home teve score .80 e LCP 4237ms; trace Chromium marcou o H1 como LCP ~840ms. As fases observadas (TTFB ~47 + render delay ~793ms) somam ~840ms.
- Uma coleta isolada com Lighthouse CLI `devtools`, mobile e throttling padrão, no mesmo build/rota, registrou score .93, LCP/FCP 2332ms, TBT 158ms, CLS .0158; o evento LCP do trace também foi 2332ms.
- Evidência mostra divergência entre simulação e throttling aplicado nas amostras, não identifica a causa nem valida meta sustentada. Método e thresholds do CI não foram alterados; 27/27 `simulate` continua reprovado, 3/9 rotas passam; FE-13-05 PARTIAL. Próximo: repetir `devtools` três vezes e inspecionar artefatos das fases de renderização para esclarecer a discrepância.

## 2026-12-23 — repetição `devtools`
- Três coletas Lighthouse 12.6.1 mobile `devtools` da home/build atual: scores .93/.92/.88, mediana .92; LCP/FCP 2332/2452/2302ms, mediana 2332ms; TBT 158/151/345ms, mediana 158ms; CLS .0158 nas três. Amplitude do LCP 150ms. Trace da primeira coleta confirma H1 LCP a 2332ms.
- Breakdown main-thread em uma coleta: total 2,3s, script evaluation 706ms, style/layout 613ms, other 792ms, paint 71ms, HTML parse 55ms e script parse/compile 22ms. Audit estimou 148KiB unused JS entre `client` e `index`; recurso CSS render-blocking com economia estimada 0ms. Indicadores ainda correlacionais.
- `devtools` não substitui o gate CI `simulate`: FE-13-05 continua PARTIAL e 27/27 gate atual segue exit 1 (3/9 rotas ≥.95). Próximo passo é perfilar timing dos chunks e trabalho da main thread antes de experimentar code splitting, preservando SSR e hidratação.

## 2026-12-23 — preload Inter, experimento descartado
- Evidência: hero H1 é LCP/Source Serif; request Inter chega após CSS quando retirado preload. Três runs Lighthouse `devtools` no estado baseline: LCP mediano 2332ms, TBT158ms, score .92. Três runs sem preload Inter: LCP2382ms (+50ms), TBT220ms (+62ms), score .93, CLS igual .0158; amplitude LCP aumentou de 150ms para 538ms. A diferença de LCP cabe no ruído observado e não mostra benefício.
- O preload Inter foi restaurado. Build, lint e typecheck após restauração PASS, exit 0. O estado voltou ao mesmo baseline do gate `simulate` anterior; thresholds não foram alterados. Nenhum aceite promovido.
- Próximo passo: usar o trace para atribuir o `Layout` de 314ms/206 dirty objects e o RunTask de 485ms durante o caminho crítico do LCP; considerar refatoração apenas depois de localizar quais nós/componentes pertencem a esse trabalho.

## Checkpoint — 2026-12-23 (preload Source Serif)
- Experimento `Source Serif preload` encerrado e rejeitado: gate oficial Lighthouse `simulate` falhou (exit 1), performance ≥.95 em 4/9; home mediana .81/LCP 4.252s vs gate anterior .82/4.168s. Preload restaurado; preload Inter preservado.
- E2E pública do candidato: 84/84 PASS, exit 0. Isso comprova rotas/interações cobertas, não performance.
- Percentuais oficiais mantidos: geral 49,1%, W-1 75,9%, W-2 41,8%; nenhuma promoção de requisito. G-WEB-3 continua pendente e bloqueia a sequência Mobile/Desktop.
- Próximo passo: investigação orientada pelo trace do gate Lighthouse para explicar render delay/LCP da home; não aceitar resultado `devtools` como substituto do CI `simulate`.

## Checkpoint — 2026-12-23 (trace e bundle)
- Três Lighthouse diagnósticos `simulate` da home com traces: scores .82/.82/.99; LCP modelado 4021/4201/1675ms e H1 paint observado 822/924/540ms. Variação alta; observed trace não substitui a métrica do gate.
- Primeiro trace: CSS termina +609ms, fontes +620/+632ms, entry +727ms, H1 paint +822ms. Sequência correlacionada, sem causa isolada comprovada. Terceira run pinta H1 +540ms antes de terminar as fontes, então não se aceita hipótese de fonte necessariamente bloqueando.
- Source map temporário usado para treemap; build normal restaurado, `.output/public` sem sourcemaps. Entry 446KB bruto/175KB transferidos; audit marca 187KB sem execução nesta carga. Não implica código removível; ReactDOM e router são necessários para hidratação/rotas atuais.
- Sem alteração de produto e sem mudança oficial de percentual. Progresso 49,1% geral, W-1 75,9%, W-2 41,8%. G-WEB-3 segue reprovado conforme gate integral anterior.
- Próximo: inspecionar configuração oficial de TanStack Start/Vite para otimização suportada de hidratação ou preload e desenhar experimento A/B reversível; preservar SSR e interações da landing.

## Checkpoint — 2026-12-23 (acesso mobile, Sofia e rodapé)

- Projeto: `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD de base `ced34f8`. Worktree compartilhado permanece dirty; nenhuma limpeza/reset executada.
- Objetivo da fatia: completar o bloco de celular inspirado no Brizu, integrar orientação da Sofia no site e harmonizar rodapé público. Implementado em `apps/web/src/components/public/MobileAccessSection.tsx`, `SofiaSiteAssistant.tsx`, `PublicPageShell.tsx`, `apps/web/src/routes/index.tsx`, `__root.tsx`; assets da mascote em `apps/web/public/sofia/`; E2E focal em `apps/web/tests/e2e/public-site.spec.ts`.
- Evidências: typecheck PASS; lint PASS; build PASS; E2E Chromium do carrossel 1/1 PASS e mobile/Sofia-presença 1/1 PASS; manual browser confirmou diálogo e resposta local da Sofia e a seção mobile. `git diff --check` sem erros, com avisos LF/CRLF. Build não publicado.
- Limites: não há aplicativo DZ23 publicado na Play Store/App Store; install prompt depende do browser e iOS recebe instruções manuais. Assistente Sofia faz orientação local curada, sem LLM/backend. Integração e dados reais continuam fora desta fatia. Browser registrou avisos de preload de fontes; sem erros JS.
- Percentuais oficiais sem mudança: geral 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. G-WEB-3, performance global, CI remota, revisão independente e homologação seguem pendentes. Mobile/Desktop do produto não são considerados concluídos.
- Sem push, PR, merge, deploy ou mudança de backend. Próximo passo exato: retomar E2E público amplo depois desta fatia, registrar eventuais regressões; continuar o gate Web/Lighthouse antes de promover qualquer requisito.

## Checkpoint — referência mobile e retestes públicos (2026-12-23)
- Objetivo: completar a seção web mobile indicada na referência do Brizu, sem sugerir que os apps estejam publicados, e corrigir as falhas de title/interação vistas na suíte pública mobile.
- Alterações: `apps/web/src/components/public/MobileAccessSection.tsx` inclui status explícito Android/Google Play e iPhone/App Store, ambos não publicados. `apps/web/src/routes/__root.tsx` deixa o 404 usar título próprio; `apps/web/src/routes/ajuda.tsx` torna a busca imediatamente disponível. `apps/web/tests/e2e/public-site.spec.ts` valida status das lojas e sincroniza as rotas antes das interações.
- Gates: typecheck PASS; lint PASS; build PASS; Playwright focado mobile (acesso mobile e 404) PASS 2/2; `git diff --check` PASS. A suíte pública completa anterior foi 89/92; não foi repetida integralmente após a última correção. A instância isolada de dev falhou por timeout frio e foi encerrada; o servidor preexistente 3000 permaneceu ativo.
- Progresso oficial preservado: global 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). G-WEB-3 pendente; mobile e desktop seguem bloqueados pela ordem de aceite do GOAL. Sem push, PR, merge, tag ou deploy.
- Próximo passo exato: repetir a suíte pública completa no servidor aquecido e resolver qualquer falha residual; em seguida executar gates de Lighthouse e homologação que ainda impedem G-WEB-3.

## Checkpoint — identidade mobile da seção pública (2026-12-23)
- A seção `#acesso-mobile` apresenta a marca DZ23 e o título “DZ23 no seu celular”, junto da prévia de interface, CTA PWA e estado explícito de que os apps não estão nas lojas. O teste E2E assertivo foi atualizado para o novo título.
- Verificação desta edição: lint, typecheck, build e `git diff --check` PASS; Playwright focal 4/4 PASS em Chromium, Firefox, WebKit e Chromium mobile. Build mantém avisos de bundling de `use client` oriundos de bibliotecas de terceiros.
- Não houve mudança de aceite ou escopo para app nativo: 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). E2E público integral, auditoria visual responsiva documentada e Lighthouse integral ainda não foram executados após esta alteração.
- Próxima ação: executar regressão pública integral em quatro navegadores no estado atual; depois continuar investigação causal do Lighthouse `simulate` para as rotas `/`, `/areas-juridicas` e `/planos`, sem relaxar o threshold.
- Regressão pública integral concluída: `npx playwright test tests/e2e/public-site.spec.ts --workers=1 --reporter=line` — 92/92 PASS, exit 0, 18,1 min. Cenário da seção mobile passou nos quatro projetos.
- Próxima ação atualizada: continuar a investigação causal do Lighthouse `simulate` para `/`, `/areas-juridicas` e `/planos`, sem relaxar o threshold; regressão visual documentada em desktop/tablet/celular ainda pendente.

## Checkpoint — favicon, PWA e marca compacta (2026-12-23)
- As rotas públicas deixaram de requisitar o PNG vertical de 110.090 bytes como ícone e rodapé. Novos assets: favicon 32×32 (1.127 B), Apple touch icon (10.835 B), PWA 192/512 (11.682/49.246 B), wordmark mark transparente WebP 160×212 lossless (14.208 B). Footer, ícone colapsado e falha de autorização usam a marca compacta; manifestação PWA lista 192/512.
- Evidência: E2E focal metadados/wordmark/ícones/manifesto e não-requisição do PNG antigo 8/8 em quatro projetos; unitária de marca e budgets 6/6; lint focal e build PASS depois da última atualização de `SidebarLayout`; typecheck PASS antes dessa troca final de caminho de asset. `git diff --check` PASS (só avisos de normalização LF/CRLF). Warnings Vite de `platform` e diretivas `use client` em dependências continuam visíveis.
- Lighthouse CI não foi executado após a mudança porque o CLI não está instalado/disponível no workspace/PATH/cache local. Peso por arquivo foi medido e o browser confirmou a ausência do PNG antigo; não se atribui melhoria global de LCP/performance. `ACEITE.csv` segue inalterado; 55/112 MUST, W-1 22/29, W-2 33/79.
- Próximo passo: executar Lighthouse `simulate` no build atualizado quando a CLI autorizada estiver disponível; sem isso, continuar a investigação com os dados anteriores e manter FE-13-05 PARTIAL. Não abrir Mobile/Desktop antes de G-WEB-3.
- Regressão pública integral repetida após as alterações de marca: 92/92 PASS, exit 0, 15,2 min, quatro projetos. Confirma os cenários do manifesto/favicon, rodapé, mobile e segurança de sessão.
- `git diff --check` foi repetido após o registro: PASS; avisos permanecem somente de normalização LF/CRLF.

## Checkpoint — resposta inválida do detalhe (2026-12-23)
- `FE-05-02` coberto por teste React Testing Library com cadeia real de cliente HTTP, serviço, hook e componente. API sintética devolve HTTP 200 sem campo obrigatório `id`; parser rejeita, componente mostra `Detalhes indisponíveis`, e título inválido não chega ao DOM.
- Vitest focal 1/1 PASS (exit 0); ESLint focal PASS (exit 0); typecheck PASS (exit 0). Linha de aceite atualizada para LOCAL_VERIFIED; sem evidência CI para o estado corrente, então nenhum status CI foi promovido.
- Progresso CI oficial permanece 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Worktree compartilhado continua dirty e preservado. Sem commit/push/PR/merge/deploy.
- Próximo passo: executar Lighthouse CI no build atual se a dependência local autorizada estiver disponível; investigar a rota crítica mantendo o threshold de .95, depois concluir a homologação G-WEB-3 antes de iniciar Mobile e Desktop.
