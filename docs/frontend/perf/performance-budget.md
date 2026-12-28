# Budget de performance — Web público

**Status do budget:** PARTIAL — gates locais existem e foram executados; performance reprova em cinco rotas. Dados de produção/RUM não disponíveis.

| Alvo | Métrica | Limite | Medido | Estado / ambiente |
|---|---|---:|---:|---|
| Cada rota pública | Lighthouse performance | ≥ 0,95 | 0,88–0,99 por rota (mediana de 3) | FAIL em `/`, `/areas-juridicas`, `/planos`, `/precos`, `/privacidade`; local/mobile simulado |
| Cada rota pública | Lighthouse accessibility | ≥ 0,95 | 1,00 nas nove | PASS local; não substitui leitor de tela manual |
| Cada rota pública | Lighthouse best practices | ≥ 0,95 | 1,00 nas nove | PASS local |
| Cada rota pública | Lighthouse SEO | 1,00 pelo plano | 1,00 nas nove | PASS local |
| Web público | LCP, field p75 | ≤ 2,5 s | não há RUM | NOT_VERIFIED |
| Web público | INP, field p75 | ≤ 200 ms | não há RUM | NOT_VERIFIED |
| Web público | CLS, field p75 | ≤ 0,1 | 0 no laboratório | LAB PASS; field NOT_VERIFIED |
| `/planos` | JS inicial transferido | ≤ 170 KB (referência da skill) | ~171,5 KB entry numa coleta | PARTIAL/FAIL marginal |
| `/planos` | CSS inicial transferido | ≤ 30 KB (referência da skill) | ~24,4 KB | PASS local |
| Navegação pública | TBT | ≤ 200 ms | mediana 4–29 ms por rota | PASS laboratório; proxy, não INP |

## Ambiente

Worker compilado local; Lighthouse CI versão 0.15.1; Chromium mobile com throttling simulado; três runs por URL; nenhuma conta real, dado real ou serviço de produção. Variabilidade de score alta em `/` e `/planos`. O threshold do repositório não foi alterado.

## Custos e riscos

- Alteração atual `PrivateArea`: não adiciona dependência ou serviço; seu custo é chunk privado de 28.845 bytes brutos e cobertura de autenticação real ainda pendente.
- Qualquer CSS assíncrono pode causar FOUC/CLS; qualquer redução de fontes pode trocar a identidade tipográfica ou alterar layout. Nenhuma dessas mudanças está aprovada sem regressão visual.
- CDN, RUM e teste em device real não estão configurados/medidos nesta etapa; não há custo de operação atribuído.

