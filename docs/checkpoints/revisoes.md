# Revisões

Uma linha por lote. Falha de revisor não é aprovação.

| Data | Fatia e commit | Revisor | Resultado | Achados e o que foi feito |
|---|---|---|---|---|
| 2026-12-28 | AP-01, cópia `08d2995`, documentação `6ce9815` | Qwen qwen3.8-flash adversarial | REPROVADO em duas rodadas | Integridade comprovada separadamente; revisor recebeu hashes redigidos. Triagem estática das 16 ocorrências documentada, encerramento da revisão pendente. Sem push da cópia. |
| 2026-12-28 | AP-01, `08d2995` | Dirac, inspeção independente | PASS de identidade; triagem estática concluída | 2.997 blobs/modos idênticos ao manifesto; 16 ocorrências em fixtures/defaults de demonstração. Não equivale a homologação. |
| 2026-12-28 | AP-00, árvore sobre `f74129f` | Qwen `qwen3.8-flash`, duas rodadas | APROVADO, exit 0 nas duas | Sem crítico/alto; marcador explícito incorporado, comandos e limites registrados em AP00_BASELINE.md. |
| 2026-12-28 | AP-00, cópia git archive | Antigravity, primeira tentativa | NOT_VERIFIED, exit 3 | Tempo limite de 180 s sem parecer; segunda tentativa também encerrou com exit 3 e sem parecer válido; integração pendente. |
