# AP-02 — Serviços nativos Windows

Estado: implementação e verificação concluídas no CI da fatia; integração em `fase/app` pendente do merge do orquestrador e o G-BASE continua aberto.
Base de trabalho atual: `5799dbea`, branch `fatia/ap-02-servicos-windows`.
Escopo aprovado: GOAL AP-02 e Plano Mestre §32.10, BASE-2.

## Aceite técnico da fatia

Esta lista não substitui nem altera o denominador oficial da AP-10.

| Verificação | Situação | Evidência e limite |
|---|---|---|
| Importação original preservada e componentes existentes reutilizados | PARTIAL | Bootstrap de papéis, cliente PostgreSQL e segredos da base reutilizados; integração do núcleo em andamento |
| Pacotes fixados e conteúdo conferido antes de extração | LOCAL_VERIFIED | Preparador: 24 testes; revisão independente com reteste da publicação atômica do manifesto. Extração real dos três pacotes também executada |
| PostgreSQL 17 executa no Windows | PARTIAL | O pin do Windows foi trocado para o ZIP oficial EDB `17.12-1`, com SHA-256 publicado e conferido localmente; a versão e o ciclo completo aguardam o próximo CI |
| PostgREST executa com bibliotecas do pacote | LOCAL_VERIFIED | `postgrest --version`: 14.12, exit 0; exige o diretório de DLLs conferidas do PostgreSQL no ambiente do filho |
| GoTrue compila para Windows | LOCAL_VERIFIED | Go 1.25.8, fonte fixada, patch de listener; build exit 0, versão `v2.189.0-dz23.windows.1` |
| Listener Windows não reutiliza porta ocupada | LOCAL_VERIFIED | Teste real de socket sintético repetido três vezes; reteste independente aprovado; não equivale a servidor de autenticação completo |
| Ambiente restrito, subprocesso oculto e parada por controlador | LOCAL_VERIFIED | 17 testes do adaptador, mais verificações independentes; parada real PostgreSQL ainda pendente |
| Subida conjunta, readiness e preservação após reinício | LOCAL_VERIFIED | Quatro ciclos nativos reais: três antes do patch e uma regressão depois; PG/GoTrue/PostgREST saudáveis, reinício e segredos preservados, exit 0; portas 58334/58335/58336, 50361/50362/50464, 52758/52759/52760 e 63514/63515/63516; limpeza confirmada |
| Conexão pelo endereço da rede recusada | LOCAL_VERIFIED | Smoke real recusou interfaces não loopback nos quatro ciclos; zero listeners restantes; configuração permanece em `127.0.0.1` |
| ACL e persistência dos segredos por instalação | LOCAL_VERIFIED | ACL real reaplicada sem privilégio de auditoria no ambiente local e ciclos confirmaram persistência/uso dos segredos; no runner GitHub, o teste fica SKIP explícito se faltar privilégio; não substitui teste em instalação limpa |
| Testes e compilação reproduzíveis no CI Windows | PARTIAL | O run `52472098787` no `windows-2022` passou preparação, pacotes fixados, listener GoTrue e compilação; a etapa de prova dos serviços reais falhou novamente no PostgreSQL (`postgres` exit 1) após o smoke. O job não expôs uma categoria sanitizada suficiente para atribuir causa. A rotina registra apenas tamanho e categorias, nunca stderr bruto. O portão permanece aberto até reproduzir e classificar a falha com segurança |
| Revisão independente da fatia | LOCAL_VERIFIED | Carver retestou NATIVE-01 e NATIVE-02 sem achados novos; não equivale a homologação de portão |
| Revisão Qwen e Antigravity da fatia integrada | PARTIAL | Qwen `qwen3.7-max` aprovou sem crítico/alto, mas marcou incompleta por não receber segredo/binários; Antigravity NOT_AVAILABLE por recusa headless de permissão; revisor independente Kepler NOT_VERIFIED, com dois achados médios no PR. |

## Evidências e riscos

O bootstrap original passou em 12 testes locais de ambiente, segredos, SQL e gateway. O pacote desktop foi instalado a partir do lockfile, somente dependências de execução e com scripts de instalação desabilitados. Não foi gerado instalador nem iniciada interface pública. O núcleo e o runtime somaram 55 testes aprovados no worktree atual, incluindo isolamento entre supervisores, diagnóstico pós-readiness, retry limitado do smoke e cancelamento antes do pidfile.

O GoTrue upstream falhou ao compilar sem adaptação por usar símbolos Unix no listener. A correção isolada está no patch versionado e no ADR-022. Não houve alteração da lógica de autenticação nesse patch. O relatório de build deve vincular a origem e o patch ao binário efetivamente utilizado no smoke.

Riscos ainda abertos: limites do runner Windows, integração do núcleo ao supervisor da janela, execução no CI e instalação limpa. A reconstrução reproduzível compilou e passou o listener, mas gerou hash diferente do binário manual anterior; a causa dessa diferença ainda precisa ser explicada antes de declarar reprodutibilidade de artefato. A revisão independente reproduziu dois achados adicionais (pidfile de outra instância e diagnóstico pós-readiness); ambos foram corrigidos e cobertos por regressão local. Os runs `52443522923`, `52444476703`, `52447402941`, `52448368395`, `52451331184`, `52452394056`, `52453271220`, `52454982440`, `52458026764` e `52460496336` falharam no smoke. O último passou pela ACL, mas ainda encerrou o PostgreSQL com exit 1 e mensagem não classificada; a reprodução local com a mesma ACL e ambiente restrito inicia o EDB. Não há nova alteração de parâmetro aceita sem diagnóstico seguro do texto de 276 bytes. O retry do smoke só repete falha `E_CHILD_EXIT` de inicialização limpa, no máximo duas vezes, sem repetir falha de configuração, ACL, segurança, cancelamento ou limpeza incompleta. A AP-04 continua responsável pelo instalador, e a AP-05 pela prova num Windows limpo.

## Progresso e previsão

Atualização de 30/12/2026: o CI Windows real `52753386432` e os gates de backend `52753386390` passaram no SHA `5799dbea`. O principal risco residual da fatia é a revisão independente incompleta e os dois achados médios de segurança operacional registrados acima; eles não foram ocultados nem convertidos em PASS.

Percentual oficial: indisponível até AP-10. Próximo portão: G-BASE, aberto. A referência de dez dias de trabalho [H] corresponde à Etapa 0 completa; não é uma contagem de dias restantes nem uma previsão da missão inteira. O prazo restante será recalculado com a matriz e os resultados do ciclo nativo. Três fatias/subfatias foram integradas neste ciclo; a medição exigida a cada dez integrações ainda não tem amostra suficiente. AP-02 tem verificações locais aprovadas, mas o CI Windows ainda falha no smoke PostgreSQL; esse subtotal não é o percentual oficial do programa.

## Checkpoint de diagnóstico sanitizado — 29/12/2026

O classificador do smoke recebeu padrões adicionais para erros comuns de DLL/procedimento e configuração do Windows, com 38 testes nativos aprovados localmente no commit `6bd4fa1`. O CI Windows `52483035582` executou o novo código: preparação, ciclo de vida, pacotes fixados e compilação do GoTrue passaram; o smoke falhou novamente após três tentativas limpas. Evidência sanitizada do run: `initdb` exit 0, `postgres` exit 1, 276 bytes de saída, nenhuma categoria reconhecida, portas livres antes da partida e limpeza concluída. A melhoria não comprovou causa raiz; não houve alteração especulativa de parâmetros do PostgreSQL. O `Backend gates` do mesmo SHA (`52483035645`) passou. AP-02 e G-BASE permanecem abertos.

## Checkpoint de reidentificação completa — 29/12/2026

A troca de dados visíveis do Mike para DZ23 foi ampliada para cadastro, configuração inicial, suporte, onboarding, modelos, aparência, preferências de resposta, respostas da assistente e contribuição de habilidades. Identificadores técnicos de compatibilidade (`@mike/*`, `MIKE_*`, `window.mikeDesktop`, canais IPC e nomes internos) foram preservados deliberadamente; não são dados exibidos ao usuário. `pnpm exec next build` concluiu com exit 0, incluindo TypeScript e 48 rotas; ESLint focal concluiu com exit 0; bateria focal de 6 arquivos concluiu com 39/39 testes. O CI Windows `52472098787` concluiu com failure na prova dos serviços reais por `postgres` exit 1; isso mantém AP-02 e G-BASE abertos.

## Checkpoint de telas internas — 29/12/2026

O segundo passe removeu os últimos textos visíveis encontrados na busca dirigida da interface: logo principal, memória, modelos, personalização, privacidade/exportações, segurança/MFA, playbooks, conectores, pesquisa web, Google Drive, habilidades, colunas tabulares, timeline da assistente e documento sintético de catálogo. As ocorrências restantes de `Mike` no frontend são identificadores técnicos, chaves de migração, comentários ou referências upstream; não são rótulos renderizados ao usuário. `pnpm run typecheck` PASS (exit 0), build de produção PASS (exit 0; 48 rotas), e os casos diretamente afetados PASS (4 arquivos, 5 testes selecionados; 89 testes não selecionados). A bateria ampliada também registrou expectativas legadas independentes da marca em contadores/detalhes de resposta; elas não foram contadas como aprovação desta fatia. CI Windows do SHA anterior continua com falha no smoke PostgreSQL.

Checkpoint de identidade residual — 29/12/2026: o passe corrigiu o ícone visual do suplemento Word, o remetente local do Supabase e a mensagem de modelo inválido do backend. `git diff --check`, `node --check` do host do suplemento e os testes nativos focais (38/38) passaram. Nenhuma dessas mudanças altera o diagnóstico do smoke: o CI Windows segue falhando no PostgreSQL com saída sanitizada ainda sem categoria reconhecida; não houve ajuste especulativo de parâmetros.

Checkpoint de identidade do instalador — 29/12/2026: o ícone ativo do desktop foi substituído pelo escudo DZ23, o renderizador agora usa `icon-dz23.html`, o PNG foi regenerado e a configuração de release deixou de usar `MikeOSS`/`com.openlegalproducts.mike`. A imagem gerada foi inspecionada; a suíte nativa focal permaneceu em 38/38 PASS. A assinatura e o instalador final continuam pendentes das etapas AP-04/AP-71.

Diagnóstico do runner Windows — run `52487383667`: a saída sanitizada revelou que o PostgreSQL recusava o token elevado, com a mensagem de segurança sobre usuário não privilegiado. O primeiro wrapper com `runas /trustlevel:0x20000` iniciou o processo restrito, mas o `runas.exe` retornou antes do filho e o job encerrou o órfão por não aguardar o arquivo de status. A correção seguinte adiciona espera explícita de até 120 segundos; ainda não conta como PASS até o novo run.

Run `52489786488`: a espera de 120 segundos também não recebeu o status final e o runner encerrou o processo órfão. O próximo wrapper usa `call` explícito e um marcador separado de início para distinguir falha de invocação de processo restrito travado.

Run `52490997457`: o marcador confirmou que o wrapper iniciou, mas o processo Node não terminou em 120 segundos. O próximo run publicará a saída sanitizada acumulada antes do timeout para localizar o serviço que aguarda sob o token restrito.

Checkpoint de diagnóstico da saída não classificada — 29/12/2026: o smoke agora mantém somente uma janela sanitizada de até 240 caracteres da saída do processo, mascarando credenciais, URLs, e-mails, caminhos absolutos e identificadores. Quando há saída sem categoria conhecida, o resultado recebe `unclassified_output` e não repete tentativas automaticamente. Teste de regressão comprovou que valores sensíveis não aparecem; a suíte nativa focal permaneceu em 38/38 PASS. A causa do PostgreSQL ainda depende do próximo run Windows.

Checkpoint de fechamento técnico AP-02 — 29/12/2026: o runner Windows não expunha `Get-NetTCPConnection`, embora o PostgreSQL tivesse anunciado prontidão. A checagem de ownership recebeu fallback nativo para `netstat -ano`, exigindo listener IPv4 em `127.0.0.1`, porta exata e PID do processo iniciado. Commit `3121835`; suíte nativa local 38/38 PASS, `node --check` PASS e `git diff --check` PASS. CI Windows run `52497185946` PASS em todas as etapas; Backend gates run `52497185952` PASS. AP-02 verificada no CI; G-BASE ainda aguarda AP-03 a AP-06 e abertura pelo dono.

Checkpoint de correção localizada — 30/12/2026: o fallback `netstat` agora aceita `LISTENING` e `ESCUTANDO`, cobrindo Windows em inglês e português, e ganhou teste unitário que exige o PID correto. A sanitização de diagnóstico agora consome caminhos Windows com espaços até delimitadores, evitando expor fragmentos como `Program Files\PostgreSQL`; a indentação de validação de assets foi corrigida. Suíte desktop completa após `npm.cmd ci --ignore-scripts`: 96 aprovados, 5 ignorados, 0 falhas; teste focal NATIVE: 39/39 PASS; `git diff --check`: PASS. O `npm audit` do lockfile reportou 8 vulnerabilidades (7 moderadas, 1 alta), sem `npm audit fix` automático; isso permanece risco separado. Revisão Qwen adversarial encontrou apenas achados baixos no grupo público, mas marcou o resultado como incompleto porque arquivos sensíveis/binários não foram enviados; não é aprovação de portão. AP-02 permanece `IMPLEMENTED / LOCAL_VERIFIED`, aguardando revisão completa exigida.
