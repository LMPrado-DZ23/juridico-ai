# CHECKPOINT — DZ23 Jurídico.IA

**Produto inteiro:** percentual indisponível até a AP-10. **Etapa atual:** 0, programa abrindo no Windows (G-BASE).
**Fatia atual:** AP-11 (idioma da casca e inicialização). AP-00 integrada em fase/app no SHA 325afbb, CI verde; AP-02 verificada localmente/CI, e as revisões formais de AP-03/AP-04 continuam pendentes.

Uma linha por fatia. Detalhe fica no PR. Símbolos: ⬜ não começou · 🌗 em andamento · ✅ pronta · ⚠️ atenção · ❌ falhou · 🟣 espera o dono.

| Fatia | Estado | Evidência (comando, resultado e commit) | Revisões |
|---|---|---|---|
| AP-00 Conferir a pasta | ✅ integrada | [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23), SHA `325afbb`; CI verde: 42 unitários e 66 integrações PostgreSQL aprovados. | Qwen aprovado; Gibbs independente sem achados no diff; CI confirmado no SHA. Aguarda Antigravity (duas tentativas sem parecer); G-BASE aberto. |
| AP-01 Importar base | ✅ integrada | [PR #26](https://github.com/LMPrado-DZ23/juridico-ai/pull/26), SHA `b5bf2da`; CI verde: 20 testes do verificador, 42 unitários, 66 integrações PostgreSQL e 8 verificações do plano. Cópia `08d2995` idêntica; 2.997 arquivos e modos conferidos. Scanner bruto exit 1: somente 16 ocorrências da base documentadas na triagem. | Qwen aprovado; Boole independente sem achados pendentes. Antigravity: duas tentativas sem parecer. Integração provisória autorizada; aguarda Antigravity e revisão do Claude. G-BASE aberto. |
| AP-02 Serviços Windows | 🌗 | Serviços nativos executados em quatro ciclos reais locais com PG/GoTrue/PostgREST, reinício, persistência, recusa de rede e limpeza confirmados; testes nativos/runtime PASS localmente. A casca visual, os dados locais e os textos da interface foram reidentificados para DZ23; Electron abriu com `DZ23 Jurídico.IA — Área de trabalho`; frontend `/dz23` respondeu HTTP 200. Build frontend PASS, lint focal PASS e bateria focal 39/39 PASS no SHA de trabalho `5a43707` mais a correção textual local. O CI Windows `52472098787` concluiu failure na prova dos serviços reais porque `postgres` terminou com exit 1 após o smoke; G-BASE permanece aberto. | Carver fechou RET-01/02/03 após correção; Qwen fora da rotação e revisão substituta inválida; Antigravity teve duas tentativas sem parecer; Claude pendente. Ainda não é aceite do portão. |
| AP-03 Saída externa fechada | 🌗 em andamento | Bloqueio server-side de pesquisa web, MCP, CourtListener, Google Drive/Workspace/Gmail/Calendar e federação corporativa no primeiro desktop; execução aprovada, chamadas diretas, jobs, preferências e runtime também são fechados. Suíte nativa local: 95 PASS, 5 skips previstos, 0 falhas. Backend gate final `52504543892` PASS no SHA `29369ca`; Windows `52503056942` PASS no commit desktop `68a8be6`. | Reteste independente focal PASS sem novos achados; Qwen, Antigravity e Claude do portão ainda pendentes. |
| AP-04 Marca e instalador Windows | 🌗 em andamento | `npm.cmd test --prefix programa/desktop` PASS: 95 aprovados, 5 skips previstos, 0 falhas; `node --check` do auditor e `git diff --check` PASS; `npm.cmd run dist:win --prefix programa/desktop` PASS e gerou `DZ23 Jurídico.IA Setup 0.1.0.exe` (112.531.845 bytes); auditoria de marca PASS. PR #32: API, Plano/GOAL, serviços nativos Windows e `windows-desktop` verdes (runs `52509982108`, `52509982217`, `52509982202`; runs equivalentes do push também verdes). | Qwen, Antigravity e Claude: NOT_VERIFIED. Revisão multiagente somente leitura foi iniciada, mas não devolveu parecer nesta execução. AP-04 aguarda revisão formal; não homologa nem integra. |
| AP-11 Idioma da casca e inicialização | 🌗 em andamento | Mensagens visíveis do menu de links, login automático, boot local, banco, autenticação, API de dados e migrações traduzidas para pt-BR; IDs IPC e contratos técnicos preservados. `node --check` nos módulos alterados, `git diff --check` e suíte desktop PASS: 95 aprovados, 5 skips previstos, 0 falhas. PR #33: API, Plano/GOAL e `windows-desktop` PASS; Serviços nativos Windows ainda pendente. | Revisão multiagente somente leitura foi iniciada duas vezes e não devolveu parecer: NOT_VERIFIED. Qwen, Antigravity e Claude formais ainda pendentes; não homologa. |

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

## Previsão revisada por dia

Em cada checkpoint, informar data da avaliação, percentual oficial com numerador/denominador e SHA, estimativa de dias corridos restantes para a missão inteira e para o próximo portão, confiança e principal risco. Recalcular com avanço e dependências reais, sem descontar dias automaticamente. Uma estimativa parcial nunca será apresentada como prazo do projeto inteiro.

Avaliação de 29/12/2026: percentual oficial indisponível até AP-10; dias corridos restantes para a missão inteira ainda não estimáveis. A referência vigente do plano é 10 dias de trabalho [H] para a Etapa 0; não foi convertida automaticamente em prazo corrido. Risco principal atualizado: smoke PostgreSQL falhando somente no Hosted Runner, revisões obrigatórias, integração do núcleo e diferença de hash entre builds ainda pendentes. A próxima estimativa deve usar a matriz AP-10 e o resultado da prova Windows.

Checkpoint de casca DZ23 — 29/12/2026: commit `a574336` enviado para `fatia/ap-02-servicos-windows`. Foram reidentificados nome, menus, telas de conexão/arquivos, navegação, marcas, mensagens e links visíveis do produto. Typecheck e lint focal passaram (exit 0); testes focais de sidebar passaram (44/44); testes nativos/runtime passaram (67/67). Build de produção do frontend ficou `NOT_VERIFIED` após consumir mais de 1,8 GB e ser interrompido; o backend local não estava ativo e a sessão retornou 503 em `127.0.0.1:3001`. A pasta `.runtime-dz23` é estado local não versionado.

Checkpoint de textos e E2E da casca — 29/12/2026: conexão, arquivos, menu e helpers E2E foram alinhados à marca DZ23, sem renomear canais IPC nem variáveis técnicas de compatibilidade. `node --check` passou nos quatro arquivos alterados e os testes nativos focais passaram 55/55 no SHA local. O instalador ainda não foi gerado nesta fatia.

Checkpoint de dados locais — 29/12/2026: novas instalações usam `DZ23 Jurídico.IA` como pasta de dados e de arquivos salvos. A pasta legada `Mike` só é reutilizada quando já existe e a pasta DZ23 ainda não existe; não há cópia ou remoção automática. Testes de arquivo, runtime e serviços passaram 64/64; `node --check` do host Electron passou.

Checkpoint de reidentificação completa — 29/12/2026: textos visíveis de cadastro, configuração, suporte, onboarding, modelos, aparência, preferências, assistente e habilidades foram alterados para DZ23. `pnpm exec next build` PASS (exit 0; TypeScript e 48 rotas), ESLint focal PASS (exit 0) e testes focais PASS (6 arquivos, 39 testes). Contratos técnicos de compatibilidade foram preservados. O CI Windows `52472098787` terminou failure no smoke PostgreSQL; não declarar G-BASE fechado.

Checkpoint de telas internas — 29/12/2026: logo principal e textos visíveis de memória, modelos, personalização, exportação, MFA, playbooks, conectores, pesquisa web, Google Drive, habilidades, colunas, timeline e documento sintético foram reidentificados para DZ23. Typecheck PASS, build PASS com 48 rotas e casos diretamente afetados PASS (4 arquivos, 5 testes selecionados). Restam apenas identificadores técnicos, chaves de migração, comentários e referências upstream fora da camada visual. O CI Windows continua não verde por falha do smoke PostgreSQL.

## Checkpoint de identidade residual — 29/12/2026

O cabeçalho do suplemento Word passou a renderizar o escudo DZ23; o remetente local do Supabase agora é `suporte@dz23juridico.com.br`/`DZ23 Jurídico.IA`; e o erro de modelo inválido do backend foi traduzido para a identidade DZ23. `git diff --check`, `node --check programa/word-addin/webpack.config.js` e a suíte nativa focal (38/38) passaram no worktree. Os contratos técnicos da base permanecem preservados. Percentual oficial: indisponível até AP-10. G-BASE continua aberto porque o CI Windows ainda não comprovou a subida do PostgreSQL.

## Decisão de aceleração registrada

[PR #25](https://github.com/LMPrado-DZ23/juridico-ai/pull/25), SHA `7a98e76`, somente documentação: GOAL §§4, 5 e 9. Check do plano 8/8 e CI verde no run 52421450239. PR aguarda revisões formais, sem integração. A decisão direta do dono já aplicada à AP-00: [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23) mesclado por fast-forward e enviado à fase/app no SHA `325afbb`. Main preservada. Uma fatia integrada neste ciclo; amostra insuficiente para projeção por dez fatias. AP-10: extrator em worktree separado com 27 testes reexecutados pelo orquestrador e aprovados; não equivale a matriz completa nem percentual.

AP-01: Qwen terceira rodada no código `7236aa4` aprovado (exit 0), com um achado médio e observações baixas a tratar; segunda tentativa Antigravity também terminou sem parecer por timeout de 180s. Revisão substituta independente em andamento, sem integração da AP-01. AP-21 e AP-30 em reconhecimento somente leitura, sem construção sobre a base.

## Checkpoint de integração AP-01 — 28/12/2026 (29/12 UTC)

PR #26 integrado por fast-forward e enviado à fase/app em `b5bf2da`; main preservada. Duas fatias integradas neste ciclo (AP-00 e AP-01); a amostra de dez ainda não foi atingida. Percentual oficial indisponível até AP-10. Prazo total restante ainda não calculável com evidência; referência de 10 dias de trabalho [H] para a Etapa 0 completa, sem equivalência a dias restantes. Principal risco: serviços nativos e instalação Windows ainda não demonstrados. Próximo passo: AP-02, reaproveitando o supervisor e o bootstrap da base. AP-10 (extrator/projeção), AP-21a (documentos) e AP-30a (filas) seguem em worktrees separados, sem construção de funções sobre a base antes do G-BASE. Os registros acima anteriores a este checkpoint preservam o histórico; não representam o estado atual das revisões.

AP-21a integrada em `b53a127`, PR #28, CI verde nos runs 52427684231/52427689368. Preparação documental de fontes e rastreabilidade: Qwen aprovado em 6c05c76 e Carver independente sem achados; 43 links locais conferidos. Aguarda Antigravity (duas tentativas sem parecer) e revisão do Claude. Não fecha AP-21 nem portão. Três fatias/subfatias integradas no ciclo; percentual oficial indisponível até AP-10 e prazo total ainda não calculável.

## Checkpoint de identidade local e comunicação — 29/12/2026

O passe final também trocou referências exibidas pelo runtime local: remetente SMTP para `DZ23 Jurídico.IA`, status de inicialização para português/DZ23, mensagens de erro de skills e identidade sintética de convidado para `convidado@dz23.local`/issuer `dz23-local`. Contratos técnicos (`public.mike_*`, canais `mike:*`, `MIKE_*` e `window.mikeDesktop`) permaneceram sem alteração para não quebrar a adaptação do Mike. `git diff --check` e `node --check` nos três módulos JavaScript alterados passaram (exit 0). O teste isolado de login foi iniciado, mas não concluiu no ambiente local e não foi contado como PASS. O CI `52476049561` segue em execução na compilação do GoTrue/listener; a prova dos serviços reais ainda está pendente.

Reteste da identidade local: `npm.cmd test --prefix programa/desktop` PASS, 95 testes aprovados, 5 ignorados por dependências específicas de macOS/artefatos não baixados, 0 falhas (exit 0). As duas expectativas quebradas pela tradução das mensagens de skills foram atualizadas para os textos DZ23 e passaram no reteste.

Checkpoint de metadados de pacote — 29/12/2026: os nomes de pacote e lockfiles de programa, frontend, backend, desktop e Word add-in foram alinhados a `dz23-juridico-*`; os escopos técnicos `@mike/*` não foram renomeados. JSON dos dez manifestos/lockfiles e `git diff --check` passaram (exit 0). Commit enviado: `b1ee7b5`. O novo CI nativo Windows `52478723772` e o Backend gates `52478723880` estão em execução.

Checkpoint de identidade do instalador — 29/12/2026: o ícone ativo do desktop foi substituído pelo escudo DZ23, o renderizador passou a usar `icon-dz23.html`, o PNG foi regenerado e a configuração de release deixou de usar `MikeOSS`/`com.openlegalproducts.mike`. A imagem gerada foi inspecionada; assinatura e instalador final continuam pendentes das etapas AP-04/AP-71.

Checkpoint AP-04 — 29/12/2026: a casca de conexão/arquivo/boot passou a declarar `pt-BR` e o estado de conexão visível foi traduzido para “Conectando…”; o menu já aponta para o GitHub e para `https://dz23juridico.com.br/ajuda`. Foi criado o auditor `programa/desktop/scripts/dz23/brand-audit.mjs`, limitado às superfícies visíveis e aos metadados do pacote, preservando IDs técnicos `mike:*`/`MIKE_*` por compatibilidade. O workflow `.github/workflows/windows-desktop.yml` instala, testa, empacota o NSIS e audita o instalador no Windows. Evidência local: suíte 95/100 PASS com 5 skips previstos, build NSIS PASS, auditor PASS e `git diff --check` PASS. CI e revisões formais ainda não executados. Percentual oficial: indisponível até AP-10; dias corridos restantes não estimáveis. Referência vigente: 10 dias de trabalho [H] para a Etapa 0. Risco principal: CI/ambiente Windows e cobertura restante de marca/idioma fora da casca; AP-11 é a varredura integral de português.

Resultado CI do PR #32 — 29/12/2026: os checks API, Plano/GOAL, Serviços nativos Windows e `windows-desktop` passaram no push e no evento de pull request. O instalador foi gerado e auditado no runner. Isso comprova CI verde da fatia, não homologação: Qwen, Antigravity e Claude ainda não emitiram parecer formal.

Checkpoint AP-11 — 29/12/2026: foi feita a varredura da casca de execução por textos visíveis em inglês. A mensagem de validação de “abrir ao entrar”, o menu contextual de links, a tela de acesso a arquivos, os estados de inicialização dos serviços locais e as mensagens do esquema/migrações foram traduzidos para português do Brasil. Comentários, nomes técnicos, variáveis de compatibilidade e strings de protocolo não foram alterados. A primeira execução encontrou duas expectativas de teste ainda em inglês; ambas foram atualizadas e o reteste final passou 95/100 com 5 skips previstos. Percentual oficial: indisponível até AP-10; dias corridos restantes não estimáveis. Risco: a varredura não cobre o frontend web nem todos os textos do programa fora da casca; a revisão visual integral continua necessária.

Registro de disponibilidade dos revisores — 29/12/2026: a verificação explícita de `qwen-code:qwen3.8-flash` retornou `authentication_failed` em 27 ms, sem retentativa automática. O inventário confirma um conector separado `qwen_token_plan:qwen3.8-max`, mas ele não comprova o modelo solicitado. Antigravity não aparece no inventário de provedores nem nas ferramentas desta sessão. Portanto, Qwen Flash e Antigravity permanecem sem parecer válido; isso não é aprovação nem falha do código da AP-11.

Diagnóstico do runner Windows: o run `52487383667` revelou que o PostgreSQL recusava o token elevado, com a mensagem de segurança sobre usuário não privilegiado. O primeiro wrapper com `runas /trustlevel:0x20000` iniciou o processo restrito, mas retornou antes do filho e o job encerrou o processo órfão por não aguardar o status. O workflow agora aguarda explicitamente até 120 segundos; o novo run ainda precisa provar o smoke.

O run `52489786488` também não devolveu status dentro de 120 segundos e o runner encerrou o processo órfão. O próximo wrapper explicita `call` e registra um marcador de início, para separar falha de invocação de processo restrito travado. G-BASE permanece aberto.

O run `52490997457` confirmou `wrapper=started`, mas o Node não encerrou em 120 segundos sob o token restrito. O workflow agora imprime a saída sanitizada acumulada antes do timeout para localizar a espera; G-BASE permanece aberto.

Checkpoint de diagnóstico da saída não classificada — 29/12/2026: o smoke passou a preservar apenas uma linha sanitizada da saída do processo, com caminhos, URLs, e-mails e identificadores mascarados. Saída sem categoria recebe `unclassified_output` e bloqueia retry automático. O teste de regressão não encontrou valores sensíveis na saída; a suíte nativa focal permaneceu em 38/38 PASS. A causa do PostgreSQL aguarda o próximo run Windows.

Checkpoint de reidentificação do add-in Word — 29/12/2026: manifest, títulos, nome do provedor, logo, aviso fora do Word e mensagens visíveis de autenticação, conversa, skills, playbooks, ações rápidas, configurações e edição foram alinhados a DZ23 Jurídico.IA. XML do manifest PASS, `node --check` do host PASS e `npm.cmd run test:server --prefix programa/word-addin` PASS (4/4). O `typecheck` do add-in ficou NOT_VERIFIED porque o checkout não tem `tsc` instalado e não foi instalada dependência nova. Chaves de storage, imports `@mike/*`, identificadores internos e canais de compatibilidade permanecem preservados.

Resultado CI Windows do SHA `b1ee7b5` — run `52478723772`: preparação dos pacotes PASS, compilação do GoTrue/listener PASS, smoke dos serviços FAIL após 3 tentativas. Evidência sanitizada: `initdb` encerrou com `exitCode=0`; `postgres` encerrou com `exitCode=1`, 276 bytes de saída sem categoria reconhecida; portas estavam livres antes da inicialização e a limpeza foi concluída. Não há causa raiz comprovada no log público, portanto não houve ajuste especulativo; G-BASE permanece aberto.

Checkpoint de marca compartilhada — 29/12/2026: a camada comum de erros e os catálogos de componentes deixaram de exibir a marca legada em mensagens de conexão, indisponibilidade, suporte e endereço de atendimento. O endereço usado pelo produto agora é `suporte@dz23juridico.com.br`; identificadores técnicos da base (`@mike/*`, canais IPC, chaves de armazenamento e APIs internas) foram preservados. Foram atualizados 23 arquivos entre fonte, testes e stories. `git diff --check` PASS; bateria focal frontend PASS no arquivo de regressão da chave de API (11/11); a rodada ampliada passou 15/16 arquivos e 119/122 testes antes da correção das três expectativas da mesma tela, que foram retestadas em 11/11. Typecheck frontend PASS (exit 0); build de produção PASS (exit 0; 48 rotas). Varredura das superfícies de fonte não encontrou mais `Mike` em mensagens visíveis ou `support@mikeoss.com`. A alteração ainda não foi integrada; aguarda revisão e novo CI. Percentual oficial continua indisponível até AP-10; G-BASE permanece aberto pelo smoke Windows do PostgreSQL.

Resultado do CI do diagnóstico sanitizado — SHA `6bd4fa16bfe562c3f0f0a94b4fcf6074ab89c645`: `Backend gates` run `52483035645` PASS; `Serviços nativos Windows` run `52483035582` FAIL somente na etapa do smoke. Preparação dos pacotes, testes de ciclo de vida e compilação do GoTrue PASS. O PostgreSQL terminou com `exitCode=1` em três tentativas, 276 bytes de saída sem categoria conhecida; a limpeza foi concluída. Nenhuma causa raiz foi comprovada e nenhum parâmetro de inicialização foi trocado por hipótese. AP-02/G-BASE continuam abertos.

Checkpoint AP-02 — 29/12/2026: o runner Windows não expunha `Get-NetTCPConnection`, embora o PostgreSQL tivesse anunciado prontidão. A checagem de ownership recebeu fallback nativo para `netstat -ano`, exigindo simultaneamente listener IPv4 em `127.0.0.1`, porta exata e PID do processo iniciado. Commit `3121835`; suíte nativa local 38/38 PASS, `node --check` PASS e `git diff --check` PASS. CI Windows run `52497185946` PASS em todas as etapas; Backend gates run `52497185952` PASS. AP-02 está verificada no CI; fechamento do G-BASE ainda depende de AP-03, AP-04, AP-05, AP-06 e abertura pelo dono.

## Checkpoint AP-12 — 29/12/2026

Foi criado o gate `audit:terms` para a RQ-14/AP-12. A lista versionada em `programa/desktop/scripts/dz23/termos-proibidos-visiveis.json` contém os sete termos técnicos proibidos pelo GOAL (`tenant`, `backend`, `endpoint`, `payload`, `BLOQUEADO_POR_BACKEND`, `fail-closed`, `mock`). O auditor inspeciona textos visíveis candidatos na casca Electron, `frontend/src`, `word-addin/src` e `docs/plano/telas/Estados.html`, ignorando comentários, scripts/estilos HTML, dependências e artefatos de build. O workflow Windows executa o gate antes do empacotamento.

Evidência local no worktree `fatia/ap-12-estados` (SHA anterior `ef31611`, alterações ainda não commitadas): `node --check programa/desktop/scripts/dz23/user-facing-terms-audit.mjs` PASS; `npm.cmd run audit:terms --prefix programa/desktop` PASS (`AUDITORIA_TERMOS_VISIVEIS: PASS (7 termos, 4 raízes)`); `npm.cmd test --prefix programa/desktop` PASS (95 aprovados, 0 falhas, 5 skips previstos); `git diff --check` PASS. A cobertura é de superfícies/textos candidatos e não equivale a prova de ausência em toda string dinâmica ou em runtime não exercitado; homologação, CI e revisões independentes continuam pendentes.

Percentual oficial: indisponível até AP-10, sem numerador/denominador válido neste checkpoint. Estimativa: a referência vigente do GOAL é 10 dias de trabalho [H] para a Etapa 0; dias restantes da missão e do próximo portão ainda não são estimáveis com evidência suficiente. Riscos principais: revisão formal Qwen/Claude em andamento, Antigravity indisponível nesta sessão e portões anteriores ainda abertos.

Correção adicional motivada pela revisão independente do Claude do PR #33: a asserção de idempotência em `upgrade.test.js` agora usa o prefixo traduzido `Aplicando`; `Add to Dictionary` foi traduzido para `Adicionar ao dicionário`; e a mensagem de falha de preferência de inicialização ficou neutra, sem referência exclusiva a macOS. O reteste deve ser contado somente após a nova execução local e do CI do PR #34.

## Checkpoint AP-13 — 29/12/2026

A navegação herdada foi restringida ao escopo liberado da missão. `ide`, `history`, `skills`, `playbooks`, `tabular-reviews` e revisões tabulares dentro de um caso não aparecem no menu. Acessar diretamente uma dessas rotas agora mostra somente a tela `Em planejamento`, sem simulação de função. A regra foi centralizada em `programa/frontend/src/app/lib/missionRoutes.ts` e aplicada tanto ao menu quanto ao layout autenticado.

Evidência local: `npm.cmd test --prefix programa/frontend -- src/app/lib/missionRoutes.test.ts` PASS (14 testes); `npm.cmd run typecheck --prefix programa/frontend` PASS; `git diff --check` pendente até o commit desta fatia. O lint focal do frontend encontrou um erro preexistente em `AppSidebar.tsx:291` (`react-hooks/set-state-in-effect`, em lógica já existente de carregamento de projetos), não causado pelo gate de AP-13; o novo helper não apresentou erro isoladamente. Homologação visual/E2E ainda pendente.

Percentual oficial: indisponível até AP-10, sem numerador/denominador válido. Estimativa da missão: dias restantes não estimáveis; referência vigente de 10 dias úteis [H] para a Etapa 0. Risco principal: o gate AP-13 ainda precisa de CI e revisão independente, e o erro preexistente de lint impede declarar lint focal completo.

Revisão alternativa da AP-13: Gemini CLI foi executado em modo somente leitura, mas não conseguiu chamar o provedor por HTTP 402 (`RESOURCE_EXHAUSTED`, créditos pré-pagos esgotados). Qwen também não retornou parecer antes do timeout; Antigravity não está disponível nesta sessão. A AP-13 permanece IMPLEMENTED/LOCAL_VERIFIED, não homologada.

CI da AP-13 no SHA `e6cb70d`: `Backend gates` e `Plano e GOAL` PASS no run `52519142666`. A verificação de CI comprova os gates executados pelo workflow, mas não substitui a revisão independente nem a homologação visual/E2E.

## Checkpoint AP-14 — 29/12/2026

O contrato compartilhado `@dz23/contracts` foi ampliado para os formatos reais já expostos pelo backend de casos, inventário e uploads multipart: criação/atualização/listagem/detalhe de caso, inventário de arquivos e páginas, criação/retomada de upload, partes, presign, reconciliação e conclusão. Os schemas usam objetos estritos; `tenant_id` não faz parte do contrato de criação de caso e a validação de hash de parte exige SHA-256 hexadecimal de 64 caracteres. A dependência local foi declarada em `programa/frontend/package.json` e o Vitest/TypeScript foi configurado para resolver `zod` a partir da dependência da aplicação.

Evidências locais no worktree `fatia/ap-12-estados`: `node node_modules/vitest/vitest.mjs run src/app/lib/caseManagementContract.test.ts --maxWorkers=1` PASS (2 testes, exit 0); `npm.cmd run typecheck --prefix programa/frontend` PASS (exit 0); ESLint com `--config eslint.config.mjs` PASS nos arquivos da aplicação (exit 0; os dois arquivos em `packages/contracts` foram reportados como fora da raiz do ESLint); `git diff --check` será executado antes do commit. A tentativa de reinstalação completa com `npm.cmd install --ignore-scripts --offline` não foi usada como evidência: falhou por `ENOTCACHED` para o tarball de `lucide-react`; nenhum pacote novo foi obtido da rede.

AP-14 está IMPLEMENTED/LOCAL_VERIFIED, ainda não homologada. Qwen CLI `qwen3.8-flash` não produziu parecer dentro do timeout anterior, Antigravity não está disponível nesta sessão e Claude permanece como revisão independente de portão; nenhum desses estados é tratado como aprovação. Percentual oficial permanece indisponível até AP-10; não há numerador/denominador oficial válido e os dias restantes continuam não estimáveis. Risco principal: o contrato compartilhado ainda precisa de CI e dos revisores formais, além da validação E2E autenticada dos fluxos reais de caso e upload.

CI do SHA `d32a9ed` no PR #34: `Plano e GOAL` PASS e `API — lint, contratos e RLS PostgreSQL` PASS no run `52522393119`. Isso verifica os gates automatizados executados pelo workflow; não substitui revisão independente, E2E autenticado ou homologação do portão.

## Checkpoint AP-15 — 29/12/2026

A raiz de cada caso agora apresenta a prévia `EvidenceDebatePreview`, com abas `Provas` e `Debate`, dados sintéticos e o rótulo persistente `Demonstração simulada`. A prévia informa que não analisa autos, não valida fontes e não representa opinião jurídica; não chama IA, não escreve dados e não cria botões de ação fictícios. A alternância é acessível por teclado e cada estado usa conteúdo local explícito.

Evidências locais: `node node_modules/vitest/vitest.mjs run src/app/components/projects/EvidenceDebatePreview.test.tsx --maxWorkers=1` PASS (1 teste, exit 0); `npm.cmd run typecheck --prefix programa/frontend` PASS (exit 0); ESLint focal com `--config eslint.config.mjs` PASS (exit 0); `npm.cmd run build --prefix programa/frontend` PASS (48 rotas, exit 0). AP-15 está IMPLEMENTED/LOCAL_VERIFIED, não homologada. O aceite real de provas/debate permanece no G-APP-2, conforme o GOAL; revisão independente, axe e E2E autenticado ainda estão pendentes. Percentual oficial continua indisponível até AP-10; dias restantes não estimáveis. Risco principal: a prévia visual não comprova análise real, isolamento em dados vivos ou o rito de debate do motor.

CI do SHA `dd8ac07` no PR #34: `Plano e GOAL` PASS e `API — lint, contratos e RLS PostgreSQL` PASS no run `52523919871`. O CI verde cobre os gates automatizados, não a homologação independente da interface.

## Checkpoint AP-16 — 29/12/2026

Os contratos compartilhados de fluxo documental foram consolidados em `packages/contracts/src/document-workflow.ts`, incluindo estados de citação, fila/decisão humana, versão de rascunho, pedidos, exportação e bloqueadores de aprovação. A prévia `DraftWorkflowPreview` foi integrada à raiz do caso: mostra peça sintética, citações `NÃO CONFIRMADA`/`INDISPONÍVEL`, fatores da força do pedido sem percentual, nível oculto até RQ-72b e aprovação indisponível por falta de versão/citações/segundo fator/contrato homologado. Não existe ação que finja aprovar ou exportar.

Evidências locais: testes focais AP-14/AP-16 PASS (2 arquivos, 3 testes, exit 0); `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal PASS; `npm.cmd run build --prefix programa/frontend` PASS (48 rotas, exit 0). AP-16 está IMPLEMENTED/LOCAL_VERIFIED, ainda não homologada. A integração real de citações, editor, exportação e aprovação segue nos portões G-APP-2/G-APP-3; não há backend real conectado nesta fatia. Percentual oficial continua indisponível até AP-10; dias restantes não estimáveis. Risco principal: os contratos e a prévia ainda precisam de revisão independente e E2E autenticado, e a prova de invalidação por edição/MFA depende do motor real.

CI do SHA `7648de7` no PR #34: `Plano e GOAL` PASS e `API — lint, contratos e RLS PostgreSQL` PASS no run `52524993734`. O resultado confirma os gates automatizados; não substitui a homologação independente nem o E2E autenticado.

## Checkpoint AP-17 — 29/12/2026

Foi acrescentado à página inicial o painel `AccountSupportPreview`, com orientação de primeiro uso, perfil, pessoas e acesso, IA da pessoa, auditoria, avisos e ajuda. Os links apontam somente para rotas existentes; avisos, que ainda não têm fluxo liberado nesta etapa, aparecem como `Em planejamento`. O painel usa linguagem de estado, não revela casos restritos e não promete conexão externa de IA.

Evidências locais: `node node_modules/vitest/vitest.mjs run src/app/components/dz23/AccountSupportPreview.test.tsx --maxWorkers=1` PASS (1 teste, exit 0); `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal PASS; `npm.cmd run build --prefix programa/frontend` PASS (48 rotas, exit 0). AP-17 está IMPLEMENTED/LOCAL_VERIFIED, ainda não homologada. Auditoria real, avisos Windows, E2E autenticado, axe e revisão independente permanecem pendentes. Percentual oficial continua indisponível até AP-10; dias restantes não estimáveis. Risco principal: a página de orientação ainda não prova os fluxos de permissão, sessão expirada, auditoria e notificações em ambiente autenticado.

CI do SHA `0882c40` no PR #34: `Plano e GOAL` PASS e `API — lint, contratos e RLS PostgreSQL` PASS no run `52525756398`. O CI verde cobre os gates automatizados, não a homologação independente da experiência.

## Checkpoint AP-18 / G-APP-1 — 29/12/2026

Auditoria do portão: `ABERTO`. Os builds, typechecks, testes focais e CI das AP-14–17 não provam o G-APP-1 completo. Ainda faltam E2E autenticado na janela Electron e em Chromium, axe sem violação em todas as telas, comparação visual nas dimensões do plano, teste de teclado/zoom/janela estreita abrangente e revisão independente/aceite humano. O programa foi aberto localmente com `npm.cmd run start:local --prefix programa/desktop`; a janela Electron DZ23 está disponível para inspeção do dono. Nenhuma conclusão de homologação foi emitida.

Percentual oficial: indisponível até AP-10, sem numerador/denominador válido neste checkpoint. Dias restantes: não estimáveis. Bloqueio do portão: revisão independente e validações de homologação ainda não disponíveis/concluídas; isso não impede registrar o trabalho local já realizado, mas impede avançar o portão como PASS.

CI do SHA `c8440e8` no PR #34: `Plano e GOAL` PASS e `API — lint, contratos e RLS PostgreSQL` PASS no run `52526166830`. O CI valida os documentos e gates automatizados, mas o G-APP-1 permanece aberto por falta das provas de homologação.

## Checkpoint AP-19a — demonstração isolada

Branch `fatia/ap-19a-telas-demo`, derivada de `fddde0e` (AP-10). A prévia congelada `PREVIA_APP.html` tem SHA-256 `2C8885298CF3568FF512C33704A695012E425A5BA3CFFACC182A26EDFA7F86D3`; o adendo tem SHA-256 `FA1C77BAFF14FB975822119094B55D71FD769FB4D2C6A7872BDA10BADC5D4415`; `LISTA_DE_TELAS.csv` tem 210 endereços únicos. Foi criada uma demonstração Electron separada em `programa/demo`, com título/rodapé de dados inventados, cinco rotas de casca e teste de fronteira contra rede, IA, telemetria e persistência externa. O pacote real mantém allowlist em `programa/desktop/electron-builder.json` e teste negativo que rejeita variante demo dentro dele. Testes locais: demo 3/3 PASS; fronteira real 2/2 PASS; `node --check` dos dois JS PASS; `git diff --check` PASS. Lista marcada: 4/210 (`inicio`, `casos`, `novo`, `ativar`). A demonstração não fecha G-BASE/G-APP-1 nem promove requisito real; revisões Qwen, agente de interface, acessibilidade e Claude ainda não foram concluídas.

## Checkpoint AP-19b — caminho do caso demonstrativo

Branch `fatia/ap-19b-caso-demo`, sobre a AP-19a. A demonstração agora navega pelo caso sintético de Helena Duarte em Autos, Sofia do caso, Inventário, Provas, Ângulos, Debate, Pedidos, Peça, Aprovações e Peça pronta, com travas visíveis para revisão humana, citação pendente e exportação. E2E Electron percorre as 10 rotas e passa; teste de fronteira e `check:plano` passam. Lista marcada: 14/210. Ainda não é comparação visual homologada nem função real; CI e revisões independentes da nova fatia são pendentes.

## Checkpoint AP-19c — catálogo completo de endereços

Branch `fatia/ap-19c-catalogo-telas`, sobre `527b471`. `programa/demo/route-catalog.js` é gerado da `LISTA_DE_TELAS.csv`, valida 210 endereços únicos e é empacotado somente no instalador demo. O E2E Electron percorre os 210 endereços sem tela em branco, além de conferir 17 sessões e 50 áreas; isso prova cobertura de navegação, não conteúdo visual completo. A lista oficial permanece 14/210 até cada tela receber seu desenho e comparação de imagem. Testes de catálogo, fronteira e sintaxe passam; a fatia aguarda instalador, CI e revisões independentes.

## Checkpoint AP-19d — escritório, configurações e ajuda

Branch `fatia/ap-19d-escritorio-config`, sobre `da5a7dc`. Os endereços de Escritório e Configurações agora têm telas demonstrativas com estado explícito “Em planejamento”, sem clientes, valores, prazos ou integrações inventados. O instalador demo foi regenerado após a alteração. E2E dos 210 endereços, teste de fronteira e sintaxe passam. A lista permanece 14/210 porque ainda faltam comparação visual e revisão independente.

## Checkpoint AP-19e — Nuvem, Celular, Empresarial e Treinamento

Branch `fatia/ap-19e-nuvem-celular`, sobre `fdc0ed9`. As rotas de Nuvem, Celular, Empresarial e Treinamento agora usam telas de demonstração com estado explícito de disponibilidade, sem simular conexão, cliente, dados empresariais ou treinamento real. E2E dos 210 endereços, teste de fronteira e sintaxe passam. Alterações concorrentes encontradas em documentos da prévia foram preservadas e não fazem parte desta fatia.

## Checkpoint AP-19a — prévia oficial no instalador — 30/12/2026

O adendo v2 foi aplicado ao instalador de demonstração: `programa/demo/main.js` agora abre diretamente `PREVIA_APP.html`, copiado sem alteração de `docs/plano/telas/PREVIA_APP.html`. A soma SHA-256 da cópia e da origem é `EA9CABA150D07A537F148288F82894746BEFC00DFF73D1832792E3BC557CF921`. O pacote deixou de empacotar o renderer resumido como entrada e passou a incluir o HTML oficial inteiro. A busca da própria prévia encontrou 217 endereços, e o pacote extraído do Electron foi aberto e conferido com título, logo e 217 telas.

Evidências locais no SHA `3f691be`: `npm.cmd test --prefix programa/demo` PASS (4 testes); `npm.cmd run e2e --prefix programa/demo` PASS (prévia oficial, 217 telas, busca, navegação, tema e ausência de rede); `npm.cmd run test:package-boundary --prefix programa/desktop` PASS (2 testes); `npm.cmd run check:plano` PASS; `npm.cmd run check:matrizes` PASS; instalador `programa/demo/dist/DZ23-Juridico-IA-DEMONSTRACAO-0.1.0-x64.exe` gerado; execução direta do `app.asar` PASS. A demonstração é uma visualização sintética e não fecha requisitos reais nem portões do GOAL.

Em seguida, o componente compartilhado `programa/frontend/src/app/components/site-logo.tsx` passou a usar `programa/frontend/public/dz23-logo.png` com `next/image`, removendo o `MikeIcon` da marca visível. SHA `e5db0b7`: typecheck do frontend PASS, lint focal PASS e build do frontend PASS (48 rotas). O lint completo permanece FAIL por 99 erros preexistentes fora desta alteração; não foram misturados ao lote. Revisão independente e homologação visual do programa real continuam pendentes.

Percentual oficial: indisponível até AP-10, conforme o GOAL; a demonstração tem 217/217 endereços navegáveis, mas isso não conta como funções prontas. Estimativa: a referência vigente do GOAL para a Etapa 0 continua 10 dias úteis [H]; dias restantes do programa não são estimáveis com rigor enquanto os portões anteriores e as revisões independentes estiverem abertos. Riscos: CI de Serviços nativos Windows do SHA `3f691be` ainda estava em execução no fechamento deste checkpoint; os documentos `MAPA_DO_PRODUTO.md`, `ADENDO_TELAS_DO_APP.md`, `LISTA_DE_TELAS.csv` e `PREVIA_APP.html` têm alterações concorrentes e foram preservados sem entrar nos commits.

## Checkpoint AP-19b — casca oficial no programa real — 30/12/2026

O programa real em `programa/frontend` agora abre pela rota `/dz23-program` com a casca DZ23, sem pedir endereço de servidor: menu em português, modo local indicado, cabeçalho, busca com `Ctrl K` indicado, ajuda por tela, alternância de tema, Sofia, Casos, Novo caso, Configurações e Conectar minha IA. Os estados vazios e as conexões ainda não liberadas são explícitos; não foram incluídos dados inventados da demonstração nem chaves, senhas ou conexões externas. A marca visível antiga foi substituída pela marca DZ23 nos componentes compartilhados.

Evidências locais no SHA `dc555e6`: `npm.cmd run typecheck --prefix programa/frontend` PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); ESLint focal nos arquivos novos e na entrada PASS; `git diff --check` PASS. CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52544483809`. O instalador real AP-19b não foi gerado: `programa/desktop/local-stack` não existe neste worktree, portanto não há pilha local empacotável; não foi usado o instalador de shell como substituto.

AP-19b está IMPLEMENTED/LOCAL_VERIFIED, não homologada. A casca está pronta de forma verificável; as 217 telas completas e os fluxos reais continuam pendentes das AP-19c–f. Percentual oficial: indisponível até AP-10, sem numerador/denominador válido neste checkpoint; telas prontas de 217: `0/217` no programa real (a prévia demo `217/217` não conta). Estimativa: referência da Etapa 0 de 10 dias úteis [H], dias restantes não estimáveis com rigor enquanto os portões e revisões independentes permanecem abertos. Riscos: comparação visual 1440×900/1024×768, axe, zoom 200%, E2E Electron autenticado e revisão independente ainda não foram executados; a pilha local precisa ser disponibilizada para o instalador real.

## Checkpoint AP-19c — fluxo de caso no programa real — 30/12/2026

O shell real agora permite criar um caso local sem dados inventados e abrir um fluxo único com as etapas `Documentos`, `Inventário`, `Provas`, `Debate`, `Pedidos`, `Peça`, `Aprovações` e `Peça pronta`. As etapas são navegáveis, indicam o que depende do motor e mantêm bloqueadas a aprovação e a peça pronta enquanto não existem autos, citações confirmadas e revisão humana. O texto deixa claro que a Sala de Debate não gera argumento sem fonte e que o programa não promete resultado.

Evidências locais no SHA `4c45f1d`: `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (2 testes); `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI `Backend gates` e `Plano e GOAL` PASS no run `52546057498`.

AP-19c está IMPLEMENTED/LOCAL_VERIFIED somente para a casca e os estados do fluxo, não para análise de autos, OCR, citações, IA ou exportação. O instalador real continua BLOQUEADO_POR_AMBIENTE porque `programa/desktop/local-stack` não existe neste worktree. Telas prontas reais: `0/217`; a prévia de demonstração `217/217` permanece separada e não conta. Percentual oficial: indisponível até AP-10. Indicador operacional não oficial: AP-19a fechada e AP-19b/AP-19c com implementação local parcial, sem homologação visual. Estimativa: dias restantes não estimáveis com rigor; a referência da Etapa 0 continua 10 dias úteis [H]. Próximo passo: anexação e leitura de documentos no fluxo real, seguida de inventário e evidências, após disponibilizar a pilha local para empacotamento.

## Checkpoint AP-19c — criação e upload conectados — 30/12/2026

O fluxo do programa real deixou de ser apenas uma casca local: o formulário de novo caso valida cliente, parte contrária e área e chama o contrato existente `createProject`; a etapa `Documentos` chama `uploadProjectDocuments` para enviar arquivos ao caso criado, aceita formatos documentais explícitos e mostra estados de envio, sucesso e erro. Nenhum caso, documento, argumento, citação ou aprovação fictícia foi criado. As etapas posteriores continuam bloqueadas até existirem inventário, fontes confirmadas e revisão humana.

Evidências locais no SHA `286f070`: teste focal `DZ23ProgramShell.test.tsx` PASS (2 testes, exit 0); `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal dos arquivos alterados PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI `Backend gates` e `Plano e GOAL` PASS no run `52547214350`. O commit foi enviado para `fatia/ap-19e-nuvem-celular` sem incluir as alterações concorrentes de `MAPA_DO_PRODUTO.md`, `ADENDO_TELAS_DO_APP.md`, `LISTA_DE_TELAS.csv`, `PREVIA_APP.html`, `.qwen` ou `.runtime-dz23`.

AP-19c está IMPLEMENTED/LOCAL_VERIFIED para criação e upload, não homologada e não concluída como produto jurídico. O instalador real continua `BLOQUEADO_POR_AMBIENTE` porque `programa/desktop/local-stack` não existe neste worktree. Telas prontas reais: `0/217`; a demonstração oficial continua `217/217` endereços navegáveis, mas não conta. Percentual oficial: indisponível até AP-10, sem numerador/denominador válido neste checkpoint. Estimativa: dias restantes não estimáveis com rigor; a referência da Etapa 0 continua 10 dias úteis [H]. Risco principal: falta conectar inventário/extração/validação de fontes ao caso persistido, além de E2E autenticado, comparação visual, acessibilidade e revisão independente.
## Checkpoint AP-19c — reabertura de casos persistidos — 30/12/2026

A tela `Casos` agora carrega a lista pelo contrato existente `listProjects`, exibe carregando/erro/vazio e reabre um caso persistido pelo seu `id`; a criação de caso atualiza a lista local após o retorno do servidor. Nenhum endpoint novo, dado fictício ou permissão no cliente foi criado.

Evidências locais no SHA `b2ef129`: `DZ23ProgramShell.test.tsx` PASS (3 testes, exit 0), incluindo reabertura de caso persistido; `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI `Backend gates` e `Plano e GOAL` PASS no run `52548463229`.

AP-19c permanece IMPLEMENTED/LOCAL_VERIFIED, não homologada. Telas prontas reais continuam `0/217`; a prévia demo `217/217` não conta. Percentual oficial: indisponível até AP-10; não há denominador oficial válido nesta fase. Estimativa [H]: Etapa 0 continua referenciada em 10 dias úteis, sem dias restantes confiáveis enquanto G-BASE, revisões independentes e homologação permanecem abertos. Risco principal: o fluxo ainda não apresenta inventário real nem processamento documental; o instalador real segue `BLOQUEADO_POR_AMBIENTE` pela ausência de `programa/desktop/local-stack`.

## Checkpoint AP-19c — documentos persistidos no caso — 30/12/2026

A etapa `Documentos` agora consulta `getProjectDirectoryLevel` para mostrar os documentos autorizados do caso, seus estados de processamento e estados de carregamento/erro/vazio; após upload, a listagem é atualizada pelo mesmo contrato. A atualização manual não cria dados e não permite acesso fora do caso retornado pelo servidor.

Evidências locais no SHA `c2b29ee`: `DZ23ProgramShell.test.tsx` PASS (3 testes, exit 0); `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI `Backend gates` e `Plano e GOAL` PASS no run `52549844309`.

AP-19c permanece IMPLEMENTED/LOCAL_VERIFIED, não homologada. Telas prontas reais continuam `0/217`; a prévia demo `217/217` não conta. Percentual oficial: indisponível até AP-10. Estimativa [H]: Etapa 0 referenciada em 10 dias úteis; dias restantes não estimáveis com rigor enquanto G-BASE, revisões independentes e homologação permanecem abertos. Risco principal: a fila de processamento e o inventário real ainda não estão representados por contrato específico nesta casca; o instalador real segue `BLOQUEADO_POR_AMBIENTE` pela ausência de `programa/desktop/local-stack`.

## Checkpoint AP-19c — evidência de documentos persistidos — 30/12/2026

Foi acrescentado teste de contrato de interface para um diretório autorizado com documento persistido: a tela exibe o nome do arquivo e o estado `Pronto para leitura`, sem fabricar conteúdo ou afirmar que o OCR já ocorreu.

Evidências locais no SHA `9834d74`: `DZ23ProgramShell.test.tsx` PASS (4 testes, exit 0); ESLint focal PASS; `npm.cmd run typecheck --prefix programa/frontend` PASS; o build do componente permanece PASS no SHA anterior de código `c2b29ee` e este commit altera somente teste. CI `Backend gates` e `Plano e GOAL` PASS no run `52550542321`.

AP-19c continua IMPLEMENTED/LOCAL_VERIFIED, não homologada. Telas reais: `0/217`; a prévia demo não conta. Percentual oficial indisponível até AP-10. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não estimáveis com rigor. O inventário jurídico permanece pendente porque nenhum contrato de inventário foi encontrado nesta cópia; o instalador real continua bloqueado pela ausência de `programa/desktop/local-stack`.
## Checkpoint AP-19c — metadados do inventário documental — 30/12/2026

O programa agora exibe, quando fornecidos pelo diretório autorizado, o número de páginas, páginas sem camada de texto, tipo de arquivo e estado de processamento de cada documento. Esses dados são metadados persistidos do servidor; a interface não os transforma em inventário jurídico, não afirma OCR concluído e não cria conteúdo.

Evidências locais no SHA `64f1060`: `DZ23ProgramShell.test.tsx` PASS (4 testes, exit 0), incluindo `12 página(s) · 2 sem texto · PDF`; ESLint focal PASS; `npm.cmd run typecheck --prefix programa/frontend` PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI `Backend gates` e `Plano e GOAL` PASS no run `52551648792`.

AP-19c permanece IMPLEMENTED/LOCAL_VERIFIED, não homologada. Telas reais: `0/217`; a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. Estimativa [H]: Etapa 0 referenciada em 10 dias úteis, sem dias restantes confiáveis. Inventário jurídico por página, OCR e extração continuam pendentes de contrato/fluxo próprio; o instalador real segue `BLOQUEADO_POR_AMBIENTE` pela ausência de `programa/desktop/local-stack`.

## Checkpoint AP-14/AP-19c — tela de inventário na casca real — 30/12/2026

A etapa `Inventário` deixou de ser apenas um estado de planejamento: o programa real apresenta o resumo dos documentos autorizados, arquivos localizados, páginas calculadas, páginas sem texto, situação e origem. A tela mantém o aviso de limite: não afirma inventário jurídico completo, OCR concluído, classificação de peças ou links para folhas enquanto o motor correspondente não estiver ligado ao programa.

Evidências locais no SHA `4128b68`: `DZ23ProgramShell.test.tsx` PASS (4 testes, incluindo a tela de Inventário); ESLint focal PASS; `npm.cmd run typecheck --prefix programa/frontend` PASS; `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI `Backend gates` e `Plano e GOAL` PASS no run `52553674417`.

Estado da casca: IMPLEMENTED/LOCAL_VERIFIED, não homologada. Equivalência com `PREVIA_APP.html`: ainda não 100%; telas funcionais reais `0/217` para fins do aceite, pois a prévia demo não promove requisito real. Percentual oficial indisponível até AP-10. Só será comunicado “casca 100%” após comparação das telas/estados reais com a prévia oficial, incluindo responsividade, teclado, zoom, erro, vazio, sem permissão e sem conexão. O instalador real continua `BLOQUEADO_POR_AMBIENTE` pela ausência de `programa/desktop/local-stack`.

## Checkpoint AP-14/AP-19c — superfícies de Provas e Debate — 30/12/2026

As etapas `Provas` e `Debate` agora têm superfícies reais navegáveis na casca do programa, com seus blocos de trabalho e estados explícitos `Aguardando motor jurídico`. A interface não fabrica provas, argumentos, fontes ou avaliações: informa que os dados dependem de autos validados, fontes e conexão autorizada. O fallback legado foi ajustado para remover comparações mortas depois da separação dessas telas.

Evidências locais no SHA `9e100bd`: `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal em `DZ23ProgramShell.tsx` e `DZ23ProgramShell.test.tsx` PASS; `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (4 testes); `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52555133915`.

Estado: IMPLEMENTED/LOCAL_VERIFIED para as superfícies e estados da casca, não homologado e não funcional como motor jurídico. Telas funcionais reais: `0/217`; a prévia demo `217/217` não conta. Percentual oficial: indisponível até AP-10. A casca ainda não é 100% fiel à `PREVIA_APP.html`; a comunicação de 100% só ocorrerá após comparação visual e funcional das telas reais, responsividade, teclado, zoom, erro, vazio, sem permissão e sem conexão. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não são confiáveis enquanto os portões, revisão independente e instalador real permanecem abertos. Risco principal: provas e debate ainda dependem da ligação homologada ao motor jurídico, e `programa/desktop/local-stack` continua ausente para o instalador real.

## Checkpoint AP-14/AP-19c — fluxo visual das etapas finais do caso — 30/12/2026

As etapas `Pedidos`, `Peça`, `Aprovações` e `Peça pronta` agora têm superfícies próprias na casca real, com blocos de trabalho, navegação compartilhada e estados de indisponibilidade visíveis. Aprovação e documento final permanecem bloqueados; a interface não cria pedidos, peças, citações, resultados ou auditorias fictícias. O conteúdo informa claramente a dependência de autos, fontes conferidas, revisão humana e motor jurídico.

Evidências locais no SHA `4b2b56e`: `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal em `DZ23ProgramShell.tsx` e `DZ23ProgramShell.test.tsx` PASS; `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (4 testes); `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52555483410`.

Estado: IMPLEMENTED/LOCAL_VERIFIED para a casca e os estados de bloqueio, não homologado e não funcional como motor jurídico. Telas funcionais reais: `0/217`; a prévia demo `217/217` não conta. Percentual oficial: indisponível até AP-10. A casca continua abaixo de 100% de fidelidade à `PREVIA_APP.html`; só emitirei o aviso de 100% após comparação visual e funcional das telas reais, responsividade, teclado, zoom, erro, vazio, sem permissão e sem conexão. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não são confiáveis enquanto portões, revisões independentes e instalador real permanecem abertos. Risco principal: o motor jurídico, validação de fontes, exportação e `programa/desktop/local-stack` ainda não estão ligados/disponíveis para o programa real.

## Checkpoint AP-19c — navegação dos grupos principais — 30/12/2026

O shell real agora expõe os grupos principais presentes na prévia oficial: Sofia, Conversa, Casos, Novo caso, Biblioteca, Tabela, Estúdio, Roteiros, Aprovações, Peça pronta, Escritório, Conectar minha IA e Configurações. As novas superfícies têm títulos, blocos de trabalho, estados vazios/planejados e aviso explícito de que não estão operacionais antes de contrato, permissões e homologação. A busca do shell também passa a encontrar esses destinos.

Evidências locais no SHA `0e6807c`: `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal em `DZ23ProgramShell.tsx` e `DZ23ProgramShell.test.tsx` PASS; `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (5 testes); `npm.cmd run build --prefix programa/frontend` PASS (49 rotas). CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52557700527`.

Estado: IMPLEMENTED/LOCAL_VERIFIED para a navegação e superfícies da casca, não homologado. Essa ampliação não converteu as 217 telas em implementações completas: telas funcionais reais permanecem `0/217`, e a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. A casca ainda não é 100% fiel à `PREVIA_APP.html`; o aviso de 100% depende da comparação tela a tela, estados, responsividade, teclado, zoom, acessibilidade e revisão independente. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não são confiáveis enquanto os portões e a homologação permanecerem abertos. Risco principal: os grupos novos ainda são superfícies de casca e dependem de contratos e motor jurídico reais.

## Checkpoint AP-19c — navegação completa do fluxo de caso — 30/12/2026

O fluxo do caso passou a expor as etapas adicionais da prévia oficial: `Sofia do caso`, `Ângulos`, `Quadro`, `Tabela do caso`, `Tribunal` e `Memória`, além de Documentos, Inventário, Provas, Debate, Pedidos, Peça, Aprovações e Peça pronta. Cada etapa tem superfície própria, título, blocos de trabalho e estado explícito; Tribunal, memória, IA e análise não fingem consultas, fatos ou conclusões que ainda dependem do motor e de contratos homologados.

Evidências locais no SHA `8566bc6`: `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal em `DZ23ProgramShell.tsx` e `DZ23ProgramShell.test.tsx` PASS; `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (5 testes); `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52558366483`.

Estado: IMPLEMENTED/LOCAL_VERIFIED para a navegação e casca estrutural do fluxo, não homologado. Telas funcionais reais continuam `0/217`; a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. A casca ainda não é 100% fiel à `PREVIA_APP.html`; a confirmação depende de comparação visual tela a tela, comportamento responsivo, teclado, zoom, acessibilidade e revisão independente. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não confiáveis enquanto o motor jurídico, instalador real, portões e homologação permanecerem abertos. Risco principal: as novas superfícies ainda não possuem processamento jurídico real nem contratos de consulta, memória, tribunal ou exportação.

## Checkpoint AP-19c — subáreas de Configurações — 30/12/2026

Configurações deixou de ser uma única lista: o shell agora expõe as 11 subáreas da prévia — Inteligência artificial, Modelos, Integrações, Pessoas, Dispositivos conectados, Perfil, Cópia de segurança, Auditoria, Atualização, Dados e privacidade e Sobre o DZ23. A navegação interna possui layout de duas colunas no desktop e uma coluna em telas estreitas. Somente a abertura das conexões de IA tem ação de navegação; as demais áreas permanecem claramente marcadas como planejamento e não aplicam alterações sensíveis.

Evidências locais no SHA `e4e6f04`: `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal em `DZ23ProgramShell.tsx` e `DZ23ProgramShell.test.tsx` PASS; `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (6 testes); `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52559290003`.

Estado: IMPLEMENTED/LOCAL_VERIFIED para a navegação da casca, não homologado. As subáreas ainda não constituem integrações operacionais nem alteram dados. Telas funcionais reais permanecem `0/217`; a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. A casca ainda não é 100% fiel à `PREVIA_APP.html`; a confirmação depende de comparação visual tela a tela, estados, responsividade, teclado, zoom, acessibilidade e revisão independente. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não confiáveis enquanto contratos, motor jurídico, instalador real e homologação permanecerem abertos. Risco principal: falta validar a equivalência visual com a prévia no runtime e ligar os contratos reais de segurança, dados e integrações.

## Checkpoint AP-19c — submódulos de Escritório — 30/12/2026

O grupo Escritório agora possui navegação interna para os 11 módulos da prévia: Prazos, Agenda, Publicações, Clientes, Consulta, Precedentes, Cálculos, Recursos, Audiência, Financeiro e Gestão. Cada módulo possui título, blocos próprios e estado explícito `Em planejamento`; nenhum prazo, cliente, publicação, cálculo, consulta processual ou valor financeiro é inventado. A troca de módulo é validada por teste de interface.

Evidências locais no SHA `890daa5`: `npm.cmd run typecheck --prefix programa/frontend` PASS; ESLint focal em `DZ23ProgramShell.tsx` e `DZ23ProgramShell.test.tsx` PASS; `node node_modules/vitest/vitest.mjs run src/app/components/dz23/DZ23ProgramShell.test.tsx --maxWorkers=1` PASS (6 testes); `npm.cmd run build --prefix programa/frontend` PASS (49 rotas); `git diff --check` PASS. CI do GitHub `Backend gates` e `Plano e GOAL` PASS no run `52560024336`.

Estado: IMPLEMENTED/LOCAL_VERIFIED para a navegação estrutural de Escritório, não homologado e sem contratos operacionais. Telas funcionais reais permanecem `0/217`; a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. A casca ainda não é 100% fiel à `PREVIA_APP.html`; a confirmação depende de comparação visual tela a tela, estados, responsividade, teclado, zoom, acessibilidade e revisão independente. Estimativa [H]: referência da Etapa 0 em 10 dias úteis; dias restantes não confiáveis enquanto o motor jurídico, contratos, instalador real e homologação permanecerem abertos. Risco principal: os submódulos ainda são casca e não substituem a implementação real de prazos, agenda, publicações, clientes, consulta, cálculos, recursos, audiência ou financeiro.

## Checkpoint AP-19e — verificação da casca Electron e auditoria visual inicial — 29/12/2026

Foi verificada a casca do programa Electron sem alterar os quatro documentos concorrentes (`MAPA_DO_PRODUTO.md`, `ADENDO_TELAS_DO_APP.md`, `LISTA_DE_TELAS.csv` e `PREVIA_APP.html`). A identidade foi conferida por SHA-256: `marca/escudo-512.png` = `programa/frontend/public/dz23-escudo.png` = `programa/desktop/src/assets/dz23-escudo.png`; `marca/logo-fundo-claro.png` = `programa/frontend/public/dz23-logo.png`. O local para substituir a logo do frontend é `programa/frontend/public/`, preservando os nomes `dz23-logo.png` e `dz23-escudo.png`.

Evidências locais: `npm.cmd test` em `programa/desktop` PASS (95 testes, 5 ignorados por dependências nativas ausentes); `npm.cmd run test:package-boundary` PASS (2/2); `npm.cmd run audit:terms` PASS; `npm.cmd run e2e:shell` PASS (tela de conexão, recusa de endereço do Mike, servidor auto-hospedado de teste, reabertura e isolamento da ponte). O CI do último checkpoint `6b01f889f2e0c3d41e5596c080eee7206779aa8d` está verde no run `52560310770`.

A auditoria visual do frontend real foi iniciada em `http://127.0.0.1:3110/dz23-program`, mas não homologada: `/api/auth/session` respondeu HTTP 503 porque `API_BASE_URL` não está configurada e não há serviço ouvindo em `127.0.0.1:3001`. Não foi criado backend falso, bypass de autenticação ou mock fora de teste. O frontend exibiu corretamente o estado de indisponibilidade de sessão, porém a tela autenticada não pôde ser comparada à prévia.

Estado: IMPLEMENTED/LOCAL_VERIFIED para a casca Electron, não HOMOLOGATED. Telas funcionais reais permanecem `0/217`; a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. A casca não é 100% fiel à `PREVIA_APP.html` enquanto a comparação runtime tela a tela, responsividade, teclado, zoom, acessibilidade e revisão independente não forem concluídas. Estimativa [H]: a referência da Etapa 0 continua em 10 dias úteis; dias restantes não são confiáveis enquanto G-BASE, backend local, instalador real e homologação permanecem abertos. Risco principal: a indisponibilidade do backend impede a validação visual autenticada e os fluxos reais; `programa/desktop/local-stack` continua ausente para o instalador local.

## Checkpoint AP-19e — auditoria de sincronização das logos — 29/12/2026

A auditoria de marca passou a comparar SHA-256 entre a fonte em `marca/`, a cópia pública do frontend e o asset do desktop. Divergência, arquivo ausente ou cópia incompleta agora falha o auditor do pacote. Nenhum segredo, documento concorrente ou dado pessoal foi incluído.

Evidências locais no SHA `552dec1`: `node --check scripts/dz23/brand-audit.mjs` PASS; `node scripts/dz23/brand-audit.mjs --dist=dist` PASS; suíte Electron `95 PASS / 5 skips previstos`; `test:package-boundary` 2/2 PASS; `audit:terms` PASS; `e2e:shell` PASS. CI verde: [Windows desktop DZ23 run 52562359751](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52562359751), [Backend gates run 52562359838](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52562359838) e [Serviços nativos Windows run 52562359763](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52562359763).

Estado: IMPLEMENTED/LOCAL_VERIFIED para a proteção de identidade, não HOMOLOGATED para o programa inteiro. Telas funcionais reais permanecem `0/217`; a prévia demo `217/217` não conta. Percentual oficial indisponível até AP-10. A casca não é 100% fiel à `PREVIA_APP.html` enquanto a comparação runtime tela a tela, responsividade, teclado, zoom, acessibilidade e revisão independente não forem concluídas. Estimativa [H]: a referência da Etapa 0 continua em 10 dias úteis; dias restantes não são confiáveis enquanto G-BASE, backend local, instalador real e homologação permanecem abertos. Risco principal: o frontend autenticado ainda não pôde ser comparado em runtime porque `API_BASE_URL`/backend local não está disponível neste worktree.
