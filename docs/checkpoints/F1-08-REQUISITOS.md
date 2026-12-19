# Matriz de aceite — F1-08 estados do console MCP

Percentual da fatia = requisitos verificáveis / requisitos definidos para esta
fatia. Não é percentual global do produto.

| REQ-ID | Prioridade | Critério de aceite | Evidência | Estado |
|---|---|---|---|---|
| F108-01 | MUST | O console expõe carregamento, pronto, indisponível e bloqueia controles enquanto o overview não está validado | `McpCentralPage.tsx`; teste de loading e typecheck | PASS |
| F108-02 | MUST | Overview vazio ou sem ferramentas concedidas comunica o estado e mantém a execução bloqueada | `mcp-page.test.tsx`; teste de vazio/sem permissão | PASS |
| F108-03 | MUST | `401`, `403`, `404`, `409`, `422`, `429`, `5xx`, offline e resposta inválida recebem títulos de estado distintos | `errorTitle`; matriz parametrizada em `mcp-page.test.tsx` | PASS |
| F108-04 | MUST | Sucesso, replay idempotente e validação local preservam mensagem, resultado e ausência de HTML interpretável | `McpCentralPage.tsx`; contrato MCP; testes existentes e novos | PASS |
| F108-05 | MUST | Segundo clique durante chamada pendente não cria segunda requisição e o botão permanece desabilitado | `operationInFlight` por `useRef`; teste de duplo envio | PASS |
| F108-06 | SHOULD | Falha transitória pode ser recuperada por recarga e estados dinâmicos são anunciados com `role=status`, `aria-live` ou `aria-busy` | teste de recuperação; inspeção DOM; lint/typecheck/build | PASS |

Resultado do bloco: **6/6 = 100%** no escopo de estados do componente.

Escopo explícito: esta fatia cobre a máquina de estados e a prevenção de
duplicidade no componente React. Ela não substitui a matriz E2E autenticada da
rota de produto `/configuracoes/mcp`, OIDC/PKCE real, Supabase real, MFA,
homologação visual independente ou testes de autos incompletos de outras fases.
