# CHECKPOINT — DZ23 Jurídico.IA

**Produto inteiro:** percentual indisponível até a AP-10. **Etapa atual:** 0, programa abrindo no Windows (G-BASE).
**Fatia atual:** AP-10, extração determinística de portões. PR #35 aberto para `fase/app`; aguardando CI e revisões exigidas.

Uma linha por fatia. Detalhe fica no PR. Símbolos: ⬜ não começou · 🌗 em andamento · ✅ pronta · ⚠️ atenção · ❌ falhou · 🟣 espera o dono.

| Fatia | Estado | Evidência (comando, resultado e commit) | Revisões |
|---|---|---|---|
| AP-00 Conferir a pasta | 🌗 | Correção `426c8b7`; base `f74129f`: plano 8/8; API local 42/42; Ruff aprovado, 39 arquivos formatados; CI da base [52411703446](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52411703446) verde. ZIP: 2.997 arquivos idênticos à origem. Coleta unitária do CI ampliada; aguarda CI do novo commit. | Qwen aprovado em duas rodadas; Antigravity sem parecer após duas tentativas (exit 3). Integração pendente. |
| AP-10 Extração e expansão dos portões | 🌗 | `9464f24c`; `npm.cmd run check:plano`: 65/65 testes PASS; CI da branch [52661090616](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52661090616) verde; [PR #35](https://github.com/LMPrado-DZ23/juridico-ai/pull/35) aberto para `fase/app`. A matriz oficial final ainda não foi gerada nesta fatia; ambiguidades permanecem registradas pelo extrator. | Revisão independente e integração ainda pendentes. |
| Web — correção do título do documento | 🌗 | `4ab95997` enviado para `fatia/frontend-casca-qualidade`; teste focal e build local PASS. CI [52661684670](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52661684670) ainda em execução; não homologado. | Aguardando resultado do CI e revisão exigida. |

## Portões

| G-BASE | G-APP-1 | G-APP-2 | G-DESK | G-LOCAL-1 | G-APP-3 |
|---|---|---|---|---|---|
| ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## Esperando o dono

| Item | Trava | Pedido em |
|---|---|---|
| Proteger a `main` no GitHub | Recomendado já | |
