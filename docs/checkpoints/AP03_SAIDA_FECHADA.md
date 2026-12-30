# AP-03 — Saída externa fechada no primeiro aplicativo Windows

Estado: implementação local corrigida após revisão independente; Backend gate verde no SHA final.
Branch: `fatia/ap-03-saida-fechada`.
Escopo: BASE-3 do GOAL — primeira instalação autônoma, sem pesquisa web, conectores remotos, CourtListener, Google Workspace/Drive ou federação corporativa.

## Correções

- O backend passou a ter uma única decisão de produto, `desktopExternalConnectionsAllowed()`. No modo desktop, a saída externa só pode ser aberta por uma liberação explícita posterior; a instalação inicial fixa `DZ23_DESKTOP_EXTERNALS=disabled`.
- Pesquisa web retorna apenas `off` no desktop inicial, rejeita alterações armazenadas incompatíveis e não cria plano de pesquisa mesmo se receber uma configuração forçada.
- Ferramentas MCP, Google Drive, Google Workspace e CourtListener são removidas no servidor, além do bloqueio das rotas de conexão. O CourtListener também recusa a busca direta e desliga o catálogo de dados em massa.
- O ambiente local e o runtime Windows fixam SSO, Google externo, telemetria e conexões externas desativados depois de qualquer override recebido do launcher.
- O catálogo de escolhas devolvido ao cliente agora respeita o estado offline; não há apenas ocultação visual.
- Gmail e Google Calendar também entram no bloqueio de rotas, e a política é reaplicada na execução de ações aprovadas, nas chamadas MCP diretas, na leitura web direta e na renovação de tokens em background.
- O menu Ajuda do aplicativo agora mantém o GitHub e adiciona a Central de ajuda em `https://dz23juridico.com.br/ajuda`.
- A leitura e atualização das preferências de pesquisa também são fail-closed: `enabled: true` salvo ou enviado é convertido/recusado no desktop inicial.

## Evidências

| Verificação | Resultado | Evidência |
|---|---|---|
| Suíte nativa do desktop | PASS | `node --test "src/**/*.test.*"` em `programa/desktop`: 95 aprovados, 5 ignorados previstos, 0 falhas, exit 0 |
| Ambiente local não reabre saídas por override | PASS | `environment.test.js` verifica `SSO_ENABLED=false`, `GOTRUE_EXTERNAL_GOOGLE_ENABLED=false` e `DZ23_DESKTOP_EXTERNALS=disabled` |
| Runtime Windows não reabre saídas por variável explícita | PASS | `windows-runtime.test.cjs` verifica as variáveis fixas e a lista reservada |
| Pesquisa web offline | NOT_RUN | Teste Vitest focal foi preparado em `src/lib/webSearch/__tests__/desktop.test.ts`, mas o checkout não possui `node_modules`/Vitest local |
| Typecheck/build backend local | NOT_RUN | Dependências locais ausentes; não foi feita instalação nova |
| Backend gates no GitHub | PASS | Run `52504543892` no SHA `29369ca` |
| Serviços nativos Windows no GitHub | PASS | Run `52503056942` no commit desktop `68a8be6`, incluindo a prova real dos serviços |
| Revisão independente focal | PASS | Reteste no SHA `29369ca`: sem novos achados; não substitui os revisores formais |
| Revisão Qwen/Antigravity/Claude do portão | NOT_RUN | Deve ocorrer no portão conforme GOAL; não contar a revisão focal como aprovação |
| Revisão Qwen adversarial do delta AP-03 | PASS | Parecer válido contra `origin/fatia/ap-02-servicos-windows`, sem achados, exit 0; auditoria `dz23-ap03-only` de 30/12/2026 |

## Limites e riscos

- A permissão explícita `DZ23_DESKTOP_EXTERNALS=enabled` existe somente como chave de produto para uma fase futura; a instalação local fixa `disabled` e o launcher não consegue substituí-la.
- Os nomes técnicos herdados do Mike (`@mike/*`, `MIKE_*`, `window.mikeDesktop` e contratos internos) permanecem para não quebrar a adaptação. A identidade visível do desktop já é DZ23 Jurídico.IA; esta fatia não faz uma renomeação estrutural desses contratos.
- O portão AP-03/G-BASE não fecha somente com CI: ainda faltam os revisores formais e a integração autorizada.
- As revisões independentes encontraram cinco lacunas no total; todas foram corrigidas e o reteste focal final não encontrou novos achados.
- Percentual oficial do programa: indisponível até AP-10, conforme GOAL. Não há numerador/denominador verificável nesta fatia para inventar percentual.

## Próximo passo

Qwen formal do delta foi concluído; solicitar Antigravity e Claude independente. Só depois registrar AP-03 como verificada ou corrigir novos achados.
