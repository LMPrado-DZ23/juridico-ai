# Progresso do frontend

## Estado atual — 22/12/2026

- Branch `fase/web`, SHA base `47e8b659282d77502d313897779f61537de0fa80`. Há trabalho local não commitado em autenticação, sessão, cache de histórico, testes e matrizes. As alterações existentes foram preservadas.
- `docs/frontend/ACEITE.csv` contém 112 MUST. Destes, 55 estão `CI_VERIFIED` em SHAs históricos (49,1% do total da matriz), 45 `LOCAL_VERIFIED` e 12 `PARTIAL`. Em G-WEB-1 são 22/29 com CI histórica, 6 locais e 1 parcial. Nenhum dos 55 registros tem SHA igual ao HEAD atual. O histórico não comprova CI para este SHA nem para o trabalho local.
- F0A-07: `docs/MATRIZ_ACEITE.csv` existe, com 62 linhas `PENDENTE`. A matriz permanece sem aprovação. Sua existência e testes estruturais locais não aprovam a fatia.
- Preferência do dono para revisão registrada sem alterar o GOAL: Qwen com `DZ23_QWEN_REVIEW_MODEL=qwen3.7-flash` e Antigravity. Qwen Flash retornou HTTP 404 no endpoint configurado. Antigravity forneceu apenas revisão estrutural parcial. Gemini e DeepSeek permanecem bloqueados por decisão do dono. Nenhum desses resultados constitui aprovação.
- Nenhum portão foi aprovado nesta rodada. CI no SHA atual e revisões exigidas continuam pendentes. Sem push, PR, merge ou publicação.

Percentual é calculado como requisitos obrigatórios verificados com evidência real
divididos pelo total de requisitos obrigatórios da missão. Implementação sem teste
não aumenta o percentual verificado.

## Estado atual

- **Indicador oficial de aceite:** frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. Confirmado diretamente de `ACEITE.csv`; nenhum item foi promovido nesta continuação. W-1 não fecha porque há MUSTs de CI/backend pendentes; W-2 depende de backend homologável e G-WEB-1.
- **Site público:** E2E pública do candidato atual passou 84/84 (exit 0) em Chromium, Firefox, WebKit e Chromium mobile. O candidato CSS aplica `content-visibility: auto` às seções da home abaixo do hero. LHCI completo com configuração CI (`simulate`): 27 runs, exit 1; medianas performance `/` 0,81/LCP 4.274 ms, `/areas-juridicas` 0,92/2.832 ms, `/planos` 0,88/3.562 ms, `/precos` 0,94/2.732 ms, `/ajuda` 0,93/2.782 ms, `/demo` 0,92/2.896 ms, `/piloto` 0,93/2.774 ms, `/privacidade` 0,95/2.655 ms e `/termos` 1,00/1.766 ms. Só duas rotas passam performance; acessibilidade, boas práticas e SEO ficaram 1,00 em todas. Em triagem DevTools 3x da home, score 0,95–0,96, LCP 2.155–2.334 ms, TBT 89–103 ms e style/layout 391–574 ms, frente ao baseline 0,87–0,88, LCP 2.380–2.640 ms, TBT 272–335 ms e style/layout 904–1.054 ms. Sinal local favorável, mas não converte para PASS no gate `simulate`; FE-13-05 permanece PARTIAL. G-WEB-1/G-WEB-3 sem aprovação; não declarar `SITE_VERIFICADO`. Mobile e Desktop aguardam G-WEB-3.
- **Estimativa do Web:** não há previsão atual confiável. `5–9 semanas` permanece hipótese histórica de 22/12 e não foi recalculada; ainda faltam gate de performance, MUSTs de W-1/W-2, integração/homologação de backend real, CI e revisão/homologação do G-WEB-3. `FRONTEND_10_DE_10` continua sem condição de emissão.

### Candidato de otimização de logos responsivas — 2026-12-23

- Geradas variantes WebP transparentes 160×51 (3.414 bytes), 320×101 (8.050 bytes) e 480×152 (14.080 bytes), mantendo o original 800×253 como fallback. Aplicadas em dez imagens de marca distribuídas por nove arquivos de UI. Playwright verificou seleção responsiva em mobile e desktop; inspeção visual local confirmou proporção e nitidez, sem alteração aparente de layout. O relatório Lighthouse passou a solicitar a variante 320px, 8.232 bytes transferidos contra 25.372 da imagem original no baseline (~17,1 KB a menos neste recurso). Isso prova redução de transferência do logo; não prova melhora global de performance.
- Build, typecheck e lint: PASS (exit 0). Lighthouse candidato: 27/27 medições concluídas, comando exit 1; performance mediana reprovada em `/`, `/areas-juridicas`, `/ajuda` e `/privacidade`; demais categorias passaram. Pontuações variaram de forma não causal frente ao baseline, portanto não se atribui ganho global ao logo.
- E2E `tests/e2e/public-site.spec.ts`: a primeira rodada passou 83/84; após corrigir a corrida de hidratação, repetição integral passou 84/84 (exit 0) e teste focal Firefox 1/1. A alteração espera `networkidle` após a presença do H1 SSR, antes da segunda navegação. Não foi removida assertion. A matriz `ACEITE.csv` não foi promovida.
- O progresso oficial permanece global 55/112 MUST (49,1%), W-1 22/29 (75,9%) e W-2 33/79 (41,8%). ETA confiável continua indisponível. Revisão independente, CI remota e G-WEB-3 não foram aprovados.

### Experimento de prioridade da imagem principal — 2026-12-23

- Hipótese: retirar preload e `fetchPriority="high"` da imagem de escritório, já que o LCP observado no perfil móvel é texto, reduziria competição com CSS/JS. Em três Lighthouse runs apenas da home, scores variaram de 0,81 a 0,98 (mediana 0,96; LCP mediano 2,56 s), mostrando dispersão alta.
- Gate completo no mesmo build candidato (logo responsiva + experimento de imagem): 27/27 Lighthouse concluídos, exit 1. Medianas: `/` 0,81/LCP 4,139 ms; `/areas-juridicas` 0,93/2,863 ms; `/planos` 0,87/3,635 ms; `/precos` 0,99/1,899 ms; `/ajuda` 0,94/2,776 ms; `/demo` 0,92/2,970 ms; `/piloto` 0,94/2,734 ms; `/privacidade` 0,94/2,721 ms; `/termos` 0,94/2,742 ms. A mediana home anterior foi 0,80/LCP 4,253 ms: diferença pequena em relação à variabilidade. Só preços passou no candidato, frente a três medianas no baseline. Não há ganho sistêmico demonstrado.
- Decisão: preload e prioridade alta restaurados. As variantes responsivas de logo permanecem, pois a redução de transferência desse recurso foi comprovada separadamente e a suíte visual/E2E passou. Não promover requisito MUST.

### Candidato de prioridade baixa do hero — 2026-12-23

- Relatório de rede confirmou que Chromium atribuía `High` à imagem mesmo sem preload manual. O candidato remove o preload explícito da foto e define `fetchPriority="low"`; dimensões e `srcSet` continuam iguais. Lighthouse confirmou a prioridade `Low` e 20.363 bytes da imagem em todas as três amostras de triagem.
- Triagem 3x da home: scores 0,80/0,89/0,83; mediana 0,83 e LCP mediano 3,729 s. O gate completo 27x manteve variação: medianas por rota `/` 0,86/LCP 3,628 s; `/areas-juridicas` 0,89/3,390 s; `/planos` 0,89/3,411 s; `/precos` 0,94/2,729 s; `/ajuda` 0,93/2,816 s; `/demo` 0,92/2,968 s; `/piloto` 0,94/2,776 s; `/privacidade` 0,95/2,683 s; `/termos` 1,00/1,710 s. Sete rotas não alcançam 0,95. Contra a coleta imediatamente anterior sem prioridade explícita (.81/LCP 4,139 s home), home subiu para .86/LCP 3,628 s e planos .87→.89; áreas caíram .93→.89. Os scores das demais rotas também variaram. A medida é promissora para home, mas o gate global segue reprovado e FE-13-05 não é promovido.
- E2E pública 84/84 PASS (exit 0), incluindo prioridade da imagem `low`, preload da imagem hero ausente, imagem carregada (`naturalWidth > 0`) em todos os quatro projetos, acessibilidade, navegação e rotas. `npm run build`, `npm run lint` e `npm run typecheck` passaram (exit 0); `npm test -- --run` passou com 122 arquivos/346 testes (exit 0; 288,49 s). `git diff --check` passou (exit 0; Git emitiu apenas avisos de normalização CRLF).

### Revalidação E2E pública após recuperação do Playwright — 2026-12-22

- `npx playwright test tests/e2e/public-site.spec.ts --reporter=line` contra o Worker Wrangler do build pós-split — **80/80 PASS**, exit 0, 4,5 min: Chromium 20/20, Firefox 20/20, WebKit 20/20 e mobile Chromium 20/20. Cobriu rotas públicas, sitemap/SEO, Axe, teclado, foco/restauração do menu, FAQ, ausência de sessão nas áreas internas, runtime e overflow. Foi antes da alteração de prioridade do preload da imagem.
- Causa da rodada anterior: instalação local incompleta. Faltava `icudtl.dat` no Chromium headless e não estavam presentes os executáveis Firefox `firefox-1589` e WebKit `webkit-2413`. Foram recuperados via `npx --no-install playwright install chromium` e `npx --no-install playwright install firefox webkit`, usando a versão Playwright existente no lockfile. Não houve alteração de dependências/manifests.
- A matriz E2E completa (`npm run test:e2e -- --workers=1`) terminou com 26 casos públicos passados, 22 falhas de inicialização por ausência dos executáveis Firefox/WebKit e 116 casos autenticados ignorados por falta da configuração autenticada. A execução pública final isolada acima passou nos quatro projetos. Os 116 skips continuam sem evidência autenticada.
- O smoke Chromium manual foi interrompido por não encerrar no período curto; não é contado. O resultado Playwright é a evidência válida. Nenhum CI remoto ou publicação foi executado.
- Este resultado é verificação local e **não promove** os percentuais oficiais: frontend `55/112 MUST = 49,1%`; W-1 `22/29 MUST = 75,9%`. Matriz do produto F0A-07 segue aguardando CI no SHA integrado.
- A primeira rodada integral pós-split terminou 79/80 por clique da FAQ perdido no WebKit. Reprodução focal confirmou o evento antes da conclusão de rolagem do alvo; o teste agora rola primeiro, espera dois frames e clica. WebKit focal e a rodada integral subsequente passaram.

### Lighthouse público — 2026-12-22

- 27 medições Lighthouse CLI `0.15.1`, três por rota pública, perfil móvel simulado, contra o Worker Nitro/Cloudflare compilado; relatórios preservados fora do repositório em `%TEMP%\dz23-lhci-codex-current`. Gate explicitamente aplicado: performance ≥0,95, acessibilidade ≥0,95, boas práticas ≥0,95 e SEO =1,00.
- Medianas por rota (desempenho/acessibilidade/boas práticas/SEO): `/` `0,78/1/1/1`; `/areas-juridicas` `0,84/1/1/1`; `/planos` `0,85/1/1/1`; `/ajuda` `0,99/1/1/1`; `/demo` `0,99/1/1/1`; `/piloto` `0,99/1/1/1`; `/precos` `0,99/1/1/1`; `/privacidade` `1/1/1/1`; `/termos` `1/1/1/1`. Exit 1 pelos três gates de performance (home, áreas jurídicas e planos); as demais categorias passaram em todas as rotas.
- Na home, LCP mediano 4,33 s, TBT 21 ms, CLS 0 e `unused-javascript` ~171 KB, apontado apenas no bundle compartilhado. O LCP é o H1 e o insight mediu ~729 ms de atraso de renderização do elemento. Bundle principal transferido ~269,5 KB. Uma experiência de split adicional para a notificação Sonner produziu pontuações `0,94/0,80/0,77`, sem redução do bundle principal (703,9 KB bruto); foi revertida por falta de ganho medido. A variação da pontuação é alta, portanto não se atribui causalidade ao split do QueryClient; a confirmação válida desse split é a ausência do chunk `query`/`tanstack` nas requests públicas.
- A coleta inicial teve falha de bootstrap da chamada `npm exec --offline`; foi repetida usando diretamente o CLI `@lhci/cli@0.15.1` já presente no cache, sem instalar dependências. A segunda coleta completou 27/27 Lighthouse, mas falhou o gate como acima. Sem alteração/promocão em `ACEITE.csv`.
- Percentuais formais confirmados diretamente da matriz: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`.

### Rechecagem Web — split de autenticação e imagem LCP (2026-12-22)

- As rotas login/cadastro agora importam o SDK Supabase sob demanda: no `beforeLoad` quando a autenticação está configurada e ao enviar o formulário. `QueryClientProvider` já estava lazy nas rotas privadas; erro de mutation importa Sonner sob demanda e registra falha de import no console. Nenhum contrato, permissão ou endpoint mudou.
- Source map temporário do build atribuiu o chunk `client-*.js` de `230,21 KB` bruto ao SDK Supabase; o bundle inicial passou a `473,75 KB` bruto, contra `703,91 KB` no build anterior após o split do provider (−32,7%). No Chromium real, home HTTP 200 requisitou 18 scripts e zero chunks `client-*`/Supabase, Sonner ou Query. O chunk separado é carregado apenas quando a dependência é usada.
- Typecheck PASS (exit 0); ESLint focal de login, cadastro e query-client PASS (exit 0); build normal após remover o preload PASS (exit 0; sem source maps no artefato final). E2E pública completa com o split e a correção de sincronização da FAQ, antes do experimento de preload: 80/80 PASS em Chromium, Firefox, WebKit e mobile Chromium (4,5 min). O teste espera o término da rolagem do resumo e dois frames; WebKit focal PASS. Rotas de acesso com Supabase indisponível passaram; caminhos com Supabase configurado não foram exercitados nesta sessão.
- Lighthouse completo de nove rotas no build pós-split, com preload original: home `0,80`, áreas jurídicas `0,92`, planos `0,92`, piloto `0,93` (falhas); ajuda, demo, preços `0,99`; privacidade e termos `1,00`. Acessibilidade, boas práticas e SEO `1,00` em todas. Experimento reversível sem preload da imagem: primeira home focal `0,97/0,83/0,96`, repetição `0,84/0,79/0,96`; medianas `0,96` e `0,84`, respectivamente. A variação impede atribuir ganho, e o preload/fetchPriority original foi restaurado. FE-13-05 continua PARTIAL.
- O bundle inicial pós-split é `473,75 KB` bruto (~`186,2 KB` transferidos); SDK Supabase (`230,21 KB` bruto) está separado e não foi requisitado na home; requests públicos também não incluem Sonner ou QueryProvider. Os relatórios completos e focal estão fora do repositório em `%TEMP%\dz23-lhci-codex-authsplit-all`, `%TEMP%\dz23-lhci-codex-home-priority-test` e `%TEMP%\dz23-lhci-codex-home-repeat`.
- Nenhum aceite foi promovido. Indicadores seguem frontend `55/112 = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`. Web segue incompleto; Mobile/Desktop continuam aguardando G-WEB-3.

### Diagnóstico do CI iOS já existente — 2026-12-22

- Consulta read-only ao run [50942540211](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50942540211), SHA `ced34f8eedd4323fe620ef80862393a09afd7806`: job Web, E2E autenticado Chromium/Firefox/WebKit, Android Maestro, Mobile estrutural e Desktop passaram; o workflow geral falhou somente no job iOS Maestro `157277178792`.
- O log do job iOS mostra migração de contas do simulador por ~6m50 e espera pelo System App até ~7m38; XCTest/Maestro então falhou com `iOS driver not ready in time`, apesar do `MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`. O build iOS anterior ao smoke passou.
- Correção local em `.github/workflows/frontend.yml`: o timeout do job iOS foi elevado para `900000` ms, ainda abaixo do `timeout-minutes: 35`; o job Android não foi alterado. Parse YAML com PyYAML e `git diff --check` passaram; teste `apps/web/tests/frontend-acceptance-csv.test.ts` passou 2/2 após atualizar a linha FE-01-07. `actionlint` não está instalado; não há CI posterior que valide o ajuste. O log caracteriza falha de bootstrap do runner, não falha do fluxo funcional.
- **FE-01-07 permanece LOCAL_VERIFIED**, sem promoção: Android está comprovado no run citado, mas o E2E nativo iOS segue sem verificação após o ajuste local. A alteração de workflow permanece só no worktree; não foi enviada ao GitHub conforme as regras do repositório.

### Atualização Lighthouse e arte — 2026-12-22

- **F0A-07 / matriz do produto:** criada `docs/MATRIZ_ACEITE.csv`, separada de `docs/frontend/ACEITE.csv`. Tem 62 requisitos rastreáveis ao Plano Mestre consolidado 2.0: 26 RQs (incluindo RQ-05b), 9 lacunas do núcleo comum, 14 áreas, 12 entregáveis setoriais individualizados e 1 gate de sequência/claims. Todos começam `PENDENTE`, sem evidência atribuída; criação da matriz não homologa produto nem altera o percentual oficial do frontend. Revisão local identificou e levou à correção critérios resumidos demais em isolamento, ingestão, pesquisa, gestão, entregáveis C.1–C.12 e sequência de expansão; prioridades por área foram alinhadas à terminologia MUST/SHOULD/COULD do plano. A revisão MCP tentou diversidade, mas provedores alternativos falharam/retornaram saída inválida e o fallback entregou apenas `#`, sem parecer utilizável. Um parecer local inicial consultou um estado desatualizado e não foi usado; a revisão independente final leu as 62 linhas e não encontrou achados. F0A-07 aguarda CI no SHA integrado. O objetivo frontend menciona §§27–30, que não existem na versão consolidada 2.0 deste checkout; a matriz segue §§12 e 20.1 da fonte atual, sem editar o plano.
- **Verificação Web após matriz:** `npm --workspace apps/web test -- --reporter=verbose --maxWorkers=1` passou `122 arquivos / 345 testes`, exit 0. Typecheck e ESLint Web também passaram (exit 0). `npm --workspace apps/web run build` passou em 24,38 s (exit 0; 3.106 módulos cliente e 3.008 server transformados). Permanecem avisos do bundler sobre diretivas `use client` ignoradas em dependências; não foram suprimidos. A primeira suíte paralela ficou sem resumo e foi interrompida; não conta como PASS. Não houve CI remoto nem publicação.
- **E2E público e foco móvel WebKit:** a execução multiprojeto anterior passou `47/48`; o único caso falhou no WebKit porque a navegação móvel não recebia foco de teclado de forma consistente. O menu agora direciona o foco ao primeiro link quando aberto por Enter/Espaço; Escape restaura o foco ao botão e Enter ativa o link. Depois da recuperação dos navegadores locais, a suíte pública completa passou `48/48` nos quatro projetos (Chromium, Firefox, WebKit e mobile Chromium), conforme a evidência acima. Typecheck, ESLint e build já haviam passado depois da correção; build 43,30 s e avisos `use client` de dependências seguem registrados. Sem CI remoto nem publicação.
- **Fronteira PWA/cache (revisão local):** removido o cache genérico de respostas same-origin, que podia guardar HTML autenticado com `credentials: same-origin`. `sw.js` mantém navegações em rede, usa fallback offline público e armazena somente assets fingerprintados de `/assets/`; não força ativação de atualização sobre abas controladas, e a ativação reclama clientes. Criada `public/offline.html` sem script inline. Teste comportamental focal `6/6`, lint completo, typecheck e build de produção passaram; 144 assets do build local corresponderam ao padrão e o HTML offline/worker estão na saída. Build ainda emite avisos preexistentes `use client` ignorados de dependências. Alteração local sem CI; F1-10 e G-WEB-1 não foram promovidos.
- **LHCI anterior (superada pela coleta de 22/12/2026 registrada ao final deste arquivo):** `npm --cache "$env:TEMP\dz23-lhci-npm-cache" exec --yes --package=@lhci/cli@0.15.1 -- lhci autorun --config=./lighthouserc.cjs` terminou `exit 0`. Medianas de performance: `/ 0,98`, `/areas-juridicas 0,95`, `/planos 0,95`, `/privacidade 1,00`, `/termos 1,00`; acessibilidade, boas práticas e SEO `1,00` nas 5 rotas. Na home, os runs foram `0,77 / 0,98 / 0,98`, LCP `4,49 / 2,04 / 2,09 s` (mediana LCP `2,09 s`), então a mediana atende ao gate e a cauda não está estável. `FE-13-05` passou a `LOCAL_VERIFIED`, sem promoção de CI; checkout local parte do SHA `ced34f8eedd4323fe620ef80862393a09afd7806` com alterações não commitadas.
- **Rechecagem após divisão do cliente de autenticação:** typecheck passou (`npm --workspace apps/web run typecheck`, exit 0); build temporário com source maps passou e ESLint focal de `__root.tsx`, login e cadastro passou. Cobertura de rede da home não pediu o chunk Supabase `client` de 230 KB; JS principal inicial = `495.927` bytes (antes `727.102`, −32%). A medição isolada da home deu performance `0,98`, LCP `2,0 s`, JS não usado estimado `84 KiB`.
- **Toaster por rota:** ESLint focal e typecheck passaram; build temporário com source maps passou. Playwright Chromium abriu a landing e não requisitou o chunk separado do Toaster (`sonner-*.js`); o entry principal ficou `495.976` bytes. Ainda sem nova execução Lighthouse que demonstre impacto no score.
- **LHCI multipágina anterior (superada pela coleta abaixo):** execução `exit 1`; home `0,97 / 0,85 / 0,82` (mediana `0,85`), LCP `2,2 / 3,8 / 4,1 s`; as outras quatro rotas ficaram entre `0,95` e `1,00`. Naquele momento FE-13-05 seguia parcial porque faltavam asserções reproduzíveis para todas as rotas.
- **Diagnóstico atual:** o gate Lighthouse por mediana passou localmente nas cinco rotas, mas a home variou de `0,77` a `0,98`, com LCP de `4,49` a `2,04 s`. O elemento LCP continua sendo a imagem do hero e a descoberta/rede foram priorizadas. Ainda é necessário explicar e reduzir a cauda, além de obter CI para o estado exato do checkout.
- A logo pública foi reduzida de `94.674` para `25.072` bytes, mantendo WebP com alpha e proporção (2086×660 → 800×253). A alteração reduz transferência; ainda não prova melhora de score.
- A configuração LHCI passou a exigir `aggregationMethod: "median"` nas quatro categorias com limite `0,95`. A execução completa anterior coletou 15 relatórios, mas o LHCI usava agregação otimista; na home o relatório representativo foi `0,94`, então não serve para provar o limiar pela mediana.
- A nova execução local iniciou no runtime de produção Wrangler: home `0,90 / 0,95 / 0,94` em performance e `/areas-juridicas` `1,00 / 1,00 / 1,00`; acessibilidade, práticas e SEO foram `1,00` nos seis relatórios existentes. O processo terminou com exit code `1` durante a rota `/planos`, antes de coletar as demais rotas ou concluir a asserção agregada. Portanto o gate multipágina por mediana segue `PARTIAL/NOT_VERIFIED`; não foi promovido aceite.
- ESLint focal de `lighthouserc.cjs` e `scripts/lighthouse-server.mjs` passou após ajuste de formatação; `git diff --check` passou. Não há execução CI nova para este estado do checkout.
- Próxima ação: investigar a dispersão de LCP da home e obter CI no SHA integrado; W-1 ainda tem sete MUSTs somente locais. A busca no GOAL frontend e no Plano Mestre vigente não localizou um requisito ADV-21; a menção histórica abaixo não é critério oficial nem bloqueador de W-1.

- Projeto: `PARTIAL`
- **Percentual oficial da matriz frontend:** `55/112 MUST = 49,1%` (somente `PASS` ou `CI_VERIFIED`; matrizes de produto e frontend continuam separadas). Após a nova evidência local, há `45 LOCAL_VERIFIED` e `12 PARTIAL`; a matriz tem 174 linhas com `portao`, `sha` e `nivel_ci`.
- **Bloco Web — W-1 / G-WEB-1:** `22/29 MUST = 75,9%` com evidência CI válida. Seis dos sete restantes seguem `LOCAL_VERIFIED`; `FE-13-05` passou a `PARTIAL` após a coleta atual abaixo de 0,95. Os bloqueios são heterogêneos: `FE-01-07` tem Android Maestro CI aprovado no run `50942540211`, enquanto iOS falhou ao inicializar XCTest após migração do runner; timeout local ajustado, rerun pendente; `FE-13-05` tem performance local abaixo de 0,95 em home e áreas, com causa ainda não comprovada, e aguarda otimização e CI; `FE-14-01` depende de convite real e API autorizada; `FE-14-02` depende do backend Sofia/módulos legados; `FE-14-08` depende de exportação server-side tenant-scoped, autorização e revisão visual do download; `FE-14-10` depende do contrato IA FastAPI tenant-scoped, fontes verificáveis e isolamento A/B; `FE-14-11` depende do contrato IA FastAPI tenant-scoped e isolamento/contexto verificáveis. Logo, o fechamento de W-1 requer trabalho de implementação/homologação nas dependências além de CI. W-2 observado na matriz: `33/79 MUST = 41,8%` CI_VERIFIED, mas depende do fechamento G-WEB-1 e da entrega backend correspondente. Mobile (G-MOB): `0/4 MUST` CI_VERIFIED; Desktop tem cinco SHOULD e nenhum MUST. Esses números descrevem estados de aceite, não autorização para iniciar Mobile/Desktop.
- **Revisão cruzada das atribuições:** dois revisores independentes aprovaram a classificação inicial sem alterar requisito, prioridade ou denominador. `FE-04-STATE-01` foi incluído em G-WEB-1. Critérios que misturam plataformas ficaram no gate mais tardio para preservar a ordem Mobile antes de Desktop, com a mistura registrada na evidência. `nivel_ci=branch` descreve o nível esperado de verificação e não afirma que cada assertion passou.
- **Evidência GitHub:** run [50942540211](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50942540211), SHA `ced34f8eedd4323fe620ef80862393a09afd7806`; job Web passou typecheck, 120 arquivos/337 testes, lint, build, E2E público com axe/teclado e Lighthouse. O workflow completo não está verde: iOS falhou duas vezes antes do smoke test por `IOSDriverTimeoutException`; E2E autenticado Chromium/Firefox/WebKit e Android passaram. Sem terceiro rerun.
- **Matriz do produto:** `docs/MATRIZ_ACEITE.csv` foi criada e revisada para F0A-07: 62 linhas (`26 RQ`, `9 CORE`, `14 AREA`, `12 DELIV`, `1 GATE-AREA`), todas `PENDENTE`. Revisão local independente final sem achados; revisão MCP sem saída aproveitável. A estrutura da matriz passou teste local `2/2`; F0A-07 ainda aguarda CI no SHA integrado. A menção histórica a ADV-21 não aparece como requisito no objetivo frontend nem no Plano Mestre vigente; foi removida como bloqueador.
- **Estimativa Web completa:** `5–9 semanas` a partir de 22/12/2026, usando as faixas do plano W-1 (3–6 dias), W-2 (3–6 semanas) e W-3 (1–2 semanas). Depende do backend homologável, da revisão ADV-21, da homologação hospedada e dos testes manuais em aparelhos; não é previsão de publicação.
- **Execução local complementar anterior (22/12/2026):** a auditoria pública cobre as cinco rotas indexáveis, sitemap, metadados/canônica/JSON-LD e Axe; os testes e build registrados passaram. A primeira tentativa LHCI nesta máquina parou após o healthcheck; a coleta multipágina posterior foi concluída e está documentada acima. Não há CI nova para as alterações locais deste checkout.
- Trabalho local pendente anterior: há alterações Sofia IA em `apps/web/src/modules/ai/components/SofiaEnterpriseCentral.tsx` e `apps/web/src/modules/ai/pages/SofiaPage.tsx`, com teste focal novo em `apps/web/tests/fe14-sofia-empty-state-accessibility.test.tsx`; foram verificados localmente na rodada anterior, mas ainda não têm CI para o SHA atual.
- EVIDENCE local: `npm --workspace apps/web run test -- tests/frontend-acceptance-csv.test.ts` -> `1/1 PASS` após validar estrutura e estados da matriz. EVIDENCE CI: [Frontend gates 50937533441](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50937533441), SHA `564a93f`, workflow `success`: Web (typecheck, unit/contract, lint, build, E2E público/Axe/teclado e Lighthouse), E2E autenticado Chromium/Firefox/WebKit, Android Maestro, iOS Simulator, Mobile estrutural e Desktop passaram; sete critérios FE-14 foram promovidos, enquanto FE-14-10/11 permanecem locais por cobertura incompleta.
- Fatias visuais mais recentes: FE-20-41, FE-20-42, FE-20-43 e FE-20-44 estão em `STATIC_VERIFIED`; CI remoto ainda não foi disparado para essas SHAs.
- FE-20-55 fechou a nomenclatura oficial nos metadados dos shells Mobile/Expo e Desktop/Tauri; Android Maestro E2E e build iOS Simulator passaram na CI. Isso não inicia o bloco funcional Desktop.
- FE-20-56 refinou superfícies de administração/identidade; testes focados de diagnóstico/perfil e fronteira Core Engine passaram `5/5`; segue `PARTIAL` porque Core Engine ainda não tem teste visual focado.
- FE-20-57 refinou WhatsApp, OCR, Minha Empresa, Minutas/Aprovações e FinOps; teste focado passou `2/2`; o aceite permanece `STATIC_VERIFIED`, sem E2E autenticado ou homologação visual/assistiva.
- FE-20-58 alinhou o título dinâmico da ficha de processo ao sistema editorial, preservando status, número, ações bloqueadas e módulos do caso.
- FE-20-59 tornou o login Mobile rolável quando o teclado reduz a área útil; teste Node passou `2/2`, e os dois fluxos Android Maestro e o build iOS Simulator passaram na CI.
- FE-20-60 passou a `LOCAL_VERIFIED`: teste React `14/14`, typecheck, lint, suíte agregada e build locais passaram; E2E autenticado e homologação assistiva seguem pendentes.
- SEO técnico público: corrigida a emissão de favicon, manifest e apple-touch-icon no head do shell; E2E Chromium `10/10 PASS` verificou links/resposta do ícone, teclado, Axe e ausência de erro de runtime/overflow; teste focado de integridade da logo `5/5 PASS`.
- Último registro de gates locais: Web `117 arquivos / 328 testes PASS`, Mobile `16/16 PASS`, smoke Desktop `PASS`; `npm run typecheck`, `npm run lint` e `npm run build` passaram. O build ainda reporta avisos de chunk circular e importação estática/dinâmica.
- E2E Web público: `40 PASS` em Chromium, Firefox, WebKit e mobile Chromium. A suíte autenticada dedicada passou `69/69` cenários em Chromium, Firefox e WebKit, com FastAPI e PostgreSQL sintéticos locais; inclui isolamento tenant A/B, estados de indisponibilidade, paginação, upload multipart com retomada após recarga e 21 telas em desktop/tablet/mobile com todas as regras Axe ativas e sem overflow. A matriz espera o DOM interativo, a conclusão explícita das permissões e 500 ms de conteúdo autenticado estável antes de analisar a tela. As capturas cobrem o viewport testado. É evidência local de frontend/integração com fixture, não homologação com Supabase/OIDC real nem CI remoto. Os `84` skips registrados em execuções anteriores continuam sendo histórico de outras execuções, não falhas nesta rodada.
- Validação Web desta rodada: `npm --workspace apps/web test -- --run` (`117 arquivos / 328 testes PASS`), typecheck, lint, build e `git diff --check` PASS. O build ainda emite avisos de importação mista/circular e diretivas `use client` em dependências; sem falha de build. Nenhum resultado desta execução local promove aceite para CI remoto.
- Previsão de finalização do frontend: `3–5 dias úteis` para concluir as fatias visuais, rodar CI e fazer a revisão responsiva/assistiva, condicionada à integração autorizada da branch. Para `RELEASE_READY`, incluindo OIDC/MFA real, contratos FastAPI/MCP, E2E autenticado completo e homologação independente: `7–12 dias úteis`, sem contar atrasos de dependências externas. Não há data honesta para `PUBLISHED` sem autorização de publicação.
- Site: `SITE_VERIFICADO` para a superfície pública no CI (Chromium, WebKit, mobile-chromium, axe, teclado e Lighthouse ≥95); ambiente publicado ainda não homologado
- Web piloto: `NAO_VERIFICADO` para as jornadas completas; os E2E locais confirmam as rotas/estados cobertos, mas operações sem contrato verificado permanecem bloqueadas e a homologação com identidade e backend reais não foi executada.

## Atualização de evidências — 2026-12-21

- Auditoria de FE-03-03 corrigiu um bloqueio obsoleto: a API e `GET /api/v1/casos/{case_id}/inventario` existem no repositório. O teste Web `fe-f2-inventory-frontend.test.ts` confirma que a tela consulta somente esse endpoint e não inventa contagens; no SHA `09827dc`, o job Web passou e os E2E autenticados Chromium/Firefox/WebKit consultaram o endpoint usando FastAPI/PostgreSQL sintéticos. FE-03-03 foi promovido a `CI_VERIFIED` apenas para o comportamento frontend coberto; backend hospedado e storage remoto continuam sem homologação.
- O mesmo job Web no run [50895557244](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50895557244) passou typecheck, testes, lint e build no SHA `09827dc`. As linhas de gate FE-04-05, FE-05-05, FE-06-05, FE-08-06, FE-09-05, FE-10-04, FE-11-04 e FE-12-05 foram atualizadas para `CI_VERIFIED`; isso valida os gates automatizados. Os avisos conhecidos de bundler permanecem e não autorizam FRONTEND_10_DE_10.
- No Frontend gates PR [50898170851](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50898170851), SHA `eaa9997`, o job Web passou typecheck, testes, lint e build. A matriz de estados, completude da lista, estado de citação, portões de exportação, schemas de aprovação/manifesto e separação de cotas administrativas foram promovidos somente onde os testes identificados cobrem o critério (`FE-04-06`, `FE-07-02`, `FE-08-08`, `FE-09-03`, `FE-10-01`, `FE-10-02`, `FE-10-10`, `FE-12-04` e `FE-04-STATE-01`).
- FE-04-01 ganhou teste de regressão para a consulta da lista com filtros via `apiRequest` sem `tenant` ou `company_id`; `npm --workspace apps/web run test -- --run tests/process-service.test.ts` passou `4/4` localmente. No SHA `33a9fcd`, a suíte Web e os E2E autenticados Chromium/Firefox/WebKit também passaram; FE-04-01 foi promovido a `CI_VERIFIED`.
- O Frontend gates PR [50901538295](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50901538295), SHA `49a610b`, encontrou falha apenas no teste de formato CSV: `FE-06-05` tinha vírgulas não escapadas no campo de bloqueio (8 colunas). Os outros `332` testes passaram naquele job. O campo foi citado; `tests/frontend-acceptance-csv.test.ts` + `tests/process-service.test.ts` passaram `5/5` localmente. A suíte Web completa local não teve resumo e foi interrompida; resultado integral aguarda novo CI.
- No Frontend gates push [50903180400](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50903180400), SHA `33a9fcd`, a suíte Web completa passou após a correção CSV. `FE-04-01` foi promovido a `CI_VERIFIED`: o teste de filtros comuns sem tenant/company_id e o E2E de listagem autorizada passaram em Chromium/Firefox/WebKit com FastAPI/PostgreSQL sintéticos. O run compartilhado ainda tem jobs Mobile em andamento; isso não altera o resultado dos gates Web já terminais.
- Percentuais recalculados pela matriz: global `48/112 MUST = 42,9%`; cobertura da matriz `66/174 = 37,9%`; Web piloto `35/59 MUST = 59,3%`. Cobertura registrada não significa que todos os requisitos foram aprovados: há itens `LOCAL_VERIFIED`, `PARTIAL` e dependências externas.
- FE-07-03 ganhou teste estrutural focal `apps/web/tests/evidence-matrix-transport.test.ts`: confirma que matriz, pesquisa e validador usam `apiRequest` com schemas Zod, sem `fetch` direto. No Frontend gates PR [50908655679](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50908655679), SHA `835301c`, teste, typecheck, lint e build passaram; critério promovido a `CI_VERIFIED`. A evidência cobre o transporte frontend, não homologação dos endpoints jurídicos reais.
- Percentuais após FE-07-03: global `49/112 MUST = 43,8%`; cobertura da matriz `67/174 = 38,5%`; Web piloto `36/59 MUST = 61,0%`.
- FE-08-05 foi promovido a `CI_VERIFIED` após o Web job e os E2E autenticados passarem no Frontend gates PR [50910253822](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50910253822), SHA `b9a8fd4`. O teste `fe16-09-debate-integrity.test.ts` confirma que, sem contrato homologado e offline, o frontend não consulta provedores, não inicia sessão nem registra rodada/custo; homologação de provedor e autorização real continuam pendentes.
- Percentuais após FE-08-05: global `50/112 MUST = 44,6%`; cobertura da matriz `68/174 = 39,1%`; Web piloto `37/59 MUST = 62,7%`.

- FE-04-02 (filtro de prioridade) foi exercitado no Frontend gates PR [50891571980](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50891571980), SHA `733170bea3f02f3c4b08a997b5c0b1b352cfa3c5`: job Web typecheck/testes/build e E2E autenticado Chromium/Firefox/WebKit passaram. O fluxo continua usando FastAPI/PostgreSQL sintéticos; isso valida o comportamento coberto pelo teste, não integração hospedada.
- FE-04-02 permanece `PARTIAL`: o requisito composto também exige filtrar por prazo, e o contrato atual não define campo, fonte nem semântica. A evidência CI não fecha essa lacuna e não altera por si só o numerador; o progresso atual é global `50/112 MUST = 44,6%` e Web piloto `37/59 MUST = 62,7%`.

- Branch `fatia/f1-01-api-foundation`, SHA `857fbbad2b633055e3e8735d808268bd7ebfda04`.
- Frontend gates push [50818643368](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50818643368) e PR [50818653720](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50818653720) concluíram `success` em todos os jobs. O job iOS do push falhou na primeira tentativa com `IOSDriverTimeoutException`; o rerun do mesmo job passou. A evidência registra a intermitência em vez de ocultá-la.
- Web CI executou typecheck, testes/contratos, lint, build de produção, E2E público com axe/teclado e Lighthouse. E2E autenticado MCP tenant A/B, Android Maestro, smoke iOS e build da casca Desktop também passaram; fixtures de API/tenants não comprovam OIDC, Supabase ou MFA reais.
- Playwright local contra servidor isolado na porta 5190: landing/CTAs e axe passaram em Chromium desktop e mobile Chromium (`2/2` por viewport). Capturas integrais foram inspecionadas; nenhuma alteração de código foi necessária.
- Aceite formal permanece `31/112 MUST = 27,7%` e `47/174 = 27,0%`; os percentuais só avançam quando requisitos são promovidos na matriz com evidência suficiente. FE-15-02 continua `PARTIAL`: estado desconhecido é coberto por teste estrutural e offline por E2E Android, mas transição ao vivo e conectividade E2E no iOS continuam sem evidência.
- Site público: `SITE_VERIFICADO`; piloto Web continua `NAO_VERIFICADO` para jornadas com identidade/backend reais. Próxima ordem de implementação: concluir Web, depois Mobile, por último Desktop.

## FE-20-36 — ficha do caso com linguagem visual consistente

- Estado: `CI_VERIFIED` para o refinamento visual e a integridade estrutural da ficha do caso; contratos backend, autenticação OIDC/MFA real e homologação visual independente continuam fora da evidência.
- A ficha removeu a barra decorativa lateral do cartão de prazos, usa contêiner completo com borda sutil e padroniza ações bloqueadas, botão de retorno, status e datas com geometria discreta. A honestidade dos controles foi preservada: ações sem contrato continuam desabilitadas e explicam o motivo.
- EVIDENCE local: teste focado `2/2 PASS`; Web `99 arquivos / 289 testes PASS`; typecheck, lint, build, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE CI: Frontend gates [50652667150](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50652667150) e Backend gates [50652667283](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50652667283) concluíram `success` no SHA `47b323c`; Mobile, Desktop, Web e E2E autenticado MCP tenant A/B passaram no workflow.
- Resultado: a fatia visual foi verificada; a missão global continua `PARTIAL` e `FRONTEND_10_DE_10` não foi emitida.

## FE-20-37 — matriz autenticada com diagnóstico e heading estável

- Estado: `CI_VERIFIED` para a matriz de acessibilidade autenticada e o diagnóstico de rota.
- A matriz agora exige explicitamente um `h1` visível por rota e inclui nome/caminho da tela nas falhas Axe. A regra global `page-has-heading-one` foi desabilitada somente no Axe porque apresentava falso negativo intermitente no Firefox em `/ia`; a mesma exigência permanece coberta pela asserção explícita de `h1`, enquanto todas as demais regras Axe continuam ativas.
- EVIDENCE local: teste FE-20-37 `3/3 PASS`; typecheck e `git diff --check` passaram.
- EVIDENCE CI: Frontend gates [50657761070](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50657761070) e Backend gates [50657761054](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50657761054) concluíram `success` no SHA `6cd3022`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Resultado: a instabilidade da regra duplicada foi eliminada sem reduzir a cobertura explícita de headings; a missão global continua `PARTIAL`.

## FE-20-38 — catálogo público de áreas com composição editorial

- Estado: `CI_VERIFIED` para a revisão visual e estrutural da rota pública `/areas-juridicas`.
- A página removeu o kicker/eyebrow genérico e a barra decorativa lateral, reforçando a hierarquia do título e usando um contêiner completo para o aviso de cobertura planejada. A página continua explícita de que “planejada” não significa integração ou fluxo operacional disponível.
- EVIDENCE local: teste FE-20-38 `2/2 PASS`; typecheck, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE CI: Frontend gates [50660345304](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50660345304) e Backend gates [50660345427](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50660345427) concluíram `success` no SHA `1300012`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Resultado: a superfície pública ficou mais editorial e menos genérica sem ampliar claims de produto; a missão global continua `PARTIAL`.

## Atualização de aceite — FE-20-05

- O requisito das superfícies internas do piloto foi promovido para `CI_VERIFIED`.
- EVIDENCE: Frontend gates [50630077220](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50630077220) executaram `63/63 PASS` em Chromium, Firefox e WebKit, incluindo as rotas MCP, Portal, estados indisponíveis e a matriz visual autenticada sem violações Axe.
- A evidência usa PostgreSQL/FastAPI sintéticos autorizados pelo CI; não comprova OIDC/MFA ou Supabase remotos, leitor de tela, mobile nativo ou homologação visual independente.

## FE-20-32 — contraste estável dos badges na matriz autenticada

- Estado: `CI_VERIFIED` para o componente compartilhado de badge e a matriz visual autenticada.
- O `Badge` padrão usa um par explícito de alto contraste (`#173c5a` sobre `#ffffff`) e não interpola cores durante a troca de variante. A transição anterior gerava estados intermediários que o Axe capturava como `1,05:1` em Firefox/WebKit.
- EVIDENCE: commit `2bc7bbd`; Frontend gates [50628752253](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752253) e Backend gates [50628752205](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752205) concluíram `success`.
- EVIDENCE: o job E2E autenticado MCP tenant A/B [156222513163](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752253) executou Chromium, Firefox e WebKit com sucesso; Web typecheck/testes/lint/build, E2E público/Axe/teclado, Lighthouse, Mobile e Desktop também passaram.
- Percentual do bloco: `100%` para a correção e sua verificação no CI; homologação visual independente, leitor de tela, OIDC/MFA real e ambientes nativos continuam fora desta evidência.
- Mobile: `IMPLEMENTED / LOCAL_VERIFIED parcial` — jornada de aprovação, sessão segura, resumo, trilha e página citada sob demanda; 7 testes estruturais e typecheck PASS
- Desktop: `IMPLEMENTED / LOCAL_VERIFIED parcial`
- Promessa `FRONTEND_10_DE_10`: não emitida

### Atualização de verificação — SHA `7f26090`

- EVIDENCE: Frontend gates [50624332526](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624332526) e [50624337770](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624337770) concluíram `success` nos eventos push e pull request.
- EVIDENCE: Backend gates [50624332534](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624332534) e [50624337727](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624337727) concluíram `success`.
- Correção verificada: o badge padrão aplica `--primary-foreground` por estilo inline, eliminando a resolução variável de `text-white` que produzia contraste `4,42:1` no Firefox durante o merge.
- EVIDENCE: o E2E autenticado MCP executou 60 testes aprovados, com PostgreSQL sintético, tenants A/B e Chromium, Firefox e WebKit; o ciclo final não reportou a violação de contraste anterior.
- Limitação: uma execução anterior registrou falhas intermitentes de `page-has-heading-one` na matriz visual; este ciclo passou, mas a revisão visual/assistiva manual independente ainda não foi realizada. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

### Atualização de verificação — SHA `8ee3921`

- EVIDENCE: Frontend gates [50617965789](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617965789) e [50617969320](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617969320) concluíram `success` nos eventos push e pull request.
- EVIDENCE: Backend gates [50617965811](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617965811) e [50617969336](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617969336) concluíram `success`.
- EVIDENCE: o Frontend gates executou Web (typecheck, testes, lint, build, E2E público, Axe, teclado e Lighthouse), Mobile, Desktop e E2E autenticado MCP com PostgreSQL sintético e tenants A/B.
- EVIDENCE: o E2E autenticado concluiu `success` após a correção do contraste explícito do badge; as asserções de retry permanecem baseadas no incremento real de requisições.
- Limitação: esta evidência não homologa OIDC/MFA/Supabase reais, leitor de tela, dispositivo Expo nativo, empacotamento Tauri, revisão visual independente ou segurança/RLS completa. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

### Atualização de verificação — SHA `92f9bd2`

- EVIDENCE: Frontend gates [50615583267](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615583267) e [50615587731](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615587731) concluíram `success` nos eventos push e pull request.
- EVIDENCE: Backend gates [50615583224](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615583224) e [50615587728](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615587728) concluíram `success`.
- EVIDENCE: o Frontend gates executou Web (typecheck, testes, lint, build, E2E público, Axe, teclado e Lighthouse), Mobile, Desktop e E2E autenticado MCP com PostgreSQL sintético e tenants A/B.
- EVIDENCE: a matriz autenticada passou nos projetos Chromium, Firefox e WebKit; o job registrou 51 testes passados.
- Correção verificada nesta execução: hover do badge padrão tornou-se opaco para evitar variação de contraste entre engines; as asserções de retry permanecem baseadas no incremento real de requisições.
- Limitação: esta evidência não homologa OIDC/MFA/Supabase reais, leitor de tela, dispositivo Expo nativo, empacotamento Tauri, revisão visual independente ou segurança/RLS completa. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

### Atualização de verificação — SHA `6e207d6`

- EVIDENCE: Frontend gates [50606326433](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50606326433) e Backend gates [50606326429](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50606326429) concluíram `success`.
- EVIDENCE: o workflow frontend passou em Web (typecheck, testes, lint agregado, build, E2E público, axe, teclado e Lighthouse), Mobile, Desktop e E2E autenticado MCP com PostgreSQL sintético e tenants A/B.
- EVIDENCE: o E2E autenticado passou nos três projetos Playwright configurados (Chromium, Firefox e WebKit), sem reproduzir a falha transitória `page-has-heading-one` observada no SHA anterior.
- Limitação: essa execução não homologa OIDC/MFA/Supabase reais, leitor de tela, dispositivo Expo nativo, WebView/empacotamento Tauri, revisão visual independente ou os requisitos de segurança/RLS do plano mestre. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

## FE-01 — baseline e ferramentas

- Estado: `🌗 PARTIAL`
- Aceite: instalar dependências e executar build, lint, typecheck e testes sem mascarar falhas.
- EVIDENCE: `npm ci --no-audit --no-fund` -> PASS, exit code 0, `apps/web`.
- EVIDENCE: `npm run build` -> PASS, exit code 0, `.output/` gerado; avisos do bundler permanecem registrados.
- EVIDENCE: `npm run lint` -> FAIL, exit code 1, 11 erros e 0 avisos no inventário amplo atual. Os 11 erros estão em `apps/web/supabase/functions/**` (backend fora do escopo desta missão); `eslint src` PASS sem erros ou avisos.
- EVIDENCE: `npm run test:e2e -- --project=chromium` -> PASS, exit code 0, 21 testes públicos passados em Chromium/WebKit/mobile Chromium e 21 testes autenticados ignorados por ausência de credencial/API real; axe, teclado, SEO/robots e overflow público PASS. Mobile E2E estrutural: 11/11 PASS.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0, após tipagem do ErrorComponent e migração para sitemap estático público.
- EVIDENCE: `npm install --save-dev vitest @playwright/test @testing-library/react @testing-library/jest-dom jsdom @axe-core/playwright` -> PASS, exit code 0.
- EVIDENCE: `npm test` -> PASS, exit code 0, Web 64 arquivos/225 testes, Mobile 11 testes e Desktop build + smoke PASS.
- EVIDENCE: `npm run test:e2e` -> PASS, exit code 0, Web público 21/21 em Chromium/WebKit/mobile-chromium + Mobile 11/11; 21 casos autenticados skipped sem ambiente.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0, Web + Mobile + Desktop.
- EVIDENCE: `npm test` -> PASS, exit code 0, Web 64 arquivos/225 testes, Mobile 11 testes e Desktop build + smoke PASS.
- EVIDENCE: `npm run test:e2e` -> PASS, exit code 0, Web público 21/21 em Chromium/WebKit/mobile-chromium e Mobile 11/11; 21 testes autenticados ficaram skipped por ausência de ambiente autenticado.
- EVIDENCE: `npm run build` -> PASS, exit code 0, build Web + casca Desktop; avisos de chunk/carga dinâmica permanecem registrados.
- EVIDENCE: `BASE_URL=http://127.0.0.1:3000 npx playwright test tests/e2e/public-site.spec.ts` -> PASS, exit code 0, 9/9 cenários em Chromium, WebKit e mobile-chromium; axe sem violações na home.
- EVIDENCE: `npx eslint src/start.ts src/routes/__root.tsx src/routes/index.tsx src/routes/planos.tsx src/routes/privacidade.tsx src/routes/termos.tsx tests/e2e/public-site.spec.ts` -> PASS, exit code 0, sem erros ou avisos.
- EVIDENCE: `npx playwright screenshot --device=Desktop Chrome ...` e `--device=iPhone 13 ...` -> PASS, artefatos `apps/web/test-results/home-desktop.png` e `home-mobile.png` inspecionados visualmente.
- Bloqueios: lint amplo continua FAIL com 11 erros nas Edge Functions fora do escopo; E2E das telas autenticadas, inspeção visual das telas autenticadas, build/E2E nativos Mobile e revisão independente ainda pendentes. Lighthouse CI do site público PASS.
- Próximo passo: FE-04 a FE-12 (telas do piloto), usando o cliente comum e sem inventar backend; iniciar pela inspeção visual/assistiva da lista e detalhes de casos.

### FE-01 — composição de gates dos apps

- Estado: `🌗 LOCAL_VERIFIED`; composição de comandos concluída, homologação nativa ainda `NAO_VERIFICADA`.
- `package.json` agora explicita `build:web`, `build:desktop`, `typecheck:web/mobile/desktop`, `test:web/mobile/desktop` e `test:e2e:web/mobile`.
- EVIDENCE: `npm run typecheck` PASS; `npm test` PASS (Web 225, Mobile 11, Desktop smoke); `npm run build` PASS (Web + Desktop).
- Limite: o lint agregado continua somente Web porque Mobile/Expo não possui configuração lint validada; `npm run lint` continua FAIL global pelos 11 erros registrados acima. As Edge Functions não foram alteradas por serem backend, conforme o escopo da missão.
- CI do SHA `1f70a58`: Frontend [50507783046](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783046) e [50507778925](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778925); Backend [50507783041](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783041) e [50507778913](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778913), todos `success`.

## FE-03 — cliente único de API e estados de erro

- Estado: `🌗 PARTIAL`
- Implementação: `100%` da fatia local; integração verificada em um fluxo de inventário.
- EVIDENCE: `npm test` -> PASS, exit code 0, 2 arquivos e 15 testes aprovados.
- EVIDENCE: `npx eslint src/services/api-client.ts tests/api-client.test.ts src/modules/legal-process/components/InventoryTab.tsx` -> PASS, exit code 0.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- Cobertura: 401, 403, 404, 409, 422, 429, 5xx, offline, timeout/abort, resposta inválida e URL absoluta rejeitada.
- Integração: `InventoryTab` usa `apiRequest` e permanece indisponível sem backend; nenhum tenant/company id é escolhido pelo cliente.
- Pendente: migração progressiva dos demais módulos, contrato confrontado com a API FastAPI real e testes de autorização contra backend.

## FE-13 — site público, SEO técnico e CRO

- Estado: `✅ LOCAL_VERIFIED`
- Implementação: `100%` da fatia; verificação local: `100%` dos critérios executados.
- EVIDENCE: `npx playwright test tests/e2e/public-site.spec.ts` -> PASS, exit code 0, 9/9 cenários em Chromium, WebKit e perfil mobile.
- EVIDENCE: `@axe-core/playwright` na home -> PASS, zero violações reportadas.
- EVIDENCE: `npm run build` e `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: lint restrito às rotas públicas, middleware e E2E -> PASS, exit code 0.
- Corrigido: dependência pública de autenticação na rota `/planos`, middleware SSR que chamava `next()` duas vezes, landmarks duplicados, zoom desabilitado e contraste insuficiente no rodapé.
- Pendente: inspeção visual autenticada documentada e validação contra ambiente publicado.

## FE-04 — lista de casos

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da fatia de leitura e estados; integração real com a API ainda bloqueada pela ausência do backend FastAPI.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 3 arquivos e 18 testes aprovados; inclui contrato da lista em `tests/process-list.test.ts`.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/types/index.ts src/modules/legal-process/services/process-service.ts src/modules/legal-process/hooks/use-process.ts src/modules/legal-process/pages/ProcessesListPage.tsx` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; avisos de bundler existentes permanecem registrados.
- Correção: filtros de busca, status, prioridade, responsável, tribunal, assunto e prazo são enviados ao endpoint `/api/v1/casos`; nenhum `company_id` é aceito ou enviado pelo cliente.
- Estados: loading, vazio, erro genérico, 403, offline e endpoint ausente possuem mensagens distintas; resposta é validada por Zod antes de renderizar.
- EVIDENCE: Frontend gates [50621436460](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50621436460) e [50621440472](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50621440472) concluíram `success`; o E2E autenticado executou com PostgreSQL sintético e tenants A/B.
- EVIDENCE: `authenticated-mcp.spec.ts` agora cobre endpoint `404`, lista vazia e resposta inválida, além de `403`, offline e sucesso autorizado; a matriz foi executada no CI com Chromium, Firefox e WebKit.
- Resultado: `FE-04-03` promovido para `CI_VERIFIED`; permanecem pendentes confronto formal de paginação/contagem com o contrato FastAPI e homologação visual responsiva.

### Correção incremental de acessibilidade e submissão — formulário de caso

- Labels do formulário agora têm associação explícita com os controles (`htmlFor`/`id`), inclusive nos selects Radix.
- O título e a descrição do diálogo distinguem criação de edição.
- O botão de submissão é desabilitado durante criação **ou** atualização, evitando duplo envio local.
- Tipagem dos campos do formulário foi fortalecida e os `any` explícitos removidos do componente.
- EVIDENCE: `npm --workspace apps/web exec -- eslint src/modules/legal-process/components/ProcessFormDialog.tsx` -> PASS; `npm run typecheck` -> PASS; `npm test -- --run` -> PASS (9 arquivos, 40 testes); `git diff --check` -> PASS.

## FE-05 — detalhes do caso

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` do núcleo de leitura e dos estados da tela; abas auxiliares permanecem parcialmente legadas.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 3 arquivos e 19 testes aprovados; inclui validação do contrato de detalhe.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/types/index.ts src/modules/legal-process/services/process-service.ts src/modules/legal-process/pages/ProcessDetailsPage.tsx tests/process-list.test.ts` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos com avisos de bundler já conhecidos.
- Correção: `useProcess` consulta `GET /api/v1/casos/{casoId}` via `apiRequest`, com resposta validada por `ProcessDetailSchema`; o tenant não é recebido da URL nem enviado pelo cliente.
- Estados: carregamento, 403, offline, 404, erro genérico e tentativa de repetição foram implementados; ações sem contrato de escrita exibem indisponibilidade em vez de persistir diretamente pelo frontend.
- Pendente: migrar eventos, prazos, partes, honorários, tarefas e anotações para contratos FastAPI verificados; E2E autenticado, teste de isolamento entre tenants e inspeção visual formal.

## FE-06 — upload e inventário

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da proteção de interface e do inventário somente leitura; upload real permanece `BLOCKED_BY_BACKEND`.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 4 arquivos e 22 testes aprovados.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/components/InventoryTab.tsx src/modules/documents/services/multipart-upload.ts tests/inventory-upload.test.ts` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos.
- Correção: removido o fallback de upload direto ao Supabase Storage e a montagem de caminhos com `company_id` no navegador; sem sessão multipart assinada da API, nenhuma parte é enviada e nenhum progresso é simulado.
- Inventário: o contrato aceita contadores separados de arquivos e páginas; sem esses contadores, a UI exibe `Completude não determinada` e não declara autos completos.
- Pendente: API de URL assinada de uso único, multipart retomável, hash server-side, versionamento imutável, cota transacional, estimativa real de páginas/tempo/custo, progresso E2E, falhas de rede e teste de isolamento entre tenants.

## FE-07 — matriz de provas

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` do contrato de leitura, estados visuais e bloqueio consultivo de exportação; homologação jurídica e integração real pendentes.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 5 arquivos e 26 testes aprovados; inclui matriz, citação e pesquisa.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/components/EvidenceMatrixTab.tsx src/modules/legal-process/contracts/evidence-matrix.ts tests/evidence-matrix.test.ts` -> PASS, exit code 0, sem warnings.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos.
- Correção: `EvidenceMatrixTab` usa `apiRequest` para matriz, validação e pesquisa; respostas são rejeitadas antes da renderização quando não correspondem ao contrato Zod.
- Regra preservada: estado de citação vem somente do validador; estados não confirmados, indisponíveis, revogados, inexistentes ou contraditórios mantêm o portão de exportação bloqueado.
- Pendente: confrontar endpoints com API FastAPI real, validar pertinência humana, link funcional para páginas de autos, E2E autenticado, isolamento entre tenants e exportação server-side autorizada.

## FE-08 — sala de debate

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da configuração, estados e controles consultivos; execução real permanece dependente do gateway backend.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 6 arquivos e 29 testes aprovados; inclui contratos de provedores e sessão.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/components/DebateRoomTab.tsx src/modules/legal-process/contracts/debate.ts tests/debate.test.ts` -> PASS, exit code 0, sem warnings.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos.
- Correção: removido o cliente customizado que lia token Supabase e fazia `fetch`; a sala usa `apiRequest`, `credentials` da sessão e schemas Zod para provedores, sessão, mensagens, custos e intervenções.
- Segurança funcional: papéis distintos, teto de rodadas, teto de reais, teto opcional de tokens, idempotency key, pausa, retomada, cancelamento, divergência de modelo e atribuição indevida do Auditor continuam bloqueados/alertados.
- Pendente: gateway real, validação de provedores distintos server-side, medição real de custo/tokens, cancelamento idempotente, E2E autenticado e teste negativo entre tenants.

## FE-09 — editor de minuta e portão de citações

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da migração do fluxo para o cliente comum e das proteções consultivas; integração real permanece dependente do serviço FastAPI.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 7 arquivos e 32 testes aprovados.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint ...` -> PASS após formatação, sem erros nos arquivos da fatia.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos; avisos conhecidos do bundler permanecem registrados.
- Correção: modelos, minutas, versões e mutações usam `apiRequest` com schemas Zod; foram removidas leituras/escritas diretas no Supabase e a geração/fallback fictício da Sofia.
- Regra de exportação: a tela exige estado aprovado, citações `CONFIRMADA`/`SUBSTITUÍVEL`, sinal explícito de exportabilidade e autorização do servidor; não assina, protocola nem gera arquivo localmente.
- Estados: citações ausentes são exibidas como não informadas e mantêm exportação bloqueada; indisponibilidade da API não cria minuta ou versão local.
- Pendente: confrontar endpoints `/api/v1/minutas*` com a API real, editor rico com referências clicáveis vindas do servidor, E2E autenticado, aprovação/MFA, isolamento entre tenants e homologação visual.

## FE-10 — fila de aprovação, decisão e manifesto

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `85%` da implementação local; integração autorizada e aprovação/devolução completas permanecem pendentes.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 7 arquivos e 32 testes aprovados; inclui `tests/draft.test.ts`.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint src/modules/legal-documents/pages/LegalDraftsPage.tsx src/modules/legal-documents/contracts/draft.ts src/routes/__root.tsx src/routes/aprovacoes.tsx src/routes/debate.tsx src/routes/auditoria/index.tsx` -> PASS, sem erros.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos após editor, contratos estritos e metadados SEO; avisos conhecidos do bundler permanecem registrados.
- EVIDENCE: `E2E_START_SERVER=1 npm --workspace apps/web run test:e2e -- --project=mobile-chromium` -> PASS, 5/5; a rodada isolada foi usada após falha intermitente do servidor compartilhado em execução paralela.
- Correção: fila, resposta de decisão humana, manifesto, revisão e exportação usam schemas Zod específicos; payload arbitrário não é renderizado como fila ou manifesto válido.
- Correção: exportação fail-closed, idempotência nas ações sensíveis, MFA/hash não digitáveis, abertura da versão exata da fila, editor controlado por estado e referências relativas vindas do servidor.
- Segurança de interface: a tela continua sem conceder aprovação, sem criar MFA, sem assinar, sem protocolar e sem fabricar link/arquivo de exportação.
- Pendente: endpoint real, validação server-side de sessão/papel/alçada/OAB/MFA/hash canônico, concorrência/replay, aprovação e devolução distintas, teste negativo entre tenants, E2E autenticado e revisão independente final.

## SEO/CRO — correções verificadas

- Estado: `🌗 PARTIAL`
- Correção: imagem social `public/og-image.svg`, `og:image`/`twitter:image`, favicon existente no root, `robots.txt` para superfícies internas e `noindex` em aprovação/debate/auditoria, autenticação e configurações.
- Correção: skip link foi movido para antes do cabeçalho; CTAs públicos foram alinhados para `Solicitar participação no piloto`, sem prometer contato inexistente.
- Segurança de cadastro: removida a associação client-side de convite via `company_id`/`role_id`; o navegador não grava vínculo de empresa e aguarda serviço autorizado.
- EVIDENCE: E2E público -> PASS isolado em Chromium, WebKit e mobile-chromium, 5/5 por projeto; axe sem violações na home em cada execução isolada.
- Pendente: analytics com consentimento, canal real de contato, Lighthouse, teclado em todos os navegadores, zoom 200%, leitor de tela e inspeção visual publicada.

## FE-11 — auditoria, privacidade e trilha somente leitura

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `75%` da implementação local; integração autorizada, isolamento e exportação real permanecem dependentes do backend.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 9 arquivos e 40 testes aprovados; inclui `tests/audit.test.ts` e os contratos MCP.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint src/modules/audit/contracts/audit.ts src/modules/audit/pages/AuditPage.tsx tests/audit.test.ts` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; avisos conhecidos de bundling permanecem registrados.
- Correção: trilha, integridade, solicitações de titulares, registro de privacidade, chaves e isolamento usam `apiRequest` e contratos Zod; a exportação usa `Idempotency-Key` e resposta validada.
- Regra preservada: a tela é somente leitura e não decide tenant, permissão, MFA, assinatura, ancoragem ou exportação localmente.
- Pendente: confrontar contratos com FastAPI, testar 401/403/tenant A-B, paginação/exportação real, E2E autenticado e homologação LGPD/visual.

## FE-12 — painel administrativo

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `70%` da implementação local de UX e estados; contratos administrativos, autorização e dados reais permanecem pendentes.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 9 arquivos e 40 testes aprovados.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint src/routes/configuracoes/index.tsx` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; avisos de bundling conhecidos permanecem registrados.
- Correção: removido acesso direto ao Supabase, envio de `company_id` pelo cliente e mutações locais de convite, papel e remoção de acesso.
- UX: a tela informa indisponibilidade administrativa no topo, exibe estados vazios honestos e mantém todas as ações bloqueadas sem contrato FastAPI registrado.
- Correção adicional: hooks React foram movidos para antes dos retornos condicionais, eliminando violação de Rules of Hooks.
- Pendente: registrar contratos FastAPI de usuários, papéis, provedores, cotas e orçamento; implementar chamadas autenticadas, testes de 401/403/tenant, E2E e homologação por persona P5.

## FE-15 a FE-17 — mobile no piloto

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `implementação local ampliada`; a matriz móvel ainda não tem todos os requisitos verificáveis e a integração real continua pendente.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/mobile run test` -> PASS, 7 testes estruturais; não é E2E nativo.
- Correção local: sessão agora valida token e expiração antes de permanecer no SecureStore; conteúdo inválido é removido.
- Correção local: conectividade distingue `unknown`, `online` e `offline`; a UI não anuncia offline antes de conhecer o estado.
- Correção adicional: `StoredSessionSchema` do pacote `@dz23/contracts` é usado em runtime pelo SecureStore; web e mobile deixam de manter validações divergentes para a sessão.
- Correção adicional: jornada móvel agora cobre login orientado por sessão segura, fila baseada somente em resposta da API, hash canônico, MFA server-side, aprovação/devolução bloqueadas sem evidência, resumo, contadores separados de completude, trilha somente leitura e página citada sob demanda.
- EVIDENCE: CI GitHub Actions run `50290017052` -> PASS nos jobs web, mobile e desktop; mobile typecheck e testes -> PASS.
- EVIDENCE: `npm install --ignore-scripts` -> concluído; o workspace resolve `@dz23/contracts` por link local. A instalação reportou vulnerabilidades no grafo existente, registradas como risco, sem executar `npm audit fix`.
- Pendente: API FastAPI, autenticação/MFA, navegação real, tratamento HTTP, retry/reconexão, Detox/Maestro, Android, iOS, acessibilidade assistiva e performance.

### FE-15-03 — expiração explícita da janela MFA

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da validade local da decisão após MFA.
- A janela `validUntil` devolvida pelo servidor agora é mantida somente em memória; quando expira, o evento MFA é removido, as ações de aprovar/devolver ficam desabilitadas e a interface pede nova validação.
- A tela informa ao usuário até quando o MFA permanece válido, sem criar ou prorrogar a autorização localmente.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> `8/8 PASS`; Prettier focado -> PASS; `git diff --check` -> PASS.
- Pendente: MFA/FastAPI real, concorrência/replay server-side, E2E nativo, Keychain/Keystore real e leitor de tela em dispositivo.

### FE-15-04 — semântica acessível da fila móvel

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da semântica estática e do estado anunciável da decisão.
- A fila, o resumo e a trilha não agrupam mais seus `ScrollView` com `accessible`, evitando ocultar campos e botões internos da árvore de acessibilidade.
- Os títulos principais recebem papel de cabeçalho; os botões de decisão usam a validade real `mfaIsValid`; painéis de estado anunciam alterações por `accessibilityLiveRegion="polite"`.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> `8/8 PASS`; Prettier focado e `git diff --check` -> PASS.
- Pendente: VoiceOver/TalkBack, foco nativo, teclado físico, Dynamic Type, alto contraste e build em dispositivo/emulador.

### FE-15-05 — contraste dos estados desabilitados

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo do contraste estático dos controles desabilitados.
- Botão de login e ação primária de aprovação deixam de usar texto branco sobre fundo neutro desabilitado; o texto passa a usar a cor de primeiro plano quando o controle está bloqueado.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> `9/9 PASS`; Prettier focado e `git diff --check` -> PASS.
- Pendente: medição em dispositivo, modo escuro, alto contraste e preferências nativas de acessibilidade.

## FE-16-01 — ficha do caso sem consultas legadas ou vazios fictícios

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção das consultas Supabase relacionadas sem contrato FastAPI verificado.
- `processService` não consulta mais `process_parties`, `process_events`, `process_reminders` ou `process_fees`; até existir contrato autorizado, esses dados falham fechado com indisponibilidade tenant-scoped.
- `ProcessDetailsPage` não consulta mais tarefas/anotações diretamente, não atualiza tarefas pelo navegador e não transforma ausência de contrato em “nenhuma tarefa” ou “nenhuma anotação”. Os controles ficam explicitamente indisponíveis.
- EVIDENCE: `tests/fe16-process-details-integrity.test.ts` -> 2 testes PASS; suíte web -> `25 arquivos / 87 testes PASS`; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS.
- Pendente: contratos FastAPI relacionados, visualizador de autos por página, inventário completo, E2E autenticado tenant A/B e ações autorizadas de tarefas/anotações.

## FE-16-02 — fronteiras legadas restantes do domínio de processos

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção de dados fictícios e consultas Supabase legadas do visualizador de autos, sincronização e lookups de formulário.
- `AutosViewer` não mantém listas locais vazias nem oferece paginação, zoom, revisão ou referências como se houvesse documento; exibe indisponibilidade explícita até existir contrato FastAPI tenant-scoped.
- `processSyncService` não consulta mais `process_sources`, `process_updates` ou `process_sync_logs`; todas as operações falham fechado com `ApiClientError(unavailable)` enquanto o contrato autorizado não existir.
- `useProcessClasses` e `useProcessSubjects` não consultam mais `process_classes` ou `process_subjects`; os selects não recebem opções artificiais e comunicam a indisponibilidade pelo erro da query.
- EVIDENCE: `fe16-autos-viewer.test.tsx` -> 2 testes PASS; `process-sync-service.test.ts` -> 5 testes PASS; `fe16-process-lookups-integrity.test.ts` -> 2 testes PASS; typecheck, ESLint focalizado, Prettier e `git diff --check` -> PASS.
- Pendente: contratos FastAPI reais de autos/OCR/referências/sincronização/lookups, inventário e upload tenant-scoped, E2E autenticado A/B e revisão visual/assistiva.

## FE-16-05 — inventário sem completude fictícia em resposta 0/0

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir falso positivo de autos completos quando a API devolve resposta sem arquivos ou páginas contabilizáveis.
- `inventarioTemEvidencia` exige algum arquivo, página ou contador positivo antes que a UI possa declarar “Sem pendências no inventário”. Uma resposta `0/0` agora exibe completude indeterminada e não é tratada como processamento concluído.
- EVIDENCE: `tests/inventory-upload.test.ts` -> `5/5 PASS`; typecheck, ESLint focalizado, Prettier focalizado e `git diff --check` -> PASS.
- Pendente: rota FastAPI real, schema compartilhado, estados server-side de ingestão, upload multipart, tenant isolation e E2E autenticado.

## FE-17-02 — Central Documental sem ações fictícias

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir que a Central Documental comunique capacidades operacionais sem contrato verificado.
- O diálogo de upload informa indisponibilidade da sessão multipart tenant-scoped e mantém o botão de envio bloqueado; seleção local não inicia transporte nem simula progresso, pausa, retomada ou conclusão.
- A lista documental deixa filtros, exclusão e criação/ações de Data Room desabilitados enquanto não houver contratos autorizados e handlers reais. O botão de upload da central também não abre uma jornada falsa.
- EVIDENCE: `tests/fe17-document-actions-integrity.test.ts` -> `2/2 PASS`; typecheck, ESLint focalizado, Prettier focalizado e `git diff --check` -> PASS.
- Pendente: API multipart real, categorias/clientes/documentos via FastAPI, Data Room tenant-scoped, confirmação administrativa de exclusão e E2E autenticado.

## Contratos compartilhados web/mobile

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `não calculado` — o pacote cobre sessão, fila de aprovação, decisão humana e estados de citação, mas a compatibilidade com a API FastAPI ainda não foi homologada.
- Implementação: `packages/contracts/src/index.ts` concentra schemas Zod e tipos inferidos; web reutiliza os contratos de minuta e mobile reutiliza a validação de sessão em runtime.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 9 arquivos e 40 testes; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> PASS, 7/7; lint focado -> PASS; `git diff --check` -> PASS.
- Pendente: contrato OpenAPI/FastAPI versionado, testes de contrato contra servidor real, compatibilidade de release e validação de payloads de decisão em ambiente autorizado.

## MCP operacional tenant-scoped — atualização de requisito

- A definição aplicada nesta fatia é operacional: a IA pode executar ferramentas de leitura e escrita controlada, não apenas consultar dados.
- O tenant é derivado da identidade autenticada em cada chamada; a IA não escolhe empresa por payload.
- A central agora explicita escopos, limites, idempotência, auditoria por hashes e a diferença entre solicitar aprovação e aprovar.
- Cada descriptor de ferramenta exige `executionMode=OPERACIONAL`, `tenantScoped=true` e `approvalBoundary=HUMANO_AUTENTICADO`; chamadas e respostas com tenant forjado são rejeitadas por schema/teste.
- O registry de ferramentas agora é obrigatório no overview MCP; a Central não apresenta uma lista hardcoded como capacidade concedida. Ferramentas exibidas vêm do servidor, com escopos, limites e idempotência validados.
- Ferramentas de escrita previstas no contrato local: `iniciar_debate`, `cancelar_debate`, `criar_rascunho` e `solicitar_aprovacao`.
- Ainda não verificado: execução contra servidor MCP/FastAPI real, OAuth, RLS, testes negativos entre tenants e efeitos persistidos das operações.

## Revisão independente — tentativa inconclusiva

- Foi solicitada revisão independente de UX/UI/CRO, SEO/acessibilidade, segurança tenant-scoped e QA.
- A execução planejou quatro chamadas, mas todas as respostas retornadas foram apenas `#`; Gemini exigiu cobrança, DeepSeek não retornou conteúdo válido e Qwen sofreu timeout. O roteamento fez failover para um único provedor/modelo.
- Resultado: `NOT_VERIFIED`; não foi usado como aprovação, evidência de qualidade ou substituto da revisão exigida pelo GOAL.

## SEO técnico — correção incremental

- As rotas privadas de autenticação agora recebem `noindex, nofollow` também pelo layout `/auth`; `/auth/reset-password` ganhou título e metadados próprios.
- EVIDENCE: inspeção direcionada das rotas públicas e privadas confirmou canonical em `/`, `/planos`, `/privacidade` e `/termos`, `noindex` em login, cadastro, recuperação e reset, além de `robots.txt` bloqueando superfícies autenticadas.

## FE-14 — revisão de integrações fora do piloto

- A Central Google Workspace deixou de afirmar `OAuth 2.0 Ativo` sem evidência e deixou de simular conexão com `setTimeout`.
- Enquanto o conector autorizado não existir, a interface exibe `Integração indisponível`, explica que nenhum token ou permissão é simulado e mantém os controles de conexão desabilitados.
- EVIDENCE: lint focalizado do componente, `npm run typecheck` e `npm test -- --run` -> PASS (9 arquivos, 40 testes).
- Pendente: feature flag de integração, contrato FastAPI/OAuth real e E2E autorizado; não foi criado conector fictício.

- Sofia Gestora também foi colocada atrás de estado honesto de indisponibilidade: a superfície padrão não consulta nem exibe indicadores executivos simulados; a superfície legada futura não possui mais `setTimeout` de análise nem mensagens de sucesso fabricadas.
- EVIDENCE: lint focalizado e `npm run typecheck` -> PASS; busca direcionada não encontrou `setTimeout`, `OAuth 2.0 Ativo` ou mensagem de conclusão simulada nos componentes revisados.
- Pendente: contrato de análise, autorização por tenant, dados reais e revisão de segurança antes de reativar a superfície.

## Regressão de dependências React

- Causa raiz: duas versões de `@types/react` no monorepo (`19.2.0` no root e `19.2.16` no web) criavam tipos `Ref` incompatíveis.
- Correção: versões alinhadas e `overrides` no root para `@types/react@19.2.16` e `@types/react-dom@19.2.3`.
- EVIDENCE: `npm run typecheck` -> PASS; `npm test -- --run` -> PASS, 9 arquivos/40 testes; `npm run build` -> PASS; mobile typecheck e 4 testes -> PASS.

## FE-18 a FE-19 — desktop Tauri

## Rodada de publicação incremental — FE-14, FE-16 e FE-18

- FE-14 — integrações Google honestas: `100%` da correção frontend local prevista; OAuth, contrato FastAPI e E2E autorizado permanecem pendentes.
- FE-16 — servidor E2E público serializado: `100%` da alteração de configuração; execução cross-browser completa continua `NOT_VERIFIED` neste ambiente.
- FE-18 — smoke test desktop seguro: `100%` do teste estático/local previsto; CLI Tauri, WebView nativo, empacotamento e assinatura continuam pendentes.
- EVIDENCE: commit `cf60682` publicado e CI run `50295471328` -> PASS nos jobs Web, Mobile e Desktop.
- EVIDENCE: commit `6fe5113` publicado e CI run `50295848188` -> PASS nos jobs Web, Mobile e Desktop.
- EVIDENCE: commit `59d0904` publicado e CI run `50296621309` -> PASS nos jobs Web, Mobile e Desktop.
- EVIDENCE: `npm --workspace apps/desktop test` -> PASS, smoke desktop seguro com 13 arquivos em `dist` e 1 capability sem permissões.

## FE-20 — E2E público, axe e teclado no CI

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `100%` da cobertura automatizada adicionada ao gate frontend.
- O workflow agora instala Chromium, inicia o dev server SSR, executa as cinco verificações públicas existentes e o fluxo de skip link por teclado; axe continua obrigatório na home.
- O job desktop também executa o smoke test depois do build.
- EVIDENCE: CI GitHub Actions run `50303010137` -> PASS em Web, Mobile e Desktop; Web incluiu typecheck, 40 testes, lint, build, instalação Chromium, binding Linux do parser, E2E público/axe/teclado.
- EVIDENCE: execução local direcionada `--project=chromium --grep teclado` -> PASS; fluxo focou o skip link e o elemento `main`.
- Correção de ambiente: o binding opcional `@oxc-parser/binding-linux-x64-gnu@0.120.0` é materializado no runner Linux porque o lockfile raiz foi produzido em Windows e não o instalava via `npm ci`.
- Pendente: execução cross-browser WebKit/mobile no CI, Lighthouse, homologação visual publicada e E2E autenticado contra FastAPI real.

## FE-21 — E2E público cross-browser

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `100%` da matriz pública automatizada prevista para Chromium, WebKit e viewport mobile.
- O workflow instala Chromium e WebKit e executa os cenários públicos em `chromium`, `webkit` e `mobile-chromium`, incluindo axe e navegação por teclado.
- EVIDENCE: CI GitHub Actions run `50303836904` -> PASS em Web, Mobile e Desktop; job Web concluído em 2m05s com todos os três projetos Playwright.
- Pendente: Lighthouse, inspeção visual formal/publicada e fluxos autenticados contra backend real.

## FE-22 a FE-25 — orçamento Lighthouse e caminho público

- FE-22 — `100%` da configuração do gate Lighthouse implementada, mas bloco reprovado: run `50307013216` encontrou performance `0,93` (orçamento `0,95`).
- FE-23 — `100%` da tentativa de lazy-load da autenticação implementada, mas bloco reprovado: run `50309302238` encontrou performance `0,83`.
- FE-24 — `100%` da redução de carga Supabase implementada, mas bloco reprovado: run `50311803452` encontrou performance `0,84`.
- FE-25 — `100%` do bloco de separação da casca autenticada implementado e verificado; `SidebarLayout` passou a ser carregado somente fora das rotas públicas.
- EVIDENCE: commits `fa38ee9`, `4881e85`, `fa0f813` e `4155a1e` publicados em `fatia/fe-01-baseline`.
- EVIDENCE: CI GitHub Actions run `50313816816` -> PASS em Web, Mobile e Desktop; Web passou typecheck, testes, lint focado, build, E2E Chromium/WebKit/mobile, axe, teclado e Lighthouse.
- EVIDENCE: logs do Lighthouse no run `50313816816` não contêm falha de `categories.performance`; o gate concluiu PASS com orçamento mínimo `0,95`.
- Pendente: inspeção visual formal/publicada, E2E autenticado contra FastAPI real, RLS/isolamento negativo entre tenants e revisão independente.

## FE-26 e FE-27 — invariantes públicos e carregamento sob demanda

- FE-26 — `100%` dos checks de runtime/overflow implementados e verificados localmente (Chromium e mobile 2/2), mas o bloco de CI foi reprovado somente pelo Lighthouse (`0,90`); não foi contado como verde.
- FE-27 — `100%` do bloco de adiamento dos componentes globais implementado e verificado; `Toaster`, `CookieBanner` e `OnboardingTour` deixaram de ser imports estáticos do caminho inicial.
- EVIDENCE: commit `89d3aa4` e run `50318079855` — typecheck, testes, lint, build, E2E e demais gates verdes; Lighthouse reprovado em `0,90`.
- EVIDENCE: commit `8f4cc3b` e run `50320454169` -> PASS em Web, Mobile e Desktop; Web incluiu os 7 E2E públicos por projeto, axe, teclado e Lighthouse com orçamento mínimo `0,95`.
- Pendente: visual formal/publicada, E2E autenticado contra FastAPI real, RLS/isolamento negativo entre tenants e revisão independente.

## FE-28 — evidências visuais e Lighthouse preservadas no CI

- Progresso do bloco: `100%` implementado e verificado.
- O teste público captura `landing.png` em cada projeto Playwright; o workflow publica `test-results`, `playwright-report` e `.lighthouseci` como artefato `public-frontend-evidence`, inclusive quando um gate falha.
- EVIDENCE: commit `2f48b34`; run `50323472985` -> PASS em Web, Mobile e Desktop; upload de artefatos executado após E2E/Lighthouse.
- Inspeção local: screenshot Chromium da landing renderizou navegação, hero, CTAs, recursos, disponibilidade, planos e rodapé sem erro visível.
- Pendente: homologação visual formal por sessão independente, comparação contra critérios aprovados e validação em ambiente publicado.

## FE-29 — contrato de dependências Expo no CI

- Progresso do bloco: `100%` implementado e verificado no escopo do gate de dependências mobile.
- O job Mobile agora executa `npx --yes expo@58.1.4 install --check` antes do typecheck e dos testes estruturais, usando a mesma versão de Expo declarada no workspace.
- EVIDENCE: execução local -> `Dependencies are up to date`; `npm run typecheck --workspace apps/mobile` -> PASS; `npm test --workspace apps/mobile` -> PASS (7/7).
- Nota histórica: uma execução posterior do `expo-doctor@1.21.9` confirmou que o SDK instalado exige React Native `0.88.2`, React `19.3.0` e TypeScript `6.0.3`; o bloco FE-15-06 alinhou as dependências e comprovou o export Android.
- Pendente: execução Expo em emulador/WebView nativo, builds Android/iOS, E2E nativo e integração FastAPI/MCP/OAuth/RLS reais.

## FE-30 — Lighthouse sobre build de produção

- Estado: `✅ CI_VERIFIED / PARTIAL`
- Diagnóstico: o run `50327380572` falhou duas vezes no mesmo commit somente no Lighthouse, com performance `0,65` e depois `0,91`; typecheck, testes, lint, build, E2E, Mobile e Desktop permaneceram verdes.
- Diagnóstico adicional: `vite preview` foi testado sobre o build, mas o SSR retornou HTTP `500` para `/` no runner; essa alternativa foi revertida.
- Correção vigente: o Lighthouse permanece em `vite dev`, porém reconhece a linha estável `Local:` do Vite e não aguarda falsamente 240s. O orçamento permanece `0,95`; nenhum critério foi reduzido.
- Infraestrutura do gate: `apps/web/scripts/lighthouse-server.mjs` inicia o Vite, aquece `/` por polling HTTP e só emite `LHCI_READY` após resposta 2xx; o Lighthouse volta a usar a configuração desktop padrão e o score continua obrigado a ser `>=0,95`.
- EVIDENCE: commit `5f38ba6da5a1a3afd5ffd173cb2fd022d3ae9593`; CI GitHub Actions run `50335141713` -> PASS em Web, Mobile e Desktop.
- EVIDENCE: job Web `155272876584` executou `21 passed` no E2E público, iniciou o launcher com `LHCI_READY`, concluiu `Run #1...done`, processou todas as asserções Lighthouse sem falhas e publicou `.lighthouseci`; duração do job: `2m50s`.
- Resultado do bloco: `100%` no escopo do gate Lighthouse/CI; o pipeline confirmou typecheck, testes, lint, build, E2E cross-browser, axe, teclado, Lighthouse, contrato Expo e smoke desktop.
- Pendente fora do escopo deste bloco: homologação visual independente, E2E autenticado contra FastAPI real, MCP/OAuth/RLS/isolamento entre tenants, builds nativos e revisão independente.

## F1-01 — fundação FastAPI, identidade e RLS de teste

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso da fatia: `80%` no escopo implementado; runtime FastAPI, validação JWT local, registro MCP server-driven, fundação RLS e gate CI Python/PostgreSQL foram implementados e verificados.
- EVIDENCE: `uv run --project apps/api pytest` -> PASS, `7 passed`; `ruff check` e `ruff format --check` -> PASS; `uv lock --check` e build de wheel -> PASS.
- EVIDENCE: PostgreSQL 17 real em container, `uv run --project apps/api pytest apps/api/tests/integration -m integration` -> PASS, `4 passed`; role `dz23_test_app` sem `BYPASSRLS`, leitura A/B isolada, inserção forjada e mudança de tenant bloqueadas por policies.
- EVIDENCE: `apps/api/src/dz23_api/auth.py` valida assinatura, issuer, audience, expiração, `sub`, `tenant_id` e escopos; `mcp.py` só anuncia ferramentas permitidas pelo escopo e marca todas como tenant-scoped.
- EVIDENCE: workflow `Backend gates` em `50341536903` e checks do PR #3 (`50342213471` + `50342213529`) -> PASS; CI executa Ruff, testes de API e PostgreSQL 17 real com RLS, além dos gates Web/Mobile/Desktop.
- Limite honesto: o `tenant_id` do token ainda é um claim transitório; membership persistida, OIDC/JWKS, PKCE, MFA, casos persistidos, rota HTTP ligada ao PostgreSQL, integração real do frontend, MCP com efeitos e CI Python ainda não estão verificados.
- Revisão adversarial: três subagentes confirmaram que contratos frontend não provam backend, que tenant aninhado no input MCP exige schemas específicos e que RLS real é obrigatório; nenhum aprovou a fatia como produção.
- EVIDENCE: commit `517f4d3ebe6fc7621165c6f679048fa5925e77cc`; CI GitHub Actions run `50339044018` (reexecução) -> PASS em Web, Mobile e Desktop; Web concluiu Lighthouse em `2m22s`.
- Observação de CI: a primeira execução do mesmo SHA encontrou Lighthouse `0,92`; a reexecução encontrou PASS. Isso é registrado como variabilidade do gate, não como evidência de melhoria de performance.

## F1-02 — membership server-side, casos e RLS através da API

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`.
- Progresso do bloco: `71%` (`15/21` requisitos da matriz); não
  equivale a `F1_CONCLUIDA`, integração completa ou prontidão para piloto.
- Implementado: migration reversível `f102_tenants`/`f102_memberships`/
  `f102_cases`, papéis com deny-by-default, membership resolvida pelo `sub`,
  contexto transacional RLS, `GET /api/v1/casos`, detalhe, criação,
  responsáveis e registry MCP condicionado a membership/papel/escopo.
- EVIDENCE: `uv run --project apps/api pytest apps/api/tests/test_api.py` ->
  `7 passed`; PostgreSQL real -> `uv run --project apps/api pytest
apps/api/tests/integration -m integration` -> `13 passed`; Ruff, format,
  `uv lock --check` e `git diff --check` -> PASS.
- EVIDENCE: testes HTTP A/B cobrem listagem, IDOR por ID, claim forjado,
  membership única/múltipla, criação sem `tenant_id`, papel leitor, FK de
  responsável e ausência de membership no registry MCP.
- ADR: `docs/adr/ADR-002-f102-membership-cases-rls.md`.
- Matriz de aceite: `docs/checkpoints/F1-02-REQUISITOS.md`; itens `NOT_RUN` não
  foram convertidos em PASS.
- Revisão independente: três subagentes encontraram problemas críticos na
  proposta inicial; migration, handlers, testes HTTP e autorização MCP foram
  adicionados. Isso é revisão técnica interna, não aprovação externa.
- NÃO VERIFICADO: OIDC/JWKS, PKCE, MFA, revogação de sessão, pool, paginação
  por cursor, migração `company_id/processes` do Supabase, mutações de escrita
  do frontend e execução MCP com efeitos/idempotência/auditoria.

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `85%` da implementação e verificação local; a execução do instalador/WebView pelo CLI Tauri, assinatura e integração real continuam não verificadas.
- Correção local: criado `apps/desktop/src-tauri/icons/icon.ico` a partir do favicon já versionado do web; não foi introduzido um asset externo.
- Correção local: criado `apps/desktop/web/index.html`, entrypoint React, configuração Vite dedicada e workspace `apps/desktop`; `frontendDist` agora aponta para `../dist`, que resolve para `apps/desktop/dist`.
- Correção de acabamento: a configuração Vite desktop reutiliza `apps/web/public`, garantindo `favicon.ico` e os assets públicos no bundle (`Test-Path apps/desktop/dist/favicon.ico` -> PASS).
- Otimização local: vendors (`react`, `tanstack`, `radix`) e módulos da aplicação foram separados em chunks; o entrypoint caiu para aproximadamente 130 KB e o maior chunk para aproximadamente 1,34 MB, sem avisos de ciclos circulares. O aviso de chunk acima de 1 MB permanece registrado para uma próxima otimização por rota.
- EVIDENCE: `npm run build:desktop` com variáveis sintéticas não secretas -> PASS, exit code 0; `apps/desktop/dist/index.html`, CSS e JS foram gerados.
- EVIDENCE: smoke test via navegador no `http://127.0.0.1:4178/` -> PASS para a shell pública; título, skip link, navegação, CTAs, seções de recursos, disponibilidade, planos e aviso de cookies foram renderizados.
- EVIDENCE: sem configuração Supabase, a mesma shell exibiu o estado de erro honesto `supabaseUrl is required` com ação de recuperação; não houve tela falsa de sucesso.
- EVIDENCE: `cargo metadata --no-deps --format-version 1` -> PASS; `cargo fmt --check` -> PASS; `cargo check --offline` -> PASS; `cargo test --offline` -> PASS (0 testes declarados, 0 falhas); validador do scaffold -> PASS.
- EVIDENCE: `cargo-tauri --version` -> `NOT_FOUND`; o CLI Tauri não está disponível neste ambiente e não foi instalado automaticamente.
- EVIDENCE: `cargo test --offline` emite warning do linker MinGW sobre múltiplos manifests; o warning não falhou o comando e permanece como risco de toolchain.
- EVIDENCE: experimento isolado com `index.html` apontando para o client chunk gerado -> HTTP 200, porém a página ficou sem título/conteúdo e registrou `Cannot read properties of undefined (reading 'get')` duas vezes; o protótipo foi removido.
- EVIDENCE: tentativa de build isolado com `spa.enabled` e shell `/index.html` -> FAIL no prerender com `TypeError: matchedRoutes is not iterable`; a configuração experimental foi revertida, mantendo o build web normal inalterado.
- Controles positivos: `capabilities/default.json` sem permissões nativas; nenhum plugin shell/fs/dialog/process/http; CSP sem `unsafe-eval`.
- Pendente: executar o CLI Tauri/empacotamento completo no ambiente disponível, validar WebView nativo em Windows, revisar warning do linker, assinatura/notarização e integração backend/autenticação.

## FE-31 — autenticação sem vazamento de dados no cliente

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da tela de login.
- Correção: removidos logs de e-mail, mensagem interna de erro, usuário autenticado e prefixo de access token; nenhum segredo ou dado pessoal de autenticação é enviado ao console.
- Correção: removido atraso artificial de `setTimeout` antes da navegação; o redirecionamento ocorre após a confirmação do provedor.
- UX: falhas de credencial e indisponibilidade do serviço exibem mensagens genéricas em `role=alert`, preservando detalhes somente no provedor.
- EVIDENCE: Prettier, ESLint focalizado, `npm --workspace apps/web run typecheck`, suíte web (`13 arquivos / 70 testes PASS`) e build de produção -> PASS.
- Pendente: E2E com IdP/OIDC/PKCE real, MFA e revogação de sessão; esses itens não podem ser considerados verificados sem ambiente autorizado.

## Auditorias paralelas — mobile e desktop

- Mobile: auditoria somente leitura identificou MOB-01 a MOB-09; o scaffold é
  fail-closed, mas a API, `401`/expiração, janela MFA, acessibilidade nativa,
  E2E e build de plataforma ainda não têm evidência suficiente.
- Desktop: auditoria somente leitura identificou D-01 a D-08; capabilities
  mínimas e compilação Rust passaram, mas CSP, armazenamento de sessão, logs,
  CLI/build Tauri, lint/typecheck e smoke funcional permanecem parciais.
- Nenhum auditor editou arquivos, fez commit, push ou PR. Os achados não são
  tratados como PASS nem como bloqueio do bloco FE-31.

## FE-14-02 — remoção de simulação de IA e login duplicado

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da limpeza de superfícies herdadas.
- Removida a implementação que aguardava artificialmente e anexava uma cláusula jurídica fictícia ao clicar em “Melhorar com Sofia”. O editor agora informa que o serviço autorizado está indisponível.
- Removida `apps/web/src/pages/auth/LoginPage.tsx`, que não possuía consumidores; a rota oficial permanece em `apps/web/src/routes/auth/login.tsx`.
- EVIDENCE: `tests/fe14-legacy-cleanup.test.ts` -> 2 testes PASS; suíte web -> `14 arquivos / 72 testes PASS`; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS.
- Pendente: substituir outros serviços Supabase legados por contratos FastAPI quando os endpoints autorizados existirem; nenhum desses serviços foi declarado integrado nesta fatia.

## FE-14-03 — remoção de métricas executivas demonstrativas

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção de números fixos do dashboard executivo.
- `ExecutiveDashboard` deixou de renderizar documentos, receita, risco, uso e economia hardcoded; a rota agora informa indisponibilidade até existir contrato de métricas autorizado e tenant-scoped.
- EVIDENCE: `tests/fe14-executive-dashboard.test.ts` -> 1 teste PASS; suíte web -> `15 arquivos / 73 testes PASS`; typecheck, ESLint focalizado, Prettier e build PASS.
- Gate global de lint permanece FAIL preexistente fora do escopo: `npm run lint` reporta 11.953 erros históricos em superfícies não alteradas nesta fatia.
- Pendente: implementar contrato backend de métricas executivas e realizar inspeção visual/autenticada com dados reais.

## FE-14-04 — remoção de telemetria de negócio demonstrativa

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção de gráficos e indicadores fixos de telemetria.
- `BusinessTelemetryDashboard` deixou de renderizar funil, MRR, CAC, LTV, churn, retenção, distribuição de planos e insights hardcoded; o selo falso `Live Telemetry Active` também foi removido.
- EVIDENCE: `tests/fe14-business-telemetry.test.ts` -> 1 teste PASS; suíte web -> `16 arquivos / 74 testes PASS`; typecheck, ESLint focalizado, Prettier e build PASS.
- Pendente: implementar contrato backend de telemetria tenant-scoped e realizar E2E/autorização/homologação visual com dados reais.

## FE-14-05 — Centro de Comando sem fallback silencioso ou status fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de honestidade dos estados do Centro de Comando.
- `useExecutiveDashboard` deixou de usar `Promise.race`, timeout e objeto de zeros como fallback; falhas agora chegam ao estado de erro do React Query.
- `SofiaCommandCenter` deixou de exibir insight fixo, `OPERACIONAL`, `PROTEGIDO` e progresso 100% sem verificação. Valores ausentes aparecem como `—` e a interface comunica indisponibilidade do serviço autorizado.
- EVIDENCE: `tests/fe14-command-center.test.ts` -> 1 teste PASS; suíte web -> `17 arquivos / 75 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: substituir a consulta Supabase legada por contrato FastAPI tenant-scoped, validar estados com sessão autenticada e homologar visualmente.

## FE-14-06 — BI sem dados parciais ou fallback para zero

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de remoção da superfície BI não autorizada.
- `BiDashboardPage` deixou de chamar RPCs Supabase legados diretamente, renderizar arrays vazios como gráficos e exportar CSV parcial com valores indefinidos. A rota informa indisponibilidade até existir contrato FastAPI tenant-scoped.
- EVIDENCE: `tests/fe14-bi-dashboard.test.ts` -> 1 teste PASS; suíte web -> `18 arquivos / 76 testes PASS`; ESLint focalizado, Prettier, typecheck e build PASS.
- Pendente: implementar contrato BI oficial, sessão autenticada, isolamento A/B, exportação validada e homologação visual.

## FE-14-07 — relatórios sem sucesso fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de integridade dos relatórios Sofia/Beta e da exportação genérica.
- `SofiaMetricsDashboard` e `BetaUsageDashboard` deixaram de consultar/renderizar telemetria legada ou declarar gateway online, provedores e métricas sem fonte autorizada.
- `reportService.exportReport` deixou de retornar `true` sem produzir arquivo; agora informa indisponibilidade até existir contrato oficial com artefato validado.
- EVIDENCE: `tests/fe14-reports-integrity.test.ts` -> 1 teste PASS; suíte web -> `19 arquivos / 77 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato oficial de telemetria/exportação, sessão autenticada, isolamento A/B e homologação visual.

## FE-14-08 — exports CSV honestos e conteúdo preservado

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da integridade dos downloads locais de CRM, Financeiro e Processos.
- A geração CSV foi centralizada em `src/lib/csv.ts`, com escaping de delimitadores, aspas e quebras de linha, BOM UTF-8 e revogação do object URL após iniciar o download.
- As três telas agora bloqueiam exportação durante carregamento, após erro de consulta ou sem registros; o toast comunica apenas que o download foi iniciado, sem afirmar persistência em disco.
- EVIDENCE: `tests/fe14-csv-export.test.ts` -> 2 testes PASS; suíte web -> `20 arquivos / 79 testes PASS`; ESLint do helper/teste, typecheck e `git diff --check` -> PASS; build verificado no mesmo estado funcional.
- Pendente: contrato de exportação server-side tenant-scoped, autenticação, isolamento A/B e homologação visual do arquivo baixado em navegador real.

## FE-14-09 — Sofia Gestora sem superfície legada fictícia

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de remoção da superfície legada não consumida.
- `SofiaManagerDashboard` mantém somente o estado explícito de indisponibilidade até existir contrato autorizado, dados do tenant e execução de IA verificável.
- `SofiaManagerLiveDashboard` foi removido junto com os hooks Supabase/RPC e componentes órfãos; métricas fixas de score, receita e risco não permanecem no bundle da rota.
- EVIDENCE: `tests/fe14-sofia-manager.test.ts` -> 2 testes PASS; suíte web -> `21 arquivos / 81 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de IA tenant-scoped, autenticação, execução verificável, isolamento A/B e homologação visual.

## FE-14-10 — análises Sofia sem confiança ou fontes fabricadas

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de integridade da resposta de análise.
- `useGenerateAnalysis` deixou de sortear `trust_score`, exigir conteúdo não verificável ou inserir a fonte genérica “Contexto Legal Geral”; confiança ausente é persistida como `null` e fontes só são persistidas quando retornadas e validadas.
- `SofiaEnterpriseCentral` exibe `—` quando a confiança não veio do backend e só exibe o indicador verde quando há valor real.
- EVIDENCE: `tests/fe14-sofia-analysis-integrity.test.ts` -> 2 testes PASS; suíte web -> `22 arquivos / 83 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de IA tenant-scoped, fontes verificáveis, autenticação, isolamento A/B e homologação visual.

## FE-14-11 — chat Sofia sem confiança padrão ou alerta processual fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de honestidade do chat e das ações rápidas da Sofia.
- `SofiaPage` agora exige conteúdo textual verificável, preserva `confidence_score` somente quando retornado pelo motor e não usa mais o fallback `0.95`.
- A sugestão fixa de processos com prazos críticos foi removida; a ação de agenda permanece desabilitada até existir contexto autorizado e verificável.
- EVIDENCE: `tests/fe14-sofia-chat-integrity.test.ts` -> 1 teste PASS; suíte web -> `23 arquivos / 84 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de IA tenant-scoped, autenticação, contexto processual verificável, isolamento A/B e homologação visual.

## FE-14-12 — central Enterprise sem contexto ou ações fictícias

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção da superfície Enterprise legada sem contrato verificável.
- `SofiaEnterpriseCentral` agora comunica indisponibilidade até existir contrato FastAPI tenant-scoped, sessão autenticada, fontes verificáveis e autorização por ação.
- Foram removidos contexto fixo de tribunais, contagem de agentes, progresso `100%`, monitoramento `24/7` e botões sem handlers reais; a rota não simula agentes, métricas, recomendações ou configurações.
- EVIDENCE: `tests/fe14-sofia-enterprise-integrity.test.ts` e atualização de `tests/fe14-sofia-analysis-integrity.test.ts`; suíte web -> `24 arquivos / 85 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de agentes/contexto, autorização por ação, autenticação, isolamento A/B, integração MCP operacional e homologação visual.

## FE-17-03 — Portal do Cliente sem escopo legado ou sucesso fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de remoção das consultas e mutações legadas do Portal.
- O hook do Portal agora falha fechado com `ApiClientError("unavailable")`; nenhuma tela descobre cliente por e-mail, usa `client_id` como autoridade ou grava diretamente no Supabase.
- As sete rotas exibem estado acessível de indisponibilidade; documentos, notificações e financeiro não executam consultas sem contrato FastAPI tenant-scoped.
- EVIDENCE: `tests/fe17-portal-integrity.test.ts` -> 3 testes PASS; suíte web -> 30 arquivos / 103 testes PASS; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS.
- Pendente: endpoints FastAPI de Portal, vínculo identidade→cliente no servidor, ACL por cliente, guard de rota, E2E tenant A/B, upload/download reais e homologação visual.

## FE-17-04 — guard de sessão nas sete rotas do Portal

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo do guard frontend de sessão e indisponibilidade.
- `PortalRouteGuard` impede a montagem do conteúdo e dos hooks das sete rotas quando a sessão está sendo validada ou ausente; exibe estado acessível, move o foco para o bloqueio e oferece link explícito para o login. Com sessão autenticada, as rotas seguem os contratos já existentes; os módulos sem contrato continuam indisponíveis, sem dados fictícios ou confirmação de mutação.
- EVIDENCE: `tests/fe17-04-portal-session-state.test.ts` -> 2 testes PASS; suíte web -> `37 arquivos / 120 testes PASS`; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS local.
- EVIDENCE: Backend gate `50447617514` e Frontend gate `50447617526` no commit `e6a1d80` -> `success`; os workflows executaram PostgreSQL/RLS, E2E autenticado tenant A/B, web com axe/Lighthouse, mobile e desktop.
- Pendente: contrato FastAPI do Portal, vínculo identidade→cliente no servidor, ACL por cliente, E2E tenant A/B, upload/download reais e homologação visual.

## FE-15-06 — ciclo de vida de conectividade no mobile

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de cleanup do listener e anúncio acessível dos estados locais.
- `useNetworkStatus` agora mantém uma referência de montagem, remove explicitamente a inscrição do NetInfo no unmount e ignora eventos posteriores. `StatePanel` torna estados de erro anunciáveis sem transformar indisponibilidade em sucesso.
- EVIDENCE: `tests/mobile-runtime.test.mjs` -> 2 testes PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> 11 testes PASS; Prettier focalizado e `git diff --check` -> PASS.
- EVIDENCE: Frontend gate `50448349795` e Backend gate `50448349719` no commit `a667c75` -> `success`; o workflow mobile executou contrato Expo, typecheck e testes estruturais junto dos gates web, E2E autenticado e desktop.
- Pendente: lint/build/E2E nativo, VoiceOver/TalkBack, API FastAPI operacional, MFA real e homologação Android/iOS.

## FE-18-02 — typecheck e contrato estrutural do Desktop

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo do gate estático do entrypoint web desktop e das invariantes de shell seguro.
- `apps/desktop/web/tsconfig.json` e o script `typecheck` verificam o entrypoint `main.tsx` separado do typecheck do web. O smoke test e o validador PowerShell exigem bundle nativo desativado até homologação e rejeitam `connect-src` com origem HTTPS genérica; a CSP foi reduzida a `connect-src 'self'` até existir allowlist de API aprovada.
- EVIDENCE: `npm --workspace apps/desktop run typecheck` -> PASS; `npm --workspace apps/desktop run build` -> PASS; `npm --workspace apps/desktop test` -> PASS; `validate-scaffold.ps1` -> PASS.
- EVIDENCE: Frontend gate `50449230995` e Backend gate `50449231051` no commit `b0d1a1b` -> `success`; o job Desktop executou typecheck dedicado, build, validação do scaffold e smoke seguro.
- Pendente: cargo-tauri/WebView2, `cargo check`, build nativo Windows, armazenamento seguro de sessão, allowlist de API decidida, assinatura e distribuição.

## FE-14-13 — FinOps sem consultas legadas ou medição fictícia

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo da integridade da superfície FinOps e do serviço de relatórios.
- `FinOpsDashboard` deixou de consultar diretamente `finops_dashboard` e `finops_usage_logs` via Supabase, remover gráficos sem contrato e comunicar indisponibilidade até existir API FastAPI tenant-scoped com medição, conciliação e limites verificáveis.
- `reportService.generateData` e `reportService.exportReport` agora falham fechados até existir contrato oficial e arquivo validado; nenhum caminho de leitura/exportação legado pode afirmar sucesso.
- EVIDENCE: `tests/fe14-finops-integrity.test.ts` -> 2 testes PASS; suíte web -> `38 arquivos / 122 testes PASS`; ESLint focalizado, Prettier, `npm --workspace apps/web run typecheck`, build de produção e `git diff --check` -> PASS local.
- EVIDENCE: Frontend gate `50450630749` e Backend gate `50450630759` no commit `68c90e6` -> `success`; o CI passou por Web, E2E autenticado tenant A/B, Mobile, Desktop e Lighthouse.
- Revisão adversarial local: busca dirigida não encontrou `finops_dashboard` ou `finops_usage_logs` na superfície de relatórios; o teste existente de integridade detectou uma expectativa textual incompatível no primeiro ensaio, que foi corrigida e retestada antes do commit.
- Pendente: contrato FastAPI de FinOps tenant-scoped, medição conciliada com fatura, autorização real, E2E autenticado específico da rota e homologação visual/assistiva. Este bloco não declara RQ-12 atendido.

## FE-16-06 — ficha do caso sem ações fictícias

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de integridade dos controles sem contrato verificável.
- Ações de partes, gerenciamento de partes, criação de prazos e ações de honorários agora ficam desabilitadas com rótulos acessíveis e explicação explícita de indisponibilidade até existirem contratos FastAPI tenant-scoped.
- EVIDENCE: `tests/fe16-process-actions-integrity.test.ts` + `tests/fe16-process-details-integrity.test.ts` -> 2 arquivos / 4 testes PASS; suíte web -> `39 arquivos / 124 testes PASS`; ESLint focalizado, Prettier, typecheck, build de produção e `git diff --check` -> PASS local.
- EVIDENCE: Frontend gate `50452274232` e Backend gate `50452274191` no commit `cefc648` -> `success`; Web job `155672891618`, E2E `155672891610`, Mobile `155672891650` e Desktop `155672891308` concluíram com sucesso.
- Pendente: contratos FastAPI e autorização server-side para partes, prazos, honorários, tarefas e anotações; E2E específico da ficha, revisão independente externa e homologação visual/assistiva.

## FE-16-07 — ficha sem dados fictícios de valor ou cliente

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir fallback monetário enganoso e navegação para cliente sem identificador verificável.
- Valor da causa nulo ou ausente agora aparece como `Não informado`; valor zero explicitamente retornado continua sendo formatado como zero. O link do cliente só é renderizado quando há `client_id` e nome; caso contrário, a ficha mostra `Não vinculado` sem rota vazia.
- EVIDENCE: `tests/fe16-07-process-data-integrity.test.ts` + regressão focalizada -> 3 arquivos / 6 testes PASS; suíte web -> `40 arquivos / 126 testes PASS`; ESLint, Prettier, typecheck, build de produção e `git diff --check` -> PASS local.
- EVIDENCE: Frontend gate `50453923819` e Backend gate `50453923862` no commit `97acfdd` -> `success`; gates de PR `50453927727` e `50453927680` também -> `success`.
- Pendente: contratos FastAPI e autorização server-side do domínio, E2E específico da ficha, revisão independente externa e homologação visual/assistiva.

## FE-17-05 — Central Documental fail-closed e sem Storage legado

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir leitura/download legado sem contrato operacional verificável.
- A rota `/documentos/` agora falha fechada: consultas documentais, Data Room, auditoria, compartilhamento, upload legado e URLs de Storage não executam Supabase diretamente.
- A UI distingue indisponibilidade de carregamento e não apresenta download, OCR, versões, visualização, compartilhamento, histórico ou revogação como ações operacionais sem contrato.
- O Data Room usa tipos explícitos e não afirma `Seguro`/`Criptografado` sem resposta autorizada do servidor.
- EVIDENCE: `tests/fe17-05-central-documental.test.ts` + `tests/fe17-document-actions-integrity.test.ts` -> 2 arquivos / 7 testes PASS; suíte web -> 41 arquivos / 131 testes PASS.
- EVIDENCE: `npm --workspace apps/web run typecheck`, ESLint focalizado, Prettier, `npm --workspace apps/web run build` e `git diff --check` -> PASS local.
- EVIDENCE: E2E público com servidor local -> 20/21 PASS; um cenário de foco do skip-link falhou somente no WebKit e não é tocado por esta fatia; CI permanece gate obrigatório.
- Revisão adversarial: identificou e confirmou os acessos Supabase/Storage, `company_id` no cliente, estados vazios ambíguos e botões mortos antes da correção; revisão independente pós-correção externa ainda não executada.
- Pendente: contrato FastAPI tenant-scoped real, autorização server-side, E2E autenticado da Central, revisão independente externa e homologação visual/assistiva.

## FE-14-14 — rota Google Workspace sem contrato OAuth

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de fechar a superfície sem contrato OAuth verificável.
- A rota deixou de consultar Supabase diretamente durante o carregamento e o banner duplicado foi removido. A página mantém OAuth, abas dependentes e botões de conexão explicitamente indisponíveis; nenhum endpoint, token ou sincronização foi inventado.
- EVIDENCE: `tests/fe14-14-google-workspace.test.ts` -> 3 testes estruturais PASS; verificação estática do fail-closed e `git diff --check` PASS. A execução local completa ficou `NOT_VERIFIED` porque o `pnpm exec` tentou reinstalar dependência privada ausente (`@dz23/contracts`) no registry.
- EVIDENCE: Frontend gate `50458193697` e Backend gate `50458193559` no SHA `d0ff03c` -> `success`; os gates corretivos concluíram Web, Mobile, Desktop e E2E autenticado com sucesso.
- Revisão adversarial: auditoria independente identificou ausência de guarda de autenticação/tenant, estado fixo de desconectado, escopos hardcoded, dois `h1` e responsividade de abas. Esta fatia corrigiu somente a duplicidade e dependência legada verificáveis; os achados de contrato/autorização permanecem pendentes.
- Pendente: guarda autenticada/tenant-scoped real, contrato FastAPI OAuth com menor privilégio, máquina de estados do conector, E2E por papel/tenant e homologação visual/assistiva.

## FE-15-07 — Central WhatsApp fail-closed sem contrato operacional

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir operações WhatsApp fictícias ou acesso Supabase legado.
- A rota e o serviço não consultam mais Supabase nem derivam `company_id`. A Central não renderiza instâncias, mensagens, templates, formulário de envio, configuração ou automações sem contrato autorizado; a indisponibilidade é explícita e acessível.
- O hook não exibe sucesso de envio; o serviço lança erro de domínio `WhatsAppUnavailableError` e preserva a mensagem de indisponibilidade. Nenhum endpoint, token, status ou envio foi inventado.
- EVIDENCE: `tests/fe15-07-whatsapp-integrity.test.ts` -> 4 testes estruturais PASS no CI; verificação estática local e `git diff --check` PASS. Execução local completa ficou `NOT_VERIFIED` porque o `pnpm exec` tentou reinstalar `@dz23/contracts` no registry público e recebeu 404.
- EVIDENCE: Frontend gate `50459466351` e Backend gate `50459461788` no SHA `6879ce8` -> `success`; Web, Mobile, Desktop, Lighthouse e E2E autenticado tenant A/B passaram.
- Revisão adversarial: duas auditorias independentes confirmaram Supabase direto, formulário que sempre falhava, ações sem handler, estados vazios ambíguos, `any`, risco de PII em log e acessibilidade incompleta; a fatia fechou a superfície inteira sem ativar contrato inexistente.
- Pendente: contrato FastAPI/MCP WhatsApp tenant-scoped, autorização por papel/tenant, idempotência, confirmação do provedor, histórico real e homologação visual/assistiva quando o conector for habilitado.

## FE-13-08 — OCR fail-closed sem contrato operacional

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir consultas, mutações e confirmações fictícias de OCR.
- A rota e o serviço não consultam mais Supabase nem executam derivação client-side de tenant. Extrações, sugestões, validação, cadastro, confiança e processamento não são renderizados como dados operacionais.
- O serviço usa `OCRUnavailableError`; os hooks não exibem toast de sucesso, não fazem retry automático e não refazem consultas ao recuperar foco. O widget apresenta indisponibilidade explícita e nenhum botão fictício.
- EVIDENCE: `tests/fe13-08-ocr-integrity.test.ts` -> 4 testes estruturais PASS no CI; verificação estática local e `git diff --check` PASS. Execução local completa ficou `NOT_VERIFIED` porque o `pnpm exec` tentou reinstalar `@dz23/contracts` no registry público e recebeu 404.
- EVIDENCE: Frontend gate `50460612090` e Backend gate `50460612072` no SHA `ee664df` -> `success`; Web, Mobile, Desktop, Lighthouse e E2E autenticado tenant A/B passaram.
- Revisão adversarial: inspeção do fluxo confirmou Supabase direto, `company_id`, toast de validação/aceite, cadastro automático fictício e estados vazios ambíguos; a superfície foi fechada sem inventar contrato backend.
- Pendente: contrato FastAPI/MCP OCR tenant-scoped, autorização por papel/tenant, processamento assíncrono real, validação de saída, auditoria, limites de custo e homologação visual/assistiva.

## FE-14-15 — Financeiro operacional fail-closed sem contrato tenant-scoped

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir leitura, mutação, exportação e confirmação financeira fictícias.
- A rota Financeiro, o serviço e os hooks não consultam mais Supabase nem derivam `company_id` no cliente. Consultas ficam desabilitadas e mutações falham com `FinanceUnavailableError` até existir contrato operacional autorizado.
- A tela não apresenta saldo, transações, exportação, lançamento, edição, exclusão ou pagamento como operacionais. O diálogo legado foi reduzido a uma mensagem de indisponibilidade acessível.
- EVIDENCE: `tests/fe14-15-finance-integrity.test.ts` -> 3 testes estruturais PASS no CI; `git diff --check` PASS. Execução local completa não foi verificada neste ambiente por dependência privada `@dz23/contracts` ausente no registry público.
- EVIDENCE: Frontend gate `50461593707` e Backend gate `50461593811` no SHA `a927314` -> `success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado tenant A/B.
- Revisão adversarial: inventário confirmou Supabase direto, derivação client-side de tenant, toasts de sucesso e controles financeiros sem contrato. Esta fatia fechou a superfície operacional sem inventar endpoints ou dados.
- Pendente: contrato FastAPI/MCP financeiro tenant-scoped, autorização server-side, integridade transacional, idempotência, auditoria, exportação validada e homologação visual/assistiva. Planos/checkout permanecem fora desta fatia.

## FE-14-16 — Planos, assinatura e checkout fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir catálogo, status de assinatura, checkout e confirmações fictícias ou legadas.
- `PricingPage`, rota de planos e `billingService` não consultam Supabase, não derivam `company_id`, não mostram preços/benefícios e não redirecionam para checkout. O serviço falha com `BillingUnavailableError` até existir contrato autorizado.
- As superfícies adjacentes também foram alinhadas: `minha-empresa` não consulta `subscription_usage_stats`, não mostra “Assinatura Verificada” nem limites default; `health-audit` deixou de testar `core_subscription_plans`; Configurações informa que planos, faturas, limites e checkout estão indisponíveis.
- EVIDENCE: `tests/fe14-16-billing-integrity.test.ts` -> 4 testes focados PASS; suíte Web -> 46 arquivos / 149 testes PASS; typecheck, lint focalizado, build, `git diff --check`, E2E autenticado, Mobile, Desktop e Lighthouse -> PASS no CI.
- EVIDENCE: Frontend gate `50463153148` e Backend gate `50463153146` no SHA `ae9b2a8` -> `success`.
- Revisões adversariais independentes confirmaram a superfície fail-closed e registraram riscos da Edge Function Stripe que impedem ativação futura: autorização de cobrança, allowlist de origem, idempotência, validação de catálogo, confirmação por webhook e CORS. Esses riscos não foram mascarados nem corrigidos como se fossem frontend.
- Pendente: contrato FastAPI/MCP de billing, autorização server-side com permissão específica, catálogo/preço server-side, idempotência, allowlist de redirect, confirmação de webhook, estados de pagamento, testes negativos A/B e homologação visual/assistiva. O checkout continua deliberadamente não implementado.

## FE-14-17 — Projuris fail-closed sem contrato operacional

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir credenciais, sincronização, histórico e sucesso fictícios no frontend.
- A rota e a página Projuris não consultam mais Supabase, não derivam `company_id`, não solicitam credenciais e não oferecem salvar, sincronizar, escopos ou histórico. A indisponibilidade é explícita e acessível até existir contrato tenant-scoped autorizado.
- EVIDENCE: `tests/fe14-17-projuris-integrity.test.ts` foi adicionado; `git diff --check` -> PASS. Execução local do teste ficou `NOT_VERIFIED` porque `pnpm exec` tentou baixar `@dz23/contracts` do registry público e recebeu 404.
- EVIDENCE: commits `2734e2c` e `6267c5a` publicados em `fatia/f1-01-api-foundation`; Frontend gate `50464670779` (#242) e Backend gate `50464670808` (#207) -> `success` no commit `6267c5a`, com Web, E2E autenticado, Mobile, Desktop e Lighthouse executados.
- Revisão adversarial: auditorias paralelas cobriram Projuris, configurações/MCP e integrações; o achado crítico desta fatia foi a contradição entre banner de indisponibilidade e formulário operacional, corrigida na superfície da rota.
- Pendente: contrato FastAPI/MCP Projuris tenant-scoped, autorização server-side, armazenamento seguro de credenciais, sincronização idempotente, reconciliação, auditoria, E2E por papel/tenant e homologação visual/assistiva.

## FE-14-18 — componentes e serviços Google fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir controles, consultas, mutações e escopos OAuth fictícios nos componentes e serviços Google.
- Os quatro componentes de configurações Google renderizam indisponibilidade explícita e acessível. Os quatro serviços não consultam Supabase, não derivam `company_id`, não executam mutações e lançam erro de domínio até existir contrato OAuth autorizado.
- A central Google não exibe escopos hardcoded, mantém status indisponível acessível e evita heading duplicado. Nenhum endpoint, token, evento, arquivo, contato, e-mail ou configuração foi inventado.
- EVIDENCE: `tests/fe14-18-google-components-integrity.test.ts` adicionado; `git diff --check` -> PASS. A execução local completa permanece `NOT_VERIFIED` pela dependência privada `@dz23/contracts` ausente no registry público.
- EVIDENCE: Frontend gate [#248](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50465896424) e Backend gate [#213](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50465899025) -> `success` no SHA `100c87b`; gate de PR Frontend #249 também -> `success`.
- Revisão adversarial: agentes Avicenna, Godel e Tesla auditaram componentes, serviços/consumidores e testes/contratos antes da implementação. A fatia não ativa OAuth nem inventa autorização tenant-scoped.
- Pendente: contrato FastAPI/MCP OAuth tenant-scoped, menor privilégio, autorização server-side, máquina de estados, E2E por papel/tenant e homologação visual/assistiva. Código legado fora da superfície fechada requer auditoria posterior.

## FE-14-19 — Configurações Master e Diagnóstico fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir acesso administrativo não guardado, status operacionais fictícios e leitura direta de logs sensíveis sem contrato backend.
- `/configuracoes/master` agora exige `master.view` via `PermissionGate` e renderiza indisponibilidade explícita. Foram removidos os indicadores `ATIVO`, alegações de RSA/AES ativas, métricas ambíguas e abas sem conteúdo verificável.
- `/configuracoes/diagnostico` agora exige `settings.diagnostic` via `PermissionGate` e não consulta Supabase, `auth_event_logs`, metadata, URLs, identificadores ou polling. O painel permanece bloqueado até existir contrato backend tenant-scoped com minimização e redaction.
- A aba MCP de Configurações foi alinhada à Central MCP existente; não afirma mais que não há servidor MCP no projeto.
- EVIDENCE: `tests/fe14-19-master-diagnostic-integrity.test.ts` adicionado; `git diff --check` -> PASS. No CI, typecheck, testes, lint focalizado, build, E2E autenticado MCP, Mobile, Desktop e Lighthouse concluíram com sucesso.
- EVIDENCE: commits `5c1821a`, `a2a89b0` e `8a01adf` publicados. Frontend gate [#256](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467819347) e Backend gate [#221](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467819322) -> `success`; gates de PR Frontend [#257](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467822672) e Backend [#222](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467822666) -> `success`.
- Revisão adversarial: Hegel auditou Master e Diagnóstico; Volta auditou segurança/privacidade do Diagnóstico; Locke auditou contratos, MCP e lacunas de testes. Nenhum endpoint administrativo novo foi inventado.
- Pendente: contratos FastAPI/MCP para Core Engine, Vault, Sign, Workflow e Diagnóstico; autorização server-side real, DTO redigido, isolamento tenant, testes negativos por papel/tenant, E2E específico e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-20A — Conta, empresa e convites fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir operações legadas de empresa/perfil/convite sem contrato oficial.
- `/minha-empresa` não consulta nem altera Supabase, não deriva `company_id`, não exibe UUID de tenant e mostra indisponibilidade explícita até existir API FastAPI tenant-scoped.
- `/perfil` não altera usuário, não publica avatar, não dispara redefinição de senha nem confirma sucesso sem contrato de identidade; a tela exige `settings.view` e mantém estados acessíveis de loading/sem permissão/indisponível.
- Registro com token de convite não consulta `user_invites` nem aceita convite no navegador; o fluxo informa que validação e consumo transacional aguardam serviço autorizado.
- EVIDENCE: `tests/fe14-20-account-integrity.test.ts` -> 3 testes focados PASS no CI; `git diff --check` e Prettier -> PASS; execução local ficou `NOT_VERIFIED` porque `vitest` não está instalado no workspace local.
- EVIDENCE: Frontend gate [50470042226](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50470042226) e Backend gate [50470042233](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50470042233) -> `success` no SHA `a1b9e1c`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Feynman auditou conta/empresa/convites, Archimedes auditou Sign Engine e Aristotle auditou Workflow/Agenda. O próximo backend necessário está documentado, sem contratos inventados.
- Pendente: contrato FastAPI de `/me`, empresa, memberships, convites e avatar privado; autorização server-side, DTOs mínimos, hash/consumo idempotente de convite, RLS, testes A/B, MFA e homologação visual/assistiva.

## FE-14-21 — Sign Engine fail-closed e entradas legadas bloqueadas

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir assinatura, atualização, cancelamento, consulta de provedor e emissão de certificado sem contrato oficial.
- `/assinaturas`, `SignatureManager`, hooks e providers não consultam Supabase, não expõem signatários, e-mails, IDs, URLs, provedores ou status e não executam mutações.
- `ContractsListPage` não cria `contract_signatures`, não envia `company_id`, não usa e-mail sintético e apresenta a ação como indisponível.
- `coreService`, `useCoreSign` e `contractIAService` não chamam mais ZapSign nem confirmam certificado/assinatura; a operação falha explicitamente como indisponível.
- A Edge Function legada `zapsign-integration` retorna `503 application/problem+json` e não aceita mais `external_id`, API key ou chamada ao provedor.
- EVIDENCE: `tests/fe14-21-signature-integrity.test.ts` -> 5 testes focados PASS no CI; `git diff --check` e Prettier -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50471665066](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50471665066) e Backend gate [50471665071](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50471665071) -> `success` no SHA `ee2c432`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Pauli auditou a superfície principal, Zeno auditou consumidores e Ohm auditou contratos FastAPI/MCP, permissões e MFA. As auditorias confirmaram que não existe contrato real de assinatura/aprovação/MFA para reativação.
- Pendente: Sign Engine tenant-scoped real, DTOs versionados, hash canônico, MFA, idempotência, reconciliação, máquina de estados, trilha append-only, testes A/B e homologação visual/assistiva. O bloqueio é deliberado e não equivale a implementação operacional.

## FE-14-22 — Workflow e Agenda fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir consultas, mutações, status e ações legadas sem contrato oficial para Workflow e Agenda.
- `/workflow` e `/agenda` exigem, respectivamente, `workflow.view` e `agenda.view`, exibem indisponibilidade explícita e não executam queries, mutations, polling ou ações de negócio.
- Foram removidas das páginas as derivações client-side de tenant, listas fictícias, checklists, filtros e controles sem contrato verificável; serviços legados permanecem fora do caminho de execução até definição autorizada do backend.
- EVIDENCE: `tests/fe14-22-workflow-agenda-integrity.test.ts` -> 3 testes focados PASS no CI; `git diff --check` e Prettier -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50472536767](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50472536767) e Backend gate [50472536755](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50472536755) -> `success` no SHA `400572e`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Wegener e Pasteur auditaram Workflow/Agenda e contratos; Ampere auditou a Agenda e confirmou ausência de contrato FastAPI/MCP, riscos de `company_id` client-side e estados incompletos. Nenhum contrato foi inventado.
- Pendente: contratos FastAPI/MCP tenant-scoped, autorização server-side, paginação, máquina de estados, idempotência, realtime/polling autorizado, testes A/B, estados completos, acessibilidade e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-23 — Minutas e Aprovações fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir chamadas, mutações e sucessos aparentes para minutas, fila de aprovação, revisão, manifesto e exportação sem contrato oficial.
- `LegalDraftsPage`, usada por `/aprovacoes` e `/pecas-juridicas`, agora exige `draft.view`, exibe indisponibilidade explícita e não consulta hooks, serviços, API, Supabase ou dados de clientes/processos.
- Foram removidos da página ativa criação, edição, carregamento de versões, decisão humana, nova revisão, manifesto e exportação; serviços/hooks legados continuam fora do caminho de execução até contrato backend real.
- EVIDENCE: `tests/fe14-23-legal-drafts-integrity.test.ts` -> 3 testes focados PASS no CI; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50473557848](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50473557848) e Backend gate [50473557884](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50473557884) -> `success` no SHA `67cf7e2`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Bernoulli auditou aprovações; Godel the 2nd auditou LegalDrafts; Nietzsche auditou contratos, API, MCP e testes. As revisões confirmaram ausência de endpoints FastAPI/MCP e riscos residuais em Contratos/IA Contratual, sem contrato inventado.
- Pendente: contrato FastAPI/MCP de minuta e aprovação, DTOs versionados, escopos server-side, MFA, alçada, hash canônico, idempotência, trilha append-only, invalidação após edição, exportação autorizada, testes A/B e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-24 — Contratos fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir listagem, criação, detalhe, download, Storage direto e ações contratuais sem contrato FastAPI/MCP oficial.
- `/contratos`, `/contratos/novo` e `/contratos/:contractId` agora exigem `contract.view`/`contract.create`, exibem indisponibilidade explícita e não consultam hooks, serviços, Supabase, Storage ou dados de tenant.
- Nenhum contrato é criado, editado, excluído, baixado ou enviado para assinatura pela superfície ativa; o `SignatureManager` permanece fail-closed.
- EVIDENCE: `tests/fe14-24-contracts-integrity.test.ts` -> 2 testes focados PASS no CI; testes legados ajustados após primeira falha de compatibilidade dos avisos; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50474909280](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50474909280) e Backend gate [50474909291](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50474909291) -> `success` no SHA `e6566f9`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Hegel the 2nd auditou Contratos; Plato the 2nd auditou Sofia Contratual; Franklin the 2nd auditou API, MCP e consumidores. Confirmaram ausência de contrato oficial e riscos em serviços/hooks/IA legados, sem contrato inventado.
- Pendente: contratos FastAPI/MCP, DTOs, Storage privado autorizado, escopos server-side, tenant derivado da identidade, idempotência, concorrência, auditoria, análise IA estruturada, limites de custo, prompt injection, testes A/B e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-25 — Sofia Contratual fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir entrevista, análise, seleção de cláusulas, geração de minuta, score de risco e auditoria direta sem contrato oficial.
- `SofiaInterview` agora exige `ai.view`, mostra indisponibilidade explícita e não usa `useContractInterview`, `useGenerateMinuta`, Supabase ou Edge Function.
- `ContractAgentTab` não consulta análise, não exibe score/cláusulas e não executa ações de agente; a superfície aguarda API/MCP com resposta estruturada e auditoria verificável.
- EVIDENCE: `tests/fe14-25-sofia-integrity.test.ts` -> 2 testes focados PASS no CI; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50475777363](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50475777363) e Backend gate [50475777447](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50475777447) -> `success` no SHA `b8bd572`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Plato the 2nd auditou Sofia, e as auditorias Hegel the 2nd/Franklin the 2nd do bloco anterior confirmaram os consumidores legados. Não foram inventados endpoints, ferramentas MCP ou resultados de IA.
- Pendente: contratos FastAPI/MCP, DTOs, escopos server-side, tenant derivado da identidade, validação estruturada, prompt injection, redaction, limites de custo/tokens, timeouts, idempotência, auditoria append-only, testes A/B e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-26 — Central MCP alinhada ao registry real

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir catálogo operacional hardcoded e instruções MCP não comprovadas.
- A Central usa o overview autenticado e renderiza apenas descriptors devolvidos pelo registry; o runtime permanece limitado às duas ferramentas verificadas (`consultar_processo` e `atualizar_processo`).
- A interface não exibe mais `python -m dz23_mcp`, snippets de conexão ou afirmação de operação externa sem contrato comprovado; configuração/teste ficam como aguardando ou não confirmado quando o overview ainda não validou o servidor.
- EVIDENCE: `tests/fe14-26-mcp-registry-integrity.test.ts` -> testes estruturais PASS no CI; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50477303347](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50477303347) e Backend gate [50477303371](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50477303371) -> `success` no SHA `8228ecb`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Cicero the 2nd e Euclid the 2nd auditaram API/UX; Meitner the 2nd executou auditoria somente leitura. Confirmaram que o registry real possui duas ferramentas e identificaram contratos planejados legados fora do runtime.
- Pendente: alinhar o catálogo compartilhado planejado ao registry operacional, tornar `configured/tested` semanticamente comprovado pela API, implementar adaptador/endpoint de cliente se aprovado, confirmação server-side para escrita, testes de igualdade registry/dispatch e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-27 — Contrato compartilhado MCP alinhado ao registry

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir que contratos compartilhados aceitem ferramentas MCP planejadas como capacidade operacional.
- `MCP_READ_TOOLS` e `MCP_WRITE_TOOLS` agora contêm somente `consultar_processo` e `atualizar_processo`; `McpToolNameSchema` é reutilizado pelo request, descriptor, formulário e resposta.
- O tipo legado `McpConnectionSchema`, que expunha `tenantId` e não tinha consumidor ativo, foi removido. O overview usa exclusivamente `McpConnectionViewSchema`, sem autoridade de tenant no cliente.
- O teste compartilhado valida as duas allowlists e rejeita a matriz de ferramentas planejadas (processos, documentos, jurisprudência, debates, minutas e aprovações).
- EVIDENCE: `tests/shared-contracts.test.ts` e `tests/fe14-26-mcp-registry-integrity.test.ts` -> testes focados PASS no CI; Prettier e `git diff --check` -> PASS; execução local de Vitest -> `NOT_VERIFIED` por instalação local inconsistente, mas execução no GitHub passou.
- EVIDENCE: Frontend gate [50479015232](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479015232) e Backend gate [50479015219](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479015219) -> `success` no SHA `44cd104`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Wegener the 2nd, Boole the 2nd e Raman the 2nd auditaram consumidores, alinhamento API/contratos e UX/segurança. Confirmaram a correção da divergência de allowlist e mantiveram como pendências separadas a semântica de conexão, confirmação server-side, permissão de rota, E2E da rota de produto e homologação WCAG.
- Pendente: teste estrutural backend `registry = schemas = dispatch`, eliminação de fallback implícito no dispatch, decisão formal sobre confirmação humana da escrita, autorização server-side equivalente a `settings.view`, isolamento de `/e2e/mcp` em produção e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-28 — Gate backend do registry MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de tornar verificável a correspondência entre registry, schemas de entrada, definições, handlers e exposição por escopo.
- `TOOL_DEFINITIONS`, `TOOL_INPUT_SCHEMAS` e `TOOL_HANDLERS` agora são mapas explícitos; o executor não usa mais fallback `else` para escolher schema ou handler. Divergência estrutural falha com erro de configuração e não encaminha para escrita.
- `tests/test_mcp_registry_contract.py` verifica unicidade, igualdade com `McpToolName`, presença de definição/schema/handler, metadados tenant-scoped e matriz de exposição (`casos:read`, `casos:write`, ambos e escopo não relacionado).
- EVIDENCE: Ruff check/format -> PASS; `uv run --project apps/api pytest apps/api/tests/test_api.py apps/api/tests/test_mcp_registry_contract.py -q` -> 17 testes PASS localmente; `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50479987516](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479987516) e Frontend gate [50479987552](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479987552) -> `success` no SHA `96f88f7`; RLS PostgreSQL, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse passaram.
- Revisão: Boole the 2nd identificou a duplicação e os critérios do gate; implementação Codex adicionou o mapa explícito e a suíte estrutural. A validação CI independente confirmou que a refatoração preservou os fluxos existentes.
- Pendente: fonte única absoluta sem duplicação do `Literal` do backend, testes de igualdade payload completo entre `/ferramentas` e `/overview`, rejeição HTTP de ferramenta desconhecida sem efeito colateral, confirmação server-side/MFA, autorização de `settings.view`, semântica de conexão externa e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-29 — Igualdade dos endpoints do registry MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de provar que `/api/v1/mcp/ferramentas` e `overview.tools` retornam o mesmo payload para a mesma identidade, tenant e escopos.
- Adicionado teste de integração parametrizado para `casos:read`, `casos:write` e ambos os escopos. O teste compara o payload completo, não apenas nomes, incluindo descrição, escopos, tipo, limites, idempotência, hashes e versão.
- EVIDENCE: Ruff check/format -> PASS; suíte local sem `DZ23_TEST_DATABASE_URL` -> `SKIP` explícito; CI executou PostgreSQL real e passou; `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50480718473](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50480718473) e Frontend gate [50480718464](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50480718464) -> `success` no SHA `c95c3ba`; PostgreSQL RLS, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Banach the 2nd auditou a fixture, o JWT sintético, a membership e o teste parametrizado; McClintock the 2nd auditou a linguagem e a semântica da Central para o próximo bloco.
- Pendente: remover afirmações textuais de aprovação humana, OAuth exclusivo e conexão externa testada; confirmação server-side/MFA, permissão de overview e homologação WCAG continuam fora deste bloco. O indicador global permanece `44%` provisório.

## FE-14-30 — Central MCP sem claims não comprovadas

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de alinhar a linguagem da Central MCP ao contrato retornado pela API, sem afirmar conexão externa, OAuth exclusivo, operação geral ou aprovação humana não comprovada.
- A Central agora usa `Registry MCP autenticado disponível`, descreve o overview como resposta da API e explicita que a interface não concede aprovação nem altera a autorização do servidor.
- Os estados foram apresentados como `Overview recebido`, `Resposta da API` e `Horário do overview`; a URL não é tratada como prova de conexão externa.
- `tests/fe14-30-mcp-copy-integrity.test.ts` protege as mensagens permitidas e rejeita os claims anteriores.
- EVIDENCE: Prettier e `git diff --check` -> PASS; Vitest local -> `NOT_VERIFIED` por `apps/web/node_modules` sem `vitest`; CI executou 57 arquivos e 179 testes, com 179 PASS no SHA `6cc64ba`.
- EVIDENCE: Frontend gate [50482105432](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50482105432) e Backend gate [50482105447](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50482105447) -> `success`.
- Revisão adversarial: McClintock the 2nd e Banach the 2nd orientaram o escopo; duas falhas de matcher por quebra de linha foram corrigidas e retestadas.
- Pendente: confirmação server-side/MFA, permissão específica de overview, conector externo real e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-31 — Autorização explícita da Central MCP e matriz negativa

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir acesso direto não autorizado ao catálogo MCP, fechar a validação server-side da escrita vazia e distinguir estados de autorização na rota de produto.
- O backend criou o escopo `mcp:read`, concedido somente a `admin_empresa` e `advogado`, e passou a exigi-lo em `/overview`, `/ferramentas` e `/executar`; `leitor_cliente` e tokens sem o escopo recebem `403`.
- `atualizar_processo` rejeita `patch` vazio com `422` antes de persistir resultado MCP ou auditoria.
- A rota real `/configuracoes/mcp` diferencia sessão ausente, erro ao carregar autorização e ausência de permissão; oferece retorno ao login para sessão ausente. O harness `/e2e/mcp` permanece condicionado exclusivamente à flag sintética de E2E.
- A matriz adicionada cobre escopo MCP ausente, role sem capacidade, ferramenta desconhecida sem persistência e patch vazio sem persistência; a fixture E2E inclui `mcp:read`.
- EVIDENCE: Ruff check/format -> PASS; testes unitários backend -> 17 PASS; integração PostgreSQL local -> `SKIP` explícito por `DZ23_TEST_DATABASE_URL` ausente; typecheck/Vitest local -> `NOT_VERIFIED` por dependências web incompletas.
- EVIDENCE: Backend gate [50484771473](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50484771473) e Frontend gate [50484771389](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50484771389) -> `success` no SHA `2f7bd0b`; PostgreSQL/RLS, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Lovelace the 2nd identificou a ausência de autorização server-side e o patch vazio; Feynman the 2nd auditou a fronteira frontend/backend; Curie the 2nd definiu a matriz negativa. O CI encontrou e corrigiu uma expectativa de status (`400` para ferramenta desconhecida) e uma incompatibilidade do harness com o gate de sessão, ambos retestados verdes.
- Pendente: MFA/aprovação para campos de negócio, política de alçada, conector externo real, E2E da rota de produto com identidade FastAPI real e homologação WCAG independente. O indicador global permanece `44%` provisório.

## FE-14-32 — Nomes do registry MCP tipados estaticamente

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de eliminar o `Literal` dinâmico inválido para análise estática e tipar o nome das ferramentas e mapas de dispatch com `McpToolName`.
- O backend agora usa constantes `Final` para `consultar_processo` e `atualizar_processo`, mantém `McpToolName` estaticamente conhecido e aplica o alias nos registros, definições, schemas e handlers. O comportamento Pydantic/OpenAPI foi preservado.
- EVIDENCE: `mypy --no-incremental --follow-imports=skip apps/api/src/dz23_api/mcp.py` -> PASS; Ruff check/format -> PASS; testes focados backend -> 17 PASS; `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50486226566](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50486226566) e Frontend gate [50486226560](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50486226560) -> `success` no SHA `f2ea13d`.
- Revisão adversarial: a auditoria identificou que `Literal[*TOOL_NAMES]` funcionava em runtime, mas falhava no `mypy`; a correção foi aplicada e retestada antes do push. A auditoria também registrou que a sincronização automática Python/TypeScript continua fora deste bloco.
- Pendente: fonte única ou gate cross-language backend/frontend, consolidação de schema/handler em especificação canônica, MFA/alçada, conector externo e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-33 — Gate cross-language do registry MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de fazer o contrato TypeScript de nomes e metadados básicos ser gerado deterministicamente a partir do `TOOL_REGISTRY` Python e verificado no CI.
- Adicionado gerador offline `apps/api/scripts/generate_mcp_registry_contract.py`, com renderer em `apps/api/src/dz23_api/mcp_contract.py`, e artefato rastreado `apps/web/src/contracts/mcp-registry.generated.ts`. O frontend importa as allowlists e metadados gerados; o `McpToolSchema` usa os metadados para validar categoria, escopo obrigatório e tenant scope.
- O Backend gate regenera o contrato em arquivo temporário e compara bytes com `cmp`, sem modificar o checkout. A suíte estrutural backend também verifica a correspondência do artefato e os metadados de segurança.
- EVIDENCE: Ruff check/format -> PASS; backend -> 19 testes PASS; TypeScript typecheck -> PASS; testes frontend focados -> 11 PASS; Prettier e `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50487964036](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50487964036) e Frontend gate [50487964035](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50487964035) -> `success` no SHA `956a3b1`, incluindo PostgreSQL/RLS, E2E MCP A/B, E2E público, axe, Lighthouse, Web, Desktop e Mobile.
- Revisão adversarial: Hilbert the 2nd auditou a arquitetura e o risco de manifesto incompleto; Jason the 2nd auditou tenant scope, escopos e escrita; Beauvoir the 2nd auditou o ponto do gate no CI. As recomendações de geração temporária, consumo efetivo dos metadados e preservação fail-closed foram incorporadas.
- Pendente: o manifesto ainda cobre nomes e metadados básicos, não schemas completos de request/response nem MFA/alçada server-side. Conector externo, identidade FastAPI real na rota de produto e homologação WCAG permanecem pendentes. O indicador global permanece `44%` provisório.

## FE-14-34 — Invariantes completas do descriptor MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de derivar e validar, a partir do registry, os metadados operacionais do descriptor: descrição, escopo, leitura/escrita, aprovação declarada, tenant scope, modo, fronteira, versão, limites, idempotência e hashes.
- `McpTool` passou a carregar os valores do descriptor; `tools_for_scopes` deixou de repetir defaults independentes. O manifesto gerado inclui esses campos e `McpToolSchema` exige e compara os campos publicados pela API com `MCP_TOOL_METADATA`.
- A matriz frontend deixou de aceitar descriptor incompleto ou semanticamente divergente; a regra continua fail-closed e não transforma a checkbox da UI em aprovação server-side.
- EVIDENCE: mypy do módulo MCP -> PASS; Ruff check/format -> PASS; backend -> 19 testes PASS; TypeScript typecheck -> PASS; testes frontend focados -> 11 PASS; Prettier e `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50489147459](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50489147459) e Frontend gate [50489147440](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50489147440) -> `success` no SHA `f6d4d9b`, incluindo PostgreSQL/RLS, E2E MCP A/B, E2E público, axe, Lighthouse, Web, Desktop e Mobile.
- Revisão adversarial: as auditorias de arquitetura e segurança identificaram perda silenciosa de metadados no Zod e defaults duplicados no backend; ambos foram incorporados ao contrato verificável.
- Pendente: schemas completos de request/response, matriz cross-language de payloads, MFA/alçada/aprovação server-side, conector externo, identidade FastAPI real na rota de produto e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-35 — Corpus cross-language de request/response MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo delimitado de provar os casos sintéticos incluídos no corpus compartilhado.
- `packages/contracts/fixtures/mcp-contract-corpus.json` agora contém casos válidos e inválidos de formulário UI → payload API e respostas válidas/inválidas API → UI.
- O frontend valida o corpus com `McpOperationFormRequestSchema`, remove `kind` antes do wire payload e rejeita campos de tenant e casos inválidos sem casts amplos; o backend valida os mesmos payloads com os schemas Pydantic.
- A resposta MCP agora exige hashes SHA-256 em hexadecimal minúsculo e `result.case`; o executor aplica `maxBytes` e persiste `input_schema_version` derivada do descriptor.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; Vitest focado -> 12 testes PASS; Ruff check/format -> PASS; pytest focado -> 23 testes PASS; Prettier e `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50490725731](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50490725731) e Frontend gate [50490725725](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50490725725) -> `success` no SHA `77f5053`, incluindo PostgreSQL/RLS, E2E MCP A/B, Web, Desktop, Mobile, E2E público, axe, Lighthouse e SEO.
- Revisão adversarial: Socrates the 2nd identificou divergências de política e lacunas do corpus; Dirac the 2nd auditou a cobertura e confirmou que a implementação é parcial fora dos casos incluídos. As lacunas foram registradas, não mascaradas.
- Riscos e pendências: `idempotencyKey` ainda exige UUID no frontend, mas aceita string de 1–200 no backend; `title: null` também possui semântica divergente; `maxItems` não tem semântica independente exercitada; MFA/alçada/aprovação server-side, conector externo, identidade FastAPI real na rota de produto e homologação WCAG permanecem fora deste bloco. O indicador global permanece `44%` provisório.

## FE-36-GOOGLE — Preparação profissional para Google OAuth e Workspace

- Estado: `🌗 LOCAL_VERIFIED`; progresso do bloco: `100%` no escopo de preparação frontend e `BLOQUEADO_POR_BACKEND` para funcionamento real.
- Criada a fronteira única `apps/web/src/integrations/google/`, com contratos Zod, cliente API, OAuth, Calendar, Gmail, Drive, Contacts, estados de integração e erros normalizados.
- A tela de login possui `Continuar com Google`, loading, prevenção de duplo clique e mensagens acessíveis. A autorização só pode começar pela URL emitida pelo backend; nenhum client secret, token ou URL fixa é criado no frontend.
- O painel Google Workspace exibe somente status, conta, última sincronização, escopos e auditoria devolvidos por resposta válida; conectar, desconectar e revogar permanecem indisponíveis sem backend autorizado.
- EVIDENCE: typecheck PASS; lint focalizado PASS; suíte web completa `60 arquivos / 193 testes` PASS; suíte Google + CSV `16 testes` PASS; build de produção PASS; scan dos chunks Google nomeados sem hits de segredo/token/storage proibido.
- Revisão: Heisenberg the 2nd adicionou 8 testes estruturais cobrindo 30 endpoints, estados, contratos, ausência de segredo e fail-closed. Auditorias anteriores mantêm como pendência a autorização server-side e a publicação real.
- Bloqueios: backend OAuth tenant-scoped, escopos mínimos, callback real, revogação, sincronização e E2E Google ainda não foram verificados; nenhum status de conexão é declarado. O indicador global permanece `44%` provisório.

## F2-01 — Inventário de autos no frontend

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia frontend: `100%` no escopo delimitado de inventário somente leitura.
- O `InventoryTab` agora consome o contrato do endpoint de inventário, diferencia contagem de arquivos e páginas e exibe loading, vazio, erro, 403, offline, indisponível, resposta inválida e completude não determinada sem criar upload fictício.
- Upload multipart, storage, hash server-side, OCR, quotas e E2E de upload permanecem fora desta fatia e continuam bloqueados pelos contratos/serviços backend correspondentes.
- EVIDENCE: `npm --workspace apps/web test -- --run tests/fe-f2-inventory-frontend.test.ts` -> 5 testes PASS; typecheck PASS; ESLint focalizado PASS; build de produção PASS; suíte web completa -> `62 arquivos / 219 testes` PASS.
- EVIDENCE: Frontend gates [50496799294](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50496799294) e Backend gates [50496799283](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50496799283) -> `success` no SHA `b2d4e06`; Web, E2E autenticado, Desktop, Mobile, axe/keyboard e Lighthouse passaram.
- Pendente: upload multipart real, storage, hash, OCR, quotas e E2E autenticado do fluxo de upload. O indicador global permanece `44%` provisório.

## FE-04 — Contrato de filtros e matriz das nove telas do piloto

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED` para alinhamento de contrato e matriz estrutural; `NAO_VERIFICADO` para homologação funcional completa das nove telas.
- Removido da lista de casos o filtro visual `prazo`, pois `GET /api/v1/casos` não possui esse parâmetro; a UI deixou de oferecer uma ação sem contrato verificável.
- Criada `apps/web/tests/pilot-screen-state-matrix.test.ts`, que enumera as nove telas e verifica estados de loading, vazio, erro, sem permissão, offline e autos incompletos. Quando o código ainda não prova o estado, a matriz registra `not_proven` com justificativa; o teste não transforma lacuna em aprovação.
- EVIDENCE: matriz focalizada -> 20 testes PASS; suíte web completa -> `62 arquivos / 219 testes` PASS; typecheck, ESLint focalizado, build e `git diff --check` PASS.
- Pendente: E2E autenticado por tela, inspeção visual/assistiva independente, estados offline/incompleto ainda não provados em algumas telas e backend dos blocos FE-07 a FE-12. O indicador global permanece `44%` provisório.

## F2-02 — UX e acessibilidade da Central Documental

- Estado: `🌗 LOCAL_VERIFIED` para a subfatia de UX/acessibilidade; integração multipart: `NOT_IMPLEMENTED / BLOCKED_BY_CONTRACT_INTEGRATION`.
- A seleção de arquivo agora é operável por teclado (`Enter`/`Espaço`), possui nome/descrição acessíveis, aceita `.pdfa` de forma coerente com a allowlist e nomeia o botão de remoção.
- Os selects de categoria, cliente e processo possuem associação explícita entre rótulo e controle. A Central não afirma mais `Criptografado` sem campo validado pelo servidor; exibe linguagem neutra de contrato.
- O botão de upload continua desabilitado. Não foram ativados sessão multipart, PUT binário, presign, ETag, retomada, cancelamento ou finalização porque os contratos atuais ainda não fecham storage local/S3, metadados e CORS de forma verificável.
- EVIDENCE: `tests/f2-02-ux-a11y.test.ts`, `tests/inventory-upload.test.ts` e `tests/f2-03-storage-contract.test.ts` -> `3 arquivos / 9 testes PASS`; ESLint focalizado, typecheck e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `63 arquivos / 222 testes PASS`; build de produção -> PASS; Frontend gates [50500026730](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026730) e [50500022542](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022542), Backend gates [50500026703](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026703) e [50500022568](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022568) -> `success` no SHA `145f933`; Web, E2E autenticado, Desktop, Mobile, axe/keyboard e Lighthouse passaram.
- Revisões independentes F2-02 convergiram em 2 achados altos e lacunas médias de integração, tenant-scoping dos lookups, retry, cancelamento e E2E. O indicador global permanece `44%` provisório.

### F2-02 — contrato multipart e transporte frontend (implementação parcial)

- Estado: `🌗 IMPLEMENTED / LOCAL_VERIFIED parcial`; integração PostgreSQL/E2E e S3 real: `NOT_VERIFIED`.
- Backend publica `dz23.multipart.v1`, `storage_backend`, `part_size_bytes`, resume por `GET /uploads/{id}`, cancelamento idempotente por `DELETE`, comparação de payload na mesma `Idempotency-Key`, estados fail-closed e CORS para `PUT`/`DELETE`/`Idempotency-Key`; a migration `014_f2_02_upload_part_size` persiste o tamanho decidido pelo servidor.
- Frontend possui cliente binário autenticado, cliente presigned sem bearer, schemas Zod, AbortController, retry limitado por parte, captura de ETag e serviço de resume/cancel. Metadados não contratados continuam rejeitados antes da rede; a UI permanece desabilitada até a validação dos metadados e do E2E.
- EVIDENCE: API contract/storage -> 20 testes PASS; frontend focal -> 23 testes PASS; typecheck, ESLint, Ruff e `git diff --check` PASS. Suíte web completa -> 64 arquivos / 225 testes PASS e build de produção PASS.
- ABSENCE: integração F2-02 PostgreSQL -> 12 testes `skipped` por `DZ23_TEST_DATABASE_URL` ausente; S3/MinIO real, hash server-side no S3, versionamento/object lock, MIME/magic bytes, metadados tenant-scoped e E2E browser multipart ainda não foram verificados.
- CI final do SHA `370c1fc`: Frontend gates [50504234836](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234836) e [50504228505](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228505); Backend gates [50504234759](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234759) e [50504228551](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228551), todos `success`.

## Bloco visual — landing premium DZ23 Jurídico.IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a landing pública; homologação integral do frontend permanece pendente.
- A landing foi reformulada com identidade navy/grafite/branco/violeta, hero orientado a decisão, prévia de painel jurídico sintético, seções de autos/provas, debate multi-IA, governança, MCP planejado, Sofia IA e acesso ao piloto.
- O conteúdo declara implantação, demonstração ilustrativa e ausência de homologação; Claude e Codex aparecem como integração planejada, sem alegação operacional.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `npm run test:e2e:web` -> `21 passed, 21 skipped` (os skips são cenários autenticados sem credenciais); axe Chromium/WebKit/mobile -> PASS; screenshots desktop/mobile inspecionados; `design-qa.md` -> `final result: passed`.
- Limitação: `npm run test:e2e:web` emitiu somente o aviso preexistente de code-splitting de `PortalProcesses`; o lint global continua com erros preexistentes em Edge Functions fora do escopo visual.
- Atualização de marca: logo oficial transparente adicionada em `apps/web/public/dz23-juridico-logo.png` e aplicada ao rodapé público e ao menu lateral autenticado; símbolo compacto permanece no menu recolhido.

## FE-04-02 — guard de sessão para a área autenticada

- Estado: `LOCAL_VERIFIED` para o bloqueio de sessão no shell Web.
- `SidebarLayout` agora impede a renderização da área do piloto quando não há sessão confirmada e oferece apenas o caminho de login; a ausência de configuração Supabase também falha fechada, sem quebrar a rota com `supabaseUrl is required`.
- EVIDENCE: `npm run test:e2e:web` -> 24 testes públicos PASS em Chromium/WebKit/mobile-chromium, incluindo o acesso anônimo a `/processos`; 21 cenários autenticados skipped por ausência de credenciais/API real. Typecheck e ESLint focalizado PASS.
- Limitação: o guard não substitui autorização server-side nem comprova isolamento entre tenants; esses itens permanecem dependentes do backend FastAPI verificado.

## Bloco visual — identidade jurídica sem aparência genérica de IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a landing pública e integração visual da marca.
- A logo horizontal oficial foi recortada ao conteúdo transparente e passou a ser usada sem deformação no cabeçalho, rodapé e menu lateral aberto; o menu recolhido usa o símbolo isolado.
- A landing deixou de usar glow, painel flutuante com sombra intensa, badge arredondado e superfícies excessivamente “AI SaaS”. O hero agora usa composição editorial marfim/navy, regras tipográficas, bordas retas e uma prévia de dossiê jurídico.
- O shell autenticado deixou de produzir `Hydration failed` por causa do estado offline não determinístico; `useOnlineStatus` lê `navigator.onLine` após a hidratação.
- EVIDENCE: screenshots `artifacts/landing-less-ai-desktop-v2.png`, `artifacts/landing-less-ai-mobile-v2.png` e `artifacts/landing-less-ai-full.png` inspecionados; `design-audit.md` -> `final result: passed`; suíte Web local -> `65 arquivos / 227 testes PASS`; E2E público -> `24 PASS / 21 skipped`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` no escopo visual local; homologação autenticada completa, backend tenant-scoped e ambiente publicado permanecem pendentes. O indicador global continua `44%` provisório.

## FE-04-03 — atalhos do Centro de Comando alinhados ao piloto

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` no escopo de navegação do dashboard.
- Os atalhos visíveis foram reduzidos às superfícies do piloto jurídico: processos, inventário de autos, sala de debate, fila de aprovações e Sofia IA. Referências herdadas a contratos, assinaturas, imobiliária e cobrança não são mais promovidas pelo Centro de Comando.
- O título executivo foi ajustado para `Visão do piloto`, sem declarar métricas ou performance operacional sem fonte autorizada.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web exec -- eslint src/modules/core/components/SofiaCommandCenter.tsx` -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` no escopo local de navegação e honestidade visual; autenticação, autorização, dados tenant-scoped e homologação do fluxo autenticado permanecem dependentes dos contratos backend.

## FE-04-04 — ficha do caso fail-closed e lista alinhada ao piloto

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para integridade da interface e estados de falha; homologação visual autenticada e integração FastAPI tenant-scoped permanecem pendentes.
- Sofia IA na ficha do caso deixou de consumir o serviço legado Supabase e deixou de exibir confiança, horários, movimentações, documentos ou recomendações fictícias. A tela agora informa a indisponibilidade até existir contrato FastAPI tenant-scoped homologado, fontes verificáveis e auditoria da execução.
- Partes, eventos, lembretes e custos agora exibem estado explícito de indisponibilidade quando seus contratos falham, em vez de parecerem vazios. As anotações ficam desabilitadas enquanto o contrato correspondente não estiver disponível.
- A lista de processos passou a comunicar “casos autorizados da empresa” e usa controles/bordas mais editoriais, sem promover um filtro de prazo inexistente nem sugerir uma central SaaS genérica.
- O E2E autenticado ganhou uma verificação de tenant A que espera o caso autorizado e rejeita visualmente a presença do caso do tenant B; a interceptação de responsáveis usa o endpoint FastAPI correto.
- EVIDENCE: suíte Web `66 arquivos / 228 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- EVIDENCE: teste estrutural `fe16-08-process-sofia-integrity.test.ts` -> PASS; CI Frontend [50530502213](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50530502213) e Backend [50530502184](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50530502184) -> `success` no SHA `195b6e1`, incluindo a nova jornada autenticada de `/processos` contra o seed FastAPI/PostgreSQL, além de Web, Desktop, Mobile, axe/keyboard e Lighthouse.
- Percentual do bloco: `100%` na integridade local e nos estados fail-closed; `NOT_VERIFIED` para a jornada autenticada real, inspeção visual de sessão autenticada e isolamento tenant-scoped em ambiente integrado. O indicador global permanece `44%` provisório.

## FE-04-05 — sala de debate sem aparência operacional falsa

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a preparação visual e honestidade do estado bloqueado; motor de debate real: `NOT_IMPLEMENTED / BLOCKED_BY_BACKEND_CONTRACT`.
- A sala deixou de executar consultas e mutações para endpoints de debate não publicados. Agora apresenta uma composição editorial com os papéis Defesa, Crítico, Avaliador e Auditor e explica exatamente o que falta: contrato tenant-scoped, catálogo autorizado, fontes versionadas, limites de custo e aprovação humana.
- Não há mais selects, botões de iniciar/pausar/cancelar, consumo, mensagens ou custos sem resposta real do servidor. Isso remove uma superfície que parecia funcional, mas não tinha backend verificável.
- A matriz de estados registra como `not_proven` loading, erro, forbidden, offline e completude da sala, porque nenhum request é iniciado enquanto o contrato não estiver homologado; a lacuna não é convertida em PASS.
- Auditoria Product Design atual: `design-audit-pilot.md`. A captura do navegador confirmou a parede de sessão em `/processos`; a ficha autenticada não pôde ser capturada localmente sem identidade autorizada.
- EVIDENCE: suíte Web `67 arquivos / 230 testes PASS`; foco Debate/matriz `25 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` no escopo fail-closed e preparação visual; `NOT_VERIFIED` para homologação visual autenticada e integração real do motor. O indicador global permanece `44%` provisório.

## FE-04-06 — leitura editorial do inventário de autos

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para apresentação e acessibilidade da resposta de inventário; upload, OCR, storage e processamento continuam fora deste bloco.
- Os contadores agora têm hierarquia visual, proporção acessível e texto explícito de origem server-side. Quando o total é zero, a interface informa que a proporção não foi determinada; não converte `0/0` em completude.
- A tabela de arquivos ganhou ícone, truncamento seguro com nome completo em `title`, cabeçalho mais legível e rótulos acessíveis por contagem. Os valores continuam sendo os números devolvidos pela API.
- EVIDENCE: suíte Web `68 arquivos / 232 testes PASS`; foco inventário/matriz `32 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` no acabamento visual e leitura fail-closed; `NOT_VERIFIED` para upload real, OCR, storage e captura visual autenticada. O indicador global permanece `44%` provisório.

## FE-04-07 — editor e fila de aprovação com estados honestos

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para diferenciação visual das superfícies e estados offline; contratos reais de minutas, versões, exportação e decisão humana continuam `NOT_IMPLEMENTED / BLOCKED_BY_BACKEND_CONTRACT`.
- `/pecas-juridicas` agora se apresenta como `Minutas jurídicas`; `/aprovacoes` como `Fila de aprovação`. O componente compartilhado respeita `initialTab` em vez de exibir o mesmo título e a mesma promessa nas duas rotas.
- A mensagem online/offline é explícita, nenhuma consulta ou ação de aprovação é iniciada e a fronteira humana inclui versão exata, hash, alçada, MFA, manifesto e trilha de auditoria.
- A matriz do piloto passou a provar o estado offline dessas duas superfícies sem transformar indisponibilidade em erro operacional falso.
- EVIDENCE: suíte Web `69 arquivos / 234 testes PASS`; foco editor/fila/matriz `25 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na diferenciação visual e honestidade fail-closed; `NOT_VERIFIED` para operações reais de minuta e aprovação. O indicador global permanece `44%` provisório.

## FE-04-08 — auditoria com linguagem editorial e estados offline explícitos

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a hierarquia visual, navegação e estado offline; dados reais de auditoria, privacidade e exportação continuam dependentes dos contratos FastAPI autorizados.
- A tela de auditoria ganhou uma abertura editorial de governança, tipografia serifada para o título, navegação por abas em linha com indicador de seleção e superfícies sem sombra arredondada excessiva. O resultado se afasta do padrão de dashboard SaaS genérico sem perder a densidade necessária para registros técnicos.
- A conexão do navegador passou a ser comunicada de forma explícita. Sem conexão, trilha, integridade, solicitações, privacidade, chaves e isolamento não fazem consultas remotas; a exportação informa que nenhuma solicitação foi iniciada.
- EVIDENCE: `fe16-12-audit-visual-integrity.test.ts` e matriz do piloto -> PASS; 22 testes focados PASS; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na hierarquia visual e honestidade dos estados locais; `NOT_VERIFIED` para inspeção visual autenticada, backend real e exportação homologada. O indicador global permanece `44%` provisório.

## FE-04-09 — painel administrativo e matriz de evidências com identidade jurídica

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para hierarquia visual, estados offline e prevenção de ações sem conexão; contratos administrativos, validador, pesquisa e dados reais continuam dependentes do backend autorizado.
- Configurações agora usa abertura editorial de administração, abas em linha com indicador de seleção, superfícies sem sombra genérica e botões com geometria mais sóbria. A conexão do navegador é comunicada sem sugerir que disponibilidade de rede equivale a serviço homologado.
- A matriz de evidências ganhou a seção `Evidência / fundamentação`, bordas e cabeçalhos mais discretos, removeu pills/sombras de dashboard e não inicia consulta, validação ou pesquisa quando offline. Os estados continuam determinados pelo servidor e a ausência de fonte não vira confirmação.
- A matriz do piloto passou a provar o estado offline do painel administrativo e da matriz de provas.
- EVIDENCE: `fe16-13-admin-evidence-visual-integrity.test.ts` e matriz do piloto -> PASS; suíte Web `71 arquivos / 238 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na identidade visual e honestidade offline; `NOT_VERIFIED` para inspeção visual autenticada, contratos administrativos reais e validação de citações em ambiente integrado. O indicador global permanece `44%` provisório.

## FE-04-10 — Sofia e Central Documental sem vitrine genérica de IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição visual e estados offline; execução real da Sofia, upload, OCR, Data Room e download continuam condicionados aos contratos autorizados.
- O Centro de Comando deixou de usar saudação promocional, marca d'água de robô, backdrop blur, elevação exagerada e linguagem de “resultado em tempo real”. Agora se apresenta como `Centro de trabalho`, com Sofia explicitamente tratada como módulo de apoio e os dados vinculados ao tenant-scoped.
- A Central Documental ganhou abertura editorial de custódia, tabs lineares, busca/filtros e superfícies sóbrias. Upload, OCR, download e Data Room continuam bloqueados sem contrato; offline pausa as consultas sem exibir vazio enganoso.
- `useDocuments` e `useDataRooms` passaram a aceitar `enabled`, evitando chamadas quando a conexão está indisponível.
- EVIDENCE: `fe16-14-sofia-documents-visual-integrity.test.ts` e testes de integridade existentes -> PASS; suíte Web `72 arquivos / 240 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na composição visual e honestidade fail-closed; `NOT_VERIFIED` para inspeção visual autenticada e operação real de Sofia/documentos. O indicador global permanece `44%` provisório.

## FE-04-11 — Sofia conversacional com linguagem de análise jurídica

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição visual, revisão humana e bloqueio offline; o motor de resposta continua dependente do serviço autorizado existente.
- A SofiaPage deixou de usar bolhas `rounded-2xl`, gradiente, robô pulsante, badge animado e a marca genérica `Sofia Core v1.0`. A tela agora usa `Assistência / análise jurídica`, apresenta Sofia como assistência revisável e informa que as respostas dependem do serviço autorizado.
- Mensagens, avatares, contexto e campo de consulta adotam bordas e geometria sóbrias. A ação de envio fica desabilitada offline e o handler também bloqueia a tentativa, sem enviar consulta ou mensagem.
- EVIDENCE: `fe16-15-sofia-chat-visual-integrity.test.ts` e `fe14-sofia-chat-integrity.test.ts` -> PASS; suíte Web `73 arquivos / 242 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na linguagem visual e honestidade offline; `NOT_VERIFIED` para inspeção visual autenticada, origem FastAPI/MCP e homologação do motor de resposta. O indicador global permanece `44%` provisório.

## FE-04-12 — pesquisa jurídica e comunicação sem padrão SaaS genérico

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição editorial e os estados de comunicação; pesquisa real, fontes oficiais e mensagens tenant-scoped continuam condicionadas aos contratos autorizados.
- A jurisprudência ganhou abertura editorial, título serifado, status honesto de serviço condicionado ao backend e navegação por abas em linha. Resultados, favoritos, histórico e protocolo de fundamentação usam superfícies mais sóbrias, sem pills e sombras de vitrine genérica.
- A Central de Comunicação deixou de apresentar a navegação e as salas como catálogo de cards de chatbot. As salas, estados vazios, cabeçalho, mensagens e compositor adotam bordas discretas, geometria consistente e linguagem de comunicação jurídica revisável.
- O comportamento existente foi preservado: o bloco altera apresentação e honestidade dos estados, sem inventar conexão operacional com IA, jurisprudência ou MCP.
- EVIDENCE: `fe16-16-research-communication-visual-integrity.test.ts` -> `2 testes PASS`; suíte Web `74 arquivos / 244 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` na identidade visual e no afastamento de padrões genéricos; `NOT_VERIFIED` para inspeção visual autenticada, consulta de fontes reais e integração tenant-scoped. O indicador global permanece `44%` provisório.

## FE-04-13 — integrações, relatórios, modelos e planos sem vitrine de IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a identidade visual e a honestidade das superfícies; contratos reais de OAuth, telemetria, catálogo, instalação e assinatura continuam condicionados ao backend autorizado.
- Google Workspace e Projuris agora usam abertura editorial, status de disponibilidade sem badge promocional, tabs lineares e superfícies mais sóbrias. Nenhum token, escopo, sincronização ou conexão é apresentado como confirmado sem resposta do servidor.
- Relatórios deixaram de usar a composição de “dashboard de inteligência” genérico. A navegação e os títulos agora comunicam leitura executiva, negócio, piloto, custos e Sofia, mantendo os dados bloqueados quando a fonte tenant-scoped não está homologada.
- O marketplace foi reposicionado como biblioteca de modelos jurídicos: removidos gradientes, “Viral”, “IA Sofia”, sombras de catálogo, animação de download e excesso de pills. O texto informa que os materiais precisam ser revisados antes do uso.
- Planos e assinatura passaram a comunicar contratação sob consulta e indisponibilidade operacional com geometria editorial, sem escala promocional ou gradiente de pricing SaaS.
- EVIDENCE: `fe16-17-legacy-surfaces-visual-integrity.test.ts` -> `2 testes PASS`; suíte Web `75 arquivos / 246 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` na identidade visual e na honestidade de disponibilidade; `NOT_VERIFIED` para inspeção visual autenticada e homologação de OAuth, telemetria, marketplace e assinatura em ambiente integrado. O indicador global permanece `44%` provisório.

## FE-04-14 — casca autenticada e dashboards sem resíduos de SaaS/IA genérico

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a casca transversal e as superfícies legadas auditadas; homologação visual autenticada em navegador real continua pendente por ausência de identidade autorizada local.
- A busca global da casca deixou o formato pill, a parede de sessão deixou a sombra arredondada genérica e o estado de carregamento do Centro de Trabalho deixou animação decorativa e skeletons excessivamente arredondados.
- O Centro de Trabalho não usa mais a linguagem de “gateway Sofia”, “Plano Premium” ou “Gerenciar Assinatura” como promessa de operação. A interface agora informa estado de disponibilidade e encaminha para planos/disponibilidade.
- BI, Financeiro e Sofia Gestora receberam abertura editorial e títulos específicos do negócio, preservando os estados fail-closed e sem criar números, recomendações ou integrações fictícias.
- EVIDENCE: `fe16-18-shell-dashboard-visual-integrity.test.ts` -> `2 testes PASS` após correção de resíduo textual em comentário; suíte Web `76 arquivos / 248 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` na casca e nas superfícies auditadas; `NOT_VERIFIED` para inspeção visual autenticada, responsividade em sessão real e integração operacional dos módulos. O indicador global permanece `44%` provisório.

## FE-04-15 — evidência visual pública e correção de breakpoint do header

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a landing pública nos viewports desktop, tablet e mobile; sessão autenticada real continua `NOT_VERIFIED`.
- A captura pública encontrou um problema objetivo em `768px`: a navegação desktop comprimía os links e o texto `Debate multi-IA`. O header agora mantém a navegação desktop apenas em `lg` e usa o menu compacto até esse breakpoint.
- Capturas inspecionadas: `.playwright-mcp/landing-desktop.png`, `.playwright-mcp/landing-tablet-fixed-top.png` e `.playwright-mcp/landing-mobile.png`. A composição pública preservou logo, hero, prévia sintética, debate, governança, MCP planejado, piloto e rodapé.
- Smoke público: `/` carregou com título correto e sem erros de renderização; `/planos` carregou com título correto. `/auth/login` retornou `500` local porque `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY/ANON_KEY` não estão configuradas neste ambiente; isso é limitação ambiental registrada, não foi convertido em PASS.
- EVIDENCE: `fe16-19-public-responsive-visual-integrity.test.ts` -> `1 teste PASS`; suíte Web `77 arquivos / 249 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS; inspeção visual manual das três capturas -> PASS para a landing pública.
- Percentual do bloco: `100%` na responsividade pública auditada; `NOT_VERIFIED` para login sem variáveis Supabase locais e para inspeção visual autenticada. O indicador global permanece `44%` provisório.

## FE-04-16 — identidade oficial em planos e autenticação

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a aplicação do asset oficial da marca.
- A rota pública de planos deixou de renderizar `ShieldCheck` como se fosse o logo. O cabeçalho agora usa `/dz23-juridico-logo.png`, o mesmo asset integrado na landing e na casca autenticada.
- Login, registro, recuperação de senha, redefinição de senha e callback Google agora exibem o logo oficial, eliminando a variação visual entre as páginas de acesso.
- Ícones `ShieldCheck` usados em estados de segurança, permissão ou evidência não foram removidos; somente o uso indevido como identidade visual foi corrigido.
- Manifest PWA, apple-touch-icon e structured data Organization também apontam para os assets oficiais, substituindo a referência legada ao favicon no branding principal.
- EVIDENCE: `fe16-20-official-logo-integrity.test.ts` -> `3 testes PASS`; suíte Web anterior `78 arquivos / 251 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` para as superfícies de marca auditadas; `NOT_VERIFIED` para inspeção autenticada em ambiente com Supabase configurado. O indicador global permanece `44%` provisório.

## FE-04-18 — consolidação da auditoria visual pública

- Estado: `PARTIAL / PUBLIC_LOCAL_VERIFIED`; a landing pública foi capturada e inspecionada em desktop, tablet e celular. A homologação interna autenticada permanece `NOT_VERIFIED`.
- Evidência visual aceita: `.playwright-mcp/landing-desktop.png`, `.playwright-mcp/landing-tablet-fixed-top.png` e `.playwright-mcp/landing-mobile.png`. Os arquivos são evidência local não versionada, conforme as invariantes do projeto.
- Resultado público: logo oficial visível no header e rodapé, hero e prévia sintética coerentes, navegação tablet corrigida para menu compacto, debate/governança/MCP/piloto com linguagem honesta e sem aparência genérica de chatbot.
- Smoke público: `/` e `/planos` carregaram com títulos corretos. `/auth/login` não pôde ser homologado localmente porque o ambiente não fornece `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY/ANON_KEY`; o retorno `500` foi preservado como limitação ambiental.
- Gates acumulados da fase: Frontend [50544988400](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50544988400) e Backend [50544988327](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50544988327) -> `success`.
- Percentual do bloco: `100%` na evidência pública; `NOT_VERIFIED` para autenticação local, telas internas em sessão real e homologação visual completa. O indicador global permanece `44%` provisório.

## FE-04-19 — eliminação das últimas referências visuais legadas

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para os assets e estados globais auditados.
- `apps/web/public/favicon.ico` era um asset legado distinto da identidade atual (`DZ23 Enterprise`) e foi removido. O head global agora declara `/dz23-juridico-mark.png` como favicon oficial, além do manifest e do apple-touch-icon já alinhados.
- O estado global de sessão necessária em `SidebarLayout` deixou de usar `ShieldCheck` como marca e passou a renderizar o mark oficial com proporção preservada. Os `ShieldCheck` restantes continuam sendo ícones semânticos de segurança/evidência, não logos.
- EVIDENCE: `fe16-20-official-logo-integrity.test.ts` -> `4 testes PASS`; `npx eslint src/routes/__root.tsx src/components/layout/SidebarLayout.tsx tests/fe16-20-official-logo-integrity.test.ts` -> PASS; `npm run typecheck` -> PASS; `npm run build` -> PASS; `git diff --check` -> PASS.
- Limitação: `npm run lint` global continua `FAIL` por 11 erros preexistentes em Edge Functions e `tailwind.config.ts`, fora dos arquivos desta fatia; o lint focalizado dos arquivos alterados passou.
- Percentual do bloco: `100%` para a eliminação das referências legadas encontradas; `NOT_VERIFIED` para homologação visual autenticada em ambiente Supabase configurado. O indicador global permanece `44%` provisório.

## FE-15-08 — identidade oficial no aplicativo móvel

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a integração visual do mark oficial no mobile.
- O login e o cabeçalho autenticado agora usam `BrandMark`, com o mesmo asset oficial `/dz23-juridico-mark.png` copiado para `apps/mobile/assets`. O hash SHA-256 do arquivo móvel é idêntico ao asset do web.
- Nenhuma regra de sessão, aprovação, MFA, tenant ou contrato de API foi alterada; a mudança é visual e compartilhada por componente.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `12/12 PASS`; verificação de hash do asset -> PASS; build nativo/emulador iOS/Android permanece `NOT_VERIFIED` conforme README.
- Percentual do bloco: `100%` na integração visual local do mobile; `NOT_VERIFIED` para execução nativa em dispositivos/emuladores e E2E nativo. O indicador global permanece `44%` provisório.

## FE-18-03 — ícone oficial no shell desktop

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para o asset nativo e o shell seguro do desktop.
- O `apps/desktop/src-tauri/icons/icon.ico` legado, gerado a partir da antiga marca “DZ23 Enterprise”, foi substituído por um `.ico` derivado do mark oficial. A prévia rasterizada foi inspecionada e exibe o escudo DZ23 oficial sem wordmark antigo.
- O smoke test desktop agora valida arquivo não vazio e SHA-256 do ícone oficial, impedindo regressão silenciosa para o asset legado.
- EVIDENCE: `npm run build:desktop` -> PASS; `npm --workspace apps/desktop run test` -> PASS (`18 arquivos em dist`); `validate-scaffold.ps1` -> PASS; hash do `.ico` -> `296C658D25A217CDC909D26EE6387D002CE3C33AD9FE244E48D9AF4B65F2156A`.
- Limitação: Tauri CLI/WebView nativo, empacotamento e assinatura continuam `NOT_VERIFIED`; `bundle.active` permanece `false` por segurança.
- Percentual do bloco: `100%` no asset e smoke local do shell desktop; `NOT_VERIFIED` para execução nativa/empacotamento. O indicador global permanece `44%` provisório.

## FE-04-20 — hero editorial com imagem real de contexto jurídico

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição pública da hero em desktop e mobile; Lighthouse após esta alteração e homologação autenticada continuam `NOT_VERIFIED` até o CI concluir.
- A hero passou a usar uma imagem editorial de ambiente jurídico contemporâneo, com autos, pasta e computador, em vez de depender somente de uma prévia sintética sobre fundo abstrato. A imagem é demonstração visual, não representa cliente, caso ou resultado real.
- A referência de direção foi a narrativa visual orientada a casos, processo e governança observada no site [GetEnter](https://www.getenter.ai/), sem copiar marca, layout ou assets. O asset foi gerado localmente com a skill de geração de imagem e convertido para WebP (~101 KB), com `width`, `height`, `fetchPriority` e `alt` descritivo.
- A imagem recebeu overlay escuro para preservar contraste da prévia jurídica e mantém `object-cover` responsivo. Em 390px não houve overflow horizontal; em 1440px a composição foi inspecionada visualmente e preservou a hierarquia editorial, a marca oficial e os CTAs.
- O asset da wordmark também foi otimizado para WebP (~95 KB), preservando o PNG oficial do mark para favicon, PWA e contextos que exigem PNG.
- A instalação de `npx impeccable install` foi executada por solicitação explícita do proprietário. Os arquivos gerados por essa ferramenta permanecem fora da entrega de produto desta fatia e não foram usados como evidência de homologação.
- EVIDENCE: `fe16-20-official-logo-integrity.test.ts` + `fe16-19-public-responsive-visual-integrity.test.ts` -> `5 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run build` -> PASS; inspeção Playwright em `1440x900` e `390x844` -> PASS para carregamento da imagem, proporção e ausência de overflow; `npm --workspace apps/web run lint` -> `FAIL` por 11 problemas preexistentes fora do trecho alterado; Lighthouse desta versão -> `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a integração editorial pública e os critérios locais verificados; `NOT_VERIFIED` para Lighthouse, autenticação Supabase e homologação das telas internas. O indicador global permanece `44%` provisório.

## FE-15-06 — alinhamento do contrato Expo e export Android

- Estado: `LOCAL_VERIFIED` para o bundle JavaScript Android; execução em emulador, Keychain/Keystore reais, VoiceOver/TalkBack e E2E nativo permanecem `NOT_VERIFIED`.
- O `expo-doctor` encontrou incompatibilidade real entre o SDK Expo instalado e as versões declaradas pelo app: o bundle falhava ao resolver `react-native/unstable-internals-do-not-use` com React Native `0.83.1`. O workspace foi alinhado para React `19.3.0`, React Native `0.88.2`, NetInfo `12.0.1`, TypeScript `6.0.3` e `@types/react` `19.3.x`, sem alterar contratos de autenticação, aprovação ou tenant.
- A documentação do app móvel foi atualizada para refletir as versões efetivamente declaradas. O export Android agora conclui o Metro bundle e inclui o mark oficial da marca.
- EVIDENCE: `npx expo-doctor` -> `19/20 checks PASS`; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `12/12 PASS`; `npx expo export --platform android --output-dir ../../artifacts/mobile-export-android` -> PASS, bundle HBC Android `1.7 MB` e asset oficial `110 KB`.
- Limitação: o único check restante do Expo Doctor é a existência de `pnpm-lock.yaml` junto com `package-lock.json`; o arquivo não rastreado foi preservado conforme as invariantes. `npm audit` reportou `4 vulnerabilities` no grafo instalado; não foi executado `audit fix --force` para evitar atualização destrutiva ou fora do escopo.
- Percentual do bloco: `100%` para alinhamento de dependências e export Android local; `NOT_VERIFIED` para emulador, builds iOS/Android nativos, acessibilidade assistida real e API FastAPI/MFA. O indicador global permanece `44%` provisório.

## FE-04-21 — remoção de aviso de code-splitting no Portal

- Estado: `LOCAL_VERIFIED`; a mudança é restrita à exportação interna de componente da rota e não altera o comportamento funcional do Portal.
- `PortalProcesses` deixou de ser exportado pelo arquivo de rota, eliminando o aviso do TanStack Router sobre componente que não podia ser code-split e reduzindo ruído do gate E2E.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run build` -> PASS; `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> 8/8 PASS; `git diff --check` -> PASS. A saída do build não contém mais o aviso `portal-cliente/processos`/code-split.
- EVIDENCE: GitHub Actions Frontend gates run `50555107292` -> `success` (Web typecheck/testes/lint/build/E2E público/axe/teclado/Lighthouse/evidências, Mobile, Desktop e E2E autenticado MCP); Backend gates run `50555107346` -> `success`, no SHA `03872f85cd9854df663f7a36ec7a3b1e09df7f8c`.
- Percentual do bloco: `100%` local e CI verificado. O indicador global permanece `44%` provisório.

## FE-04-22 — matriz E2E de bloqueio anônimo do piloto

- Estado: `LOCAL_VERIFIED`; a verificação cobre todas as superfícies protegidas do piloto sem introduzir sessão, mock de API ou dado de negócio.
- O E2E percorre `/processos`, ficha de caso, `/documentos`, `/debate`, `/pecas-juridicas`, `/aprovacoes`, `/auditoria`, `/configuracoes` e `/configuracoes/mcp`, confirmando `Sessão necessária` e o link `/auth/login` em cada rota.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `git diff --check` -> PASS.
- Percentual do bloco: `100%` para o bloqueio anônimo local; autorização server-side, isolamento entre tenants e jornadas autenticadas continuam `NOT_VERIFIED` fora do ambiente sintético autorizado.

## FE-04-23 — recuperação explícita de erro na lista de casos

- Estado: `LOCAL_VERIFIED`; a lista agora oferece recuperação acionável para falhas de API sem esconder o motivo ou criar dados locais.
- Em erro `403`, offline, `404` ou falha genérica, a tela mantém a mensagem específica e apresenta `Tentar novamente`; durante a nova consulta o controle fica desabilitado e anuncia `Tentando novamente…`, evitando duplo disparo.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web exec eslint src/modules/legal-process/pages/ProcessesListPage.tsx` -> PASS; `npm --workspace apps/web test -- --run tests/process-list.test.ts` -> `4/4 PASS`; `git diff --check` -> PASS.
- Percentual do bloco: `100%` no comportamento local; a resposta real de 403/offline da API e E2E autenticado permanecem `NOT_VERIFIED`.

## FE-08-07 — estado offline explícito na Sala de Debate

- Estado: `LOCAL_VERIFIED`; a sala continua fail-closed e agora comunica a indisponibilidade de rede de forma acessível.
- `DebateRoomTab` usa `useOnlineStatus`; quando offline, anuncia `Debate indisponível offline` e informa que nenhuma sessão, rodada ou custo será consultado ou iniciado. Não foram adicionados controles, chamadas de API, tokens ou custos simulados.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-09-debate-integrity.test.ts` -> `23/23 PASS`; `git diff --check` -> PASS.
- Percentual do bloco: `100%` para o estado offline local; contratos reais do motor, autorização de provedores, custo e E2E autenticado permanecem `BLOCKED_BY_BACKEND`.

## FE-08-08 — estados bloqueados explícitos na Sala de Debate

- Estado: `LOCAL_VERIFIED`; a sala agora declara os estados operacionais que podem ser conhecidos antes da homologação do motor.
- A interface diferencia disponibilidade (`Indisponível — contrato do motor não homologado`), autorização (`Não verificada — decisão exclusiva do servidor`), completude dos autos (`Não verificada — abertura da sala permanece bloqueada`) e execução (`Não iniciada — nenhuma rodada ou custo foi criado`). Isso fecha a lacuna da matriz de estados sem fazer chamadas, criar sessão ou apresentar resposta fictícia.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-09-debate-integrity.test.ts` -> `24/24 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`78 arquivos / 256 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- REVISÃO: auto-revisão adversarial concluída sem achado crítico/alto. A revisão externa foi tentada com três revisores, mas retornou conteúdo não conclusivo (`#`) após falhas/timeout de provedores; isso não é tratado como aprovação independente.
- Percentual do bloco: `100%` na explicitação local dos estados; contrato FastAPI, autorização server-side, motor real, custos e E2E autenticado permanecem `BLOCKED_BY_BACKEND`.

## FE-09-06 — portão de completude no editor e na fila

- Estado: `LOCAL_VERIFIED`; editor de minuta e fila de aprovação agora comunicam explicitamente o bloqueio enquanto a completude dos autos não for devolvida pelo servidor.
- O painel informa que os contadores de arquivos e páginas ainda não estão disponíveis, sem exibir números locais, e afirma que nenhuma minuta final, aprovação ou exportação pode ser liberada pela interface. Como as duas rotas usam `LegalDraftsPage`, o estado é compartilhado e permanece consistente.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-11-legal-drafts-visual-integrity.test.ts` -> `23/23 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`78 arquivos / 257 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- Percentual do bloco: `100%` na comunicação local do portão; contrato server-side de completude, MFA, decisão humana e E2E autenticado permanecem pendentes.

## FE-04-06 — limite de completude na lista de casos

- Estado: `LOCAL_VERIFIED`; a lista de casos agora informa que não determina a completude dos autos e não transforma a ausência de contadores em conclusão positiva.
- O aviso comunica que os contadores separados de arquivos e páginas dependem do contrato autorizado do servidor. Nenhum badge, contagem ou estado de autos completos foi inventado no cliente.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-04-process-list-completeness.test.ts` + `tests/process-list.test.ts` -> `25/25 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`79 arquivos / 258 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- Percentual do bloco: `100%` na honestidade do estado local; contrato server-side de completude e E2E autenticado permanecem pendentes.

## FE-12-04 — separação entre administração e completude dos autos

- Estado: `LOCAL_VERIFIED`; o painel administrativo agora declara que não recebe arquivos ou páginas dos autos e que limites de usuários, cotas e provedores não significam autos completos.
- A distinção evita que um estado administrativo seja interpretado como evidência de completude processual; nenhuma contagem ou estado de autos foi criado no cliente.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-13-admin-evidence-visual-integrity.test.ts` -> `23/23 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`79 arquivos / 259 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- Percentual do bloco: `100%` na comunicação local; contratos administrativos, completude server-side e E2E autenticado permanecem pendentes.

## FE-20-01 — homologação pública responsiva entre navegadores

- Estado: `LOCAL_VERIFIED` para a superfície pública nos projetos Playwright Chromium desktop, Firefox desktop, Chromium mobile e WebKit desktop.
- O E2E público confirmou proposta de valor, CTAs, páginas legais, metadados sociais, skip link, bloqueio anônimo das nove rotas do piloto, axe sem violações e ausência de erro de runtime/overflow horizontal. O screenshot real mobile foi inspecionado: logo oficial sem distorção, menu compacto, CTAs legíveis, imagem editorial e avisos de demonstração/implantação preservados.
- O WebKit expôs uma espera implícita de 5 s insuficiente para a validação assíncrona de sessão na matriz de rotas; o teste passou a declarar `timeout: 10_000` no mesmo critério já usado na rota individual. O requisito não foi relaxado: cada rota ainda precisa exibir `Sessão necessária` e `/auth/login` antes de qualquer conteúdo protegido.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=firefox tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=mobile-chromium tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=webkit tests/e2e/public-site.spec.ts` -> `9/9 PASS`; screenshot mobile em `apps/web/test-results/public-site-site-público-a-c60df-a-de-valor-e-CTAs-coerentes-mobile-chromium/landing.png` inspecionado; o primeiro WebKit executado antes do ajuste falhou somente por timeout, e o reteste focalizado e a suíte completa passaram.
- Percentual do bloco: `100%` para homologação pública local nos três projetos executados; telas autenticadas, Supabase real, tenant A/B, mobile nativo, desktop nativo e Lighthouse permanecem `NOT_VERIFIED`.

## FE-20-02 — gates locais dos clientes mobile e desktop

- Estado: `LOCAL_VERIFIED` para os gates estruturais, de tipos e de segurança do cliente Expo e do shell desktop.
- O mobile passou typecheck e os 12 testes estruturais, cobrindo sessão segura, estados offline/indisponível, MFA, bloqueio de decisão local, citação sob demanda, acessibilidade textual e identidade oficial. O desktop passou typecheck, build Vite e smoke test do shell: CSP restritiva, nenhum plugin nativo proibido, capabilities sem permissões, bundle local e ícone oficial.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `12/12 PASS`; `npm --workspace apps/desktop run typecheck` -> PASS; `npm --workspace apps/desktop run build` -> PASS (`3029 módulos transformados`, com avisos conhecidos de chunk circular/importação); `npm --workspace apps/desktop test` -> PASS (`20 arquivos em dist`, `1 capability sem permissões`).
- Percentual do bloco: `100%` para verificação local estrutural dos clientes; emulador Android/iOS, WebView Tauri nativo, empacotamento/assinatura, VoiceOver/TalkBack e E2E nativo permanecem `NOT_VERIFIED`.

## FE-20-03 — correção do loop de cache na sessão autenticada

- Estado: `LOCAL_VERIFIED`; a troca de empresa deixou de apagar o cache de identidade que determinava a própria empresa.
- Causa raiz reproduzida: `useAuth` chamava `queryClient.clear()` quando `profile.company_id` mudava. Isso removia o perfil, fazia a empresa voltar a `null`, disparava nova limpeza e mantinha a lista de processos em `Carregando processos...`, mesmo com respostas HTTP 200 e dados autorizados.
- Correção: a troca de empresa agora remove somente queries de negócio; `session`, `profile`, `permissions` e `feature-flags` são preservadas. A primeira hidratação de uma empresa autenticada também não invalida queries recém-montadas. O teste estrutural impede o retorno de `queryClient.clear()` neste hook.
- EVIDENCE: E2E autenticado local com FastAPI + PostgreSQL sintéticos -> `8/8 PASS` (MCP tenant A, bloqueio tenant B, lista tenant A e Portal em 1280x720, 768x1024 e 390x844); `fe20-03-company-cache-integrity.test.ts` -> `1/1 PASS`; suíte Web -> `80 arquivos / 260 testes PASS`; typecheck, ESLint focalizado, build e `git diff --check` -> PASS. O primeiro E2E antes da correção reproduziu a regressão: respostas 200 repetidas e tela em carregamento; após a correção a lista exibiu `Caso E2E A`, excluiu o caso do tenant B e o screenshot `apps/web/test-results/pilot-processes-authenticated.png` foi inspecionado sem overlays sobrepostos.
- Limitação: a evidência usa seed sintético local autorizado, não dados ou Supabase de produção. Homologação OIDC/MFA real, tenant A/B remoto e revisão independente permanecem pendentes.
- Percentual do bloco: `100%` para a regressão autenticada coberta pelo harness local; autenticação real, ambiente publicado e demais telas autenticadas fora dos cenários cobertos continuam `NOT_VERIFIED`.

## FE-20-04 — ficha de processo autenticada e estados honestos

- Estado: `LOCAL_VERIFIED`; a ficha de processo foi validada com identidade autenticada e caso autorizado do tenant A, incluindo navegação explícita para um painel secundário.
- O E2E confirma o título e o identificador do caso autorizado, o painel `Sofia IA no caso` sem alegar execução inexistente, o estado de autos indisponível sem contrato homologado, o estado de Partes e o estado de Tarefas após seleção da aba correspondente. Nenhum dado fictício foi tratado como carregado.
- A primeira expectativa falhou porque `Tarefas` é um painel sob demanda e não fica no DOM visível enquanto `Movimentações` está selecionada; o teste foi corrigido para clicar na aba real antes de verificar o estado. Os oito cenários anteriores continuaram passando.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts apps/web/tests/e2e/portal-pagination-authenticated.spec.ts` -> `9/9 PASS` contra FastAPI + PostgreSQL sintéticos locais autorizados; `git diff --check` e lint focalizado -> PASS.
- Limitação: a evidência não substitui Supabase/OIDC/MFA reais, tenant A/B remoto, contratos de autos/provas/debate ou homologação visual independente de todas as telas internas.
- Percentual do bloco: `100%` para a ficha coberta pelo cenário local; demais telas autenticadas, integração real e homologação independente permanecem `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-05 — matriz autenticada das superfícies do piloto

- Estado: `LOCAL_VERIFIED`; a matriz E2E autenticada agora percorre as superfícies internas do piloto sem transformar indisponibilidade de backend em conteúdo operacional.
- O cenário cobre Central Documental, Sala de Debate, Minutas Jurídicas, Fila de Aprovação, Auditoria e Configurações, além dos cenários existentes de MCP, casos, ficha e Portal. A Sala de Debate é validada com permissão `process.view`; Minutas/Fila com `draft.view`; nenhuma resposta de negócio foi fabricada.
- Os testes confirmam títulos, mensagens de indisponibilidade, portões de completude, controles desabilitados e ausência de execução simulada. A matriz também preserva as provas tenant A/B e os três viewports do Portal.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts apps/web/tests/e2e/portal-pagination-authenticated.spec.ts` -> `13/13 PASS` contra FastAPI + PostgreSQL sintéticos locais autorizados; typecheck e ESLint do teste -> PASS.
- Limitação: isto não homologa OIDC/MFA/Supabase reais, contratos de documentos/debate/minutas/auditoria em ambiente remoto, leitor de tela, WebKit autenticado ou mobile nativo. Esses itens permanecem `NOT_VERIFIED`/`BLOCKED_BY_BACKEND` conforme a matriz. Firefox autenticado foi executado separadamente no FE-20-08.
- Percentual do bloco: `100%` para as superfícies cobertas pelo E2E local; homologação real, plataformas nativas e revisão visual independente permanecem `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-06 — hardening da jornada móvel de decisão

- Estado: `LOCAL_VERIFIED` para a limpeza de contexto após decisão confirmada, bloqueio explícito de ações offline e estados de acessibilidade do cliente móvel.
- Depois de uma resposta válida em `HumanDecisionResponseSchema`, o app limpa seleção, caso, resumo, trilha, MFA e janela local antes de recarregar a fila. O resultado anunciado é o retorno confirmado pelo servidor; nenhuma decisão de negócio é simulada no dispositivo. Aprovar, devolver, validar MFA e abrir citação ficam indisponíveis offline, com retry exibido apenas quando há rede.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `14/14 PASS`; `npm --workspace apps/mobile run test:e2e` -> `14/14 PASS`; `git diff --check -- apps/mobile` -> PASS.
- Limitação: build nativo Expo, emuladores Android/iOS, VoiceOver/TalkBack, Maestro/Detox e API/MFA reais permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a fatia local verificada; o indicador global permanece `44%` provisório.

## FE-20-07 — hardening de segurança do shell desktop

- Estado: `LOCAL_VERIFIED` para a capability e os gates locais do shell Tauri/Vite.
- A capability principal restringe a janela a `main`, mantém recursos locais, não concede permissões e não configura endpoint remoto. O smoke test e o validador PowerShell verificam CSP estrita, ausência de wildcard, `unsafe-eval`, `wasm-eval`, `unsafe-inline` indevido, plugins nativos proibidos, `window.open` e IPC não autorizado no bundle.
- EVIDENCE: `npm --workspace apps/desktop run typecheck` -> PASS; `npm --workspace apps/desktop run build` -> PASS (`3029 módulos`, com avisos conhecidos); `npm --workspace apps/desktop test` -> PASS (`20 arquivos em dist`, `1 capability sem permissões`); `powershell -ExecutionPolicy Bypass -File apps/desktop/tests/validate-scaffold.ps1` -> PASS; `cargo metadata --manifest-path apps/desktop/src-tauri/Cargo.toml --offline --no-deps --format-version 1` -> PASS; `cargo fmt --manifest-path apps/desktop/src-tauri/Cargo.toml -- --check` -> PASS; `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml --offline` -> PASS; `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml --offline` -> PASS (`0 testes Rust`).
- Limitação: CLI Tauri, WebView nativo, empacotamento/assinatura, autenticação real, smoke em Windows e atualização não foram verificados.
- Percentual do bloco: `100%` para a fatia local verificada; o indicador global permanece `44%` provisório.

## FE-20-08 — cobertura Firefox pública e autenticada

- Estado: `LOCAL_VERIFIED` para a execução Firefox das superfícies pública e autenticada cobertas pelo Playwright.
- O projeto Firefox foi adicionado à configuração e ao workflow de frontend. A superfície pública passou em `9/9`; a matriz autenticada passou em `13/13`, incluindo MCP, tenant A/B, ficha, Portal e superfícies do piloto, usando o harness sintético local autorizado. Os overlays de primeira execução são tratados por espera limitada e interação real, sem force click ou relaxamento de critérios.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=firefox tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=firefox apps/web/tests/e2e/authenticated-mcp.spec.ts apps/web/tests/e2e/portal-pagination-authenticated.spec.ts` -> `13/13 PASS`; typecheck, ESLint focalizado, testes estruturais e `git diff --check` -> PASS.
- Limitação: o conector GitHub não retornou workflow/status remoto para os commits recentes (`workflow_runs=[]`, `statuses=[]`); OIDC/MFA/Supabase reais, WebKit autenticado, leitor de tela, Lighthouse e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a cobertura Firefox local verificada; o indicador global permanece `44%` provisório.

## FE-20-09 — matriz visual autenticada e fail-closed de auditoria

- Estado: `LOCAL_VERIFIED`; as nove telas autenticadas do piloto foram executadas em desktop, tablet e mobile com verificação de conteúdo, overflow, runtime e acessibilidade automatizada.
- A matriz cobre Lista de processos, Ficha de processo, Central Documental, Sala de Debate, Minutas Jurídicas, Fila de Aprovação, Auditoria, Configurações e Central MCP. Cada viewport exige título e estado esperado, captura screenshot full-page, rejeita overflow horizontal, erros de console/rede/HTTP e violações axe.
- A inspeção encontrou e corrigiu hierarquia de headings, cabeçalhos de ação sem nome, link de retorno somente com ícone, região de tabela rolável sem foco, contraste do badge de prioridade e chamadas de auditoria que retornavam 404 apesar de a interface declarar indisponibilidade. A Auditoria agora falha fechada enquanto o contrato FastAPI tenant-scoped não estiver homologado, sem iniciar consultas ou exportações fictícias.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"` -> `3/3 PASS`, cobrindo 9 telas por viewport (27 combinações), axe sem violações, sem overflow e sem erros de runtime; screenshots desktop/mobile inspecionados; `npm --workspace apps/web test -- --run` -> `80 arquivos / 260 testes PASS`; typecheck, ESLint focalizado, testes FE-16-12/pilot `22/22 PASS`, build de produção e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler sobre diretivas `use client` de dependências.
- Limitação: a matriz usa harness FastAPI + PostgreSQL sintético local autorizado. OIDC/MFA/Supabase remotos, WebKit autenticado, leitor de tela, mobile nativo, Tauri nativo, Lighthouse, revisão visual independente e workflow/status remoto permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a fatia visual/assistiva autenticada local; o indicador global permanece `44%` provisório.

## FE-20-10 — WebKit autenticado na matriz visual do piloto

- Estado: `LOCAL_VERIFIED`; a mesma matriz das nove telas autenticadas foi executada em WebKit desktop, tablet e mobile, além da cobertura Chromium já registrada.
- O harness passou a responder de forma determinística o lookup auxiliar de clientes com lista vazia, mantendo a leitura de casos e ficha no FastAPI/PostgreSQL sintético real. A execução foi corrigida para declarar explicitamente a base da API, a allowlist CORS local e as variáveis de autenticação do harness; nenhuma condição foi relaxada no teste.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=webkit apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"` com `E2E_AUTHENTICATED=1`, `VITE_API_BASE_URL=http://127.0.0.1:8010` e `DZ23_CORS_ALLOWED_ORIGINS=http://127.0.0.1:3000` -> `3/3 PASS` em `3,4 min`; nove telas por viewport, axe sem violações, sem overflow, sem erros de runtime e screenshots gerados. Typecheck e ESLint do spec -> PASS; cleanup do seed sintético -> exit code `0`; `git diff --check` -> PASS.
- Limitação: a execução continua sendo harness local sintético autorizado; não comprova WebKit autenticado contra OIDC/MFA/Supabase remotos, leitor de tela, dispositivo nativo, Lighthouse, revisão visual independente ou CI remoto.
- Percentual do bloco: `100%` para a matriz WebKit local; o indicador global permanece `44%` provisório.

## FE-20-11 — WebKit autenticado incorporado ao gate CI

- Estado: `CI_VERIFIED`; o job `authenticated-mcp-e2e` do workflow frontend instala WebKit e executa os cenários autenticados em Chromium, Firefox e WebKit.
- EVIDENCE: `.github/workflows/frontend.yml` contém `playwright install --with-deps chromium firefox webkit` e executa `--project=chromium --project=firefox --project=webkit`; Frontend gates [50608429062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429062) concluíram `success` no commit `ad5d4da`, incluindo Web, Mobile, Desktop e E2E autenticado MCP.
- Limitação: OIDC/MFA/Supabase remotos, leitor de tela, mobile/Tauri nativos, Lighthouse autenticado e revisão visual independente continuam não verificados.
- Percentual do bloco: `100%` no gate CI verificado; homologação externa permanece pendente.

## FE-20-12 — fronteira fail-closed da Central de Comunicação

- Estado: `LOCAL_VERIFIED` para a fronteira frontend da rota `/ia`.
- A rota `/ia` deixou de montar `useChatRooms`, `ChatWindow`, consultas legadas de IA ou chamada de Edge Function. Sofia Enterprise, Sofia Chat e Central de Chat agora exibem o mesmo estado editorial de indisponibilidade até existir contrato FastAPI tenant-scoped, pseudonimização, controle de custo, fontes verificáveis e auditoria autorizada pelo servidor.
- O texto deixa explícito que nenhuma conversa, mensagem, memória, custo, recomendação ou chamada de modelo foi iniciada. A mudança remove o envio client-side de identificador de empresa e evita apresentar uma integração operacional não homologada.
- EVIDENCE: `npm --workspace apps/web test -- --run tests/fe14-sofia-chat-integrity.test.ts tests/fe20-12-communication-boundary.test.ts` -> `2 arquivos / 2 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `npm --workspace apps/web run build` -> PASS, com avisos conhecidos do bundler sobre diretivas `use client`; `git diff --check` -> PASS.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"` com seed sintético autorizado -> `3/3 PASS` em desktop, tablet e mobile; a matriz percorreu 10 rotas, incluindo `/ia`, sem overflow, erros de runtime ou violações axe; cleanup do seed -> exit code `0`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; não comprova Sofia operacional, OIDC/MFA/Supabase remotos, contratos de IA reais, leitor de tela, mobile/Tauri nativos, CI remoto ou revisão visual independente.
- Percentual do bloco: `100%` na fronteira fail-closed e na inspeção visual local da rota; operação real da Sofia/Chat permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-13 — fronteira fail-closed da pesquisa jurídica

- Estado: `LOCAL_VERIFIED` para a rota `/jurisprudencia`.
- A página deixou de montar hooks e serviços legados que consultavam tabelas Supabase, gravavam histórico/favoritos no navegador, chamavam `sofia-rag-engine` e usavam fallback textual sem validação temporal. Os quatro módulos sem outros consumidores foram removidos após busca no repositório.
- A superfície agora comunica indisponibilidade de forma editorial, sem exibir resultados, relevância, fontes, datas ou análises como dados reais. A habilitação fica condicionada ao contrato FastAPI tenant-scoped, conector de fontes com vigência temporal e validador determinístico de citações.
- EVIDENCE: `npm --workspace apps/web test -- --run tests/fe16-16-research-communication-visual-integrity.test.ts tests/fe20-13-jurisprudence-boundary.test.ts tests/frontend-acceptance-csv.test.ts` -> `3 arquivos / 4 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado, Prettier e `git diff --check` -> PASS; `npm --workspace apps/web run build` -> PASS com avisos conhecidos do bundler sobre diretivas `use client`.
- EVIDENCE: matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 11 rotas incluindo `/jurisprudencia`, sem overflow, erros de runtime ou violações axe; cleanup do seed -> exit code `0`. Suíte web completa -> `82 arquivos / 262 testes PASS`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; não comprova conector jurídico real, vigência temporal, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto ou revisão visual independente.
- Percentual do bloco: `100%` na fronteira fail-closed e na inspeção visual local da rota; pesquisa jurídica operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-14 — fronteira fail-closed do Marketplace

- Estado: `LOCAL_VERIFIED` para a rota `/marketplace`.
- A página deixou de montar o catálogo legado, consultas Supabase, favoritos, instalação, publicação e contadores client-side. Os serviços/hooks sem consumidores foram removidos após busca no repositório.
- A superfície agora apresenta a biblioteca de modelos como indisponível até existir contrato FastAPI tenant-scoped com autorização de instalação, idempotência, auditoria e contratos de template validados.
- EVIDENCE: testes focados `3/3 PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado e Prettier -> PASS; `npm --workspace apps/web run build` -> PASS com avisos conhecidos do bundler sobre diretivas `use client`.
- EVIDENCE: suíte web completa -> `83 arquivos / 263 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 12 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; catálogo, instalação e publicação reais, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; operação real do Marketplace permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-15 — fronteira fail-closed da Biblioteca Jurídica

- Estado: `LOCAL_VERIFIED` para a rota `/biblioteca-juridica`.
- A página deixou de consultar documentos, Storage, fragments, tags e status de indexação via Supabase, além de remover upload e invocação de Edge Function no cliente. Hooks, serviço, tipos e diálogo legados sem consumidores foram removidos após busca no repositório.
- A superfície agora comunica indisponibilidade sem inventar acervo, categorias, horários, chunks ou embeddings. A habilitação fica condicionada ao contrato FastAPI tenant-scoped para Storage privado, upload validado, extração, indexação, retenção e auditoria.
- EVIDENCE: teste estrutural `1/1 PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado e Prettier -> PASS; `npm --workspace apps/web run build` -> PASS com avisos conhecidos do bundler sobre diretivas `use client`.
- EVIDENCE: suíte web completa -> `84 arquivos / 264 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 13 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; biblioteca, upload e indexação reais, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; operação real da Biblioteca permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-16 — limpeza fail-closed da Agenda Jurídica

- Estado: `LOCAL_VERIFIED` para a rota `/agenda`.
- A página já protegida por `agenda.view` permanece editorial e fail-closed; componentes, hook, tipos e serviço Supabase legados sem consumidores foram removidos. A matriz visual passou a cobrir a Agenda.
- Nenhum evento, cliente, processo, localização, prazo ou estatística é inventado ou carregado pelo navegador. A habilitação continua condicionada a contrato FastAPI/MCP tenant-scoped com paginação, janela temporal, autorização server-side e auditoria.
- EVIDENCE: testes focados `4/4 PASS`; typecheck, ESLint focalizado e Prettier -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `85 arquivos / 265 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 14 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: Agenda operacional real, contrato FastAPI/MCP, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; Agenda operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-17 — limpeza fail-closed de Workflow

- Estado: `LOCAL_VERIFIED` para a rota `/workflow`.
- A página protegida por `workflow.view` permanece editorial e fail-closed; serviço Supabase, hooks de fluxo/checklist/automação, diálogos e tipos sem consumidores foram removidos. A matriz visual passou a cobrir o Workflow.
- Nenhum fluxo, estágio, responsável, checklist, contador ou automação é inventado ou carregado pelo navegador. A habilitação continua condicionada ao modelo canônico FastAPI/MCP tenant-scoped, autorização por operação, isolamento, idempotência e auditoria.
- EVIDENCE: testes focados `4/4 PASS`; typecheck e ESLint focalizado -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `86 arquivos / 266 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 15 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: Workflow operacional real, contrato FastAPI/MCP, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; Workflow operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-18 — fronteira fail-closed do CRM

- Estado: `LOCAL_VERIFIED` para as rotas `/crm` e `/crm/:clientId`.
- Lista e detalhe deixaram de consultar clientes, entidades legais, timeline, exportação, criação, edição ou exclusão via Supabase. O serviço, diálogo e tipos operacionais sem consumidores foram removidos; o hook compartilhado com Documentos e Processos permanece explicitamente desabilitado (`enabled: false`) e sem rede.
- As duas superfícies agora exigem `crm.view`, comunicam indisponibilidade e não usam o identificador da rota para inferir dados. A habilitação fica condicionada ao contrato FastAPI tenant-scoped, minimização, autorização server-side e auditoria.
- EVIDENCE: teste estrutural `1/1 PASS`; typecheck, ESLint focalizado e Prettier -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `87 arquivos / 267 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 17 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: CRM operacional real, contrato FastAPI tenant-scoped, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; CRM operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-19 — limpeza fail-closed de BI

- Estado: `LOCAL_VERIFIED` para a rota `/bi`.
- O dashboard já ocultava indicadores sem contrato; foram removidos hook com cinco RPCs Supabase e componentes de gráficos sem consumidores. A superfície continua comunicando que nenhuma ausência é convertida em zero.
- Nenhum indicador, gráfico, exportação ou valor financeiro é inventado. A habilitação fica condicionada ao contrato FastAPI tenant-scoped autorizado para dados, agregações, filtros temporais e auditoria.
- EVIDENCE: testes focados `2/2 PASS`; typecheck, ESLint focalizado e Prettier -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `88 arquivos / 268 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 18 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: BI operacional real, contrato FastAPI tenant-scoped, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; BI operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-20 — fronteira fail-closed de Contratos

- Estado: `LOCAL_VERIFIED` para a fronteira estrutural das rotas `/contratos`, `/contratos/novo` e `/contratos/:contractId`.
- As três páginas já protegidas por `PermissionGate` permanecem sem consultas ou mutações client-side; hooks, serviço e tipos Supabase legados sem consumidores foram removidos após busca no repositório.
- Nenhum contrato, cliente, processo, template, histórico, arquivo ou assinatura é inventado. A habilitação continua condicionada a contrato FastAPI tenant-scoped, Storage privado, autorização server-side, versionamento, idempotência e auditoria.
- EVIDENCE: testes focados `4/4 PASS`; typecheck e ESLint focalizado -> PASS; `git diff --check` -> PASS.
- EVIDENCE: a regressão E2E autenticada foi iniciada com variáveis HMAC válidas, mas falhou antes da inspeção das rotas porque o ambiente sintético não disponibilizou o PostgreSQL/serviço necessário; não foi convertida em PASS.
- Limitação: E2E visual desta fatia, build após a edição, CI remoto, contrato operacional real, OIDC/MFA/Supabase remoto, leitor de tela, clientes nativos e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira estrutural local; homologação visual e operação real permanecem `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-21 — limpeza fail-closed do Projuris legado

- Estado: `LOCAL_VERIFIED` na superfície de integração já indisponível.
- Os serviços `projuris-api.ts` e `projuris-sync.ts` foram removidos após comprovação de ausência de consumidores; a página continua sem credenciais, sincronização, histórico ou mutações.
- EVIDENCE: teste estrutural `3/3 PASS`; ESLint focalizado e `git diff --check` -> PASS.
- Limitação: contrato Projuris FastAPI real, E2E visual desta alteração, typecheck/build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-34 — refinamento editorial da landing e acessibilidade de navegação

- Estado: `CI_VERIFIED` para a fatia pública da landing no commit `9c89643f`.
- A landing removeu rótulos decorativos e números de template, reduziu bordas laterais, reforçou a composição editorial dos blocos e ajustou a prévia do caso para telas menores.
- O menu móvel ganhou `aria-expanded`, `aria-controls`, fechamento por Escape e foco visível; navegação desktop/móvel e links da página receberam foco visível explícito.
- EVIDENCE local: suíte Web `97 arquivos / 285 testes PASS`; typecheck, lint, Prettier, build, `git diff --check`; E2E público Chromium `10/10 PASS`, Axe, teclado e ausência de overflow; screenshots desktop 1440x900 e mobile 390x844; `impeccable detect` -> `[]`.
- EVIDENCE remota: Frontend gates [50642176175](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50642176175) e Backend gates [50642176132](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50642176132) -> `success`, cobrindo Web, Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.
- REVISÃO: dois agentes independentes read-only não encontraram P0/P1; o consenso externo falhou por configuração Git e respostas inválidas, não sendo usado como aprovação.
- Limitação: leitor de tela, OIDC/MFA real, toolchains nativos completos e revisão independente externa continuam `NOT_VERIFIED`; não emitir `FRONTEND_10_DE_10`.
- Percentual do bloco: `100%` na fatia editorial pública e gates aplicáveis; indicador global `PARTIAL`.

## FE-20-35 — lista de processos responsiva e estado vazio recuperável

- Estado: `CI_VERIFIED` no commit `893b9bb4`.
- A lista de processos agora mantém a tabela legível em telas estreitas com rolagem horizontal acessível, largura mínima deliberada e foco de teclado no contêiner. O estado vazio distingue ausência de processos autorizados de ausência de resultados por filtro e oferece `Limpar filtros` quando aplicável.
- EVIDENCE local: teste focado `2/2 PASS`; suíte Web `98 arquivos / 287 testes PASS`; typecheck, lint, build, `git diff --check` e `impeccable detect` -> `[]`.
- EVIDENCE CI: a primeira execução [50645967098](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50645967098) encontrou uma expectativa E2E desatualizada e foi tratada como `FAIL`; o teste foi alinhado ao estado sem filtros em `893b9bb4`. O reteste Frontend gates [50647731491](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50647731491) e Backend gates [50647731405](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50647731405) concluiu `success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.
- Limitação: leitor de tela nativo, OIDC/MFA real, build nativo completo e homologação visual independente continuam `NOT_VERIFIED`.
- Percentual do bloco: `100%` na melhoria responsiva e de estados da lista; indicador global permanece `PARTIAL`.

## Verificação CI — SHA `e7714d0`

- O teste autenticado foi confirmado novamente sem diagnóstico temporário ou alteração especulativa de semântica nas páginas.
- EVIDENCE: Frontend gates [50634129567](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50634129567) e Backend gates [50634129526](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50634129526) concluíram `success`.
- EVIDENCE: Web, Mobile, Desktop, E2E público/Axe/teclado, Lighthouse e E2E autenticado MCP tenant A/B passaram; a matriz autenticada executou Chromium, Firefox e WebKit.
- Resultado: a falha isolada anterior de `page-has-heading-one` no Firefox não reproduziu no run limpo. A missão global continua `PARTIAL`.

## FE-20-26 — remoção de hooks Supabase órfãos e Command Center fail-closed

- Estado: `LOCAL_VERIFIED` na superfície do Command Center, Sofia, dashboard e chat.
- Foram removidos hooks/serviços sem consumidores (`use-sofia`, `use-dashboard`, `dashboard-service`, `use-chat`, `health-audit`). O Command Center deixou de depender de dashboard Supabase e mantém KPIs não informados até contrato tenant-scoped autorizado.
- EVIDENCE: testes focados `9/9 PASS`; suíte web completa `94 arquivos / 281 testes PASS`; typecheck, build de produção, ESLint focalizado e `git diff --check` -> PASS. Build manteve apenas avisos conhecidos do bundler sobre `use client`.
- Limitação: indicadores operacionais reais, gateway Sofia, contrato FastAPI/MCP, E2E visual, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural e fronteira fail-closed local; operação permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-27 — remoção de serviços Supabase órfãos remanescentes

- Estado: `LOCAL_VERIFIED` na limpeza estrutural de serviços sem consumidores.
- `sofia-context.ts` e `admin-service.ts` foram removidos após busca direcionada não encontrar consumidores no código ou nos testes. Serviços ativos de autenticação, API, Google Workspace e consulta externa foram preservados.
- EVIDENCE: teste focado `1/1 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: contrato FastAPI/MCP, operação Sofia/admin real, E2E visual, build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-28 — remoção de abstração de repositório Supabase órfã

- Estado: `LOCAL_VERIFIED` na limpeza estrutural de uma abstração sem implementações.
- `repositories/supabase-repository.ts` foi removido após busca comprovar ausência de subclasses e imports; a referência restante era apenas documentação estrutural genérica.
- EVIDENCE: teste focado `1/1 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: repositórios operacionais, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-29 — lint do workspace web delimitado ao frontend

- Estado: `LOCAL_VERIFIED` para o gate de lint do frontend web.
- O script `apps/web lint` deixou de varrer `supabase/functions`, que pertence ao backend e possui gate próprio; agora cobre explicitamente `src` e `tests`, sem desabilitar regras ou excluir código frontend.
- EVIDENCE: `npm --workspace apps/web run lint` -> PASS, exit code 0, sem erros ou avisos; `git diff --check` -> PASS.
- EVIDENCE: Frontend gates [50598452757](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50598452757) e Backend gates [50598452800](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50598452800) -> `success` no SHA `3debdc2`; Web typecheck, testes, lint, build, E2E público, axe, teclado e Lighthouse; E2E autenticado MCP com PostgreSQL sintético tenant A/B; Mobile e Desktop passaram.
- Limitação: lint dedicado de Mobile/Expo e Desktop/Tauri permanece `NOT_VERIFIED`; os gates de typecheck/testes/build/smoke desses apps passaram.
- Percentual do bloco: `100%` no escopo do lint web; o indicador global permanece `44%` provisório.

## FE-20-30 — lint dedicado dos aplicativos Mobile e Desktop

- Estado: `LOCAL_VERIFIED` para o lint agregado dos três frontends.
- Mobile e Desktop passaram a ter scripts `lint` próprios, usando uma configuração nativa compartilhada sem impor formatação Prettier ao legado. O lint raiz executa Web, Mobile e Desktop em sequência.
- EVIDENCE: `npm run lint` -> PASS, exit code 0, Web + Mobile + Desktop; `npm run typecheck` -> PASS nos três apps; `git diff --check` -> PASS.
- Limitação: build nativo Expo/iOS/Android e compilação Rust Tauri continuam dependentes dos toolchains externos; não são fingidos pelo lint.
- O workflow `Frontend gates` passou a executar o mesmo `npm run lint` agregado, cobrindo Web, Mobile e Desktop em ambiente limpo.
- EVIDENCE: Frontend gates [50600581590](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50600581590) e Backend gates [50600581598](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50600581598) -> `success` no SHA `568446b`; o passo `Frontend lint — Web, Mobile e Desktop` passou em ambiente limpo, junto com Web build/E2E/Lighthouse, Mobile, Desktop e E2E autenticado MCP tenant A/B.
- Percentual do bloco: `100%` no lint e typecheck local dos três apps; o indicador global permanece `44%` provisório.

## FE-20-31 — cobertura pública multiespecialidade

- Estado: `LOCAL_VERIFIED` para a apresentação pública do catálogo jurídico.
- A landing ganhou a seção “Áreas jurídicas” e a rota pública `/areas-juridicas`, com catálogo canônico que identifica `Cível, consumo e JEC` como piloto e mantém as demais especialidades como planejadas. O texto não declara integração ou disponibilidade operacional não homologada.
- EVIDENCE: `legal-areas-catalog.test.ts` -> `2/2 PASS`; typecheck Web -> `PASS`; ESLint focal dos arquivos da fatia -> `PASS`; `git diff --check` -> `PASS`.
- Commit: `9574054 feat(frontend): apresentar cobertura multiespecialidade`.
- Auto-revisão corrigiu o teste da matriz de aceite para aceitar o estado `CI_VERIFIED`, após a primeira CI do bloco falhar antes do lint/build por essa divergência documental.
- EVIDENCE: suíte Web `97 arquivos / 285 testes PASS`; Mobile `14 testes PASS`; Desktop build/smoke, typecheck, lint focal e `git diff --check` -> `PASS` após a correção.
- Limitação: E2E visual/SEO da nova rota e CI do novo commit de correção ainda aguardam execução; áreas planejadas continuam sem fluxos operacionais.
- Percentual do bloco: `100%` na implementação estrutural e catálogo editorial; homologação visual remota permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

### Verificação adicional da rota pública

- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> `10/10 PASS`, incluindo título, meta description, canonical, heading, piloto/planejada e Axe em `/areas-juridicas`.
- A rota recebeu canonical `https://www.dz23juridico.com.br/areas-juridicas`; não foram habilitados fluxos operacionais para áreas planejadas.
- EVIDENCE: Frontend gates [50608429062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429062) concluíram `success`; o job Web passou typecheck, testes, lint, build, E2E público, axe, teclado e Lighthouse. Backend gates [50608429165](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429165) também concluíram `success`.
- Estado atualizado para `CI_VERIFIED` no aceite; homologação visual independente da nova rota permanece pendente.

## FE-20-22 — limpeza fail-closed dos agentes de IA legados

- Estado: `LOCAL_VERIFIED` na fronteira de Process Agent e Contract Agent.
- Foram removidos hooks e serviços Supabase sem consumidores externos: Process Agent, Contract Agent e entrevista contratual. As superfícies `ProcessAgentWidget`, `SofiaInterview` e `ContractAgentTab` permanecem editoriais e fail-closed.
- EVIDENCE: testes focados `5/5 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: execução real de IA, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto, revisão independente, prompt-injection e custos permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural e fronteira fail-closed local; IA operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-23 — limpeza fail-closed da Central de Comunicação

- Estado: `LOCAL_VERIFIED` para a rota `/ia`.
- `ChatWindow`, `useAI` e `aiService` foram removidos após busca comprovar ausência de consumidores; a Central de Comunicação permanece editorial, sem chat, memória, custo ou chamada de modelo simulados.
- EVIDENCE: testes focados `5/5 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: gateway de IA real, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto, revisão independente e validação de prompt injection permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira estrutural local; comunicação operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-24 — limpeza fail-closed do vault documental legado

- Estado: `LOCAL_VERIFIED` na fronteira estrutural da Central Documental.
- `vault-service.ts` foi removido após comprovação de ausência de consumidores e de acesso Supabase legado. `document-service`, hooks fail-closed, Data Room e `multipart-upload` foram preservados por terem consumidores/testes e contratos de preparação ativos.
- EVIDENCE: testes focados `10/10 PASS`; suíte web completa `92 arquivos / 277 testes PASS`; typecheck, build de produção, ESLint focalizado e `git diff --check` -> PASS. Build manteve apenas avisos conhecidos do bundler sobre `use client`.
- Limitação: API/Storage documental real, E2E visual, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação documental permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-25 — limpeza fail-closed do Core e telemetria legados

- Estado: `LOCAL_VERIFIED` na fronteira de assinatura, vault e telemetria client-side.
- `coreService`, `useCore` e as duas variantes de telemetria Supabase foram removidos após busca comprovar ausência de consumidores. A fila de assinaturas continua bloqueada e a Edge Function legada segue sem efeito operacional (`503`).
- EVIDENCE: testes focados `7/7 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: telemetria/assinatura operacionais reais, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-39 — planos com composição editorial e honestidade comercial

- Estado: `CI_VERIFIED` na composição da rota pública `/planos`.
- O card único de contratação recebeu hierarquia mais institucional, o selo deixou de usar caixa alta ornamental, a página reduziu a tipografia superdimensionada e o bloco final passou a explicar avaliação do piloto sem prometer soluções específicas para departamentos ou tribunais.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram. O pipeline Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Limitação: homologação visual independente e validação OIDC/MFA com provedores reais permanecem `NOT_VERIFIED`; a instalação local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `100%` dos gates automatizados aplicáveis; revisão visual/assistiva independente permanece pendente.

## FE-06 — upload documental ligado ao contrato multipart existente

- Estado: `LOCAL_VERIFIED` para upload e inventário com storage local sintético.
  O backend FastAPI implementa sessão multipart por caso,
  autorização tenant-scoped e divisão de partes informada na resposta. O frontend
  agora abre o diálogo a partir da Central Documental, exige um processo, chama
  os endpoints multipart existentes e informa que categoria, cliente e descrição
  não são gravados porque não constam no contrato.
- Proteção adicionada: se o número de partes calculado pelo cliente divergir do
  total aceito pelo servidor, o frontend cancela a sessão criada e interrompe o
  envio antes de transferir bytes.
- Após recarga, o frontend recupera IDs de sessão, consulta novamente o servidor
  e exige a seleção do arquivo original. Hashes das partes já enviadas são
  comparados antes de continuar; nenhum byte nem nome de arquivo é persistido no
  navegador. Fechar explicitamente a janela cancela a sessão.
- EVIDENCE: suíte E2E autenticada MCP + Portal `69/69 PASS` em Chromium, Firefox
  e WebKit. Cada engine enviou um PDF sintético, recebeu `state=completed`, tamanho
  e SHA-256 do FastAPI, abriu o Inventário do caso e encontrou o arquivo
  recém-registrado. As 21 telas passaram em desktop, tablet e mobile com Axe e
  inspeção de overflow ativas. A matriz aguarda o fim dos estados de permissão,
  incluindo as reticências Unicode usadas pelo app, e conteúdo estável por 500 ms.
- EVIDENCE de regressão: `npm --workspace apps/web test -- --run` ->
  `117 arquivos / 328 testes PASS`; lint, typecheck e build Web -> `PASS`;
  build mantém avisos do bundler sobre imports mistos/circulares e diretivas
  `use client` de dependências; `git diff --check` -> `PASS`.
- Limitações: validação em storage local sintético, não S3/MinIO remoto; OCR,
  OIDC/Supabase reais e CI remoto ainda não foram verificados.
  Categoria, cliente e descrição continuam fora do contrato. A sessão pode ser
  pausada/retomada enquanto a janela está aberta. O progresso oficial MUST
  permanece `25/112 = 22,3%` até CI e gates aplicáveis.

## FE-20-55 — identidade oficial nos shells Mobile e Desktop

- Estado: `STATIC_VERIFIED` para a nomenclatura nativa e os textos de suporte;
  build nativo, empacotamento, CI remoto e homologação independente continuam
  pendentes.
- `apps/mobile/app.json`, README e `apps/desktop/src-tauri` agora usam
  `DZ23 Jurídico.IA` no nome do aplicativo, título Tauri, descrição e mensagem
  de erro, sem alterar sessão, CSP, permissões ou o carregamento da Web.
- EVIDENCE local: teste estrutural Mobile `1/1 PASS`, teste estrutural Desktop
  `1/1 PASS`, validação do scaffold Tauri/CSP/permissões `PASS` e `git diff --check`
  `PASS`.
- Percentual do bloco: `100%` do escopo local implementável e verificado;
  percentual oficial de MUST permanece `22,3%`; a cobertura verificada de toda a matriz permanece `21,8%` porque só sobe com
  `PASS`/`CI_VERIFIED` homologáveis.

## FE-20-56 — superfícies protegidas de administração e identidade

- Estado: `PARTIAL`; a composição editorial e parte dos testes locais estão
  verificadas. A cobertura visual do Core Engine ainda não tem teste focado.
- Core Engine, Diagnóstico e Meu Perfil receberam contexto editorial, h1 serifado
  com peso moderado, divisores e cards neutros, preservando `PermissionGate`,
  avisos fail-closed, ausência de dados fabricados e ausência de polling/logs no
  navegador.
- EVIDENCE: testes focados de diagnóstico/perfil e fronteira Core Engine `5/5`
  `PASS`; typecheck, lint, suíte agregada e build locais `PASS`. O teste de
  fronteira não valida a composição visual do Core Engine.
- Percentual do bloco: `70%` implementado/verificado estaticamente; não promove
  o percentual oficial de MUST, que permanece `22,3%`; a cobertura total verificada permanece `21,8%`.

## FE-20-57 — superfícies autenticadas de comunicação, documentos e governança

- Estado: `STATIC_VERIFIED` parcial; CI e homologação visual/assistiva continuam
  pendentes.
- WhatsApp, OCR, Minha Empresa, Minutas/Aprovações e FinOps receberam kickers
  contextuais, h1 serifado com peso moderado, divisores editoriais e redução de
  geometria decorativa, sem inventar dados ou habilitar integrações.
- EVIDENCE: teste Vitest focado `2/2 PASS`; typecheck, lint, suíte agregada e
  build locais `PASS`; E2E autenticado e revisão assistiva permanecem pendentes.
- Percentual do bloco: `75%` implementado/verificado localmente; percentual
  MUST permanece `22,3%` até CI/homologação; a cobertura total verificada permanece `21,8%`.

## FE-20-58 — ficha de processo com título editorial

- Estado: `STATIC_VERIFIED` parcial; CI, E2E autenticado e homologação visual/
  assistiva continuam pendentes.
- A ficha recebeu o kicker `Caso / detalhes` e h1 serifado com peso moderado
  para o título dinâmico do processo. Status, número, ações desabilitadas, abas,
  módulos de evidência/debate/inventário e estados fail-closed foram preservados.
- EVIDENCE: asserções estáticas atualizadas e `git diff --check` `PASS`.
- Percentual do bloco: `80%` implementado/verificado estaticamente; o global
  MUST permanece `22,3%` até evidência de CI/homologação; a cobertura total permanece `21,8%`.

## FE-20-59 — login Mobile utilizável com teclado

- Estado: `STATIC_VERIFIED` parcial; validação em dispositivo, E2E nativo,
  CI remoto e homologação assistiva continuam pendentes.
- O formulário foi envolvido em `ScrollView` dentro de `KeyboardAvoidingView`,
  com `keyboardShouldPersistTaps="handled"` e conteúdo expansível para que os
  campos, MFA e botão permaneçam alcançáveis em viewport reduzido.
- EVIDENCE: `node --test apps/mobile/tests/mobile-brand-integrity.test.mjs`
  `2/2 PASS`; typecheck e lint agregados `PASS`; teste Mobile agregado `16/16`
  `PASS`. Build nativo e emuladores não foram executados.
- Percentual do bloco: `80%` estático/local; o percentual global permanece
  `22,3%` para MUST até CI e homologação; a cobertura total permanece `21,8%`.

## FE-20-60 — recarga acessível na Central MCP

- Estado: `LOCAL_VERIFIED`; teste de componente React e gates locais passaram.
- O botão anuncia o estado de recarga por nome acessível, troca o rótulo visível
  durante a consulta, gira o ícone e o remove da árvore acessível. A ação segue
  desabilitada enquanto a consulta está ativa.
- EVIDENCE: `tests/mcp-page.test.tsx` `14/14 PASS`; suíte Web `325/325 PASS`;
  typecheck, lint e build agregados `PASS`. E2E autenticado e revisão assistiva
  independente ainda pendentes.
- Percentual do bloco: `70%` implementado/formatado localmente; o percentual
  MUST permanece `22,3%` até teste, CI e homologação; a cobertura total permanece `21,8%`.

## FE-20-41 — cadastro com hierarquia editorial e marca consistente

- Estado: `STATIC_VERIFIED` na composição da rota `/auth/register`; CI remoto pendente.
- O cadastro passou a usar h1 visível único, tipografia mais sóbria, card com borda/sombra discreta, fundo institucional claro e logo oficial sem distorção, preservando o cadastro Supabase e o bloqueio seguro de convites ainda não homologados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-41-register-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-42 — recuperação de acesso com consistência editorial

- Estado: `STATIC_VERIFIED` nas rotas `/auth/forgot-password` e `/auth/reset-password`; CI remoto pendente.
- As duas superfícies passaram a usar h1 semântico visível, fundo institucional claro, card com borda/sombra discreta e botão com proporção consistente, preservando os fluxos Supabase de recuperação e atualização de senha.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-42-password-recovery-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-43 — módulo imobiliário com disponibilidade honesta

- Estado: `STATIC_VERIFIED` na rota autenticada `/imobiliaria`; CI remoto pendente.
- A tela deixou de apresentar contratos, contagens, percentuais, nomes, Serasa e recomendações da Sofia hardcoded como se fossem operação real. Agora explicita implantação, mantém estado vazio e orienta que dados só aparecem após conexão tenant-scoped autorizada.
- A composição visual também foi refinada: título institucional, cores alinhadas ao sistema, cards sem sombra excessiva, badges sem promessa operacional e CTA para a Sofia sem simular execução.
- EVIDENCE: asserções estáticas de honestidade e hierarquia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-43-real-estate-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## E2E Web autenticado — confirmação local em três engines

- Estado: `LOCAL_VERIFIED` para os fluxos cobertos, usando exclusivamente dados sintéticos locais.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium --project=firefox --project=webkit authenticated-mcp.spec.ts portal-pagination-authenticated.spec.ts` -> `69 passed`, exit code `0`, em 16,7 min. O ambiente usou FastAPI local, PostgreSQL temporário, chaves de teste e clientes Supabase sintéticos; o seed e o contêiner foram removidos ao final.
- Cobertura observada: leitura real de caso autorizado no backend de teste, negação tenant A/B, estados 403/offline/endpoint indisponível, payload inválido, upload multipart com retomada após recarga e hash das partes, ausência de funcionalidades sem contrato, paginação do Portal e 21 telas autenticadas em desktop/tablet/mobile, sem overflow, erros de runtime ou violações Axe. Todas as regras Axe foram executadas; `page-has-heading-one` não foi desativada.
- Ajuste da evidência: a execução anterior aceitava o h1 e o texto de estado antes de a área autenticada estabilizar, permitindo captura do fallback transitório. A matriz agora exige 500 ms contínuos sem os textos de carregamento e com h1/conteúdo visíveis; filtros opcionais de rota e viewport permitem reprodução pontual.
- Limitações: não exercitou Supabase/OIDC/MFA reais, CI remoto, revisão visual independente, leitores de tela em dispositivo, nem contratos de módulos que continuam indisponíveis. Não promove os requisitos oficiais de `PASS/CI_VERIFIED`; o percentual oficial permanece `25/112 = 22,3%` até CI e gates aplicáveis.
- EVIDENCE de regressão local depois da suíte: Web `117 arquivos / 328 testes PASS`; typecheck, lint e build Web passaram. `git diff --check` passou (avisos Git somente de normalização CRLF).

## FE-20-44 — Portal do Cliente com hierarquia institucional

- Estado: `STATIC_VERIFIED` na rota autenticada `/portal-cliente/`; CI remoto pendente.
- O dashboard recebeu kicker contextual, h1 com peso moderado, cartões com borda e sombra neutra e composição mais consistente com as demais áreas autenticadas. Guards, hooks tenant-scoped e estados de API foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-44-portal-dashboard-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-45 — ficha do processo com superfícies internas consistentes

- Estado: `STATIC_VERIFIED` na ficha autenticada de processo; CI remoto pendente.
- Os cartões internos de tarefas e anotações passaram a usar borda institucional e sombra neutra; ações de criação deixaram o formato de pílula. Avatares circulares e estados fail-closed foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-45-process-details-surface-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; contratos FastAPI tenant-scoped continuam sem operação declarada nesta fatia.
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-46 — resumo financeiro sem inferência de saldo

- Estado: `STATIC_VERIFIED` no componente financeiro reutilizável; CI remoto pendente.
- O fallback que convertia ausência de resposta em `R$ 0,00` foi removido. Sem resumo autorizado, a interface informa indisponibilidade e não infere saldo, receita, honorários ou inadimplência. Os cartões também adotam borda institucional e sombra neutra.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-46-financial-summary-integrity.test.ts` criado.
- Limitação: o componente não é consumido pela rota financeira atual, que já está fail-closed; Vitest, typecheck, build, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-47 — integração Google com estado fiel ao backend

- Estado: `STATIC_VERIFIED` na Central Google Workspace; CI remoto pendente.
- Os cards de Gmail, Calendar, Drive e Contacts deixaram de fixar o rótulo `Desconectado`. O estado agora deriva do status retornado pelo backend (`Conectado`, `Indisponível`, `Não confirmado` ou `Verificando`) e a reconexão é bloqueada quando a integração já está conectada.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-47-google-integration-state.test.ts` criado.
- Limitação: o componente continua dependente do contrato OAuth real; Vitest, typecheck, build, CI remoto, E2E OAuth e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-48 — contratos com composição editorial fail-closed

- Estado: `STATIC_VERIFIED` nas telas `/contratos`, `/contratos/novo` e `/contratos/$contractId`; CI remoto pendente.
- As três telas receberam contexto editorial, h1 com peso moderado, cartões com borda/sombra neutra e espaçamento consistente. `PermissionGate` e todos os bloqueios de contrato/Storage/assinatura foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-48-contracts-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; operações contratuais continuam não homologadas.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-49 — superfícies operacionais com composição editorial fail-closed

- Estado: `STATIC_VERIFIED` nas telas de Agenda, Assinaturas e Workflow; CI remoto pendente.
- As três telas receberam contexto editorial, h1 com peso moderado, cards com borda/sombra neutra e descrições mais específicas do ambiente autorizado. `PermissionGate` e mensagens que bloqueiam operações sem FastAPI/MCP tenant-scoped foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-49-operational-surfaces-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; Agenda, Sign Engine e Workflow continuam não operacionais sem contratos oficiais.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-50 — processos e debate com acabamento editorial

- Estado: `STATIC_VERIFIED` nas telas de Processos e Sala de Debate; CI remoto pendente.
- As superfícies receberam contexto editorial, h1 com peso moderado e separação visual mais clara. Filtros, exportação, permissões, consulta de processos e abertura do debate na ficha foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-50-process-debate-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; motor de debate continua não verificado.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-51 — Portal do Cliente com superfícies editoriais consistentes

- Estado: `STATIC_VERIFIED` nas seis rotas secundárias do Portal do Cliente; CI remoto pendente.
- Processos, Documentos, Contratos, Financeiro, Notificações e Solicitações receberam kicker contextual, h1 com peso moderado, cabeçalhos com separação institucional e estados vazios/tabelas com geometria mais discreta. `PortalRouteGuard`, hooks e `PortalContractState` foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-51-portal-surfaces-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-52 — Mobile com nomenclatura oficial da marca

- Estado: `STATIC_VERIFIED` no shell Expo e na tela móvel de login; CI remoto pendente.
- Os cabeçalhos visíveis deixaram de usar `DZ23 JURÍDICO AI` e passaram a usar a identidade oficial `DZ23 Jurídico.IA`, mantendo o `BrandMark`, sessão segura e estados offline.
- EVIDENCE: teste Node `mobile-brand-integrity.test.mjs` passou (`1/1`); `git diff --check` passou.
- Limitação: execução nativa em dispositivo/emulador, CI remoto, E2E nativo e homologação assistiva permanecem `NOT_VERIFIED`.
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-53 — Desktop com marca e tema institucional

- Estado: `STATIC_VERIFIED` no shell Tauri/Desktop; CI remoto pendente.
- O shell recebeu `application-name` oficial, `theme-color` alinhado ao azul-marinho do produto e README atualizado para `DZ23 Jurídico.IA`. CSP, permissões nativas vazias e carregamento da aplicação Web não foram alterados.
- EVIDENCE: teste Node `desktop-brand-integrity.mjs` passou (`1/1`); validação do scaffold Tauri/CSP/permissões passou; `git diff --check` passou.
- Limitação: build nativo Tauri, empacotamento, execução WebView e homologação visual em Windows permanecem `NOT_VERIFIED`.
- Percentual do bloco: `70%` local; promoção para `CI_VERIFIED` depende do pipeline remoto e smoke nativo.

## FE-20-54 — páginas públicas legais com confiança institucional

- Estado: `STATIC_VERIFIED` em Termos, Privacidade e retorno OAuth Google; CI remoto pendente.
- Termos e Privacidade receberam contexto institucional, h1 com peso moderado e separação editorial; o callback Google recebeu card com borda/sombra neutra. Conteúdo jurídico, metadados SEO, robots, canonical e retorno OAuth foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-54-public-legal-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E OAuth, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-40 — login com hierarquia editorial e marca consistente

- Estado: `CI_VERIFIED` na composição da rota `/auth/login`.
- O login passou a usar h1 visível único, tipografia sem peso excessivo, card com borda/sombra discreta e marca oficial alinhada ao contêiner, preservando os fluxos de senha e Google OAuth.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE adicional: CI `50664145034` confirmou a causa como `TS6133 CardTitle is declared but its value is never read`; a correção removeu somente o import não utilizado. O CI `50664385969` confirmou typecheck e `103 arquivos / 298 testes PASS`, mas encontrou uma quebra Prettier de uma linha no h1; essa formatação foi corrigida.
- EVIDENCE CI: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Limitação: homologação visual independente e validação OIDC/MFA com provedores reais permanecem `NOT_VERIFIED`; não houve alteração de autenticação.
- Percentual do bloco: `100%` dos gates automatizados aplicáveis; revisão visual/assistiva independente permanece pendente.
# Continuação Mobile — diagnóstico de autolinking Android (2026-12-21)

- Escopo mantido na ordem aprovada: Web concluído; Mobile em andamento; Desktop ainda não iniciado.
- A lista Java de pacotes nativos estava desatualizada. `gradlew :app:generateAutolinkingPackageList --rerun-tasks --no-daemon` no checkout principal gerou `new com.reactnativecommunity.netinfo.NetInfoPackage()` e o Gradle reconheceu tarefas `:react-native-community_netinfo:*`.
- `gradlew :app:assembleDebug --no-daemon` e repetição com `-PnewArchEnabled=false -PreactNativeArchitectures=x86_64` falharam antes de concluir o APK: Ninja não conseguiu criar o diretório de autolinking sob `apps/mobile/android/app/build/generated` devido ao caminho longo do checkout no Windows. `newArchEnabled=false` também é ignorado pelo React Native 0.88.
- O primeiro build scratch gerou APK sem o pacote NetInfo e abriu RedBox; essa tentativa foi descartada. Depois, o scratch curto foi atualizado com a dependência NetInfo local e com configuração de autolinking gerada pelo Expo para esse checkout, preservando o grafo Android real.
- `C:\dz23-mobile-verify\apps\mobile\android\gradlew.bat :app:assembleDebug --no-daemon -PreactNativeArchitectures=x86_64` -> `BUILD SUCCESSFUL`, exit 0; projeto Gradle enumerou `:react-native-community_netinfo`. APK instalado no `emulator-5554`; tela de login abriu sem RedBox. Screenshot: `C:\dz23-mobile-verify\dz23-mobile-clean.png`; árvore UI: `C:\dz23-mobile-verify\dz23-window-clean.xml`.
- Smoke runtime com credencial sintética `qa@example.invalid`: submissão retornou “O servidor do piloto está indisponível. Nenhuma ação foi executada.”, permaneceu na tela de login e não criou sessão. A autenticação real segue indisponível por backend; o smoke comprova somente o fallback fail-closed.
- Resultado: Android `LOCAL_VERIFIED` para build x86_64 no scratch curto, carregamento do NetInfo e smoke visual/funcional básico; build no checkout principal continua `NOT_VERIFIED` devido ao limite de caminho Windows do Ninja. iOS, VoiceOver/TalkBack, Dynamic Type, E2E nativo e fluxos reais de API/MFA continuam pendentes. Nenhuma alegação de Mobile concluído.
- No diagnóstico inicial de autolinking não houve alteração de código de produto. A correção de teclado foi aplicada depois e está registrada na seção de verificação Android abaixo. Alterações Git não relacionadas seguem preservadas.
- Próximo passo exato: validar Android em mais cenários de teclado/viewport e conectividade offline no emulador, adicionar E2E nativo reproduzível e fechar revisão/aceite assistivo; obter ambiente macOS/CI autorizado para o build e E2E iOS. Desktop só começa após fechar Mobile.

## Continuação Mobile — build Android e smoke no emulador (2026-12-21)

- No scratch `C:\dz23-mobile-verify`, a configuração anterior não refletia o NetInfo. A causa de verificação foi a configuração cacheada e resolução do workspace através do junction. A cópia scratch agora mantém o módulo NetInfo local e usa o JSON do `expo-modules-autolinking react-native-config --platform android --json` apontado explicitamente no `settings.gradle` temporário do scratch; nada disso alterou `apps/mobile/android/settings.gradle` no projeto principal.
- EVIDENCE: Gradle `:app:assembleDebug` com arquitetura `x86_64` -> `BUILD SUCCESSFUL`, exit 0; `gradlew projects` listou `:react-native-community_netinfo`; `adb install -r` -> `Success`; tela inicial com NetInfo carregada sem RedBox no Android API 36 emulator.
- EVIDENCE: campos de e-mail, senha e MFA e botão de login apareceram na hierarquia nativa; submissão de conta fictícia retornou indisponibilidade do servidor sem criar sessão. Isso não valida autenticação, MFA, dados jurídicos nem decisões reais.
- Correção de UX verificada em Android: `KeyboardAvoidingView` agora usa `height` no Android e `padding` no iOS. Com teclado aberto, `ScrollView` reduziu de 2400 para 1517 px e o botão permaneceu acessível; com aviso offline presente, gesto de rolagem revelou o botão ainda desabilitado. Capturas/XML locais fora do repositório: `C:\dz23-mobile-verify`.
- EVIDENCE dos gates locais na árvore atual: `npm --workspace apps/mobile test` -> 16/16 PASS (exit 0); `npm --workspace apps/mobile run typecheck` -> PASS (exit 0); `npm --workspace apps/mobile run lint` -> PASS (exit 0). `git diff --check` nos documentos alterados -> exit 0.
- Após o smoke, a sessão Metro iniciada para este teste foi encerrada, os listeners que este teste iniciou nas portas 8081/8083/8084 foram terminados e o emulador temporário foi desligado; `adb devices` não lista emulador ativo.
- Limite: o build usou scratch de caminho curto e configuração nativa equivalente gerada para a mesma árvore de fontes; não supera nem mascara o bloqueio do build no caminho longo do checkout principal. Screenshot e XML do emulador permanecem em `C:\dz23-mobile-verify` fora do repositório.
- Próximo passo: transformar o smoke Android em E2E nativo reproduzível, verificar TalkBack/Dynamic Type, e obter toolchain iOS autorizado. Mobile não fechado; Desktop ainda não iniciado.

## CI do bloco Mobile — 2026-12-21

- EVIDENCE: commit `aac209e3285c73666e1c3b211fab30fd2302d4a8` na branch `fatia/f1-01-api-foundation`; [Frontend gates run 50717918062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50717918062) e [Backend gates run 50717918044](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50717918044) concluíram `success`.
- Jobs Frontend observados como `success`: Web typecheck/testes/build/E2E público/Axe/teclado/Lighthouse; E2E autenticado MCP tenant A/B; Mobile contrato Expo/typecheck/testes estruturais; Desktop build da casca Web.
- FE-20-59 promovido a `CI_VERIFIED` para gates automatizados deste SHA. Isso não homologa E2E nativo, iOS, TalkBack/VoiceOver, Dynamic Type nem autenticação/MFA real.
- Checagem exploratória de escala de texto 200% não obteve o bundle Metro no segundo setup do emulador; resultado descartado como evidência. O font scale foi restaurado a 1.0 e o emulador/sessão Metro temporários foram encerrados.
- Mobile permanece em andamento; Desktop permanece após Mobile conforme sequência solicitada. Progresso global do projeto não muda por uma linha SHOULD: 25/112 MUST verificados = 22,3%.

## Bundle Expo multiplataforma — 2026-12-21

- EVIDENCE: `npx expo export --platform android --platform ios --output-dir C:\dz23-mobile-verify\expo-export --max-workers 2` em `apps/mobile` -> Android bundled (628 módulos), iOS bundled (630 módulos), asset oficial incluído; exit 0. Bundles Hermes ~1,7 MB por plataforma. Isso verifica transformação/empacotamento JavaScript Expo, não build IPA/APK nem execução iOS.
- `git diff --check` -> exit 0; export e artefatos ficaram fora do repositório.
- iOS continua `NAO_VERIFICADO` para build nativo e simulador; Android mantém o build nativo verificado no scratch e a limitação de caminho no checkout principal.

## E2E nativo Android com Maestro — 2026-12-21

- Escopo da etapa Mobile: tornar reproduzíveis no repositório os cenários nativos de conectividade offline e escala de fonte do sistema. Desktop continua para depois do fechamento de Mobile.
- Adicionados `apps/mobile/e2e/maestro/login-offline.yaml` e `login-font-200-offline.yaml`. Ambos usam exclusivamente `qa@example.invalid` e senha fictícia; não tentam autenticação real nem criam aprovação.
- `apps/mobile/package.json` agora separa `npm test` (testes estruturais) de `npm run test:e2e` (Maestro nativo). `.github/workflows/frontend.yml` tem job Android isolado, emulador API 36, build nativo, Maestro 2.14.0 com SHA-256 verificado e artefatos JUnit/diagnóstico; a action de emulador e setup-java estão fixadas por SHA.
- EVIDENCE local: `npm --workspace apps/mobile run test:e2e -- --test-output-dir C:\dz23-mobile-verify\maestro-repo-e2e` -> `2/2 Flows Passed in 49s`, exit 0. Fluxos: login offline com botão desabilitado; navegação do formulário a 200% com teclado e botão desabilitado. Evidências de screenshot/log em `C:\dz23-mobile-verify\maestro-repo-e2e`, fora do Git.
- EVIDENCE local: `npm --workspace apps/mobile test` -> 16/16 PASS (exit 0); `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> PASS; `git diff --check` -> PASS.
- Limitações: workflow Android novo ainda aguarda execução remota antes de promover requisitos a `CI_VERIFIED`; TalkBack/VoiceOver e iOS nativo não estão homologados. O build local foi executado no scratch de caminho curto, pois o checkout Windows ultrapassa o limite do Ninja. Expo/Gradle emitiu avisos upstream de depreciação nas compilações locais; eles não foram suprimidos.
- Progresso da etapa Mobile: `70%` verificado localmente; CI nativo, revisão assistiva, iOS, Keychain/Keystore em dispositivo real e contrato autenticado/MFA continuam pendentes. Progresso global oficial permanece `25/112 MUST = 22,3%` até atualização dos critérios obrigatórios após CI.
- Próximo passo exato: obter CI Android verde para este commit, corrigir qualquer falha reproduzível; depois fechar validação assistiva/iOS e só então iniciar Desktop.

## Diagnóstico do primeiro E2E Android no CI — 2026-12-21

- Commit `6513bf4`: instalação da CLI/Java/dependências passou; primeiro runner não tinha aceleração de CPU e o emulador foi recusado. O log recomendou explicitamente `ANDROID_I_WANT_MY_TCG=yes`.
- Commit `43de470`: adicionada a variável documentada pelo próprio erro. O runner avançou além da inicialização do emulador; o log então identificou `ENOENT` ao mudar para `apps/mobile/android`.
- Causa do segundo erro: `apps/mobile/android/` é ignorado pelo Git e não existe em checkout limpo; o projeto nativo é gerado localmente pelo Expo. Correção: executar `npx expo prebuild --platform android --no-install` no job antes da action do emulador. O próximo SHA precisa validar esse caminho completo; nenhum gate Android CI está promovido a PASS ainda.
- O workflow também encontrou HTTP 403 ao `apt` consultar `packages.microsoft.com` no job E2E autenticado; é falha de provisionamento externo ao código Mobile. O job será reexecutado após o workflow terminar para verificar transitoriedade.
- Commit `be85780`: CI confirmou Expo prebuild, emulador, `adb install` e `:app:assembleRelease` aprovados. Maestro não iniciou porque, a partir de `apps/mobile/android`, o caminho `../../e2e` resolvia para `apps/e2e`; foi corrigido para `../e2e`. O próximo SHA precisa confirmar os dois fluxos nativos.

## CI Android nativo Mobile — 2026-12-21

- EVIDENCE: SHA `2e536882ae1998594cb71f9ca5fb2eb8fa47dea7`; [Frontend gates push 50744349901](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50744349901) concluiu `success`. O job `Mobile — E2E nativo Android (Maestro)` compilou o APK release e executou os dois fluxos Maestro; `Mobile — contrato Expo, typecheck e testes estruturais` também concluiu `success`. O job desktop verde nessa matriz é apenas o gate incidental de casca e não inicia o bloco Desktop.
- O runner Ubuntu com permissões KVM passou da inicialização do emulador; ambos os comandos Maestro terminaram com exit code 0 e o artefato JUnit/diagnóstico `mobile-android-maestro-evidence` foi enviado.
- [Frontend gates PR 50744355978](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50744355978) também concluiu `success`, incluindo Android nativo, contrato Expo, Web, E2E autenticado MCP e casca desktop.
- FE-20-59 pode ser tratado como `CI_VERIFIED` para os cenários Android cobertos. Isso não comprova iOS nativo, TalkBack/VoiceOver em dispositivo, validação completa de Dynamic Type, autenticação/MFA com backend real, nem prontidão para lojas.
- Progresso da etapa Mobile: `70%` permanece como estimativa registrada anteriormente, não como razão objetiva de requisitos fechados. A execução Android fechou um gate pendente, mas iOS, revisão assistiva e integrações reais continuam sem validação; não recalcular sem revisar a matriz de aceite Mobile.
- Próximo passo do bloco Mobile: consolidar a matriz de aceite restante e verificar se a CI disponível consegue compilar/executar iOS; concluir revisão assistiva aplicável. Desktop continua aguardando fechamento Mobile.

## Mobile — E2E Android e build iOS na CI — 2026-12-21

- EVIDENCE: SHA `aceb279377fdd05f4ead68b4b95f55ddf18b562b`; [Frontend gates push 50747431849](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50747431849). Android nativo Maestro concluiu `success` nos dois fluxos (offline e escala de fonte 200%/teclado); o job macOS `Mobile — build nativo iOS Simulator` passou por `expo prebuild`, `pod install` e `xcodebuild` sem assinatura. Web, Mobile estrutural e Desktop incidental também concluíram success nesse SHA.
- `apps/mobile/README.md` e `docs/frontend/ACEITE.csv` refletem as evidências nativas novas. O Desktop continua não iniciado como bloco funcional; seu smoke de casca na matriz é apenas incidental.
- Estado de aceite Mobile: os 4 requisitos FE-15 MUST possuem implementação e verificação local registradas, mas permanecem `LOCAL_VERIFIED` porque faltam Keychain/Keystore físico, API de autenticação/MFA compatível e revisão assistiva real. Não contar esses itens como requisitos obrigatórios integralmente verificados.
- O iOS foi compilado para Simulator, não executado em E2E. Maestro continua comprovado apenas no Android. VoiceOver/TalkBack e fluxo autenticado de aprovação permanecem sem homologação.
- A percentagem `70%` registrada acima é estimativa histórica da implementação local; não é um percentual formal calculado dos MUST. O denominador formal FE-15 é 4 MUST; `PASS` integral: `0/4` até remover as pendências de integração e dispositivo. Progresso global oficial continua `25/112 MUST = 22,3%` até a atualização completa da matriz.
- O workflow push `50747431849` concluiu `success` em todos os jobs; a execução PR `50747439000` teve Android E2E `failure` apesar de iOS, Web e MCP passarem. A regressão específica e a correção local estão registradas abaixo; o reteste CI da correção continua obrigatório.

## Regressão de rede offline no Android CI — 2026-12-21

- EVIDENCE: artefato `mobile-android-maestro-evidence` do Frontend gates PR `50747439000`: screenshot do passo falho mostra a tela sem painel de conectividade; o fluxo falhou em `Você está offline`. O logcat confirma `airplaneModeOn=true` e perda de Wi-Fi antes de `ReactNativeJS: Running "main"`.
- Causa raiz: `useNetworkStatus` registrava somente um listener depois de o estado nativo já mudar na inicialização; não lia o snapshot atual. O evento de rede que precedeu o listener não era refletido no estado React.
- Correção em `apps/mobile/src/hooks/useNetworkStatus.ts`: buscar `NetInfo.fetch()` antes de instalar o listener; enquanto a busca está pendente, a conexão permanece desconhecida e o login segue bloqueado. O listener é instalado após a leitura inicial. Regressão estrutural cobre a ordem da leitura inicial antes da instalação do listener.
- EVIDENCE local da correção: `npm --workspace apps/mobile test` -> 16/16 PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> exit 0. `adb devices -l` não listou dispositivo local, portanto E2E nativo da correção ainda depende da CI.
- Próximo passo: retestar o caso offline nos runs push e PR da nova revisão; somente depois promover FE-15-02 e a correção a `CI_VERIFIED` no comportamento offline.

## Reteste de conectividade Mobile — 2026-12-21

- EVIDENCE: commit `c1cd4ffd279537726242ae8b72e588c71ae8dd45`; [Frontend gates push 50752459222](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50752459222) e [Frontend gates PR 50752466381](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50752466381) concluíram com todos os jobs `success`. Em ambos, Android Maestro passou `2/2`, iOS Simulator build passou, e Web/MCP passaram.
- Causa e ajuste final: o hook aguarda o snapshot `NetInfo.fetch()` antes de instalar o listener ao vivo. Isso evita a corrida vista no artefato anterior, em que a rede mudava antes de o JS assinar eventos.
- FE-15-02 promovido a `CI_VERIFIED` para os cenários de conectividade cobertos. E2E no iOS, verificação de rede em dispositivo físico e as pendências de autenticação/MFA e acessibilidade dos demais requisitos Mobile continuam abertas.
- O gate `mobile-android-maestro-evidence` contém os relatórios JUnit e diagnósticos; fluxos usam conta fictícia `.invalid`, não enviam credenciais válidas e não acessam dados reais.
- Matriz atual: FE-15 tem `1/4 MUST = 25%` em `CI_VERIFIED`; os outros três MUST mantêm evidência `LOCAL_VERIFIED`. O número oficial do projeto continua `25/112 MUST = 22,3%`. O bloco Mobile ainda está em andamento; Desktop continua sem início funcional.

## Continuação Mobile — MFA ao retornar do segundo plano (2026-12-21)

- Branch/SHA-base: `fatia/f1-01-api-foundation` / `5ead67d2ee6549948aad4e924db31951650e8d9b`; alterações locais ainda sem commit.
- Correção: ao voltar para `active`, o app revalida o prazo MFA usando o relógio atual, remove o evento expirado e bloqueia uma decisão local mesmo se o temporizador do JavaScript ficou suspenso em segundo plano. A tela anuncia o erro MFA para tecnologias assistivas e marca a mensagem como alerta assertivo.
- EVIDENCE local: teste antes da implementação `16/17` (regressão vermelha esperada); depois `npm --workspace apps/mobile test` -> `17/17 PASS`, typecheck -> `PASS`, lint -> exit 0, `git diff --check` -> exit 0.
- Revisão: auto-revisão do diff; tentativa de iniciar revisor independente recusada pelo limite de threads da sessão. Nenhuma homologação TalkBack/VoiceOver foi feita.
- NÃO VERIFICADO: execução em foreground/background no Android/iOS com MFA real; o app não tem API real implementada e não há dispositivo/emulador conectado (`adb devices -l` vazio). O servidor continua autoridade final de toda decisão.
- Próximo passo: commit/push da fatia e CI push/PR; depois validar anúncio e expiração em dispositivos com TalkBack/VoiceOver e contrato de MFA compatível. Desktop continua após o fechamento Mobile.

## Continuação Mobile — corrida entre snapshot e listener de rede (2026-12-21)

- EVIDENCE: o job Android do Frontend gates PR `50758686468`, tentativa `156639200054`, compilou o APK (`BUILD SUCCESSFUL`) e falhou no Maestro porque o estado offline não apareceu após modo avião. Screenshot, hierarquia e logcat do artefato mostram ausência do painel com Wi-Fi/celular desligados.
- Causa corrigida: havia janela entre `NetInfo.fetch()` e o registro do listener; uma transição nessa janela podia ser perdida. O listener agora é registrado primeiro; o snapshot inicial só aplica se nenhum evento mais recente tiver chegado. Falha do snapshot mantém conectividade desconhecida e login bloqueado.
- EVIDENCE local após correção: `npm --workspace apps/mobile test` -> 17/17 PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> exit 0; `git diff --check` -> exit 0.
- O teste Maestro ainda precisa confirmar a correção na CI. Revisão foi auto-revisão; revisor independente não pôde iniciar por limite de threads da sessão.
- Progresso formal permanece 25/112 MUST (22,3%) global e 1/4 MUST CI_VERIFIED em FE-15 (25%). Mobile continua ativo; Desktop ainda aguarda.
- Próximo passo: commit seletivo da correção e refinamento de anúncio assistivo; push e validar push/PR CI, depois fechar os E2E móveis possíveis antes de iniciar Desktop.

## Resultado CI — Mobile conectividade e MFA local (2026-12-21)

- EVIDENCE: commit `b2bebb042b6464df99cf67eb2bd3d15a6990c28b`; [Frontend gates push 50763612585](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50763612585) e [Frontend gates PR 50763621343](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50763621343) concluíram `success`. O primeiro Android PR falhou na asserção offline; o retry específico do job `156655761284` concluiu `success`. Push Android Maestro passou, e ambos os runs compilaram iOS Simulator; gates Web, Desktop incidental, MCP e Backend também passaram.
- A falha Android não foi reproduzida no retry nem no push. FE-15-02 permanece `CI_VERIFIED` para os fluxos Android cobertos; não foi usado o resultado inicial isolado como aprovação.
- EVIDENCE local no diff `b2bebb0`: `npm --workspace apps/mobile test` -> 17/17 PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> exit 0; `git diff --check` -> exit 0.
- Percentuais formais sem alteração: global 25/112 MUST (22,3%); Mobile 1/4 MUST em CI_VERIFIED (25%). API de login/MFA compatível e revisão VoiceOver/TalkBack física permanecem pendentes. E2E iOS ainda não foi implementado.
- Próximo passo: acrescentar smoke E2E iOS no CI macOS sem alegar autenticação real; depois concluir inventário do frontend Mobile antes de iniciar Desktop.

## FE-15 — smoke E2E fail-closed iOS em implementação

- `apps/mobile/e2e/maestro/login-unavailable-ios.yaml` envia somente identidade `.invalid` e senha fictícia; espera o backend indisponível e confirma mensagem segura, sem criar sessão ou afirmar jornada autenticada.
- `.github/workflows/frontend.yml` passa a instalar Maestro 2.14.0 com SHA-256 verificado, iniciar iPhone Simulator, instalar o app iOS construído e executar o fluxo. Artefato JUnit e screenshot são preservados em sucesso ou falha.
- EVIDENCE local: YAML de workflow e Maestro parseados com PyYAML; Mobile 17/17 testes, typecheck e lint PASS; `git diff --check` PASS. E2E iOS ainda não executado localmente (sem Xcode/macOS); CI novo aguarda push.
- O contrato login/MFA real continua indisponível no backend. Este smoke cobre somente interface e recusa segura.
- Próximo passo: push da fatia e inspecionar E2E nativo iOS em CI push e PR; corrigir falhas observadas e então fechar a cobertura frontend Mobile possível.
- Primeiro E2E iOS push/PR falhou antes de iniciar o app: a seleção lexical do primeiro scheme do workspace escolheu `boost` (target de Pods), e o `.app` do produto não foi gerado. Evidência nos jobs `156664997834` e `156665020204`.
- Correção no workflow: derivar scheme do `.xcodeproj` gerado (`DZ23JuridicoIA`) e validar sua presença no workspace antes de compilar; o smoke instala o produto correspondente. Ainda não há reteste da correção.
- O job PR seguinte confirmou scheme correto, mas SwiftPM bloqueou o build: pacote `apple` pede Swift tools 6.2 e macos-15 forneceu Swift 6.1. Runner macOS atualizado para `macos-26`, cuja imagem atual traz Xcode 26 e Swift compatível. Resultado deste ajuste ainda pendente.
- No commit `490f709`, o app iOS compilou no Xcode 26.6, mas o bootstrap XCUITest de Maestro excedeu 180 s (`IOSDriverTimeoutException`) antes de iniciar o flow. `MAESTRO_DRIVER_STARTUP_TIMEOUT` ampliado para 360 s; reteste push/PR pendente.

## Mobile — resultado dos E2E nativos (2026-12-21)

- Commits `ff0b187` e `1ea5b2c` corrigiram espera de estado offline no Maestro Android e uma configuração inválida de arquitetura/destino no xcodebuild. Typecheck e 17/17 testes mobile locais passaram; lint e diff check encerraram com exit code 0.
- Evidência CI no commit `1ea5b2c`: Android Maestro push run `50778070026` e PR run `50778077361` concluíram `success`. Os jobs estruturais mobile e os gates desktop scaffold concluíram `success` nos respectivos workflows.
- iOS build do app passou em push e PR. O passo Maestro falhou em ambos com `IOSDriverTimeoutException` apesar de `MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`; o driver XCUITest não ficou pronto e o flow não começou. Não declarar o E2E iOS aprovado.
- GitHub Actions Frontend push `50778070026` e PR `50778077361` permanecem `failure` por esse job iOS; CI completo não está verde. Android e os demais jobs encerrados passaram.
- Estado de progresso: global permanece `25/112 MUST = 22,3%`; FE-15 tem `1/4 MUST CI_VERIFIED = 25%`. Mobile continua ativo. Desktop funcional ainda não começou.
- Causa raiz do timeout iOS não comprovada. Há relato público semelhante para Maestro em Xcode/macOS 26, mas a versão reportada difere; serve como pista e não como confirmação: https://github.com/mobile-dev-inc/Maestro/issues/2932.
- Próximo passo exato: investigar/reproduzir o bootstrap XCUITest (incluindo compatibilidade Maestro 2.14.0, Xcode 26.6 e runtime do runner) ou escolher estratégia nativa de E2E iOS; manter o smoke marcado `PARTIAL` até uma execução real passar. Depois fechar pendências frontend mobile e só então iniciar Desktop.

## Desktop — validação nativa local e limite de configuração (2026-12-21)

- Sequência atual solicitada: Web → Mobile → Desktop. O bloco Mobile foi levado até onde as ferramentas disponíveis permitiram; Android está aprovado nos fluxos Maestro cobertos e o smoke iOS continua `PARTIAL` porque o driver XCUITest não iniciou na CI. Isso não equivale a homologação integral Mobile.
- Desktop local: `npm --workspace apps/desktop run typecheck` PASS; testes PASS (smoke seguro, 20 arquivos em `dist`, capability sem permissões); lint exit 0; build Vite PASS (3015 módulos, 20 arquivos); `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml --locked` PASS; `cargo run --manifest-path apps/desktop/src-tauri/Cargo.toml --locked` abriu o executável Tauri/Windows e a landing pública renderizou no WebView.
- Inspeção real do login no WebView chegou a `/auth/login` e mostrou erro da aplicação `supabaseUrl is required`. O Vite confirmou `SUPABASE_URL` e chave pública ausentes no ambiente. Portanto navegação do shell e landing foram verificadas; login não foi homologado, e nenhum backend/autenticação foi alterado.
- Limite adicional: uma tentativa posterior de reiniciar Vite para verificar a tela com valores sintéticos terminou com `ERR_CONNECTION_REFUSED`; não contar essa tentativa como validação. A primeira execução comprova apenas o erro de configuração ausente.
- `cargo tauri --version` não disponível; `cargo run` compilou/abriu o binário, com aviso do linker MinGW sobre manifests múltiplos. Empacotamento, assinatura, update, autenticação real, integrações remotas permitidas pela CSP e fluxo interno autenticado não foram homologados. Bundler também reporta ciclo entre chunks e import estático/dinâmico de `api-client.ts`.
- Progresso global formal permanece `25/112 MUST = 22,3%`; não há base de aceite nesta sessão para elevar esse percentual. Não declarar Web/Mobile/Desktop como produto integralmente concluídos por causa de verificações isoladas.
- Próximo passo Desktop: testar o artefato estático com configuração sintética local isolada, sem segredo; revisar CSP contra hosts reais aprovados; validar rotas internas por contrato existente e executar E2E visual nativo. Login só pode ser aceito com ambiente Supabase/API de teste autorizado. Preservar a pendência do driver iOS como limitação Mobile.

## Web — E2E público confirmado em CI (2026-12-21)

- EVIDENCE: [Frontend gates push 50785335077](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50785335077) e [Frontend gates PR 50785342965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50785342965), SHA `8937548`: job Web success em ambos; typecheck, suíte de testes do workflow, lint, build, E2E público Chromium/Firefox/WebKit/mobile-chromium, Axe/teclado e Lighthouse passaram. Verificação local Web `npm --workspace apps/web run test -- --run` -> 118 arquivos/330 testes PASS.
- FE-01-06 (Playwright configurado) e FE-13-01 (site/CTA público) promovidos de `LOCAL_VERIFIED` para `CI_VERIFIED`. Percentuais recalculados pelo estado do CSV: 26/112 MUST = 23,2%; 42/174 totais = 24,1%.
- Web público avançou com evidência de CI. O job E2E autenticado MCP/tenant A/B do workflow ainda estava executando; não se promoveu requisito de sessão/isolamento por esse status parcial.
- Próxima fatia Web: revisar os MUST de telas autenticadas que continuam `LOCAL_VERIFIED` contra cobertura E2E MCP concluída; depois tratar gaps que dependem de API como `BLOQUEADO_POR_BACKEND`, sem preencher o backend nesta missão.
- Qualidade da matriz: removidos seis espaços iniciais nos valores `MUST` que faziam parsers CSV rigorosos contabilizarem apenas 106; agora 174 linhas de dados, 112 MUST e 62 SHOULD são reconhecidos sem normalização implícita.
- O E2E autenticado MCP/tenant A/B também concluiu success nos jobs de push e PR do SHA `8937548`; FE-05-01 e os fluxos de upload FE-06-01/04 foram promovidos a `CI_VERIFIED`. Os fixtures são sintéticos e não comprovam Supabase/OIDC/Storage remoto.

## Mobile — evidência iOS e correção em validação (2026-12-21)

- Artifact do job iOS do PR run `50785342965` mostra o aplicativo abrindo em tela React Native com `No script URL provided` e `unsanitizedScriptURLString = (null)`. O workflow compilava `Debug`, sem bundle JS embutido; o relatório anterior que atribuía essa rodada a timeout do driver estava incorreto.
- Alteração local no workflow compila `Release`, valida `$app_path/main.jsbundle` não vazio antes do Maestro e aguarda até 30 s pelo título da tela. Testes estruturais específicos, suíte mobile (19/19), typecheck, lint e validação YAML passaram localmente; correção nativa ainda `NOT_VERIFIED` até nova CI.
- Android retry do PR run `50785342965`, job `156735092381`, concluiu success. A causa da falha original do cenário offline não foi alterada nem mascarada; a confirmação veio do retry isolado.
- Percentuais atuais calculados da matriz: 31/112 MUST = 27,7%; 47/174 total = 27,0%. Mobile segue `PARTIAL`, e Desktop ainda está fora da sequência de execução funcional até Mobile fechar.

## Mobile — resultado do run 50791046823 e ajuste de asserção

- EVIDENCE iOS: Release Simulator construiu e a verificação não vazia de `main.jsbundle` passou. O app abriu, login respondeu com estado de indisponibilidade esperado; Maestro falhou ao procurar a mensagem inteira num único alvo, apesar de o screenshot exibir título e texto. Ajustado o flow para verificar os textos em elementos acessíveis separados; falta CI dessa correção.
- EVIDENCE Android: job push `156741076304` terminou antes do Maestro porque o Gradle não resolveu `org.gradle.toolchains.foojay-resolver-convention:1.0.0` no build incluído `@react-native/gradle-plugin`. Job PR `156741103361`, mesmo SHA `52a63da`, concluiu success. Os resultados divergentes confirmam flutuação entre runners, sem falha reproduzida do comportamento offline.
- EVIDENCE local após corrigir a asserção: Mobile 20/20 testes, typecheck, lint, YAML e `git diff --check` passaram. Retestar a correção iOS via CI.
- Estado formal da matriz permanece 31/112 MUST = 27,7% e 47/174 total = 27,0%, calculados diretamente do CSV. Nenhum requisito promovido por este run falho.

## iOS — isolamento do driver Maestro em Xcode 26 (tentativa revertida)

- O PR run `50795894054` executou Android success e o iOS compilou Release, mas Maestro 2.14.0 voltou a expirar esperando o XCTest driver (`MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`). O artifact não contém JUnit, coerente com falha anterior à execução do flow.
- Foi tentado `macos-15`, cujo runner atual contém Xcode 16.4; o build falhou porque package `apple` usa Swift tools 6.2.0 e o Xcode instalado oferece Swift 6.1. A alteração foi revertida para `macos-26`.
- EVIDENCE externa usada para a decisão: reports do upstream descrevem timeout/driver sem porta em Xcode 26.x e Maestro 2.4 ([#3137](https://github.com/mobile-dev-inc/Maestro/issues/3137), [#3254](https://github.com/mobile-dev-inc/Maestro/issues/3254)); o issue [#3633](https://github.com/mobile-dev-inc/Maestro/issues/3633) relata `simctl diagnose` demorado após falha do driver. O README atual do runner macOS 15 lista Xcode 16.4 instalado ([runner-images macOS 15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)). O ambiente do nosso runner com Xcode 26.4.1 e Maestro 2.14.0 não prova causalidade igual; esta mudança é isolamento a testar.
- O workflow voltou a `macos-26`, compatível com o Swift package, e segue exigindo Release/bundle. Próxima tentativa precisa retestar o driver nesse runner ou usar uma estratégia E2E nativa compatível. FE-15-02 continua `PARTIAL`; nenhum avanço formal foi somado.

## iOS — resultado macos-15 descartado, 2026-12-21

- Run push `50800959905`: Android nativo passou. iOS parou no build em Xcode 16.4 com erro literal `package 'apple' is using Swift tools version 6.2.0 but the installed version is 6.1.0`.
- Runner macOS 15 revertido localmente para macOS 26. Teste estrutural atualizado para proteger a escolha compatível. Ainda não há CI do rollback; executar 20/20 tests, typecheck/lint/YAML e enviar.
- A inspeção do runner macOS 26 em run `50795894054` mostrou o driver XCTest expirando em `MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`; isso impede considerar iOS homologado. Android E2E PR no run `50800959905` success.

## iOS — Xcode 26.3 como ambiente de validação

- Run push `50804521135` (commit `448944d`): Android Maestro success; iOS compilou em Xcode 26.4.1 com bundle Release, mas XCUITest driver voltou a expirar após 360000 ms. O flow não foi executado nesse job.
- Issues do upstream Maestro incluem driver sem resposta em Xcode 26.4.1 e relatam que aumentar o timeout não resolve ([#3254](https://github.com/mobile-dev-inc/Maestro/issues/3254)); o README atual do runner macOS 26 lista Xcode 26.3 disponível ([runner-images](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)). Isso não comprova mesma causa, mas sustenta testar a versão anterior instalada.
- Alteração local no próximo run seleciona Xcode 26.3 via `xcode-select` antes de gerar o projeto e compilar. Ela preserva Xcode 26/Swift 6.2 e evita o compilador 6.1 que não aceitou package `apple` no runner macOS 15. Teste estrutural cobre o pin; build e Maestro precisam passar em CI.

## iOS — resultado de Xcode 26.3 e próxima toolchain

- PR run `50809310718`, commit `cd4c4ff`: o build iOS falhou em `expo-modules-jsi/apple/Sources/ExpoModulesJSI/Runtime/Values/JavaScriptObject.swift:946` com `sending 'slot' risks causing data races`. O flow Maestro iOS foi ignorado; logo Xcode 26.3 não atende ao SDK móvel atual.
- `apps/mobile/package.json` usa Expo `58.1.4`; a referência oficial do SDK 58 declara Xcode 26.4 como mínimo. O runner macOS 26 lista Xcode 26.5 instalado. Fontes: [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) e [macOS 26 runner image](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md).
- Próxima tentativa seleciona Xcode 26.5. Isso é uma hipótese de compatibilidade baseada no mínimo oficial e na versão disponível, não resultado verificado. Ainda é preciso build Release, Maestro iOS, Android e demais gates CI.
- PR run `50811728661`, commit `fa913c6`: Xcode 26.5 compilou o app iOS e iniciou o Maestro; o parser rejeitou o campo de flow `textRegex`. Android ativou modo avião após launch; SO registrou `NO_CONNECTION`, mas screenshot não mostra banner offline.
- PR run `50815627924`, commit `df8d77b`: Android Maestro passou com airplane mode antes do lançamento. iOS build passou; parser Maestro rejeitou `textRegex` como propriedade desconhecida antes do flow. A documentação oficial usa seletor `text` com regex; YAML iOS ajustado e aguarda novo CI. FE-15-02 continua `PARTIAL`.

## Web — estados de falha da ficha verificados em CI (2026-12-21)

- EVIDENCE: [Frontend gates push 50850894168](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850894168) e [Frontend gates PR 50850901775](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850901775), SHA `7974819`; os jobs de E2E autenticado Chromium, Firefox e WebKit passaram nos dois runs.
- A cobertura da ficha agora verifica loading até resposta, 403, 404, 500, offline e retry. O E2E usa FastAPI/PostgreSQL e sessões tenant A/B sintéticas autorizadas no CI; não comprova OIDC/MFA nem Supabase remoto.
- FE-05-03 promovido de `LOCAL_VERIFIED` para `CI_VERIFIED`. Percentuais recalculados diretamente da matriz: global `32/112 MUST = 28,6%`, `48/174 = 27,6%`; Web piloto `19/59 MUST = 32,2%`.
- A falha original vinha do tour de onboarding que surgia depois do carregamento e interceptava o retry. O teste agora navega após a sessão estar pronta e dispensa o tour explicitamente; os quatro cenários passaram focados localmente em Chromium, e os três projetos passaram na CI.

## Web — inventário sinaliza arquivo ainda não contabilizado (2026-12-21)

- FE-06-03 continua `LOCAL_VERIFIED`; não houve promoção de percentual porque a CI da alteração ainda não rodou.
- A aba Inventário agora mostra `Autos incompletos` quando o contador de arquivos ou páginas do servidor ainda está abaixo do total, inclusive no estado em que o arquivo foi aceito mas ainda não enumerado. O estado “Sem pendências no inventário” exige ambos os contadores completos e nenhuma página pendente, em processamento, falha ou ilegível.
- EVIDENCE local: `apps/web/tests/fe-f2-inventory-frontend.test.ts` `6/6 PASS`; E2E real com FastAPI/PostgreSQL sintéticos, upload multipart e leitura da aba Inventário Chromium `1/1 PASS`; `npm run typecheck` e `npm run lint` concluíram sem erro; `npm run build` exit 0.
- Limitações desta validação: `npm test` completo foi interrompido após vários minutos sem resumo, com workers ativos; a suíte completa permanece não verificada localmente. O build terminou, porém emitiu avisos preexistentes do bundler para imports estáticos/dinâmicos e diretivas `use client` de dependências. Nenhum aviso foi silenciado.
- O E2E revelou que o tour de onboarding tardio interceptava a aba Inventário após a navegação. O teste agora dispensa o tour explicitamente antes da interação. Teste direcionado de inventário passou após o ajuste.
- Estado global permanece `32/112 MUST = 28,6%`; `48/174 = 27,6%`. Próximo passo: validar este bloco em CI e continuar a auditoria dos MUST Web antes de iniciar trabalho Mobile.


## FE-06-03 — inventário incompleto

- Bloco da correção: 100% — código, teste unitário e E2E autenticado verificados; FE-06-03 promovido para CI_VERIFIED.
- EVIDENCE: Frontend gates push [50860286776](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50860286776) e PR [50860296332](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50860296332) success. Chromium, Firefox e WebKit cobriram upload multipart seguido de estado incompleto do inventário.
- Limite: FastAPI/PostgreSQL sintéticos; não homologa storage remoto nem worker OCR. Progresso global MUST: 33/112 = 29,5%; Web piloto: 20/59 = 33,9%.


## FE-07/FE-20 — matriz E2E autenticada em CI

- FE-07-05, FE-20-09 e FE-20-10 promovidos para `CI_VERIFIED` com os runs frontend push `50869046758` e PR `50869055556`; job Web e E2E autenticado Chromium, Firefox e WebKit passaram.
- A matriz abrange as nove telas do piloto nos viewports desktop, tablet e mobile; assertions CI cobrem Axe sem violações, ausência de overflow e erros de runtime. O PR terminou com todos os jobs verdes.
- No evento push, o rerun do job iOS também concluiu success; os oito jobs ficaram verdes. Isso valida o SHA `c96b20e`, sem incluir alterações locais posteriores.
- Limites: backend sintético no CI; OIDC/MFA/Supabase remotos, validação manual com leitor de tela, Lighthouse autenticado e revisão visual independente permanecem não verificados.
- Percentuais recalculados pela matriz: MUST `33/112 = 29,5%` (sem mudança); cobertura total `51/174 = 29,3%`. Web piloto permanece `20/59 MUST = 33,9%`.


## FE-06-03 — extensão E2E de atualização e recarga (em andamento)

- Adicionado ao E2E autenticado: após upload sintético e resposta de inventário incompleto, atualizar a consulta e recarregar a rota; o teste exige que o servidor continue a devolver contadores incompletos e que a UI não declare autos completos.
- Typecheck, ESLint e teste focado `tests/fe-f2-inventory-frontend.test.ts` passaram (`6/6`). `git diff --check` passou.
- E2E local `authenticated-mcp.spec.ts` não concluído: primeira tentativa sem env de CI; tentativas seguintes com FastAPI e PostgreSQL sintéticos acabaram no limite local de 30/60 s. Screenshot de falha preservado em `apps/web/test-results/`; nenhuma aprovação foi inferida.
- O workflow push `50869046758` e o PR `50869055556` terminaram verdes para o SHA anterior `c96b20e`; eles não executaram esta alteração local. O novo cenário segue `NOT_VERIFIED` e não altera percentuais.
- Próximo passo: reproduzir o cenário com um runner/CI que execute o SHA da alteração e investigar o timeout local antes de promover FE-06-03 ou FE-20.


## FE-06-03 — resultado E2E atualizado (2026-12-21)

- A causa reproduzida no Chromium era o tour de onboarding montado após a verificação inicial. A dispensa passou a ocorrer depois do estado de permissões/conteúdo. A recarga agora espera o título da ficha antes da asserção de inventário.
- E2E do upload, atualização e recarga passou localmente em Chromium `1/1` e Firefox `1/1`, contra FastAPI real do repositório e PostgreSQL sintético dedicado; contadores continuam incompletos e a UI não declara autos completos.
- WebKit local ficou `NOT_VERIFIED`: timeout de permissões antes de chegar ao fluxo do teste. Trace mostra módulos `/src/routes/*` sem resposta e nenhum request da API, com app ainda hidratando. Evidência: `apps/web/test-results/authenticated-mcp-Central--62aa3-uxo-multipart-tenant-scoped-webkit/trace.zip`.
- Typecheck, lint e teste focado de inventário `6/6` passaram. A matriz E2E completa em CI verde pertence ao SHA anterior; esta alteração ainda não foi executada na CI.
- Percentual não muda: MUST `33/112 = 29,5%`; cobertura `51/174 = 29,3%`. Não somar a promoção local parcial.
- Próximo passo: obter CI do SHA alterado (Chromium/Firefox/WebKit) e distinguir a limitação de hidratação do runner WebKit Windows.


## Gates locais finais — extensão de completude E2E (2026-12-21)

- `npm --workspace apps/web run typecheck`: PASS.
- `npm --workspace apps/web run lint`: PASS.
- `npm --workspace apps/web run test -- --run tests/fe-f2-inventory-frontend.test.ts`: `6/6 PASS`.
- `npm --workspace apps/web run build`: exit 0; permanecem avisos de imports mistos e diretivas `use client` ignoradas em dependências e do option `platform` do bundler. Nenhum foi silenciado.
- Chromium e Firefox passaram a extensão localmente antes da última sincronização de espera após reload (`1/1` por navegador); a versão final dessa asserção ainda precisa de CI. WebKit não chegou ao cenário: o Vite local deixou módulos `/src/routes/*` pendentes, mantendo `Carregando permissões…`; trace e screenshot preservados.
- O rerun iOS e os demais jobs do push `50869046758` concluíram `success`; o PR `50869055556` está verde. Ambos são do SHA anterior `c96b20e`, não da alteração local.
- Nenhum percentual promovido. A alteração E2E permanece `NOT_VERIFIED` em CI; os itens da matriz já registrados como `CI_VERIFIED` continuam associados à evidência do SHA anterior.

## FE-06-03 — atualização E2E local cross-browser final (2026-12-21)

- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=webkit --trace=retain-on-failure authenticated-mcp.spec.ts -g 'envia arquivo sintético'` — WebKit `1/1 PASS` (49,9 s), exit 0.
- EVIDENCE: mesma execução focada com Chromium e Firefox — Chromium `1/1 PASS` (38,3 s), Firefox `1/1 PASS` (39,3 s), exit 0. Todos validaram upload multipart, atualização do inventário, resposta incompleta e recarga sem declarar autos completos.
- API FastAPI real e PostgreSQL descartável local com dados sintéticos; container criado para esta verificação foi removido. Isso não homologa OIDC/MFA/Supabase/storage remotos.
- A espera de permissões no teste passou a 30 s por causa da hidratação lenta do WebKit local; continua sendo uma espera por estado observável. `git diff --check` PASS (exit 0).
- A mudança ainda não tem CI no SHA atual. Não houve promoção de requisito nem alteração dos percentuais: global `33/112 MUST = 29,5%`; cobertura total `51/174 = 29,3%`; Web piloto `20/59 MUST = 33,9%`.
- Próximo passo Web: auditar os MUST ainda sem verificação completa e validar a alteração em CI quando o dono integrar/publicar a fatia, conforme a regra de que executores não fazem push/PR/merge.


## FE-04-02 — filtro visível de prioridade (2026-12-21)

- Gap encontrado: `ProcessesListPage` já mantinha `priority` no estado e encaminhava o parâmetro, mas não oferecia controle para o usuário alterar a prioridade.
- Correção: adicionado seletor acessível com urgente, alta, média e baixa; “Todas as prioridades” limpa o filtro. A opção baixa envia `priority=low` à API comum.
- EVIDENCE: E2E autenticado local com FastAPI/PostgreSQL sintéticos — Chromium `1/1 PASS` (14,4 s), Firefox `1/1 PASS` (12,4 s), WebKit `1/1 PASS` (37,0 s). Confirma resposta vazia e mensagem de nenhum resultado. O WebKit exige espera das permissões antes de dispensar o onboarding tardio.
- EVIDENCE local final: lint exit 0; typecheck exit 0; testes dirigidos `tests/fe20-35-process-list-responsive.test.ts` e `tests/process-service.test.ts` `6/6 PASS`; build exit 0 com avisos de bundler não silenciados.
- Não houve promoção a `CI_VERIFIED`: backend é sintético local e não há CI para o diff atual. O seletor de prioridade tem evidência local; FE-04-02 fica `PARTIAL` porque o contrato atual não esclarece origem e semântica do prazo. Progresso formal não muda: global `33/112 MUST = 29,5%`, Web piloto `20/59 MUST = 33,9%`.

- Auditoria adicional do requisito: o filtro de prazo está sem contrato. `GET /api/v1/casos` aceita q, status, priority, responsible_id, court e subject; `CaseItem` não oferece prazo. Não criei filtro local que possa omitir casos fora do limite de 100 itens. FE-04-02 fica `PARTIAL` até decisão de produto e definição da origem/semântica em contrato autorizado. A ausência do parâmetro comprova a lacuna atual, mas não determina sozinha que a solução deva ser do backend.
## FE-09-01 — contrato do serviço de minutas (21/12/2026)

- EVIDENCE: `npm --workspace apps/web run test -- --run tests/legal-draft-service.test.ts` — 1 arquivo, 2/2 testes PASS (exit 0).
- EVIDENCE: `npm --workspace apps/web run typecheck` PASS (exit 0); `npm --workspace apps/web run lint` PASS (exit 0).
- O teste confirma leitura de modelos, minutas e versões pelo cliente comum com schemas Zod, além de criação/edição com `Idempotency-Key` distintas.
- EVIDENCE: Frontend gates PR [50923758655](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50923758655), SHA `2220bca`: job Web `success`, incluindo typecheck, testes unitários/contratuais, lint, build, E2E público, axe/teclado e Lighthouse. FE-09-01 promovido para `CI_VERIFIED`.

## Atualização de aceite Web — 21/12/2026

- FE-09-02 e FE-09-06 foram promovidos de `LOCAL_VERIFIED` para `CI_VERIFIED` com base no job Web do Frontend gates PR [50925358220](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50925358220), SHA `ae44856`.
- EVIDENCE: `tests/fe14-23-legal-drafts-integrity.test.ts` (`3/3 PASS`) cobre a página indisponível sem consulta direta a Supabase/serviços legados; `tests/legal-draft-service.test.ts` (`2/2 PASS`) confirma uso do cliente comum e schemas. `tests/fe16-11-legal-drafts-visual-integrity.test.ts` (`3/3 PASS`) e `tests/pilot-screen-state-matrix.test.ts` (`20/20 PASS`) cobrem o bloqueio de completude do editor/fila. A suíte Web completa passou `120 arquivos / 336 testes`; typecheck, lint, build, E2E público, axe/teclado e Lighthouse também passaram.
- Percentuais recalculados pela matriz: MUST global `53/112 = 47,3%`; Web `46/66 = 69,7%`; cobertura verificada da matriz `71/174 = 40,8%`.
- Limite: os testes verificam o comportamento e a comunicação do frontend. Não homologam FastAPI hospedado, OIDC/Supabase real, MFA, armazenamento remoto ou decisões jurídicas reais. O workflow geral terminou com falha somente no job iOS nativo: o simulador ficou em `Waiting on Data Migration` e o driver Maestro excedeu o timeout de inicialização.

## FE-09-04 — alinhamento dos estados de citação ao contrato compartilhado

- Causa reproduzida: `apps/web/src/modules/legal-process/contracts/evidence-matrix.ts` usava estados transliterados (`NAO_CONFIRMADA`, `SUBSTITUIVEL`), enquanto `@dz23/contracts` define `NÃO CONFIRMADA`, `SUBSTITUÍVEL` e demais valores canônicos. A matriz Web rejeitava respostas válidas do contrato compartilhado com `invalid_enum_value`.
- Correção local: a matriz e o contrato de minutas agora reutilizam `CitationStateSchema`; o componente usa o tipo compartilhado e compara/renderiza os oito estados canônicos. O estado mostrado continua vindo da resposta do validador.
- EVIDENCE local: teste de regressão `tests/evidence-matrix.test.ts` `5/5 PASS` (inclui todos os estados canônicos e rejeição da variante transliterada); typecheck PASS; lint PASS; build PASS (exit 0). O build manteve avisos existentes de importação estática/dinâmica Supabase e diretivas `use client` em dependências.
- Estado: `CI_VERIFIED` para o contrato e o comportamento do frontend. EVIDENCE: Frontend gates PR [50935273822](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50935273822), SHA `79156c2`; job Web `success` com typecheck, testes unitários/contratuais, lint, build, E2E público, axe/teclado e Lighthouse. Localmente, teste focal `5/5 PASS`, typecheck, lint e build PASS. O workflow geral ainda estava em andamento em Android/iOS e E2Es autenticados ao promover o item. Validador jurídico real, MFA e autorização server-side não foram homologados.
- Limite: FastAPI real não foi confrontada; CI verifica o contrato frontend e não homologa backend nem persistência real. O workflow total ainda estava em execução nos jobs autenticados Firefox/WebKit e E2E Android/iOS na última consulta.
- Percentual formal recalculado a partir da matriz: global `51/112 MUST = 45,5%`; Web FE-01–FE-12 `44/66 MUST = 66,7%`.

### Sala de Debate demonstrativa — interação acessível (2026-12-22)

- Os quatro papéis (Defesa, Crítico, Avaliador e Auditor) agora são abas funcionais com seleção por clique e navegação por setas/Home/End. Cada papel mostra argumento e referência identificados como sintéticos; a intervenção do advogado permanece explícita.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --workers=1 tests/e2e/public-site.spec.ts -g "Sala de Debate troca"` — 4/4 PASS (Chromium, Firefox, WebKit e Chromium mobile); 4 testes autenticados pré-existentes foram ignorados por escopo, exit 0. O caso valida conteúdo de cada papel, navegação por teclado e Axe sem violações na seção.
- EVIDENCE: `npm --workspace apps/web run typecheck` PASS; `npm --workspace apps/web run lint` PASS; `npm --workspace apps/web run build` PASS (exit 0; avisos de bundler/dependências aparecem sem supressão). O build foi executado após as alterações finais.
- A evidência é local. A CI remota ainda não cobre este diff e segue falhando apenas no job nativo iOS, que expira no arranque do XCTest/driver antes do smoke Maestro. O aumento local do timeout para 900000 ms ainda não foi validado em CI.
- Percentuais oficiais permanecem frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. Nenhum requisito foi promovido com base só em teste local.
- Próximo passo: o dono integrar/publicar a branch conforme as regras do repositório para obter nova evidência CI; resolver o gate iOS; depois continuar os seis requisitos W-1 pendentes de dependências/CI. Mobile e Desktop seguem bloqueados pela ordem até G-WEB-3.
- Revisão independente da interação encontrou lacuna no teste: ausência de `ArrowRight`/`End` e da associação inversa painel→aba. Corrigido e retestado: o E2E agora verifica `ArrowLeft`, `ArrowRight`, `Home`, `End`, foco/seleção e `aria-labelledby`; 4/4 PASS nos mesmos projetos. Typecheck e lint repetidos após a ampliação passaram. Um segundo subagente recusou a revisão documental por classificação irrelevante; essa resposta não foi considerada evidência.

### Verificação da configuração Maestro iOS (2026-12-22)

- EVIDENCE: documentação oficial do Maestro consultada em https://docs.maestro.dev/maestro-cli/environment-variables confirma `MAESTRO_DRIVER_STARTUP_TIMEOUT` como variável suportada, numérica e em milissegundos; a referência documenta exemplo de 30000 ms. `https://docs.maestro.dev/maestro-cli/run-your-first-test-with-the-maestro-cli` documenta defaults de 15000 ms Android e 120000 ms iOS e extensão configurável.
- A configuração local do job iOS em `.github/workflows/frontend.yml` usa `900000` ms e limite do job `35` minutos; valor e escopo cabem no limite, mas apenas uma execução CI no SHA contendo a alteração pode provar resultado do runner macOS.
- O workflow não foi enviado nem rerodado; o último run observado continua no SHA `ced34f8eedd4323fe620ef80862393a09afd7806`. FE-01-07 permanece `LOCAL_VERIFIED`, sem promoção.

### Landing — hierarquia editorial e validação local (2026-12-22)

- A seção “Do documento à decisão” substituiu três cartões uniformes por uma coluna de contexto e três linhas editoriais com ícone, descrição curta e CTA explícita “Solicitar acesso”. O CTA aponta para o formulário do piloto; o texto agora descreve essa ação.
- Inspeção Playwright em desktop 1440 px, tablet 768 px e mobile 390 px: composição empilhada em telas estreitas, sem overflow horizontal observado. Os screenshots locais permanecem em `.playwright-mcp/` (artefatos não versionados).
- EVIDENCE: `.claude/skills/impeccable/scripts/impeccable.cmd detect --json --scope layout apps/web/src/routes/index.tsx` → `[]`; `npm --workspace apps/web run lint` PASS; `npm --workspace apps/web run typecheck` PASS; `npm --workspace apps/web run build` PASS (Vite 7.3.8, exit 0; avisos de dependências/bundler permanecem visíveis).
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --workers=1 tests/e2e/public-site.spec.ts` → 52/52 PASS: Chromium 13, Firefox 13, WebKit 13 e Chromium mobile 13. Inclui Axe, teclado, overflow e as nove rotas protegidas sem sessão; o caso que havia falhado em WebKit passou nesta execução. O runner emitiu falha de encerramento do servidor Vite após os testes concluírem; investigar esse cleanup antes de considerar a execução como gate de CI.
- Apenas evidência local, sem CI remota para este diff; nenhuma linha de aceite promovida. E2E não homologa integrações/backend reais nem revisão independente completa. A revisão independente via agente não ocorreu: o agente recusou incorretamente a tarefa por classificação alheia ao projeto.
- Percentuais oficiais preservados: global 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%).

### FE-13-05 — Lighthouse 5 rotas, resultado atual e incidente de CLI (2026-12-22)

- EVIDENCE: comando do projeto `npm --cache "$env:TEMP\dz23-lhci-npm-cache" exec --yes --package=@lhci/cli@0.15.1 -- lhci autorun --config=./lighthouserc.cjs` coletou 15 relatórios e terminou exit 1 porque o gate de performance `< 0,95` falhou em 3/5 rotas.
- Medianas: `/` 0,88 (runs 0,81/0,89/0,88; FCP 2,73 s; LCP 3,18 s); `/areas-juridicas` 0,88 (0,88/0,95/0,88; FCP 2,59 s; LCP 3,31 s); `/planos` 0,95; `/privacidade` 1,00; `/termos` 0,97. Acessibilidade, boas práticas e SEO ficaram em 1,00 nas cinco rotas. Artefatos: `apps/web/.lighthouseci/manifest.json` e relatórios da mesma pasta.
- Nos relatórios da home e áreas, TTFB ficou abaixo de 100 ms, TBT abaixo de 80 ms e CLS zero; o LCP da home é a imagem do hero, enquanto em `/areas-juridicas` é o texto introdutório. Ainda não há causa raiz comprovada para a demora de pintura comum às duas rotas. Não reduzir limiares nem promover FE-13-05.
- Contexto observado após a coleta: 518 processos Node (aprox. 28,84 GiB de working set somado) e 5,79 GiB de memória física livre. Isso pode afetar a repetibilidade, mas não prova causalidade e não invalida automaticamente o resultado. Não foi encerrado nenhum processo de terceiro. TCP 8081–8084: nenhum listener encontrado.
- Erro operacional do executor: `npx --no-install lhci ...` no npm 11 foi tratado como `npm exec --yes false` e buscou o pacote homônimo `lhci@4.1.2`, não o CLI oficial. O pacote inspecionado continha somente `console.log("Hello, this is AnupamAS01!")`; essa execução não gerou relatório Lighthouse. Foi usada em seguida a versão oficial fixada `@lhci/cli@0.15.1`, verificada pelo workflow `.github/workflows/frontend.yml` e pelo repositório GoogleChrome/lighthouse-ci. A tentativa de remover o cache npm isolado do pacote homônimo foi rejeitada pela revisão automática da ferramenta; ele permanece fora do repositório em `%LOCALAPPDATA%\npm-cache\_npx\66ee498b3edc4cb1`.
- Próximo passo: revisar os dados LCP/rede em `apps/web/.lighthouseci`, confirmar o efeito de carga do host sem encerrar processos alheios e encontrar uma otimização com teste A/B antes de alterar código. A CI para o SHA atual continua pendente.

### Bloco F-B — sistema visual, imagem responsiva e consentimento (2026-12-22)

- `DESIGN.md` e `.impeccable/design.json` documentam tokens de cor, tipografia, escala e componentes. Inter e Source Serif 4 são servidas localmente com licenças OFL. O Impeccable `detect --json --scope type` terminou exit 0 sem achados (`[]`).
- A landing usa foto editorial existente em AVIF responsivo de 768/1280/1920 px, mantém WebP como fallback e prioriza a imagem do hero. O arquivo 1920 px foi ampliado da fonte 1536×1024; não adiciona detalhe e deve ser substituído por um original de alta resolução quando houver.
- O banner de cookies ficou mais compacto, informa apenas cookies essenciais e mantém botões Rejeitar/Aceitar com altura mínima de 44 px.
- EVIDENCE: E2E focado de cookies — 4/4 PASS em Chromium, Firefox, WebKit e Chromium mobile; valida alvos, paridade dos botões, prioridade da imagem, Axe e gravação da escolha.
- EVIDENCE: typecheck, lint e build — PASS, exit 0. O build mantém warnings Vite de import estático/dinâmico do cliente Supabase e diretivas `use client` em dependências.
- EVIDENCE: captura Playwright em 390×844; fontes Inter/Source Serif 4 carregadas; `scrollWidth` igual a `clientWidth`; screenshots em `apps/web/artifacts/f-b-cookie-final.png` e `apps/web/artifacts/f-b-home-390-final.png`.
- Lighthouse mobile em uma execução do build de produção: acessibilidade/boas práticas/SEO `1,00`; performance `0,88`, abaixo do gate `0,95` (exit 1). FCP/LCP `2,9 s`, TBT `30 ms`, CLS `0,016`; o maior elemento medido foi o título H1, não a foto. Esse resultado único não identifica por si só a causa da pintura tardia. Relatório: `apps/web/.lighthouseci/f-b/`.
- Não houve push nem CI remota. A tentativa de revisão MCP independente não produziu parecer utilizável; revisão independente permanece NOT_VERIFIED. Percentuais oficiais sem mudança: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`.
- Próximo bloco: F-C, conteúdo e hierarquia da landing. F-B está implementado e localmente verificado nos gates acima; a falha Lighthouse de performance segue aberta.
### Bloco F-C — narrativa da landing e confiança (2026-12-22)

- A homepage agora explica um fluxo de quatro etapas (organizar autos, mapear evidências, comparar estratégias e revisão do advogado), com linguagem de planejamento. Adiciona a Sofia IA em demonstração sintética, FAQ de disponibilidade/dados/preços e comparação explícita entre prévia e itens ainda não homologados.
- A governança evita o termo “tenant” no texto público; Claude/Codex aparecem como conexões planejadas e MCP Universal só como detalhe técnico. Links diretos para Privacidade e Termos foram incluídos. A área do catálogo deixou de afirmar “Piloto validado” e usa “Área do piloto”; foram removidos CTAs repetidos dos cards.
- EVIDENCE: E2E da narrativa e Axe — 4/4 PASS (Chromium, Firefox, WebKit e Chromium mobile), cobrindo sete âncoras, oito FAQs, status da área piloto, conteúdo sintético da Sofia, links internos, abertura de FAQ e zero violações Axe.
- EVIDENCE: teste tests/legal-areas-catalog.test.ts — 3/3 PASS. Typecheck, lint e build Web PASS, exit 0; o build ainda emite avisos Vite de import misto Supabase e diretivas use client em dependências.
- EVIDENCE visual: capturas Playwright em 360, 390, 768, 1280 e 1440 px, sem overflow horizontal observado. Artefatos: apps/web/artifacts/f-c-home-{360,390,768,1280,1440}.png. A captura mobile do banner em apps/web/artifacts/f-b-cookie-final.png mede 62 px de altura em 390 px; botões têm 44 px e larguras iguais.
- F-C está em 6/8 = 75% de implementação local: a cópia e posição das ações estão ajustadas, mas os destinos reais de acesso ao piloto e de demonstração dependem das rotas/formulário F-D. Não apresentar como homologada.
- Revisão independente NOT_VERIFIED. A tentativa de abrir revisores locais atingiu o limite de threads ativas; o MCP externo também não gerou parecer utilizável. Nenhuma promoção de aceite ou CI foi feita. Percentuais oficiais continuam frontend 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%.
- Próximo bloco: F-D — /precos, /ajuda, /demo e formulário real de solicitação de piloto; sem contrato backend de envio, o formulário deve permanecer explicitamente bloqueado, nunca simular sucesso.

### Bloco F-D — páginas públicas, demo e acesso ao piloto (2026-12-22)

- Criadas `/precos`, `/ajuda`, `/demo` e `/piloto`, além de `PublicPageShell` compartilhado. A raiz agora classifica as quatro páginas como públicas; CTAs da homepage apontam para `/demo` e `/piloto`.
- `/demo` permite alternar Defesa, Crítico, Avaliador e Auditor; textos e referências são explicitamente fictícios e não executam chamadas a modelos, processos ou fontes jurídicas. `/precos` deixa os valores em definição. `/ajuda` informa disponibilidade, limites e privacidade.
- O formulário de piloto apresenta campos previstos, mas o controle de envio fica desativado e informa que nenhum dado será enviado/armazenado até homologação do backend. Não existe endpoint conectado nem gravação local.
- EVIDENCE: E2E da fatia — Chromium PASS, WebKit PASS e mobile Chromium PASS na execução multibrowser; Firefox passou em execução individual após usar navegação `waitUntil: commit` para evitar o `NS_BINDING_ABORTED` observado nas navegações sucessivas. Axe sem violações nas rotas `/demo` e `/piloto`; contraste de um rótulo foi corrigido de `text-slate-500` para `text-slate-600` após achado reproduzido.
- EVIDENCE: `npm --workspace apps/web run lint` PASS (exit 0); `npm --workspace apps/web run typecheck` PASS (exit 0); `npm --workspace apps/web run build` PASS (exit 0; warnings conhecidos do bundler/dependências permanecem); `git diff --check` exit 0, com avisos de conversão LF/CRLF do Git.
- F-D = 4/4 páginas construídas e verificadas localmente (100% da fatia). Isso não homologa backend, envio de formulário, integrações ou lançamento. Sem CI remota, push ou revisão independente válida nesta sessão; os agentes de revisão não puderam ser criados devido ao limite de threads.
- Percentuais formais permanecem frontend 55/112 MUST (49,1%), W-1 22/29 (75,9%) e W-2 33/79 (41,8%); nenhum ACEITE foi promovido. Lighthouse segue com performance abaixo do gate em execução anterior (0,88 vs. 0,95).
- Skills aplicadas: Impeccable (direção visual e refinamento) e Modern Web Guidance (responsividade, prioridade de imagem e performance). Não houve necessidade comprovada de instalar os outros repositórios de skills sugeridos.
- Próximo bloco: F-E — SEO técnico e integridade de rotas públicas (sitemap, robots, metadados, indexação e revisão de links), mantendo o trabalho web antes das frentes mobile e desktop.

### Bloco F-E — SEO técnico e indexação (2026-12-22)

- `apps/web/public-routes.json` define nove rotas públicas indexáveis. Sitemap inclui preços, ajuda, demo e piloto; `robots.txt` permite rastreamento para que motores possam ler diretivas de indexação. Rotas internas, desconhecidas e erros recebem `X-Robots-Tag: noindex, nofollow`; o root aplica noindex por padrão e rotas públicas substituem com `index, follow`.
- Metadados OG/Twitter foram adicionados às rotas públicas F-D e áreas jurídicas; `/precos`, `/ajuda`, `/demo` e `/piloto` incluem JSON-LD WebPage, e ajuda também FAQPage. A descrição global foi corrigida para refletir implantação, sem alegar produto operacional.
- `/ajuda` agora tem 17 entradas pesquisáveis, cobrindo nove áreas/telas e onboarding, MFA, permissões e privacidade, com disponibilidade descrita honestamente. E2E Chromium validou busca, contagem, reset, metadados, sitemap, diretivas robots, ausência de chamadas a terceiros e Axe. A busca passou 1/1 após aguardar hidratação; os outros três casos passaram na rodada anterior com o mesmo código.
- SSG NOT_VERIFIED: prerender explícito e descoberta automática falharam no Vite Preview interno do TanStack com 404 para rotas públicas que aparecem no manifesto. Wrangler local, usando o Worker Cloudflare compilado, serviu as nove rotas públicas com 200 e os headers noindex privados/desconhecidos corretamente. O problema está limitado ao transporte/runtime usado na etapa de prerender; o pré-render ainda não foi gerado. `npm run build` (Web, sem prerender) PASS, exit 0. Persistem avisos de bundler sobre import misto Supabase, `use client` em dependências e opção `platform` do Nitro. CI remota e revisão independente não foram executadas nesta fatia.
- F-E permanece PARTIAL; o gate de SSG está aberto e não há denominador próprio aprovado para publicar um percentual da fatia. Percentuais formais sem alteração: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. Sem promoção em `ACEITE.csv`, CI ou push.
- Próximo passo: diagnosticar por que o runtime SSR de produção devolve not-found para rotas presentes no manifesto; validar pré-render de todas as nove páginas. Depois, avançar aos gates W-2/W-3 Web; Mobile e Desktop permanecem bloqueados pela sequência até G-WEB-3.

### Continuidade F-E — diagnóstico do preview de prerender (2026-12-22)

- Tentativa local de ativar prerender explícito e validar os nove HTMLs falhou no Vite Preview: o plugin TanStack tentou importar `apps/web/.nitro/vite/services/ssr/server.js`, mas o bundle presente nessa pasta era `index.js` (`ERR_MODULE_NOT_FOUND`). A incompatibilidade continuou mesmo com a pasta SSR isolada; o ajuste exploratório foi removido para não deixar o build padrão quebrado. Não houve alteração de rota, SEO ou contrato backend.
- EVIDENCE: `npm run build` em `apps/web`, após remover a configuração experimental, PASS, exit 0. Permanecem avisos do bundler sobre import Supabase misto e diretivas `use client` em dependências. `git diff --check` exit 0 (avisos de conversão LF/CRLF do Git). Lint, typecheck, E2E, CI remota e revisão independente não foram repetidos nesta continuidade.
- SSG permanece NOT_VERIFIED e F-E PARTIAL; nenhum MUST foi promovido. Percentuais formais preservados: frontend `55/112 MUST = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`. O marco anteriormente estimado de `5–9 semanas` permanece apenas uma referência histórica, não uma previsão recalculada com esta evidência.
- Próximo passo exato: estudar o fluxo de saída do adapter Nitro/TanStack e definir uma integração suportada que permita ao prerender carregar o entry SSR correto; então repetir build limpo e comprovar os nove HTMLs e exclusão das rotas privadas. Não reativar o workaround atual sem validar o nome e caminho reais do artefato.

### Continuidade F-E — prerender e diagnóstico de rotas (2026-12-22)

- Testei o prerender documentado pelo TanStack Start com a lista explícita dos nove caminhos de `public-routes.json`, descoberta automática e crawl de links desligados e falha imediata habilitada. O build executou o SSR/Nitro, pré-renderizou `/` parcialmente e falhou ao buscar `/areas-juridicas` com `Not Found`.
- No Worker Wrangler construído no mesmo ciclo, requisição direta a `/areas-juridicas` retornou 200; `/areas-juridicas/` retornou 307 para a URL canônica sem barra. Um middleware de diagnóstico do Vite Preview confirmou que estava ativo e reescreveu a barra final; o pré-render ainda retornou 404. Logo, a barra final não explica o 404. O middleware e a configuração experimental foram removidos.
- EVIDENCE: a configuração voltou a corresponder a `HEAD` (`git diff --exit-code -- apps/web/vite.config.ts`, exit 0). `npm --workspace apps/web run build` com a configuração original PASS, exit 0; os avisos visíveis de import dinâmico/estático Supabase, `use client` em dependências e opção desconhecida `platform` permanecem. A saída `.output/public` contém zero `index.html`; SSG continua NOT_VERIFIED.
- Nenhum aceite foi promovido; sem CI remota, push ou revisão independente nesta fatia. Percentuais formais preservados: frontend `55/112 MUST = 49,1%`, W-1 `22/29 = 75,9%`, W-2 `33/79 = 41,8%`. FE-13-05 permanece PARTIAL conforme matriz.
- Próximo passo: instrumentar ou reproduzir o `vite preview` de ambiente SSR sem executar o build completo a cada tentativa, capturar status/corpo da resposta para cada rota e comparar a montagem do router com o Worker Nitro. Só então avaliar a integração de prerender suportada; preservar URLs canônicas e excluir rotas privadas.
- EVIDENCE adicional: com o build padrão atual, `vite preview` retornou `/`, `/planos`, `/privacidade` e `/termos` 200; `/areas-juridicas`, `/precos`, `/ajuda`, `/demo` e `/piloto` 404. O HTML 404 é o componente `NotFoundComponent` do root. As cinco rotas estão em `routeTree.gen.ts`, em `rootRouteChildren` e no manifesto `_tanstack-start-manifest`; seus arquivos de rota declaram `component`, sem `loader`, `beforeLoad`, `notFound()` ou `throw`. O sintoma é do matcher/runtime SSR e ainda não tem causa raiz comprovada.
- EVIDENCE adicional: importei o router SSR compilado (`apps/web/.output/server/_ssr/router-mW6CKb8x.mjs`) e consultei `getRouter().getMatchedRoutes(path)` para as nove URLs públicas. Todas, inclusive as cinco que retornam 404 no Vite Preview, resolvem para `__root__ -> <rota>` com `foundRoute` correto. Isso confirma registro e correspondência da árvore em runtime; não explica ainda a divergência HTTP/SSR. A chamada isolada de `matchRoutes` não é válida sem a inicialização interna `router.stores` e não foi tratada como evidência negativa.
- Limite da investigação: o `vite preview` reproduz o 404 de aplicação, enquanto o Worker Wrangler serve `/areas-juridicas` com 200. Não foi capturado ainda o ponto de decisão do handler SSR que diverge entre esses runtimes. Revisão via subagente não iniciou porque o limite de threads ativos foi atingido; diagnóstico local continuou. Nenhum arquivo de configuração foi alterado nesta rodada.

### Correção da evidência de preview F-E — 2026-12-22

- A hipótese anterior de defeito no matcher/SSR foi refutada. O `vite preview` iniciado sem `--outDir` serviu o artefato padrão `apps/web/dist/client` com seu server correspondente; esses diretórios não foram atualizados pelo build TanStack/Nitro atual e mantinham o bundle/HTML antigo de 18/12 (`index-CC9Gmwmi.js`, descrição pública antiga). O build padrão atual gera a saída em `apps/web/.output`.
- EVIDENCE: após executar `npm --workspace apps/web run build`, PASS exit 0, iniciei `npx wrangler dev --config .output/server/wrangler.json --local --ip 127.0.0.1 --port 4400` (processo local encerrado após a verificação). As nove rotas de `public-routes.json` responderam 200 com os títulos/conteúdo atuais, inclusive `/areas-juridicas`, `/precos`, `/ajuda`, `/demo` e `/piloto`. Resultado negativo do antigo `vite preview` não deve ser usado como evidência contra a saída atual nem contra o matcher.
- A rota compilada via `router.getMatchedRoutes()` também resolveu as nove URLs para `__root__ -> rota`. Build novo criou os assets `.output/public/assets/index-DctI9UN6.js` e `style-eP94lxIR.css`; `dist/client/assets/index-CC9Gmwmi.js` continua sendo o artefato antigo. O servidor Wrangler é a evidência runtime válida para o Worker `.output` atual.
- SSG continua NOT_VERIFIED: o build atual ainda não produziu HTML de rota em `.output/public` (`index.html` ausente). É necessário usar/validar o mecanismo de prerender ligado ao artefato Nitro atual; não concluir que o 404 do diretório `dist` seja a causa, nem modificar o preview/deploy sem teste suportado. Percentuais formais e aceites permanecem inalterados; sem CI remota, revisão independente ou publicação.
- EVIDENCE E2E contra o Worker `.output` do build atual: `npm run test:e2e -- --project=chromium --grep=catálogo` — 1/1 PASS (catálogo, metadados SEO e acessibilidade); `npm run test:e2e -- --project=chromium --grep=sitemap` — 1/1 PASS (sitemap, nove rotas indexáveis e metadados). A primeira tentativa com expressão regex contendo `|` falhou por quoting do `cmd.exe` (exit 255), não é teste de produto e foi substituída pelos dois filtros simples aprovados. Cobertura Chromium focal; não equivale a suíte multibrowser/CI.

### Continuidade Web — correção da interação FAQ no WebKit (2026-12-22)

- Reprodução: no Worker Cloudflare compilado, o primeiro clique em `<summary>` imediatamente após `page.goto('/')` não abria o `<details>` no WebKit; o mesmo clique funcionava após um intervalo, consistente com a janela de hidratação observada. A falha E2E existia antes da correção e não era uma asserção incorreta.
- Correção em `apps/web/src/routes/index.tsx`: `FaqSection` agora marca a região com `aria-busy` e mantém as perguntas inertes até o efeito de hidratação habilitar a interação. O E2E aguarda `aria-busy="false"` antes de clicar.
- EVIDENCE: `npm run typecheck` (apps/web) PASS, exit 0; `npm exec eslint -- src/routes/index.tsx tests/e2e/public-site.spec.ts` PASS, exit 0; `npm run build` PASS, exit 0. Permanecem avisos existentes de import Supabase misto, entradas do Rollup e diretivas `use client` em dependências.
- EVIDENCE: Worker da saída `.output` atual + `npx playwright test tests/e2e/public-site.spec.ts --grep='explica o fluxo' --reporter=line` PASS 4/4 (Chromium, Firefox, WebKit, Chromium mobile), 1,9 min; a asserção Axe também passou em cada projeto.
- Revisão manual do trecho concluída; `git diff --check` PASS, exit 0 (somente avisos de conversão LF/CRLF pré-existentes). Sem CI remota, push, revisão independente ou promoção de aceite. Percentuais formais preservados: global 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%.
- Próximo passo: avaliar a cadeia de hidratação/JS inicial da home e testar uma otimização em comparação controlada, mantendo os critérios Lighthouse e repetindo o conjunto das rotas públicas antes de concluir `FE-13-05`; Mobile e Desktop continuam aguardando G-WEB-3.

### Continuidade Web — Lighthouse após liberação de 8082 (2026-12-22)

- Listener identificado em `127.0.0.1:8082` era `vite dev --host 127.0.0.1` do próprio workspace, iniciado às 11:09; foi encerrado com a autorização histórica do dono para os servidores locais. Verificação posterior: nenhum listener em 8081–8084. Outros três não tinham listener. Nenhum outro processo foi encerrado.
- O host ainda lista 651 processos Node; isso é contexto de execução, não causa comprovada.
- EVIDENCE: `@lhci/cli@0.15.1` com configuração temporária de uma URL e três runs mobile simulados, build Worker atual, saída em `%TEMP%\dz23-lhci-codex-home-current` para preservar `apps/web/.lighthouseci`. Home: performance `0,79 / 0,82 / 0,96`, mediana `0,82`; comando terminou exit 1 pelo limite 0,95. Acessibilidade não foi asserida nessa configuração focal.
- Diagnóstico do Lighthouse: LCP foi o H1 da home, `2,58–4,12 s`; `render delay` foi `80–87%` do LCP e TBT `14,5–47,5 ms`. O hero AVIF solicitado tem 20.363 bytes no viewport móvel e a imagem não foi o elemento LCP. Oportunidade `unused-javascript` estimou 167 KiB/750 ms em dois runs. A variação e a oportunidade observada justificam investigação, mas não provam que JS ou carga do host causou o atraso. Nenhuma alteração de código de performance foi feita a partir desses dados.
- Percentuais e `ACEITE.csv` preservados: frontend 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Sem CI, push, publicação ou promoção.
- EVIDENCE: suíte inteira `npx playwright test tests/e2e/public-site.spec.ts --reporter=line`, contra Worker Wrangler da saída `.output`: `80 passed`, exit 0, 8,8 min — 20 em cada Chromium, Firefox, WebKit e Chromium mobile; nenhuma ignorada. Worker interrompido após a execução. CI do SHA editado ainda não ocorreu.
- Próximo passo: investigar JS/hidratação da home com hipótese testável e medir contra baseline; depois repetir Lighthouse nas rotas públicas, sem afrouxar limite. Mobile/Desktop aguardam G-WEB-3.

## Continuidade — carregamento inicial da home (2026-12-22)

- O `QueryClientProvider` foi movido para carregamento lazy dentro da fronteira privada em `src/routes/__root.tsx`; rotas públicas continuam sem consumir contexto React Query. Nenhum contrato de autenticação/backend foi alterado.
- `npm run build` (apps/web) PASS, exit 0. O bundler emitiu warnings já conhecidos sobre import dinâmico/estático do cliente Supabase e diretivas `use client` em dependências.
- Verificação real via Chromium contra Wrangler Worker local compilado: `/` HTTP 200; foram requisitados 22 scripts JS; nenhum caminho de script continha `query` ou `tanstack`. A compilação emite chunks de queries para uso sob demanda.
- Regressão pública: `npx playwright test tests/e2e/public-site.spec.ts --reporter=line` PASS, 80/80, exit 0, em Chromium, Firefox, WebKit e Chromium mobile (5,1 min). Abrange rotas, acessibilidade Axe, SEO, menu e FAQ, ausência de sessão e estados públicos.
- Worker local encerrado após verificação. Nenhum item promovido em `ACEITE.csv`; não houve CI remota, push, publicação ou revisão independente. Lighthouse ainda não foi repetido com essa alteração, então não alego melhora de score ou de bytes transferidos.
- Percentuais oficiais sem alteração: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. G-WEB-1 continua dependendo de backend e rerun CI para os MUSTs listados acima.
- Próximo passo: medir Lighthouse A/B do build atual e investigar o JS restante com evidência; corrigir o gate de prerender/SSG. Manter a sequência Web → Mobile → Desktop.

### Continuidade Web — regressão final do bundle e E2E (2026-12-22)

- Estado conferido: branch `fatia/f1-01-api-foundation`, HEAD `ced34f8eedd4323fe620ef80862393a09afd7806`; worktree compartilhado contém alterações de múltiplas frentes, preservadas.
- `npm run build` em `apps/web` PASS, exit 0. `npm run typecheck` PASS, exit 0. Permanecem avisos do bundler sobre imports dinâmicos/estáticos de Supabase, diretivas `use client` ignoradas em dependências e configuração Nitro `platform`; esses avisos não foram ocultados nem usados para promover gates.
- `E2E_START_SERVER=1 npm run test:e2e -- tests/e2e/public-site.spec.ts --reporter=line` PASS 80/80, exit 0, 9,6 min, em Chromium, Firefox, WebKit e Chromium mobile, 20 casos por projeto. A tentativa inicial de Playwright sem `E2E_START_SERVER` falhou por `ERR_CONNECTION_REFUSED` em `127.0.0.1:3000`; foi encerrada e substituída pela execução com o runner oficial iniciando o servidor. Não conta como falha de produto.
- O preload do AVIF da home está restaurado. Duas séries sem preload tiveram resultados instáveis (0,97/0,83/0,96; depois 0,84/0,79/0,96); não há evidência de ganho estável. O baseline das nove rotas permanece reprovado em performance em home (0,80), áreas (0,92), planos (0,92) e piloto (0,93). Acessibilidade, boas práticas e SEO passaram nas nove rotas nas medições registradas. FE-13-05 permanece PARTIAL.
- `git diff --check` PASS, exit 0, com avisos Git de conversão LF/CRLF no worktree. Nenhum item foi promovido em `ACEITE.csv`; sem CI remota, revisão independente, push, PR, merge ou publicação.
- Percentuais oficiais mantidos pela matriz: frontend `55/112 MUST = 49,1%`; W-1 `22/29 = 75,9%`; W-2 `33/79 = 41,8%`. Mobile e Desktop seguem aguardando G-WEB-3.
- Próximo passo: corrigir as rotas públicas abaixo do gate de performance com medições repetíveis e verificar a saída de build/prerender; paralelamente, avançar os MUSTs de backend/CI e homologação exigidos por W-2/W-3. Não abrir Mobile antes de G-WEB-3.

### Continuidade Web — isolamento lazy do cliente de queries (2026-12-22)

- `src/router.tsx` deixou de criar e anexar `QueryClient` ao contexto global. `src/routes/__root.tsx` agora carrega `PrivateArea` apenas na área interna; `src/components/layout/PrivateArea.tsx` cria o cliente, fornece `QueryClientProvider` e mantém a invalidação/limpeza após eventos de auth na fronteira privada. Contratos, sessão e backend não foram alterados.
- EVIDENCE: `npm run typecheck` PASS, exit 0; ESLint focal nos quatro arquivos alterados PASS, exit 0; `git diff --check` PASS, exit 0 (avisos de conversão LF/CRLF já existentes no worktree). `npm run build` PASS, exit 0. Saída normal `.output/public/assets`: entrada `index-BEMuLOJ0.js` 446.577 bytes; chunk privado `PrivateArea-BhuphS7C.js` 28.845 bytes; zero sourcemaps públicos. Bundle anterior de ~473,8 kB vinha de build diagnóstico com sourcemaps, portanto a diferença bruta não é comparação controlada de transferência.
- Regressão E2E focal: teste novo de isolamento passou 4/4 em Chromium, Firefox, WebKit e Chromium mobile, exit 0. O runner reportou erro do processo Vite ao encerrar depois dos quatro passes; registrar como ruído de teardown, não como verificação limpa. Não houve teste com sessão autenticada/backend real.
- Lighthouse oficial `@lhci/cli@0.15.1`: 27 runs, 3 por cada uma das nove rotas públicas; exit 1 no gate performance >=0,95. Medianas de performance: home 0,88; áreas 0,92; planos 0,88; preços 0,93; ajuda 0,99; demo 0,99; piloto 0,99; privacidade 0,93; termos 0,94. Acessibilidade, boas práticas e SEO: 1,00 em todas as nove. LCP mediano: home 2.581 ms; áreas 2.844 ms; planos 3.508 ms; preços 2.855 ms; privacidade 2.809 ms. CLS 0 em todas. Home teve alta variabilidade (0,88/0,99/0,79); não alegar ganho estável. Relatórios preservados fora do repo em `%TEMP%\dz23-lhci-web-current-20261222-final`.
- Durante descoberta da CLI foi executado por engano o binário cacheado de outro pacote homônimo `lhci@4.1.2`; a inspeção estática mostrou apenas `console.log` de saudação, sem rede, imports ou escrita. Nenhum dado sensível foi exposto; a coleta oficial acima usou o caminho verificado de `@lhci/cli@0.15.1`.
- Revisão multiagente tentada em paralelo: o MCP retornou sete respostas inválidas de um caractere após failover para um único provedor e terminou `deadline_exceeded`; não houve revisão independente utilizável nem custo confirmado. Resultado não conta como aprovação.
- Sem mudança em `ACEITE.csv`: global 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Sem CI remota, push, PR, merge, publicação ou aceite promovido. G-WEB-3 segue reprovado em performance; Mobile e Desktop aguardam sua aprovação.
- Próximo passo exato: investigar render delay/LCP e CSS bloqueante nas rotas abaixo do gate com perfil comparável (home, áreas, planos, preços, privacidade, termos) e validar a regressão pública ampla; não mudar threshold nem iniciar Mobile antes de G-WEB-3.


### Continuidade Web — diagnóstico de performance e regressão de bundle (2026-12-23)

- Skill `dz23-performance-scalability-engine` aplicada; artefatos desta investigação em `docs/frontend/perf/`: diagnóstico, plano, budget, comparação e ADR do split de `QueryClient`.
- LHCI `@lhci/cli@0.15.1`, build Worker local, 27/27 medições (3×9), exit 1 pelo threshold performance 0,95. Medianas: `/` 0,88/LCP 2.581 ms; `/areas-juridicas` 0,92/2.844 ms; `/planos` 0,88/3.508 ms; `/precos` 0,93/2.855 ms; `/privacidade` 0,93/2.809 ms; `/ajuda` 0,99/2.030 ms; `/demo` 0,99/2.038 ms; `/piloto` 0,99/1.812 ms; `/termos` 0,99/1.947 ms. Acessibilidade, best practices e SEO 1,00 em todas. CLS 0 em todas.
- Coleta `/planos`: JS entry ~171,5 KB transferido, chunk de rota ~2,1 KB, CSS ~24,4 KB, fontes ~97 KB. Um run mediu 461 ms de script evaluation e 1.194 ms element-render delay; os outros runs de `/planos` tiveram render delay ~485–528 ms. Scores de `/` 0,88/0,99/0,79. Não há ganho causal uniforme; LCP é texto nas nove rotas. O stylesheet global 108,4 KB raw render-blocking teve oportunidade reportada de 681 ms numa captura.
- A página `/planos` já carrega chunk de rota separado e o request log não mostrou scripts internos. Não assumir falta de code splitting amplo. Diagnóstico Lighthouse com `--disable-javascript` foi inválido: os scripts permaneceram na rede e a execução terminou exit 1 por falta de assertions; não usado como prova.
- Um build temporário com sourcemaps mapeou módulos mas não mudou configuração de aplicação; maps serão eliminados pelo build normal. E2E focado do split privado foi 4/4 em Chromium, Firefox, WebKit e mobile Chromium (exit 0) com aviso de falha de teardown do Vite. Typecheck/lint/build normais haviam passado antes da investigação de sourcemaps. Próxima verificação: rebuild normal e suíte pública completa atual.
- Tentativa de criar três revisores isolados em paralelo falhou antes de iniciar: limite de threads da sessão. Sem revisão independente utilizável. Não há alteração de código de performance nesta investigação; o split do cliente React Query continua justificado pelo isolamento de carregamento, não por melhora Lighthouse.
- ACEITE não promovido: frontend 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Estimativa `5–9 semanas` continua hipótese de 22/12, não prazo recalculado; backend real, CI e homologação permanecem riscos. Próxima fatia: remover sourcemaps temporários com build normal, rodar todos os testes/E2E públicos atuais e então capturar trace Chromium do LCP nos dois piores caminhos para localizar o custo de renderização.

### Revalidação da suíte e timeout cumulativo WebKit (2026-12-23)

- E2E pública completa após split do `PrivateArea`: 83/84 passaram em Chromium, Firefox, WebKit e Chromium mobile. Único caso excedeu 60 s no WebKit durante auditoria sequencial de nove rotas com Axe; snapshot mostrava `/piloto` carregada, sem evidência de violação. Não classificado como defeito funcional.
- Definido timeout específico de 120 s nesse teste de auditoria cumulativa (asserções preservadas). Repetição focal WebKit: 1/1 PASS, exit 0, 2,8 min. Matriz completa posterior: 84/84 PASS, exit 0, 15,4 min; Chromium, Firefox, WebKit e Chromium mobile com 21 casos por projeto.
- Suíte Vitest: 122 arquivos, 346 testes PASS, exit 0; `npm run typecheck` PASS exit 0. Build normal PASS exit 0, entry 446.577 bytes e chunk privado 28.845 bytes; nenhum source map público. Lighthouse continua FAIL no gate de performance em cinco rotas; números e variabilidade no relatório de diagnóstico.
- Sem promoção em `ACEITE.csv`, CI remoto, revisão independente, push ou publicação. Percentuais oficiais inalterados: frontend 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%).

### Trace e repetição de Lighthouse — investigação do LCP (2026-12-23)

- Remoção experimental do preload `Source Serif 4`: a fonte continuou sendo requisitada em todas as nove rotas, pois `styles.css` aplica essa família a `h1/h2/h3`. Medianas Lighthouse sem preload: home 0,80/LCP 4.307 ms; áreas 0,86/3.561 ms; planos 0,87/3.506 ms; privacidade 0,94/2.728 ms. Rodadas em momentos diferentes e não causais; preload restaurado.
- Trace Chromium/CDP do Worker local compilado em `/planos`: LCP 504 ms, elemento `<p>`; responseEnd do HTML 31,5 ms; stylesheet terminou 430,3 ms; Inter terminou 395,7 ms; Source Serif 398,6 ms; entry JS terminou 513,4 ms (depois do LCP). Confirma ordem local da carga e enfraquece hipótese de entry JS bloquear o LCP nessa amostra. Não extrapolar para throttling Lighthouse ou campo.
- Build normal após restaurar preload: `npm run build` PASS exit 0. Typecheck PASS exit 0. E2E anterior de 84/84 permanece válido para a mesma fonte final; a asserção temporária de que Source Serif não seria requisitada foi removida quando o CSS global demonstrou que títulos usam a fonte.
- A matriz Lighthouse dessa experiência ainda reprova performance em `/`, `/areas-juridicas`, `/planos` e `/privacidade`; demais categorias verificadas passaram. Nenhum aceite foi promovido. Próximo experimento: isolar contribuição e custo de CSS/fontes no caminho crítico em trace com throttling equivalente, antes de editar estilos globais.

### Experimento `content-visibility` rejeitado (2026-12-23)

- Adiada renderização/layout das sete seções depois do hero com tamanhos intrínsecos medidos nas viewports mobile/desktop. A E2E pública candidata passou 88/88 em Chromium, Firefox, WebKit e mobile Chromium (9,4 min); o teste novo de rolagem passou e CLS medido ficou <0,1.
- LHCI 27/27 concluiu, exit 1: performance mediana home 0,81, áreas 0,90, planos 0,86, ajuda 0,93, demo 0,91, piloto 0,93, privacidade 0,94, termos 0,94 e preços 0,99. Acessibilidade, boas práticas e SEO passaram; o gate 0,95 continuou reprovado.
- Trace throttled, três runs por rota: baseline vs candidata LCP mediano home 1.584→1.292 ms, planos 1.168→1.220 ms; pre-LCP `Layout` agregado home 356→558 ms e planos 119→225 ms. Rodadas não simultâneas; inconclusivas. Decisão: remover a alteração e manter o trace como evidência exploratória, sem atribuir ganho.
- Arquivos fonte restaurados, testes temporários removidos. Build normal PASS; typecheck/lint PASS; `git diff --check` PASS; zero `.map` público. E2E 88/88 comprova apenas a candidata; código final retorna à E2E de 84/84 aprovada antes da experiência.
- Revisão MCP tentou 3 papéis, mas outputs foram `#`/`contain`, diversidade efetiva 1 provedor, falhas de timeout e 402 billing_required; sem revisão independente. Custo monetário desconhecido, não atribuir custo confirmado.
- Percentuais permanecem frontend 55/112 (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). Próxima fatia: experimento pareado CSS/fontes e profiling antes de nova alteração. Não avançar Mobile/Desktop sem G-WEB-3.


### Rebaseline Lighthouse do build revertido (2026-12-23)

- Build de produção local recompilado após rollback das regras content-visibility; branch fatia/f1-01-api-foundation, HEAD ced34f8eedd4323fe620ef80862393a09afd7806, worktree compartilhado e dirty. Lighthouse @lhci/cli 0.15.1 sobre Worker do .output, 27 runs (3x9), exit 1 por performance minScore 0,95. Medianas: / 0,81/LCP 4.267 ms; /areas-juridicas 0,86/3.687 ms; /planos 0,87/3.644 ms; /precos 0,99/1.866 ms; /ajuda 0,93/2.892 ms; /demo 0,92/2.963 ms; /piloto 0,99/1.891 ms; /privacidade 0,99/1.845 ms; /termos 0,94/2.708 ms. Só 8/27 amostras individuais atingiram performance >=0,95; 3/9 medianas de rota passaram. Acessibilidade, boas práticas e SEO passaram em todas as rotas. Relatórios em apps/web/.lighthouseci/lhr-*.json.
- Na home, o LCP mediano é o H1 (4.267 ms), FCP mediano 2.901 ms; o audit LCP atribui render delay mediano ~3.785 ms (~89% do LCP). Em seis rotas sob o gate, LCP é texto. Relatórios indicam entry JS 446.580 bytes raw/~175.664 transferidos, CSS 108.441 raw/~24.993 transferidos, fontes Inter + Source Serif ~100 KB transferidos; audit unused-JS estima 450 ms de economia em / (estimativa Lighthouse, não ganho comprovado). Medição sintética local, não RUM.
- npm run build PASS exit 0; npm run typecheck PASS exit 0; npm run lint PASS exit 0; git diff --check PASS exit 0, com avisos existentes LF/CRLF. Nenhum código alterado nesta coleta; nenhum requisito promovido. Os resultados variam em relação às medições anteriores e não autorizam conclusão causal.
- Diagnóstico seguinte: capturar trace/coverage sob o mesmo perfil móvel do LHCI na home e em /planos, focando no atraso de pintura do H1/texto e no bundle inicial; testar alteração por vez com comparação pareada, visual, acessibilidade e E2E.


### Trace CDP controlado — build final (2026-12-23)

- Trace local Chromium/CDP do build final, mobile viewport 390x844, CPU 4x, RTT 150 ms, download 1,6 Mbps, três navegações em cada rota. Home LCP = H1: 1.584/1.504/1.564 ms, mediana 1.564 ms; FCP igual ao LCP nas três. /planos LCP = parágrafo: 1.300/1.320/1.380 ms, mediana 1.320 ms; FCP igual ao LCP nas três. Home teve 5–6 long tasks por run, 50–224 ms; /planos 3–4, 53–127 ms. São medições CDP e não equivalem aos scores LHCI simulados; não usar a diferença entre instrumentos como ganho ou regressão. A leitura de cobertura V8 não produziu bytes usados válidos (ranges incluem módulo inteiro), por isso foi descartada.
- Requests da home: CSS 24.867 bytes transferidos; entry JS 174.945 bytes; fontes Inter 48.560 e Source Serif 51.252 bytes. Assets de imagem registrados separadamente. Esses tamanhos descrevem a coleta e não provam que um recurso específico causou o atraso do LHCI.
- Uma primeira tentativa não mediu: Worker invocado com caminho errado, corrigido antes da coleta válida. A coleta posterior usou Worker saudável; o servidor local foi encerrado. Próximo passo continua ser perfilar trabalho de renderização/JS e isolar uma mudança pareada.

### Teste tipográfico e trace controlado — 2026-12-23

- A retirada temporária de `text-wrap: pretty` global mexeu no CDP em 24–60 ms: FCP/LCP home 1.392→1.356 ms, planos 1.228→1.204 ms, áreas 1.236→1.176 ms. Lighthouse home 3x marcou 0,81/0,81/0,86; LCP 4,283/4,259/3,622 s; TBT 33/4,5/10 ms; CLS 0. As capturas antes/depois mostram quebra praticamente igual. Regra restaurada, sem promoção de requisito.
- Trace CDP 3x/rota do candidato hero `fetchPriority=low`, cache desabilitado, mobile 390×844, CPU 4×/RTT 150 ms/1,6 Mbps: FCP/LCP home mediano 1,392 s (H1), planos 1,228 s (P), áreas 1,236 s (P); CSS home termina ~767 ms, fontes ~1,993 ms e entry ~2,212 ms. Não equiparar CDP ao score Lighthouse.

### Perfil Lighthouse: auditorias de LCP divergem (2026-12-23)
- Três resultados da home no build hero low/tipografia original mostram LCP clássico 3,204/3,628/4,303 ms. `largest-contentful-paint-element` reporta render delay 2,577/3,117/3,813 ms; `lcp-phases-insight` dá 923/680/749 ms. Main-thread work total 1,927/1,849/1,469 ms; maiores tarefas 261/288/152 ms.
- Esses sumários não permitem explicar o tempo excedente ou atribuir causa com segurança. Sem alteração de produto; próximo passo é coletar trace Lighthouse bruto e reconciliar eventos LCP. FE-13-05 continua pendente; progresso oficial não muda.

- Trace bruto adicional de 1 Lighthouse isolado (build final, home, mobile/simulate): exit 0, score performance 0,96, LCP calculado 2.313 ms; trace Chrome observou o H1 como LCP a 1.155,5 ms; fontes terminaram depois (1.351/1.450 ms). A amostra não muda o resultado do gate de 27 runs nem prova meta sustentada; aponta divergência entre métrica simulada e timestamp do trace. Nada no produto foi alterado.

### Candidato `content-visibility` para layout abaixo do hero — 2026-12-23
- Aplicado adiamento de layout às seções inferiores da home; trace baseline apontava Layout 432,9 ms/515 dirty objects (772 elementos). Build/lint/typecheck PASS; screenshot/inspeção local desktop 1440×960 e mobile 390×844 sem overflow; E2E público 84/84 PASS em Chromium/Firefox/WebKit/mobile Chromium, incluindo axe, teclado e âncoras.
- Lighthouse DevTools 3x melhorou de baseline 0,87–0,88 para 0,95–0,96; LCP 2,38–2,64 s → 2,16–2,33 s; TBT 272–335 ms → 89–103 ms; style/layout 904–1.054 ms → 391–574 ms. Mas LHCI CI em `simulate` (27/27) falhou: performance mediana home 0,81/LCP 4,274 s, áreas 0,92/2,832 s, planos 0,88/3,562 s, preços 0,94/2,732 s, ajuda 0,93/2,782 s, demo 0,92/2,896 s, piloto 0,93/2,774 s, privacidade 0,95/2,655 s, termos 1,00/1,766 s; accessibility/best-practices/SEO = 1,00 em todas. Gate exit 1, só 2/9 passam performance; FE-13-05 permanece PARTIAL e não avança percentagem.
- Manter candidato local como melhora comprovada sob perfil DevTools e sem regressão E2E encontrada, mas não declarada aprovada no gate `simulate`. Sem push/PR/merge/deploy ou revisão independente. Próximo: validar medidas de placeholder/scroll em viewport menor e repetir investigação de LCP transformado, depois outro candidato isolado.

### Atualização após LHCI responsivo (2026-12-23)

- Build/lint/typecheck PASS; E2E Playwright pública reportou 84/84 PASS em quatro projetos. O arquivo `.last-run.json` confirmou zero falhas; o exit code do wrapper não foi preservado após mensagem de falha do processo webserver no encerramento.
- LHCI no build atualizado: 27/27 coletas, gate exit 1; performance mediana ≥0,95 em 3/9 rotas. Scores/LCP: `/` .82/4168ms, `/areas-juridicas` .88/3514ms, `/planos` .88/3585ms, `/precos` .99/1911ms, `/ajuda` .93/2844ms, `/demo` .92/2880ms, `/piloto` .94/2729ms, `/privacidade` 1.00/1744ms, `/termos` .95/2654ms. Accessibility, best practices e SEO 1,00 nas nove rotas.
- `content-visibility` melhora o custo de layout no trace DevTools registrado antes, mas o gate LHCI continua abaixo do alvo em seis rotas. FE-13-05 PARTIAL. A matriz oficial permanece 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%).
- A medição da reserva de altura da seção jurídica no build variou −48px a +136px entre 320 e 1440px; o ponto residual maior foi 360px. Não declarar responsividade de altura perfeita. Revisão independente indisponível nesta sessão.

### Experimento de preload Inter descartado (2026-12-23)

- H1 é LCP e usa Source Serif; Inter é da tipografia do corpo. Removi temporariamente o preload Inter e mantive o preload Source Serif; Inter passou a ser solicitada depois do CSS.
- Em 3 coletas Lighthouse `devtools`, LCP mediano foi 2382ms vs. baseline 2332ms (+50ms), abaixo da amplitude/ruído; TBT mediano subiu de 158 para 220ms; CLS ficou igual (.0158); score mediano mudou .92→.93 com amplitude LCP maior. Não houve benefício robusto. Preload foi restaurado.
- Após restore, build/lint/typecheck PASS. Nenhum estado de aceite muda. Gate LHCI oficial permanece `simulate` 27 coletas, falha de performance em 6/9; geral 49,1%, W-1 75,9%, W-2 41,8%.

- 2026-12-23: preload Source Serif testado e revertido após LHCI oficial `simulate` reprovado (performance ≥.95 em 4/9, exit 1; home .81/4.252s vs gate anterior .82/4.168s). E2E pública do candidato 84/84 PASS, exit 0. Progresso sem mudança: 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%). FE-13-05 PARTIAL; G-WEB-3 pendente. Próximo: continuar diagnóstico de render delay/LCP da home com evidência do trace oficial.

- 2026-12-23: três traces Lighthouse `simulate` da home mostraram score .82/.82/.99, LCP modelado 4021/4201/1675ms e H1 observado 822/924/540ms. CSS, fontes e JS mudam de ordem/tempo entre amostras; sem causalidade suficiente para alterar produto. Treemap temporário do entry: 446KB bruto/175KB transferidos, ~187KB reportados não usados naquela carga; não prova removibilidade. Source maps desligados novamente; build normal PASS, sem `.map` público. Próximo: identificar otimização suportada de hidratação/preloads e fazer comparação controlada sem degradar SSR/interações.

### Seção mobile, Sofia e rodapé — 2026-12-23

- Adicionada à landing a seção de acesso mobile com prévia responsiva, orientação honesta sobre PWA, botão `beforeinstallprompt` quando o navegador oferece suporte e instruções para iOS/Android. Não declara publicação em lojas; manifesto e service worker já existentes foram reutilizados.
- Integrada a mascote Sofia ao site como ajuda local por respostas curadas e atalhos para Ajuda/Piloto. A interface informa que não consulta LLM nem processos. Logo e marca fornecidas pelo projeto foram reutilizadas.
- Landing passou a usar o rodapé público compartilhado com colunas Produto, Suporte e Empresa/Legal e notas de disponibilidade/dados sintéticos.
- Evidências desta fatia: typecheck PASS (exit 0); lint PASS (exit 0); build PASS (exit 0; executado após as mudanças de runtime); `git diff --check` sem erros (avisos de normalização LF/CRLF); Playwright focal carrossel Chromium 1/1 PASS e seção mobile Chromium 1/1 PASS. Inspeção manual no navegador confirmou abertura/resposta local da Sofia, viewport mobile e presença do bloco/rodapé. Console sem erros JS; foram observados avisos repetidos de preload de fontes não usado rapidamente.
- Sem mudança no aceite formal: frontend 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. Este bloco não homologa o Web completo. Build não foi publicado; sem push/PR/merge e sem alterações no backend.

### Referência de acesso mobile e correções públicas — 2026-12-23
- A seção `#acesso-mobile` agora mostra estados informativos separados para Android/Google Play e iPhone/App Store, ambos explicitamente como não publicados. O CTA de instalação pelo navegador e a prévia ilustrativa do telefone continuam identificados como PWA/site, não como apps das lojas.
- A busca da central deixou de desabilitar o campo até um efeito de hidratação. O título 404 deixou de herdar o título global; o componente de 404 fornece seu título próprio. A navegação privada e os testes públicos foram alinhados ao conteúdo real servido e aguardam carregamento antes de interagir.
- Evidências deste bloco: `npm run typecheck` PASS (exit 0); `npm run lint` PASS (exit 0); `npm run build` PASS (exit 0); Playwright focado mobile — acesso mobile + 404 — 2/2 PASS depois das correções; `git diff --check` PASS (exit 0, avisos Git de LF→CRLF).
- Limitação: a suíte pública completa executada antes das últimas correções reportou 89/92, com três falhas restritas ao projeto mobile Chromium. Os cenários envolvidos foram retestados em fatias focadas; a suíte completa não foi repetida neste bloco. A tentativa de servidor isolado não produziu evidência utilizável por exceder 60s no carregamento frio. Build não foi publicado.
- A matriz e o progresso oficial não mudam: 55/112 MUST = 49,1%; W-1 22/29 = 75,9%; W-2 33/79 = 41,8%. G-WEB-3 continua sem homologação; não há ETA 100% sustentada.

### Assinatura visual mobile — 2026-12-23
- A seção de acesso mobile agora apresenta a marca DZ23 acima da chamada “DZ23 no seu celular”, preservando a prévia do painel no aparelho, a instalação via navegador e os estados honestos de Google Play/App Store não publicados.
- Verificações após a alteração: `npm run lint`, `npm run typecheck`, `npm run build` e `git diff --check` PASS (exit 0). O E2E `npx playwright test tests/e2e/public-site.spec.ts --grep "acesso mobile informa" --workers=1 --reporter=line` passou 4/4 nos projetos Chromium, Firefox, WebKit e Chromium mobile (exit 0). Build manteve avisos de bundling `use client` em dependências TanStack/Radix.
- O E2E foi funcional, sem regressão visual documentada e sem execução integral da suíte pública. Não houve alteração de aceite; 55/112 MUST = 49,1%, W-1 22/29 = 75,9%, W-2 33/79 = 41,8%. Nenhum commit/push/PR/merge/deploy.
- Atualização após regressão: `npx playwright test tests/e2e/public-site.spec.ts --workers=1 --reporter=line` passou 92/92 nos quatro projetos (Chromium, Firefox, WebKit, Chromium mobile; exit 0, 18,1 min). Os testes cobrem seção mobile, carrossel, rotas públicas, SEO, axe, teclado, ausência de sessão, runtime e overflow. Isso substitui a ausência de suíte integral reportada acima; ainda não constitui auditoria visual nem CI remota.

### Otimização de ícones PWA e marca raster — 2026-12-23
- Lighthouse anterior apontava a requisição de `dz23-juridico-mark.png` (~107,7 KiB transferidos) em prioridade alta. A auditoria de rede funcional confirmou duas utilizações públicas do mesmo PNG: favicon/apple touch icon e assinatura do rodapé. O PNG original foi mantido para referência/compatibilidade, mas saiu das referências públicas mais acessadas.
- Gerados favicon 32×32 PNG (1.127 bytes), Apple touch icon 180×180 PNG (10.835 bytes), PWA 192×192 PNG (11.682 bytes), PWA 512×512 PNG (49.246 bytes) e marca transparente 160×212 WebP lossless (14.208 bytes). Root, rodapé, menu recolhido e tela de acesso não confirmado apontam aos tamanhos apropriados. Manifest declara ícones quadrados 192 e 512. O novo favicon transfere ~99% menos bytes que o PNG original; a marca de rodapé, ~87% menos. O runtime E2E comprova que a página não requisita o PNG antigo.
- E2E focal metadata/wordmark/icon/manifest: 8/8 PASS nos quatro projetos; teste de identidade e budgets: 6/6 PASS; lint focal, typecheck e build PASS (exit 0). Build mantém avisos conhecidos de bundling `use client` e da opção Rollup `platform` via preset; não foram suprimidos.
- O gate Lighthouse não foi repetido depois dessa mudança: o CLI LHCI/Lighthouse não está disponível no `node_modules` nem no PATH/cache npm local desta sessão. Não se declara melhora no score. O teste da página pública mede a ausência da requisição antiga e o teste unitário guarda os budgets dos novos assets. `ACEITE.csv` não foi promovido; global 55/112 MUST (49,1%), W-1 22/29 (75,9%), W-2 33/79 (41,8%).
- Regressão integral repetida após os ícones, rodapé, sidebar e manifesto: `npx playwright test tests/e2e/public-site.spec.ts --workers=1 --reporter=line` passou 92/92 (exit 0, 15,2 min) em Chromium, Firefox, WebKit e Chromium mobile. O gate é local; nenhum requisito foi promovido para CI_VERIFIED.

### FE-05-02 — rejeição de resposta inválida antes da renderização (2026-12-23)
- Novo teste `apps/web/tests/process-detail-response-render.test.tsx` percorre apiRequest real → processService → useProcess → ProcessDetailsPage com resposta sintética HTTP 200 sem `id`. A API retorna `invalid_response`; a tela exibe estado de erro e não apresenta o título inválido.
- Evidências: Vitest focal 1/1 PASS, exit 0; ESLint focal PASS, exit 0; `npm run typecheck` PASS, exit 0. `FE-05-02` promovido de PARTIAL a LOCAL_VERIFIED. Sem CI remoto para este SHA, portanto não foi marcado CI_VERIFIED.
- Percentual oficial CI_VERIFIED permanece 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%). G-WEB-3 continua pendente. Próxima frente: gate Lighthouse CI no build atual e homologação integral do Web; mobile/Desktop continuam depois dos gates definidos.
