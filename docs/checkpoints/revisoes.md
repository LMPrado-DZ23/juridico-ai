# Revisões

Uma linha por lote. Falha de revisor não é aprovação.

| Data | Fatia e commit | Revisor | Resultado | Achados e o que foi feito |
|---|---|---|---|---|
| 2026-12-28 | AP-01, cópia `08d2995`, documentação `6ce9815` | Qwen qwen3.8-flash adversarial | REPROVADO em duas rodadas | Integridade comprovada separadamente; revisor recebeu hashes redigidos. Triagem estática das 16 ocorrências documentada, encerramento da revisão pendente. Sem push da cópia. |
| 2026-12-28 | AP-01, `08d2995` | Dirac, inspeção independente | PASS de identidade; triagem estática concluída | 2.997 blobs/modos idênticos ao manifesto; 16 ocorrências em fixtures/defaults de demonstração. Não equivale a homologação. |
| 2026-12-28 | AP-00, árvore sobre `f74129f` | Qwen `qwen3.8-flash`, duas rodadas | APROVADO, exit 0 nas duas | Sem crítico/alto; marcador explícito incorporado, comandos e limites registrados em AP00_BASELINE.md. |
| 2026-12-28 | AP-00, cópia git archive | Antigravity, primeira tentativa | NOT_VERIFIED, exit 3 | Tempo limite de 180 s sem parecer; segunda tentativa também encerrou com exit 3 e sem parecer válido; integração pendente. |
| 2026-12-28 | AP-00, `325afbb` | Gibbs, independente somente leitura | Sem achados no diff | Não recebeu conclusões do executor; conferiu workflow e layout por objetos Git. CI verde separado; integrada na contingência, aguarda Antigravity. |
| 2026-12-28 | AP-01, `7236aa4` | Qwen qwen3.8-flash adversarial, terceira rodada | APROVADO, exit 0 | Sem crítico/alto; comparação do ZIP aos blobs, caminhos, scanner e tabelas corrigidos em be0b6e9; nova rodada pendente. |
| 2026-12-28 | AP-01, `7236aa4` | Boole, independente somente leitura | Integridade confirmada, sem crítico/alto | Comparou os 2.997 conteúdos/modos com ZIP autorizado; não ratificou triagem humana prévia. Falta de testes verify() tratada na correção; reteste pendente. |
| 2026-12-28 | AP-01 | Antigravity, duas tentativas | NOT_VERIFIED | Ambas expiraram após 180 segundos sem parecer; contingência do dono aplicável, sem fechar portão. |
| 2026-12-30 | AP-12, auditoria de termos visíveis | Qwen/Antigravity/Claude | NOT_RUN | A derivação local ainda não foi revisada; nenhuma aprovação foi inferida do PR remoto empilhado. |
| 2026-12-30 | AP-12, commit `53081c05` | Qwen `qwen3.7-max` adversarial | REQUEST_CHANGES | Achado alto: workflow não disparava para frontend/Word; quatro achados médios no scanner. Correção local aplicada para gatilhos, TypeScript, propriedades entre aspas, JSX multilinha, atributos HTML e ordem do gate. O parecer original ficou incompleto por incluir untracked; não é aprovação. Reteste local PASS; nova revisão e CI pendentes. |
| 2026-12-30 | AP-12, commit `13c76c2e` | Antigravity, tentativa 1 | NOT_AVAILABLE | Modo headless tentou comando e recebeu negação automática de permissão; não produziu parecer. Não tratado como aprovação. |
| 2026-12-30 | AP-12, commit `13c76c2e` | Antigravity, tentativa 2 | NOT_AVAILABLE | Modo headless tentou leitura de arquivo e recebeu negação automática de permissão; não produziu parecer. Após duas tentativas, Antigravity permanece indisponível nesta sessão. |
| 2026-12-30 | AP-12, commits `1c6cddd3` e working tree posterior | revisor independente McClintock, somente leitura | REQUEST_CHANGES | Confirmou três lacunas: gatilho ausente para `Estados.html`, extensões `.css`/`.json` não cobertas e raiz ausente tratada como sucesso. Correções aplicadas localmente; novo CI e reteste independente ainda pendentes. |
| 2026-12-30 | AP-12, commit `117e8b12` | Qwen `qwen3.7-max` adversarial | APROVADO COM LIMITAÇÃO | Sem achado crítico/alto; apontou bordas médias em escapes de strings e JSX multilinha, corrigidas no working tree seguinte. O parecer ficou limitado pela árvore compartilhada com untracked; será repetido em worktree limpo. |
| 2026-12-30 | AP-12, commit `c95c8b22` | Qwen `qwen3.7-max` adversarial em worktree limpo | APROVADO COM LIMITAÇÃO | Sem achado crítico/alto; apontou bordas médias em remoção de comentários e limites `\\b`. Correções aplicadas no working tree seguinte; o parecer ainda omitiu binários rastreados por política do revisor, sem relação com o escopo textual. |
