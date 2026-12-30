# CHECKPOINT — DZ23 Jurídico.IA

**Produto inteiro:** percentual indisponível até a AP-10. **Etapa atual:** 0, programa abrindo no Windows (G-BASE).
**Fatia atual:** AP-05 (prova em Windows limpo). AP-02, AP-03, AP-04 e a preparação de empacotamento da AP-05 estão integradas provisoriamente na `fase/app`; G-BASE continua aberto até a prova funcional limpa do RQ-136, AP-06 e revisões humanas obrigatórias.

Uma linha por fatia. Detalhe fica no PR. Símbolos: ⬜ não começou · 🌗 em andamento · ✅ pronta · ⚠️ atenção · ❌ falhou · 🟣 espera o dono.

| Fatia | Estado | Evidência (comando, resultado e commit) | Revisões |
|---|---|---|---|
| AP-00 Conferir a pasta | ✅ integrada | [PR #23](https://github.com/LMPrado-DZ23/juridico-ai/pull/23), SHA `325afbb`; CI verde: 42 unitários e 66 integrações PostgreSQL aprovados. | Qwen aprovado; Gibbs independente sem achados no diff; CI confirmado no SHA. Aguarda Antigravity (duas tentativas sem parecer); G-BASE aberto. |
| AP-01 Importar base | ✅ integrada | [PR #26](https://github.com/LMPrado-DZ23/juridico-ai/pull/26), SHA `b5bf2da`; CI verde: 20 testes do verificador, 42 unitários, 66 integrações PostgreSQL e 8 verificações do plano. Cópia `08d2995` idêntica; 2.997 arquivos e modos conferidos. Scanner bruto exit 1: somente 16 ocorrências da base documentadas na triagem. | Qwen aprovado; Boole independente sem achados pendentes. Antigravity: duas tentativas sem parecer. Integração provisória autorizada; aguarda Antigravity e revisão do Claude. G-BASE aberto. |
| AP-02 Serviços Windows | 🌗 | Serviços nativos integrados ao Electron com `STORAGE_DRIVER=fs`, empacotamento `extraResources`, loopback e parada controlada; CI Windows real `52753386432` e Backend gates `52753386390` PASS no SHA `5799dbea`. A revisão do Qwen não encontrou crítico/alto, mas ficou restrita pelo limite para segredo/binários; Antigravity indisponível em headless; revisor independente marcou NOT_VERIFIED e registrou dois médios operacionais. G-BASE permanece aberto até as demais fatias e abertura pelo dono. | Qwen APROVADO COM RESTRIÇÃO; Antigravity NOT_AVAILABLE; revisão independente NOT_VERIFIED. Não declarar AP-02 homologada nem G-BASE fechado. |
| AP-03 Saída externa fechada | 🌗 em andamento | Bloqueio server-side de pesquisa web, MCP, CourtListener, Google Drive/Workspace/Gmail/Calendar e federação corporativa no primeiro desktop; execução aprovada, chamadas diretas, jobs, preferências e runtime também são fechados. Suíte nativa local: 95 PASS, 5 skips previstos, 0 falhas. CI e Qwen do delta próprio passaram; portão formal aguarda Antigravity/Claude. |
| AP-04 Marca e instalador Windows | ✅ integrada provisoriamente | PR #32, SHA `fd9dc244`; CI da fatia verde: `52761948204` (instalador/auditoria), `52761948202` (serviços Windows) e `52761948267` (Backend gates). A `fase/app` recebeu a fatia por fast-forward e foi enviada no mesmo SHA; o instalador foi gerado e auditado no Windows hospedado. | Qwen, Antigravity e Claude do portão: ainda não fechados; Antigravity indisponível em headless. Não declarar G-BASE ou AP-04 homologados. |
| AP-05 Preparar empacotamento Windows | 🌗 integrada provisoriamente | PR #61, SHA `ab576e4a`; `fase/app` recebeu fast-forward e foi enviada no mesmo SHA. CI verde no Windows: serviços nativos `52770736608`, desktop `52770736662` (testes, instalador e auditoria), Backend gates `52770736879`. O pacote carrega PostgreSQL EDB, PostgREST, GoTrue e avisos de licença verificados; a prova RQ-136 em Windows limpo ainda não foi executada. | Qwen adversarial final aprovado; Antigravity indisponível em headless; Claude pendente. Não declarar AP-05/G-BASE homologados. |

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

Avaliação de 30/12/2026: AP-05 de empacotamento integrada provisoriamente na `fase/app` no SHA `ab576e4a`, com CI verde no Windows e backend (`52770736608`, `52770736662`, `52770736879`). Percentual oficial: **indisponível até AP-10**, sem numerador/denominador válido antes da matriz. Estimativa do próximo passo: a prova funcional RQ-136 e a AP-06 ainda não têm prazo calculável sem execução no ambiente limpo; referência da Etapa 0 permanece 10 dias de trabalho [H], sem converter para dias restantes. Risco principal: prova limpa com 20/20 perguntas, reinício/queda/offline, revisões formais pendentes e os dois riscos médios documentados na AP-02 (segredos locais em JSON protegido por ACL e recuperação de lock/pidfile após crash).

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

Diagnóstico do runner Windows: o run `52487383667` revelou que o PostgreSQL recusava o token elevado, com a mensagem de segurança sobre usuário não privilegiado. O primeiro wrapper com `runas /trustlevel:0x20000` iniciou o processo restrito, mas retornou antes do filho e o job encerrou o processo órfão por não aguardar o status. O workflow agora aguarda explicitamente até 120 segundos; o novo run ainda precisa provar o smoke.

O run `52489786488` também não devolveu status dentro de 120 segundos e o runner encerrou o processo órfão. O próximo wrapper explicita `call` e registra um marcador de início, para separar falha de invocação de processo restrito travado. G-BASE permanece aberto.

O run `52490997457` confirmou `wrapper=started`, mas o Node não encerrou em 120 segundos sob o token restrito. O workflow agora imprime a saída sanitizada acumulada antes do timeout para localizar a espera; G-BASE permanece aberto.

Checkpoint de diagnóstico da saída não classificada — 29/12/2026: o smoke passou a preservar apenas uma linha sanitizada da saída do processo, com caminhos, URLs, e-mails e identificadores mascarados. Saída sem categoria recebe `unclassified_output` e bloqueia retry automático. O teste de regressão não encontrou valores sensíveis na saída; a suíte nativa focal permaneceu em 38/38 PASS. A causa do PostgreSQL aguarda o próximo run Windows.

Checkpoint de reidentificação do add-in Word — 29/12/2026: manifest, títulos, nome do provedor, logo, aviso fora do Word e mensagens visíveis de autenticação, conversa, skills, playbooks, ações rápidas, configurações e edição foram alinhados a DZ23 Jurídico.IA. XML do manifest PASS, `node --check` do host PASS e `npm.cmd run test:server --prefix programa/word-addin` PASS (4/4). O `typecheck` do add-in ficou NOT_VERIFIED porque o checkout não tem `tsc` instalado e não foi instalada dependência nova. Chaves de storage, imports `@mike/*`, identificadores internos e canais de compatibilidade permanecem preservados.

Resultado CI Windows do SHA `b1ee7b5` — run `52478723772`: preparação dos pacotes PASS, compilação do GoTrue/listener PASS, smoke dos serviços FAIL após 3 tentativas. Evidência sanitizada: `initdb` encerrou com `exitCode=0`; `postgres` encerrou com `exitCode=1`, 276 bytes de saída sem categoria reconhecida; portas estavam livres antes da inicialização e a limpeza foi concluída. Não há causa raiz comprovada no log público, portanto não houve ajuste especulativo; G-BASE permanece aberto.

Checkpoint de marca compartilhada — 29/12/2026: a camada comum de erros e os catálogos de componentes deixaram de exibir a marca legada em mensagens de conexão, indisponibilidade, suporte e endereço de atendimento. O endereço usado pelo produto agora é `suporte@dz23juridico.com.br`; identificadores técnicos da base (`@mike/*`, canais IPC, chaves de armazenamento e APIs internas) foram preservados. Foram atualizados 23 arquivos entre fonte, testes e stories. `git diff --check` PASS; bateria focal frontend PASS no arquivo de regressão da chave de API (11/11); a rodada ampliada passou 15/16 arquivos e 119/122 testes antes da correção das três expectativas da mesma tela, que foram retestadas em 11/11. Typecheck frontend PASS (exit 0); build de produção PASS (exit 0; 48 rotas). Varredura das superfícies de fonte não encontrou mais `Mike` em mensagens visíveis ou `support@mikeoss.com`. A alteração ainda não foi integrada; aguarda revisão e novo CI. Percentual oficial continua indisponível até AP-10; G-BASE permanece aberto pelo smoke Windows do PostgreSQL.

Resultado do CI do diagnóstico sanitizado — SHA `6bd4fa16bfe562c3f0f0a94b4fcf6074ab89c645`: `Backend gates` run `52483035645` PASS; `Serviços nativos Windows` run `52483035582` FAIL somente na etapa do smoke. Preparação dos pacotes, testes de ciclo de vida e compilação do GoTrue PASS. O PostgreSQL terminou com `exitCode=1` em três tentativas, 276 bytes de saída sem categoria conhecida; a limpeza foi concluída. Nenhuma causa raiz foi comprovada e nenhum parâmetro de inicialização foi trocado por hipótese. AP-02/G-BASE continuam abertos.

Checkpoint AP-02 — 29/12/2026: o runner Windows não expunha `Get-NetTCPConnection`, embora o PostgreSQL tivesse anunciado prontidão. A checagem de ownership recebeu fallback nativo para `netstat -ano`, exigindo simultaneamente listener IPv4 em `127.0.0.1`, porta exata e PID do processo iniciado. Commit `3121835`; suíte nativa local 38/38 PASS, `node --check` PASS e `git diff --check` PASS. CI Windows run `52497185946` PASS em todas as etapas; Backend gates run `52497185952` PASS. AP-02 está verificada no CI; fechamento do G-BASE ainda depende de AP-03, AP-04, AP-05, AP-06 e abertura pelo dono.
