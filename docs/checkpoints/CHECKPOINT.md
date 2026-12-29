# CHECKPOINT — DZ23 Jurídico.IA

**Produto inteiro:** percentual indisponível até a AP-10. **Etapa atual:** 0, programa abrindo no Windows (G-BASE).
**Fatia atual:** AP-01. AP-00 no PR #23, CI verde; integração aguarda parecer Antigravity.

Uma linha por fatia. Detalhe fica no PR. Símbolos: ⬜ não começou · 🌗 em andamento · ✅ pronta · ⚠️ atenção · ❌ falhou · 🟣 espera o dono.

| Fatia | Estado | Evidência (comando, resultado e commit) | Revisões |
|---|---|---|---|
| AP-00 Conferir a pasta | 🌗 | [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23), SHA `325afbb`; CI verde: 42 unitários e 66 integrações PostgreSQL aprovados. | Qwen aprovado; Antigravity sem parecer em duas tentativas. |
| AP-01 Importar base | 🌗 | Cópia integral `08d2995`, árvore idêntica à oficial; ver AP01_ORIGEM.md. Verificador reproduzível: 16 ocorrências conhecidas, zero não classificadas; scanner bruto exit 1. Sete testes aprovados. | Identidade conferida por agente independente; triagem estática realizada; revisão externa pendente. |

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
