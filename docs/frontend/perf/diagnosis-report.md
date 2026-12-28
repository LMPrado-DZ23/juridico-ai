# Diagnóstico de performance — Web público

**Data:** 2026-12-23  
**Escopo:** nove rotas públicas, `apps/web`, perfil Lighthouse mobile simulado  
**Instrumento:** `@lhci/cli@0.15.1`, configuração `apps/web/lighthouserc.cjs`, 3 execuções por rota  
**Alvo:** `/`, `/areas-juridicas`, `/planos`, `/precos`, `/ajuda`, `/demo`, `/piloto`, `/privacidade`, `/termos`  
**Budget:** performance ≥ 0,95 por rota; acessibilidade e boas práticas ≥ 0,95; SEO ≥ 0,95 no gate técnico, enquanto o requisito do plano pede SEO 1,00.

## Resultado

27 coletas concluídas; comando LHCI retornou **exit 1** pelo gate de performance. Acessibilidade, boas práticas e SEO tiveram mediana 1,00 nas nove rotas. Medianas de performance:

| Rota | Score | LCP mediano | TBT mediano | CLS |
|---|---:|---:|---:|---:|
| `/` | 0,88 | 2.581 ms | 26 ms | 0 |
| `/areas-juridicas` | 0,92 | 2.844 ms | 29 ms | 0 |
| `/planos` | 0,88 | 3.508 ms | 16 ms | 0 |
| `/precos` | 0,93 | 2.855 ms | 19 ms | 0 |
| `/ajuda` | 0,99 | 2.030 ms | 28 ms | 0 |
| `/demo` | 0,99 | 2.038 ms | 11 ms | 0 |
| `/piloto` | 0,99 | 1.812 ms | 20 ms | 0 |
| `/privacidade` | 0,93 | 2.809 ms | 4 ms | 0 |
| `/termos` | 0,99 | 1.947 ms | 8 ms | 0 |

As rotas `/`, `/areas-juridicas`, `/planos`, `/precos` e `/privacidade` ficaram abaixo do gate. LCP foi texto em todas as nove rotas: parágrafo em `/areas-juridicas`, `/planos`, `/precos`, `/privacidade` e `/termos`; H1 nas outras quatro. `/ajuda`, `/demo`, `/piloto` e `/termos` tiveram score mediano ≥0,99 apesar de amostras mais lentas.

## Evidência de carga

Em uma coleta de `/planos`, o navegador transferiu aproximadamente 171,5 KB do entry JS, 2,1 KB do chunk da rota, 24,4 KB de CSS e 97,2 KB de duas fontes. O audit estimou 72,1 KB de JS não usado no entry. A execução de script atribuída ao entry foi 461 ms nessa coleta. A inspeção da mesma página não encontrou scripts da área privada na lista de requests.

O CSS global tem 108,4 KB brutos e foi o recurso render-blocking reportado; um audit registrou 681 ms de desperdício potencial. O `renderDelay` variou entre rotas e execuções; `/planos` teve 1.194 ms em uma amostra e aproximadamente 485–528 ms nas outras. Na home, os scores foram 0,88 / 0,99 / 0,79. A variabilidade impede atribuir a diferença do score a uma causa única.

A rota já recebe chunk próprio: o entry de `/planos` é compartilhado e o chunk `planos-*.js` é carregado separadamente. Logo, a evidência atual não sustenta a hipótese simples de que faltava code splitting da página inteira.

## Limites

- Isto é laboratório local com rede e CPU simuladas. Não existe RUM, p75 de campo, INP real, distribuição por dispositivo ou observabilidade de hospedagem.
- As 3 amostras do gate são poucas para quantificar variância, e o score da home foi instável.
- O audit de LCP mostra correlação entre render delay, CSS e execução do entry, mas não prova que uma dessas causas isoladamente explique o atraso.
- Uma execução diagnóstica LHCI com flag de JavaScript desabilitado não foi válida: o relatório continuou carregando scripts e a CLI terminou por configuração sem assertions. Os dados dessa execução não são usados como evidência.
- A revisão de especialistas foi solicitada, mas não retornou resultado utilizável: a capacidade multiagente recusou novas threads por limite da sessão. Não houve revisão independente.

**JSONs Lighthouse:** `%TEMP%\dz23-lhci-web-current-20261222-final` (27 relatórios; fora do repositório).  
**Fonte da medição:** `apps/web/lighthouserc.cjs` e `apps/web/scripts/lighthouse-server.mjs`.


## Trace Chromium — `/planos` com Worker de produção local (2026-12-23)

Executado via Playwright/CDP contra o Worker gerado por `npm run build`, viewport desktop local, sem throttling Lighthouse. Esse trace explica a ordem de requisições, mas seus tempos brutos não são comparáveis às medições mobile simuladas. O LCP observado foi o parágrafo de preços em 504 ms; CSS terminou em 430 ms, Inter em 396 ms e Source Serif em 399 ms. O entry JS terminou de baixar em 513 ms, depois do LCP. Isso enfraquece a hipótese de que avaliação do entry JS esteja bloqueando esse paint neste cenário; o stylesheet e as fontes são anteriores ao LCP.

Uma amostra CDP não demonstra a causa das medianas Lighthouse nem representa aparelhos de campo. O resultado direciona o próximo experimento para o caminho crítico de CSS/fontes e sua relação com a renderização inicial. Não foi alterada a implementação nem o threshold a partir deste trace.

## Medição CDP atual e hipótese tipográfica (2026-12-23)

No Worker compilado do candidato hero low, 3 navegações por rota sob 4×CPU/150 ms/1,6 Mbps/cache desabilitado: FCP/LCP home 1.392 ms (H1), planos 1.228 ms (P), áreas jurídicas 1.236 ms (P). No hero home, responseEnd de CSS ~767 ms, LCP ~1.392 ms, fontes ~1.993 ms, entry JS ~2.212 ms; image hero ~20 KB e priority Low, termina ~1,55 s. Em outra amostra de navegação, document responseEnd ~270 ms e DOMContentLoaded ~775 ms; FCP/LCP 1.336 ms; 564 nós DOM.

Foi testada a retirada de `text-wrap: pretty`: diferença de CDP 24–60 ms, e Lighthouse home .81/.81/.86 com LCP mediano 4.259 ms. Regra restaurada. O CDP confirma que o texto pinta antes do fim das fontes/entry neste perfil, mas não explica a modelagem Lighthouse de LCP >3 s. Investigar trace Lighthouse main-thread/StyleLayout no ponto pré-FCP sem trocar CSS/fonte por hipótese não localizada.

## Discrepância entre auditorias de LCP (2026-12-23)

- Releitura dos três LHR da home, build hero `fetchPriority=low` com tipografia original, porta 3000 (`lhr-1798001361544`, `...1401493`, `...1423856`). LCP clássico: 3,204 / 3,628 / 4,303 ms; a auditoria `largest-contentful-paint-element` atribui 2,577 / 3,117 / 3,813 ms a render delay. `lcp-phases-insight` no mesmo JSON informa só 923 / 680 / 749 ms de element render delay.
- Main thread total nos mesmos relatórios: 1,927 / 1,849 / 1,469 ms. Tarefas individuais maiores: 261 / 288 / 152 ms. Há trabalho de layout, script e `other`, mas a diferença de 1,8–3,1 s entre auditorias não fica explicada por essas tarefas.
- Conclusão: os relatórios resumidos não bastam para localizar causa. Não atribuir o atraso a hidratação, fonte ou imagem sem trace; a figura LCP é o H1 SSR. Próxima ação: capturar trace bruto de uma execução Lighthouse controlada e reconciliar os timestamps antes de alterar código. Gate permanece reprovado; FE-13-05 não promovido.

## Trace bruto Lighthouse — primeira amostra (2026-12-23)

- Lighthouse CLI local (`lighthouse@0.15.1`), produção local Wrangler, home, mobile, método simulate, `--save-assets`: exit 0. Resultado desta única amostra: performance 0,96; LCP simulado 2.313 ms; trace Chromium registra `firstContentfulPaint` e `largestContentfulPaint::Candidate` do H1 a 1.155,5 ms após o início da gravação. O primeiro byte da resposta HTML ocorreu a ~153,8 ms; DCL principal a ~774 ms.
- Inter font e Source Serif aparecem `RemoteFontLoaded` a 1.350,7 e 1.450,2 ms, depois do LCP observado no trace; fontes não explicam o primeiro paint/LCP desta amostra. O CSS e JS são solicitados a ~162 ms. A imagem hero não é o LCP (o H1 é).
- O resultado Lighthouse transformado/simulado (2.313 ms) diverge do evento de paint observado no trace (1.155,5 ms). Isso reforça que o relatório antigo, sozinho, não identifica causa; é uma pista de simulação/telemetria e precisa de repetições para estimar estabilidade. Não prova que performance real esteja dentro da meta e não promove FE-13-05. O worker local foi encerrado. Trace bruto temporário removido após extração dos eventos; não ficou artefato grande no diretório de build.

## `content-visibility` em seções inferiores — candidato 2026-12-23

- Trace DevTools identificou `Layout` de 432,9 ms com 515 dirty objects de 515 (`elementCount` 772 no `UpdateLayoutTree`) antes do primeiro LCP da home. Candidato CSS: `#conteudo-principal > section:not(:first-child) { content-visibility: auto; contain-intrinsic-size: auto 760px; }` dentro de `@supports`; HTML/SSR e conteúdo semântico permanecem.
- Build, lint e typecheck passaram (exit 0); E2E público 84/84 passou (exit 0) nos quatro projetos e inclui Axe/teclado/âncoras. Inspeção screenshot em mobile 390×844 e desktop 1440×960 mostrou hero e seções navegadas presentes; scrollWidth igual à largura de viewport.
- Triagem DevTools da home, 3x candidato: performance 0,96/0,95/0,95; LCP 2.155/2.334/2.252 ms; TBT 103/89/101 ms; style/layout 391/561/574 ms. Baseline imediatamente anterior em DevTools: 0,87/0,87/0,88; LCP 2.640/2.380/2.442 ms; TBT 272/335/286 ms; style/layout 1.054/911/904 ms. Houve melhora consistente nesse perfil.
- Gate CI LHCI 0.15.1 (`simulate`), nove rotas × três, exit 1. Median performance/LCP: `/` 0,81/4.274 ms; `/areas-juridicas` 0,92/2.832 ms; `/planos` 0,88/3.562 ms; `/precos` 0,94/2.732 ms; `/ajuda` 0,93/2.782 ms; `/demo` 0,92/2.896 ms; `/piloto` 0,93/2.774 ms; `/privacidade` 0,95/2.655 ms; `/termos` 1,00/1.766 ms. Performance passa em 2/9; accessibility, best-practices e SEO são 1,00 em 9/9. O candidato não fecha FE-13-05/G-WEB-1 e permanece local como melhoria parcial do perfil DevTools; não atribuir aprovação ao Web.
- Não houve revisão independente devido ao limite de threads de agentes da sessão; não declarar homologação visual independente. Próxima ação: comparar comportamento de scroll/placeholder da área jurídica em perfis menores e medir a causa do render delay no modo `simulate`, sem alterar o limiar.

## Placeholder responsivo e regressão pública — 2026-12-23

- Ajustado `contain-intrinsic-size` da seção `#areas-juridicas` por breakpoint (2570px abaixo de 640px, 1325px de 640–1023px e 966px a partir de 1024px), estimado pelas alturas observadas da seção ativada, descontando o padding vertical do wrapper.
- Build, lint e typecheck foram executados depois do CSS responsivo, todos exit 0. E2E público repetido após o ajuste: 84/84 PASS em Chromium, Firefox, WebKit e Chromium mobile, exit 0 em 4,2 min.
- Rolagem instrumentada em 320, 390, 768 e 1024px ainda observou variações de `documentElement.scrollHeight` em diversos pontos. Essa medida global também reage à ativação de outras seções/componentes lazy e não isolou o tamanho da seção jurídica; não comprova correção nem regressão específica do placeholder. A área continua sem comparação controlada do `getBoundingClientRect` imediatamente antes/depois da ativação.
- O gate Lighthouse completo não foi repetido após esse ajuste responsivo. Portanto, os resultados LHCI registrados na seção anterior pertencem ao candidato genérico e não validam este CSS atualizado. FE-13-05 continua PARTIAL; nenhuma promoção de aceite.
- `git diff --check` exit 0, com avisos de normalização LF/CRLF no working tree. Nenhuma revisão independente disponível nesta sessão.

## Placeholder refinado e gate LHCI completo — 2026-12-23

- O breakpoint da seção jurídica foi refinado após medição direta: até 359px usa `2634px`; de 360–639px usa `2438px`; de 640–1023px `1325px`; a partir de 1024px `966px`. As reservas equivalem aos tamanhos estimados do conteúdo, além do padding existente.
- Medição Playwright no build produção, ativando sequencialmente as seis cartas: diferenças entre altura provisória e ativada foram 0px (320px), +136px (360px), 0px (390px), 0px (768px), 0px (1024px) e −48px (1440px). Isto reduz o deslocamento nos tamanhos medidos, mas mostra que não há ajuste perfeito contínuo na faixa 360–639px.
- Build, lint e typecheck executados depois da mudança: PASS, exit 0. E2E pública: `test-results/.last-run.json` registra `passed`, `failedTests: []`, após 84 casos em quatro projetos. O encerramento do processo webserver escreveu um erro de lifecycle ao sair; o status do Playwright permaneceu `passed`. A saída final do wrapper não foi preservada, então o exit code do wrapper fica NOT_VERIFIED.
- LHCI 0.15.1, configuração idêntica ao workflow, 27/27 coletas; assertions exit 1. Medianas performance/LCP (ms): `/` 0,82/4.168; `/areas-juridicas` 0,88/3.514; `/planos` 0,88/3.585; `/precos` 0,99/1.911; `/ajuda` 0,93/2.844; `/demo` 0,92/2.880; `/piloto` 0,94/2.729; `/privacidade` 1,00/1.744; `/termos` 0,95/2.654. Três das nove rotas alcançaram a meta ≥0,95. Acessibilidade, boas práticas e SEO: mediana 1,00 nas nove rotas.
- Gate permanece reprovado: FE-13-05 continua PARTIAL. Não promover percentual. JSONs LHCI correspondentes estão em `apps/web/.lighthouseci`. Nenhuma revisão independente realizada.

## Comparação `simulate` × throttling aplicado — 2026-12-23

- Lighthouse CLI 12.6.1, build atual, rota `/`, mobile e CPU/rede do perfil padrão Lighthouse. Execução diagnóstica separada, método `devtools` (não altera `lighthouserc.cjs`): score .93, LCP/FCP 2332 ms, TBT 158 ms, CLS .0158. O `largestContentfulPaint::Candidate` do trace coincide com 2332 ms e identifica o H1.
- Na amostra `simulate` do mesmo build, LHR informou LCP 4237 ms, enquanto o evento de paint do trace marcou o H1 a ~840 ms. A tabela observada de fases soma TTFB ~47 ms + render delay ~793 ms, também ~840 ms. Em outra amostra `simulate` do gate, LCP foi 3796 ms e a fase observada somou ~997 ms, novamente com divergência.
- Isso comprova diferença entre a métrica simulada e o evento observado nas amostras, mas uma única coleta `devtools` não prova desempenho sustentado nem causa do desvio. O gate CI permanece o método `simulate` e permanece reprovado. Próximo: repetir `devtools` em três coletas sob o mesmo build e perfilar a fase de renderização simulada para localizar a divergência; não trocar método nem thresholds do gate com base nesta amostra.
- Artefatos de trace e LHR diagnósticos foram gravados em `%TEMP%` fora do repositório. Nenhuma alteração de produto neste experimento.

## Repetição do throttling aplicado e trabalho da main thread — 2026-12-23

- Duas coletas adicionais Lighthouse 12.6.1 `devtools` na mesma home/build elevam a amostra diagnóstica a 3. Scores: .93/.92/.88 (mediana .92); LCP/FCP: 2332/2452/2302 ms (mediana LCP 2332 ms; amplitude 150 ms); TBT: 158/151/345 ms (mediana 158 ms); CLS .0158 nas três. O evento LCP observado no trace da primeira amostra foi 2332 ms e correspondeu ao valor Lighthouse.
- Em uma dessas coletas: main-thread breakdown 2,3 s (other 792 ms, script evaluation 706 ms, style/layout 613 ms, paint/composite 71 ms, parse HTML 55 ms, script parse/compile 22 ms). O audit `unused-javascript` estimou 148 KiB, dividido entre chunks `client` e `index`; o audit de render-blocking encontrou CSS, porém estimou 0 ms de economia. São sinais para investigação, não prova de causa isolada do LCP.
- Comparação diagnóstica dá resultado mais estável em LCP (~2,3–2,45 s) que o LHR `simulate` (~3,8–4,3 s no mesmo build), com 3 runs não gate `devtools` medianos de score .92. O gate oficial permanece `simulate`, exit 1; thresholds inalterados. Próximo experimento deve perfilar atribuição temporal dos 706ms de script evaluation e 613ms de style/layout e mapear o chunk `index` antes de uma divisão de código, para não transferir trabalho para depois do LCP nem quebrar hidratação/SSR.

## Experimento descartado: retirar preload Inter — 2026-12-23

- Evidência prévia: H1 é o LCP e usa Source Serif; Inter é usada no texto do corpo. No trace `devtools`, os requests de Inter/Source Serif completaram depois do paint LCP, então se testou remover somente o preload Inter, mantendo Source Serif.
- Três amostras antes vs. três depois no mesmo host, Lighthouse CLI 12.6.1, home/build equivalente, `devtools` mobile: baseline LCP mediano 2332 ms, TBT 158 ms, score mediano .92; sem preload Inter LCP mediano 2382 ms, TBT 220 ms, score mediano .93. CLS permaneceu .0158. A amplitude LCP do candidato foi maior (538 ms vs. 150 ms no baseline).
- Retirar preload atrasou a descoberta de Inter para ~1,8–2,3 s, depois da descoberta do CSS, mas o LCP mediano não melhorou e o TBT mediano piorou. Diferença LCP +50 ms não excede a variação observada; resultado não sustenta benefício. **Preload Inter restaurado** em `apps/web/src/routes/__root.tsx`.
- Após restauração: `npm run build`, `npm run lint`, `npm run typecheck` PASS, exit 0. O estado de produto voltou ao baseline do LHCI 27/27 descrito acima; nenhum novo gate `simulate` necessário para este rollback exato. Nenhum threshold alterado.

## 2026-12-23 — preload Source Serif, candidato rejeitado
- Candidato retirou somente o preload de Source Serif 4; preload Inter e CSS/font-face permaneceram. 3 execuções diagnósticas `devtools` na home tiveram score mediano .96, LCP 2.219 ms e TBT 62 ms, contra baseline .92/2.332 ms/158 ms. A melhora de laboratório não foi suficiente para aceite.
- E2E pública completa após o candidato: 84/84 PASS, quatro projetos (Chromium, Firefox, WebKit, mobile Chromium), exit 0, 7,8 min.
- Gate oficial `npx --yes --cache C:\Users\lmpra\AppData\Local\Temp\dz23-lhci-npm-cache @lhci/cli@0.15.1 autorun --config=./lighthouserc.cjs`, Lighthouse 12.6.1, `simulate`, 27 runs: exit 1. Medianas performance/LCP/TBT/CLS: `/` .81/4252ms/4,5ms/.0014; `/areas-juridicas` .92/2829ms/5ms/.0393; `/planos` .91/2863ms/25ms/.0007; `/precos` .99/1880ms/4ms/.0007; `/ajuda` .99/1907ms/7,5ms/.0089; `/demo` .91/2969ms/3ms/.0014; `/piloto` .92/2813ms/9ms/.0009; `/privacidade` .96/2355ms/9,5ms/.0009; `/termos` .99/1705ms/7,5ms/.0009. Score performance atingiu ≥.95 em 4/9 rotas. Assertions A11y, boas práticas e SEO sem reprovação; o runner apontou falhas só de performance.
- O gate piorou a mediana da home ante o gate anterior registrado (.82/4168ms) e continuou reprovado; embora algumas rotas tenham scores melhores, não há ganho sistêmico demonstrado. Source Serif preload restaurado em `apps/web/src/routes/__root.tsx`; mudança temporária rejeitada. Não relaxar thresholds.
- Progresso oficial não muda: 55/112 MUST (49,1%); W-1 22/29 (75,9%); W-2 33/79 (41,8%). FE-13-05 permanece PARTIAL; G-WEB-3 não aprovado. Sem revisão independente, CI remota, push, PR, merge ou deploy.
- Limites: Lighthouse é laboratório local com três amostras por rota; não há RUM/INP de campo. Os DevTools e `simulate` divergem e não são intercambiáveis. Próximo passo: investigar render delay e caminho crítico da home usando trace do gate, sem inferir causalidade só por score.

## 2026-12-23 — trace `simulate` com repetição e composição do entry
- Reconfirmado estado antes da coleta: HEAD `ced34f8`, worktree compartilhado dirty; Source Serif e Inter preloads presentes. Sem alteração de fonte/config de produto nesta investigação.
- Lighthouse 12.6.1 `simulate`, mobile, home, 3 execuções diagnósticas `--save-assets`: scores .82/.82/.99; LCP modelado 4021/4201/1675 ms (mediana 4021 ms); FCP modelado 2896/2716/1675 ms. Os eventos Chromium observados de H1-LCP foram 822/924/540 ms. A amplitude e a diferença entre a métrica modelada e o paint do trace impedem usar uma coleta diagnóstica para atribuição causal.
- No primeiro trace: H1 é LCP observado a 821,8 ms; CSS global requisitado +44,5/terminado +609,3 ms; Inter +46,4/+620,0 ms; Source Serif +46,6/+631,9 ms; entry `index` +44,7/+726,6 ms. Um Layout de 36,8 ms ocorre em +632,3 ms; execução inicial do entry aparece em +737 ms e continua em tarefas curtas até o candidato H1. Isso é sequência temporal, não prova de que JS cause o LCP modelado.
- No terceiro trace, CSS terminou +194 ms, as fontes aproximadamente +890/+905 ms e o H1 pintou +540 ms. `font-display: swap` e essa amostra não sustentam que aguardar as fontes seja condição necessária ao H1. Mesmo assim, os scores modelados são instáveis entre runs.
- Build diagnóstico temporário com `--sourcemap` permitiu analisar `script-treemap-data`; depois foi substituído por build normal. O entry tem 445.878 bytes não comprimidos / 175.253 transferidos, com 187.429 bytes classificados pelo audit como não usados nessa carga. Dentro do entry, react-dom representa ~209.9 KB, dos quais ~81.2 KB não foram executados no cenário; TanStack router-core ~66.1 KB, com ~31.2 KB não usados. A métrica de coverage em uma carga não demonstra que esse código seja removível sem afetar hidratação/navegação.
- Estado final de artefatos: `npm run build` PASS (exit 0); `*.map` em `.output/public` = 0; porta 3000 encerrada. `git diff --check` PASS (exit 0; avisos LF/CRLF em arquivos do working tree). Nenhuma alteração de produto ou promoção de requisito.
- Conclusão atual: fontes e CSS são parte da cadeia de renderização, mas nenhum teste isolou uma delas como causa principal do LCP simulado; JS não pode ser declarado bloqueador com esses traces. Próximo experimento precisa comparar uma alteração suportada no grafo de hidratação/preload mantendo SSR, rotas e interações, medindo a gate `simulate` sem mudar thresholds; caso não exista configuração de baixa superfície, continuar investigação de configuração e arquitetura antes de editar.
