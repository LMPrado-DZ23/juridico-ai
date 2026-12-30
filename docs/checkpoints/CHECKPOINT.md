# CHECKPOINT — DZ23 Jurídico.IA

**Produto inteiro:** percentual oficial indisponível até a AP-10; a matriz atual contém `209 MUST`, ainda sem linhas homologadas. **Etapa atual:** 0, programa abrindo no Windows (G-BASE).
**Fatia atual:** AP-10, extração, expansão e matriz; AP-01 segue em revisão na fase/app. PR #35 está no SHA `a268b9ac`, com CI verde; revisões exigidas ainda pendentes.

Uma linha por fatia. Detalhe fica no PR. Símbolos: ⬜ não começou · 🌗 em andamento · ✅ pronta · ⚠️ atenção · ❌ falhou · 🟣 espera o dono.

| Fatia | Estado | Evidência (comando, resultado e commit) | Revisões |
|---|---|---|---|
| AP-10 Extração, expansão e matriz | 🌗 | Base atualizada no merge `cbfd33ea` e enviada para `fatia/ap-10-codex` no SHA `a268b9ac`; `docs/MATRIZ_ACEITE.csv` com 247 linhas, 209 MUST e 0 concluídas; `npm.cmd run check:plano`: 67/67 testes PASS; `npm.cmd run check:matriz`: 247/247 linhas conferidas nos dois sentidos; `git diff --check`: PASS. PR [#35](https://github.com/LMPrado-DZ23/juridico-ai/pull/35) com Plano/GOAL e API/lint/contratos/RLS verdes. 16 motores continuam `NAO_DECLARADO` por ausência de declaração no plano. | Qwen/Claude/Gemini indisponíveis nesta sessão; revisão independente e integração ainda pendentes. |
| AP-10b Segurança do código no CI | 🌗 | Branch limpa `fatia/ap-10b-codex-clean`, PR [#45](https://github.com/LMPrado-DZ23/juridico-ai/pull/45), baseada no AP-10 atual e sem alterações web. Inventário cobre seis lockfiles reais do programa; CycloneDX 1.5 e manifesto vinculados ao SHA; `node --test scripts/seguranca/*.test.mjs`: 30/30 PASS; CI de inventário, Plano/GOAL e API/lint/contratos/RLS verdes. | Revisão independente e integração ainda pendentes; SAST/SCA/segredos/licenças completos permanecem exigência NF-13. |
| Web — correção do título do documento | 🌗 | `4ab95997` enviado para `fatia/frontend-casca-qualidade`; teste focal e build local PASS. CI [52661684670](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52661684670) ainda em execução; não homologado. | Aguardando resultado do CI e revisão exigida. |
| AP-00 Conferir a pasta | ✅ integrada | [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23), SHA `325afbb`; CI verde: 42 unitários e 66 integrações PostgreSQL aprovados. | Qwen aprovado; Gibbs independente sem achados no diff; CI confirmado no SHA. Aguarda Antigravity (duas tentativas sem parecer); G-BASE aberto. |
| AP-01 Importar base | 🌗 | Cópia integral `08d2995`, árvore idêntica à oficial; ver AP01_ORIGEM.md. Verificador reproduzível: 16 ocorrências conhecidas, zero não classificadas; scanner bruto exit 1. 18 testes aprovados; 2.997 arquivos do ZIP comparados aos blobs. CI inclui a suíte; revisões das correções em andamento. | Identidade conferida por agente independente; triagem estática realizada; revisão externa pendente. |

## Portões

| G-BASE | G-APP-1 | G-APP-2 | G-DESK | G-LOCAL-1 | G-APP-3 |
|---|---|---|---|---|---|
| ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## Esperando o dono

| Item | Trava | Pedido em |
|---|---|---|
| Proteger a `main` no GitHub | Recomendado já | |

## Adendo autorizado durante a AP-01

O dono autorizou RQ-139 (papel timbrado), MUST G-APP-3, AP-80b S após AP-80, somente Etapa 4. Registro exclusivamente documental no [PR #24](https://github.com/LMPrado-DZ23/juridico-ai/pull/24), branch `fatia/adendo-papel-timbrado`, commit `f7540d9`. Não antecipar implementação; não copiar código da prévia para o produto; manter Mike adaptado no Windows. O PR ainda depende de revisões antes de integrar. A construção segue na AP-01; nenhuma nova fatia de construção iniciada.

## Previsão revisada por dia

Em cada checkpoint, informar data da avaliação, percentual oficial com numerador/denominador e SHA, estimativa de dias corridos restantes para a missão inteira e para o próximo portão, confiança e principal risco. Recalcular com avanço e dependências reais, sem descontar dias automaticamente. Uma estimativa parcial nunca será apresentada como prazo do projeto inteiro.

Avaliação de 30/12/2026: percentual oficial indisponível até AP-10; a baseline da matriz é 0/209 MUST homologados, mas não deve ser apresentada como percentual oficial antes do fechamento do AP-10. Dias corridos restantes para a missão inteira ainda não estimáveis. A referência vigente do plano é 10 dias de trabalho [H] para a Etapa 0; não foi convertida automaticamente em prazo corrido. Próximo portão: obter revisão independente e fechar AP-10/AP-10b. Risco principal: Qwen CLI esgotou os créditos semanais e os demais revisores configurados não estão autenticados; serviços Windows ainda não foram demonstrados. A próxima estimativa deve usar os pareceres e a prova Windows.

## Decisão de aceleração registrada

[PR #25](https://github.com/LMPrado-DZ23/juridico-ai/pull/25), SHA `7a98e76`, somente documentação: GOAL §§4, 5 e 9. Check do plano 8/8 e CI verde no run 52421450239. PR aguarda revisões formais, sem integração. A decisão direta do dono já aplicada à AP-00: [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23) mesclado por fast-forward e enviado à fase/app no SHA `325afbb`. Main preservada. Uma fatia integrada neste ciclo; amostra insuficiente para projeção por dez fatias. AP-10: extrator em worktree separado com 27 testes reexecutados pelo orquestrador e aprovados; não equivale a matriz completa nem percentual.

AP-01: Qwen terceira rodada no código `7236aa4` aprovado (exit 0), com um achado médio e observações baixas a tratar; segunda tentativa Antigravity também terminou sem parecer por timeout de 180s. Revisão substituta independente em andamento, sem integração da AP-01. AP-21 e AP-30 em reconhecimento somente leitura, sem construção sobre a base.
