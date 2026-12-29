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
| 2026-12-28 | AP-01, `b5bf2da` | Qwen adversarial e Boole independente | APROVADOS no escopo | Correções finais e CI com coleta explícita: 20 testes. Integrada em PR #26; aguarda Antigravity e Claude para o portão. |
| 2026-12-28 | AP-21a, `6c05c76`, merge `b53a127` | Qwen e Carver independente somente leitura | Sem crítico/alto | Correções documentais verificadas; 43 links locais. Duas tentativas Antigravity sem parecer (180 s cada). PR #28 integrado provisoriamente; portões abertos. |
| 2026-12-28 | AP-10 extrator, `dd817a8` | Qwen, três tentativas | NOT_VERIFIED | Timeout de rede nas três, inclusive na última com escopo reduzido, sem parecer. Não integrado; revisão independente do extrator concluída, projeção ainda em correção. |
| 2026-12-29 | AP-02 serviços Windows, worktree sobre `b53a127` | Carver, independente somente leitura | FECHADOS NATIVE-01/NATIVE-02 | Reproduziu saída de filho pós-readiness, `start()` durante parada e cancelamento antes do pidfile; correções passaram com `E_CHILD_EXIT`, `E_BUSY`, `E_CANCELLED`/`E_STOP` conforme o cenário. 23 testes do núcleo + 3 verificações independentes PASS. Não homologa a fatia, CI e revisões de modelo ainda pendentes. |
| 2026-12-29 | AP-02, supervisor após correções, worktree sobre `b53a127` | Qwen qwen3.8-flash adversarial | REPROVADO na rodada anterior; reteste NOT_VERIFIED | Rodada anterior encontrou 2 altos e 2 médios: propagação de `E_STOP`, pidfile órfão, lock ausente e segundo supervisor. Correções implementadas com 2 testes novos; duas tentativas reduzidas de reteste expiraram por timeout de rede, sem veredito. Não integrar. |
