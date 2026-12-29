# AP-02 — Serviços nativos Windows

Estado: implementação e verificação local concluídas; sem integração e sem aceite do G-BASE.
Base: `b53a127`, branch `fatia/ap-02-servicos-windows`.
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
| Testes e compilação reproduzíveis no CI Windows | PARTIAL | O run `52454982440` no `windows-2022` conferiu o ZIP EDB, passou pela preparação, verificação e compilação/teste do listener, mas o smoke real falhou com `initdb` exit 0 e `postgres` exit 1. A reprodução local mostrou a causa: o EDB Windows rejeita `shared_memory_type=mmap` e informa que o único valor disponível é `windows`; o supervisor agora usa `shared_memory_type=windows`, `dynamic_shared_memory_type=windows` e `huge_pages=off`, cobertos por 55 testes locais do núcleo e 25 do preparador. O próximo CI deve confirmar essa correção no runner. O diagnóstico sanitizado continua sem publicar stderr bruto |
| Revisão independente da fatia | LOCAL_VERIFIED | Carver retestou NATIVE-01 e NATIVE-02 sem achados novos; não equivale a homologação de portão |
| Revisão Qwen e Antigravity da fatia integrada | NOT_VERIFIED | Qwen foi solicitado novamente, mas o alvo `qwen3.8-flash` está fora da rotação (`target_not_allowed`); a revisão substituta via consenso retornou resposta inválida sem veredito; Antigravity teve duas tentativas sem parecer. Nenhum resultado foi contado como aprovação |

## Evidências e riscos

O bootstrap original passou em 12 testes locais de ambiente, segredos, SQL e gateway. O pacote desktop foi instalado a partir do lockfile, somente dependências de execução e com scripts de instalação desabilitados. Não foi gerado instalador nem iniciada interface pública. O núcleo e o runtime somaram 55 testes aprovados no worktree atual, incluindo isolamento entre supervisores, diagnóstico pós-readiness, retry limitado do smoke e cancelamento antes do pidfile.

O GoTrue upstream falhou ao compilar sem adaptação por usar símbolos Unix no listener. A correção isolada está no patch versionado e no ADR-022. Não houve alteração da lógica de autenticação nesse patch. O relatório de build deve vincular a origem e o patch ao binário efetivamente utilizado no smoke.

Riscos ainda abertos: limites do runner Windows, integração do núcleo ao supervisor da janela, execução no CI e instalação limpa. A reconstrução reproduzível compilou e passou o listener, mas gerou hash diferente do binário manual anterior; a causa dessa diferença ainda precisa ser explicada antes de declarar reprodutibilidade de artefato. A revisão independente reproduziu dois achados adicionais (pidfile de outra instância e diagnóstico pós-readiness); ambos foram corrigidos e cobertos por regressão local. Os runs `52443522923`, `52444476703`, `52447402941`, `52448368395`, `52451331184`, `52452394056`, `52453271220` e `52454982440` falharam no smoke do PostgreSQL. A reprodução local do último run identificou a incompatibilidade de `mmap` com o pacote EDB; a próxima execução usa os valores nativos `windows` para memória compartilhada, mantendo o restante do supervisor invariável. O retry do smoke só repete falha `E_CHILD_EXIT` de inicialização limpa, no máximo duas vezes, sem repetir falha de configuração, ACL, segurança, cancelamento ou limpeza incompleta. A AP-04 continua responsável pelo instalador, e a AP-05 pela prova num Windows limpo.

## Progresso e previsão

Percentual oficial: indisponível até AP-10. Próximo portão: G-BASE, aberto. A referência de dez dias de trabalho [H] corresponde à Etapa 0 completa; não é uma contagem de dias restantes nem uma previsão da missão inteira. O prazo restante será recalculado com a matriz e os resultados do ciclo nativo. Três fatias/subfatias foram integradas neste ciclo; a medição exigida a cada dez integrações ainda não tem amostra suficiente. AP-02 tem 11 verificações locais registradas como LOCAL_VERIFIED e 2 ainda NOT_RUN, mas esse subtotal não é o percentual oficial do programa.
