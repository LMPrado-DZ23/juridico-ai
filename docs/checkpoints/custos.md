# Custo de IA por fatia

| Fatia | Provedor | Estimado | Real | Observação |
|---|---|---|---|---|
| AP-01 | Qwen qwen3.8-flash, duas rodadas | Não informado | Não informado | Revisão documental adversarial, sem aprovação; cópia exata verificada por árvore/lista conforme exceção do GOAL. |
| AP-00 | Qwen `qwen3.8-flash`, 2 chamadas | Valor não informado pelo provedor | Não informado | Duas respostas válidas; sem estimativa monetária para calcular multiplicador. |
| AP-00 | Antigravity | Valor não informado pelo provedor | Não informado | Duas tentativas sem parecer válido, ambas exit 3; custo não informado. |
| AP-01 | Qwen qwen3.8-flash, terceira rodada | Não informado | Não informado | Aprovada no alvo 7236aa4; nova conferência das correções em andamento. |
| AP-01 | Antigravity, duas tentativas | Não informado | Não informado | Sem parecer após timeout de 180 segundos em cada tentativa. |
| AP-01 | Qwen, rodadas posteriores até aprovação em b5bf2da | Não informado | Não informado | Rodada parcial com falha de contexto repetida com contexto completo; última saída 0. |
| AP-21a | Qwen, duas rodadas; Antigravity, duas tentativas | Não informado | Não informado | Qwen aprovado; Antigravity sem parecer após timeout. |
| AP-10 extrator | Qwen, três tentativas | Não informado | Não informado | Timeout de rede sem parecer; integração pendente. |
| AP-04 | Execução local e CI planejado | Não informado | Não consumido externamente neste checkpoint | Build local e auditoria executados; Qwen, Antigravity e Claude ainda não foram chamados para a revisão formal. |
| AP-02 correção localizada | Qwen `qwen3.7-max`, duas rodadas divididas | Não informado | Não informado | Uma rodada retornou achados baixos e revisão incompleta por arquivos sensíveis/binários omitidos; custo não informado. |

| 2027-01-02 | AP-19a | Qwen qwen3.8-flash e Antigravity | Não informado | API Qwen sem parecer por timeout, CLI sem acesso ao modelo por exigência de associação. Antigravity sem veredito explícito. Custo não informado pelos provedores. |