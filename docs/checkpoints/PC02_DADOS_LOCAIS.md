# PC-02 — Pasta de dados dos autos

- Branch de trabalho `fatia/pc02-dados-locais`, baseada no inventário PC-00.
- A API exige `DZ23_UPLOAD_STORAGE_ROOT` absoluto fora de diretórios temporários nos ambientes de desenvolvimento e produção.
- O ambiente de testes permite diretórios temporários. O CI autenticado declara esse ambiente explicitamente.
- A validação não move nem apaga arquivos existentes. A migração de autos antigos exige procedimento separado e backup.
- Verificação local da suíte unitária da API, Ruff e testes negativos de inicialização. A homologação de CI depende da execução no SHA enviado.
- Revisão funcional independente identificou lacuna na seleção de testes do CI, diretório compartilhado temporário no Linux e dependência do diretório de trabalho em um teste. As três correções foram aplicadas. A suíte local registrou 51 aprovados e 1 ignorado por ser específico do Linux no Windows.
- Antigravity revisou o diff. A revisão adicional confirmou a normalização dos caminhos e esclareceu a limitação do processamento S3. A revisão Qwen adversarial solicitada não ocorreu, pois o alvo qwen3.8-flash foi recusado pela política de roteamento. A fatia aguarda essa revisão e a do Claude para o portão.
- PC-01 permanece aguardando a confirmação do proprietário sobre o PR 12.
