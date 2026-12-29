# CHECKPOINT — DZ23 Jurídico.IA

**Produto inteiro:** percentual indisponível até a AP-10. **Etapa atual:** 0, programa abrindo no Windows (G-BASE).
**Fatia de construção em andamento:** AP-01, preservada na branch local `fatia/ap-01-base-mike`. Este PR registra somente o adendo autorizado; não inicia AP-80b nem a próxima fatia de construção.

Uma linha por fatia. Detalhe fica no PR. Símbolos: ⬜ não começou · 🌗 em andamento · ✅ pronta · ⚠️ atenção · ❌ falhou · 🟣 espera o dono.

| Fatia | Estado | Evidência (comando, resultado e commit) | Revisões |
|---|---|---|---|
| AP-00 Conferir a pasta | 🌗 | [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23), `325afbb`; CI verde, 42 unitários e 66 integrações PostgreSQL. | Qwen aprovado; Antigravity sem parecer válido após duas tentativas. |
| AP-01 Importar base | 🌗 | Branch local `fatia/ap-01-base-mike`, cópia `08d2995`, evidências até `10b7307`; importação preservada sem push. | Identidade independente aprovada; revisão externa pendente. |
| Adendo papel timbrado | 🌗 | RQ-139 MUST G-APP-3; AP-80b após AP-80. Plano: 158 RQ / 126 MUST; check:plano 8/8. | Aguardam Qwen, Antigravity e Claude antes de integração. |

## Portões

| G-BASE | G-APP-1 | G-APP-2 | G-DESK | G-LOCAL-1 | G-APP-3 |
|---|---|---|---|---|---|
| ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## Esperando o dono

| Item | Trava | Pedido em |
|---|---|---|
| Proteger a `main` no GitHub | Recomendado já | |
