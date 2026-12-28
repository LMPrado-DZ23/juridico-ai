# Plano de otimização — Web público

## Meta

Atender ao gate de performance do Plano Mestre: score Lighthouse mobile simulado ≥ 0,95 em cada rota pública; manter acessibilidade e boas práticas ≥ 0,95, SEO = 1,00 e CLS ≤ 0,1. Para Core Web Vitals de campo, LCP p75 ≤ 2,5 s permanece meta, mas ainda não pode ser verificado sem RUM.

## Ordem baseada na evidência

1. **Caracterizar a fase de renderização.** Capturar trace de Chromium contra o build Worker atual, incluindo fases de LCP, waterfall de CSS/fontes/JS e long tasks, repetido em `/planos` e `/areas-juridicas`. Diagnóstico anterior com JavaScript desabilitado não bloqueou scripts e foi descartado.
2. **Medir e separar o custo de hidratação.** Comparar a mesma página e aparelho simulado com o trace e Coverage JS habilitados. O entry transferiu ~171,5 KB em `/planos`; uma coleta atribuiu ~461 ms de avaliação ao entry. Determinar módulos/ranges responsáveis antes de mudar imports.
3. **Avaliar a composição de CSS.** O stylesheet global tem 108,4 KB brutos (~24,4 KB transferidos) e é render-blocking. Testar somente uma estratégia que preserve CSS crítico, SSR e primeira pintura correta; rejeitar async CSS sem estilos críticos se causar FOUC ou CLS.
4. **Aplicar uma alteração isolada e repetível.** Sem alterar contrato, autenticação ou gate. Repetir as mesmas três coletas da rota afetada, comparar traces, LCP, TBT, CLS e requests; em seguida executar o conjunto público completo.
5. **Guardar o limite.** Manter thresholds atuais em `lighthouserc.cjs`. Registrar o Lighthouse da saída real do build e, quando disponível, adicionar verificação no CI no SHA correspondente.

## Estado da hipótese

- Hipótese sustentada mas não causalmente confirmada: JS compartilhado e CSS podem contribuir para o atraso de renderização; a captura `/planos` aponta custo de execução do entry e CSS bloqueante.
- Hipótese refutada em sua forma ampla: a página não está sem split por rota; o request log mostra chunk `planos-*.js` carregado separadamente.
- Não fazer remoção de fonts, carregamento CSS assíncrono, desativação de hidratação ou troca de UI kit sem comparação visual, acessibilidade e performance controlada.

## Escopo não otimizado

RUM, hospedagem e TTFB de produção não foram medidos. CDN, compressão na borda, distância geográfica, INP real e dispositivo Android físico dependem do ambiente hospedado, fora desta captura local. Nenhuma expectativa de custo/ganho em produção está quantificada.


## Experimento concluído — preload da fonte serifada

Remover o preload global não removeu o download porque o CSS global aplica Source Serif aos títulos públicos. A fonte continuou na rede, mas passou a ser descoberta via CSS. No LHCI, home caiu de 0,88 (LCP 2.581 ms) para mediana 0,80 (LCP 4.307 ms), áreas de 0,92/2.844 ms para 0,86/3.561 ms; `/planos` ficou praticamente igual e privacidade variou para cima. As rodadas não são A/B causal. O preload foi restaurado; build normal posterior passou. Não alterar o preload sem um experimento pareado e visual.

**Próxima investigação:** gerar trace de navegação no Worker de produção local e mapear o custo de renderização (script/stylesheet/fonte) do elemento LCP em `/` e `/planos`. O diagnóstico no-preload reforça que o CSS global e a estratégia de fonte interagem, mas não identifica por si só a próxima alteração. Manter os thresholds Lighthouse atuais.

## Experimento rejeitado — seções `content-visibility` da landing

A hipótese era reduzir trabalho de layout/pintura abaixo do hero, usando alturas de referência medidas em 390×844 e 1440×900. O fluxo scroll mobile e a E2E pública completa (88/88, 4 engines) passaram com CLS <0,1. O trace throttled mostrou medianas LCP home 1.584→1.292 ms e `/planos` 1.168→1.220 ms, porém o custo agregado `Layout` antes do LCP aumentou na home 356→558 ms e planos 119→225 ms. A coleta Lighthouse (27 runs) terminou com oito URLs sob 0,95; variância alta não permite atribuir causalidade nem comprovar benefício geral.

**Removido após experimento.** Build final recompilado sem essas regras; não manter heurística incerta no design system. Próximo passo é analisar fases de carregamento CSS/fonts sob simulação pareada e buscar uma fatia com efeito mensurável nas páginas que falham. Gate e percentuais permanecem.


## Rebaseline atual e próxima investigação (2026-12-23)

Build de produção local recompilado após rollback das regras content-visibility; branch fatia/f1-01-api-foundation, HEAD ced34f8eedd4323fe620ef80862393a09afd7806, worktree compartilhado e dirty. Lighthouse @lhci/cli 0.15.1 sobre Worker do .output, 27 runs (3x9), exit 1 por performance minScore 0,95. Medianas: / 0,81/LCP 4.267 ms; /areas-juridicas 0,86/3.687 ms; /planos 0,87/3.644 ms; /precos 0,99/1.866 ms; /ajuda 0,93/2.892 ms; /demo 0,92/2.963 ms; /piloto 0,99/1.891 ms; /privacidade 0,99/1.845 ms; /termos 0,94/2.708 ms. Só 8/27 amostras individuais atingiram performance >=0,95; 3/9 medianas de rota passaram. Acessibilidade, boas práticas e SEO passaram em todas as rotas. Relatórios em apps/web/.lighthouseci/lhr-*.json.

O maior problema observado é render delay do conteúdo textual da dobra inicial: home ~3.785 ms (~89% do LCP), com H1 como elemento LCP. O bundle inicial é 446.580 bytes raw/~175.664 transferidos; audit estima 450 ms de unused JS na home. É estimativa Lighthouse, ainda precisa ser localizada por trace/coverage e validada em comparação pareada. Próximo alvo: home e /planos, mesmo build/ambiente e perfil, localizar tempo de pintura/hidratação e módulos executados. Não editar CSS/fontes com base em hipótese isolada.


## Trace diagnóstico pós-rebaseline (2026-12-23)

Trace local Chromium/CDP do build final, mobile viewport 390x844, CPU 4x, RTT 150 ms, download 1,6 Mbps, três navegações em cada rota. Home LCP = H1: 1.584/1.504/1.564 ms, mediana 1.564 ms; FCP igual ao LCP nas três. /planos LCP = parágrafo: 1.300/1.320/1.380 ms, mediana 1.320 ms; FCP igual ao LCP nas três. Home teve 5–6 long tasks por run, 50–224 ms; /planos 3–4, 53–127 ms. São medições CDP e não equivalem aos scores LHCI simulados; não usar a diferença entre instrumentos como ganho ou regressão. A leitura de cobertura V8 não produziu bytes usados válidos (ranges incluem módulo inteiro), por isso foi descartada.

O perfil confirma que o H1/texto aparece no primeiro conteúdo pintado nesse instrumento. Não explica por si só a diferença para o LCP simulado Lighthouse nem autoriza trocar fontes/CSS. A próxima alteração deve reduzir trabalho ou recursos críticos e provar resultado no LHCI sem regressão visual.

## Experimento rejeitado — retirar `text-wrap: pretty` global (2026-12-23)

O Chromium suporta e aplica `text-wrap: pretty` em 59 parágrafos da home. Removi temporariamente a regra global para medir custo de layout; no trace CDP mobile 390×844, 4× CPU, RTT 150 ms, 1,6 Mbps, cache desabilitado, medianas FCP/LCP mudaram home 1.392→1.356 ms, `/planos` 1.228→1.204 ms e `/areas-juridicas` 1.236→1.176 ms. A redução de 24–60 ms é pequena. Capturas mobile não mostraram diferença visual relevante.

Triagem Lighthouse da home 3x: scores 0,81/0,81/0,86, LCP 4.283/4.259/3.622 ms, TBT 33/4,5/10 ms e CLS 0. A mediana score 0,81/LCP 4.259 ms não demonstra ganho. **Decisão:** restaurar a regra para preservar o acabamento tipográfico; experimento rejeitado.

## Trace do candidato hero `fetchPriority=low` (2026-12-23)

Build Worker atual, 3 navegações por rota, viewport 390×844, 4× CPU, RTT 150 ms, 1,6 Mbps, cache desabilitado. Medianas FCP/LCP: home 1.392 ms (H1), `/planos` 1.228 ms (P) e `/areas-juridicas` 1.236 ms (P). Home: CSS responseEnd ~767 ms, LCP ~1.392 ms, fontes ~1.993 ms, entry JS ~2.212 ms. A imagem hero estava em prioridade Low e terminou ~1,55 s. O trace/CDP local não é equivalente ao Lighthouse simulado nem identifica sozinho o render delay adicional do gate. Gate formal continua falhando em sete rotas.
