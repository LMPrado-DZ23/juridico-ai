# Comparação de benchmark — Lighthouse Web

**Método:** `@lhci/cli@0.15.1`; 9 rotas × 3 amostras; Chromium mobile simulado; Worker local via `lighthouse-server.mjs`. Resultados abaixo são descritivos. Alterações no build e variância entre execuções impedem tratar a comparação como experimento causal A/B.

| Rota | Score anterior | Score atual | LCP anterior | LCP atual | Interpretação |
|---|---:|---:|---:|---:|---|
| `/` | 0,96 | 0,88 | 2.227 ms | 2.581 ms | regressão aparente; score atual varia 0,79–0,99 |
| `/areas-juridicas` | 0,89 | 0,92 | 3.443 ms | 2.844 ms | melhora aparente, sem atribuição causal |
| `/planos` | 0,85 | 0,88 | 3.838 ms | 3.508 ms | melhora aparente; ainda reprova |
| `/precos` | 0,99 | 0,93 | 1.938 ms | 2.855 ms | regressão aparente e alta variabilidade |
| `/ajuda` | 0,99 | 0,99 | 2.052 ms | 2.030 ms | sem mudança material |
| `/demo` | 0,99 | 0,99 | 2.028 ms | 2.038 ms | sem mudança material |
| `/piloto` | 0,99 | 0,99 | 1.977 ms | 1.812 ms | diferença descritiva |
| `/privacidade` | 1,00 | 0,93 | 1.717 ms | 2.809 ms | regressão aparente |
| `/termos` | 0,95 | 0,99 | 2.691 ms | 1.947 ms | melhora aparente |

## Conclusão

Não há ganho estável em todas as rotas. O score melhorou em áreas e planos, mas caiu em home, preços e privacidade; outros se mantiveram ou variaram. O split do `QueryClient` está comprovado estruturalmente no build e no E2E, porém este benchmark **não prova** que ele tenha melhorado performance. O bundle raw anterior de ~473,8 kB e o atual de 446,6 kB vieram de builds diagnósticos diferentes; não são uma comparação de transferência/compressão.

| Métrica de budget | Antes (mediana) | Atual (mediana) | Status |
|---|---:|---:|---|
| Lighthouse performance `/` | 0,96 | 0,88 | FAIL no atual |
| Lighthouse performance `/areas-juridicas` | 0,89 | 0,92 | FAIL |
| Lighthouse performance `/planos` | 0,85 | 0,88 | FAIL |
| TBT `/planos` | 34 ms | 16 ms | PASS ≤ 200 ms; comparação descritiva |
| CLS (rotas) | 0 | 0 | PASS ≤ 0,1 |
| Entry JS transferido em `/planos` | ~188,7 KB | ~177,0 KB (média de 3 requests) | acima do budget de referência de 170 KB |
| CSS transferido | não extraído de forma comparável | ~24,4 KB | dentro do budget de referência de 30 KB |

**Origem:** relatórios temporários anteriores em `%TEMP%\dz23-lhci-web-current-20261222-204230`; atuais em `%TEMP%\dz23-lhci-web-current-20261222-final`. A média de transferência exibida para JS é do total das requests script por amostra e não representa RUM.


## Experimento do preload da fonte serifada — 2026-12-23

Foi removido temporariamente o preload global de `source-serif-4-latin.woff2` e executado novamente o mesmo LHCI: 9 rotas × 3 amostras no Worker local. A fonte continuou sendo requisitada em todas as rotas porque o CSS global aplica Source Serif aos elementos `h1`, `h2` e `h3`; logo, a remoção não elimina os ~51 KB da fonte e faz o navegador descobri-la ao processar o CSS, depois da descoberta do preload.

| Rota | Com preload (rodada anterior) | Sem preload (experimento) | LCP sem preload |
|---|---:|---:|---:|
| `/` | 0,88; 2.581 ms | 0,80 (0,79/0,80/0,82) | 4.307 ms mediano |
| `/areas-juridicas` | 0,92; 2.844 ms | 0,86 (0,85/0,86/0,86) | 3.561 ms mediano |
| `/planos` | 0,88; 3.508 ms | 0,87 (0,88/0,85/0,87) | 3.506 ms mediano |
| `/privacidade` | 0,93; 2.809 ms | 0,94 (0,93/0,94/0,99) | 2.728 ms mediano |

A comparação não é prova A/B causal: são rodadas em momentos diferentes e Lighthouse varia. Ainda assim, não houve redução de requests nem ganho consistente; home e áreas tiveram medianas claramente menores sem remover a carga da fonte. O preload foi restaurado e o build normal recompilado com sucesso. **Decisão:** manter o preload; não contar esta tentativa como otimização.

## Experimento rejeitado — `content-visibility` nas seções públicas (2026-12-23)

Foi aplicada temporariamente contenção com `content-visibility:auto` e tamanhos intrínsecos nas sete seções após o hero da home. O teste de rolagem mobile passou com CLS acumulado <0,1; a suíte E2E pública completa passou 88/88 nos quatro projetos (9,4 min). Mesmo assim, o LHCI de 27 runs reprovou o gate performance em oito das nove URLs: `/` 0,81 (LCP 4.141 ms), `/areas-juridicas` 0,90 (3.266 ms), `/planos` 0,86 (3.170 ms), `/ajuda` 0,93 (2.887 ms), `/demo` 0,91 (3.049 ms), `/piloto` 0,93 (2.810 ms), `/privacidade` 0,94 (2.747 ms), `/termos` 0,94 (2.740 ms); `/precos` 0,99 (2.063 ms). Nenhuma rota alcançou 0,95 com estabilidade.

O trace mobile CDP de três navegações sob 4× CPU, 150 ms, 1,6 Mbps e cache desabilitado teve medianas de LCP home 1.584→1.292 ms e `/planos` 1.168→1.220 ms (baseline→experimento), mas soma das durações de `Layout` antes do LCP subiu de 356→558 ms na home e 119→225 ms em `/planos`. Rodadas em momentos diferentes, não são A/B causal e os sinais são conflitantes. A alteração acrescentava ~1 KB raw ao CSS global e não mostrou ganho uniforme de Lighthouse.

**Decisão:** remover as classes e regras experimentais. O build posterior voltou a produzir o CSS base de 108,44 KB raw; typecheck/lint passaram. Não promover aceite, não contar a prova E2E como ganho de performance e não declarar revisão independente: MCP retornou respostas inválidas de um caractere, diversidade observada de um único provedor; custos reportados como desconhecidos.


## Rebaseline do build final revertido — LHCI (2026-12-23)

Build de produção local recompilado após rollback das regras content-visibility; branch fatia/f1-01-api-foundation, HEAD ced34f8eedd4323fe620ef80862393a09afd7806, worktree compartilhado e dirty. Lighthouse @lhci/cli 0.15.1 sobre Worker do .output, 27 runs (3x9), exit 1 por performance minScore 0,95. Medianas: / 0,81/LCP 4.267 ms; /areas-juridicas 0,86/3.687 ms; /planos 0,87/3.644 ms; /precos 0,99/1.866 ms; /ajuda 0,93/2.892 ms; /demo 0,92/2.963 ms; /piloto 0,99/1.891 ms; /privacidade 0,99/1.845 ms; /termos 0,94/2.708 ms. Só 8/27 amostras individuais atingiram performance >=0,95; 3/9 medianas de rota passaram. Acessibilidade, boas práticas e SEO passaram em todas as rotas. Relatórios em apps/web/.lighthouseci/lhr-*.json.

A matriz anterior com content-visibility não representa o código atual; esta medição foi feita após rebuild do código revertido. CSS style-eP94lxIR.css: 108.441 bytes raw, ~24.993 transferidos na home; entry index-CMBuaHXU.js: 446.580 bytes raw, ~175.664 transferidos. Home LCP é H1; render delay mediano ~3.785 ms. O audit Lighthouse estima 450 ms de unused JS na rota. Esses números são sintéticos locais, não dados de campo. Nenhuma otimização foi demonstrada.


## Trace CDP final e limites do instrumento (2026-12-23)

Trace local Chromium/CDP do build final, mobile viewport 390x844, CPU 4x, RTT 150 ms, download 1,6 Mbps, três navegações em cada rota. Home LCP = H1: 1.584/1.504/1.564 ms, mediana 1.564 ms; FCP igual ao LCP nas três. /planos LCP = parágrafo: 1.300/1.320/1.380 ms, mediana 1.320 ms; FCP igual ao LCP nas três. Home teve 5–6 long tasks por run, 50–224 ms; /planos 3–4, 53–127 ms. São medições CDP e não equivalem aos scores LHCI simulados; não usar a diferença entre instrumentos como ganho ou regressão. A leitura de cobertura V8 não produziu bytes usados válidos (ranges incluem módulo inteiro), por isso foi descartada.

A extração de cobertura V8 retornou intervalos no nível do módulo e não permite calcular com validade os bytes realmente executados; descartada. LHCI continua sendo o gate formal, CDP serve como diagnóstico complementar. Não afirmar equivalência entre LCP CDP e scores Lighthouse.

## Trace e teste de `text-wrap: pretty` (2026-12-23)

A regra global foi removida temporariamente. Lighthouse home 3x sem a regra: scores 0,81/0,81/0,86, LCP 4.283/4.259/3.622 ms, TBT 33/4,5/10 ms, CLS 0. Mediana .81/LCP 4.259 ms não melhora o candidato anterior. CDP reduziu FCP/LCP somente 24–60 ms nas três rotas medidas. Screenshots mobile antes/depois quase iguais. A regra foi restaurada.

Trace atual do candidato hero `fetchPriority=low` (mobile 390×844, 4× CPU, 150 ms, 1,6 Mbps, cache desabilitado): home LCP H1 mediano 1.392 ms, CSS responseEnd ~767 ms, fontes ~1.993 ms e entry ~2.212 ms; planos LCP P 1.228 ms; áreas LCP P 1.236 ms. O hero terminou perto de 1,55 s com prioridade Low. Não comparar diretamente esses tempos aos scores Lighthouse simulados.
