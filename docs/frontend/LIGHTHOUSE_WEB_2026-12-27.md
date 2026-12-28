# Lighthouse do site público

## Evidência

- SHA avaliado `92c1018a606d72db8e425a27b9ca64da915d3c9c`.
- [Execução do CI](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52098854917) e artefato `lighthouse-reports`.
- Lighthouse 12.6.1, perfil móvel e limitação de rede simulada. Foram consideradas três execuções distintas por URL, identificadas por `fetchTime`. Os valores abaixo são medianas de laboratório.

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO | LCP ms | CLS | TBT ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 100 | 100 | 100 | 100 | 1754 | 0 | 50 |
| `/ajuda` | 100 | 100 | 100 | 100 | 1460 | 0 | 51 |
| `/areas-juridicas` | 100 | 100 | 100 | 100 | 1322 | 0 | 53 |
| `/demo` | 100 | 100 | 100 | 100 | 1310 | 0 | 51 |
| `/piloto` | 100 | 100 | 100 | 100 | 1317 | 0 | 49 |
| `/precos` | 100 | 100 | 100 | 100 | 1319 | 0 | 51 |
| `/privacidade` | 100 | 100 | 100 | 100 | 1596 | 0 | 53 |
| `/termos` | 100 | 100 | 100 | 100 | 1313 | 0 | 46 |

Os resultados cobrem as páginas públicas nesse ambiente. Métricas de campo, usuários autenticados e homologação integral de acessibilidade exigem evidências próprias. A promoção da matriz segue a revisão e aprovação previstas no plano.
