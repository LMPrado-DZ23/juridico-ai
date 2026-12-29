# ADR-022 — Serviços nativos no Windows

Estado: proposta em implementação na AP-02; não homologada.

## Contexto e decisão

O GOAL AP-02 e o Plano Mestre §32.10 exigem PostgreSQL 17, GoTrue e PostgREST nativos no Windows, restritos a `127.0.0.1`. A base importada na AP-01 já fornece supervisor, criação de papéis, esquema, migrações e armazenamento em arquivos. Reutilizar essas funções; adaptar preparação dos artefatos e ciclo de vida dos processos em módulos próprios do DZ23.

Não executar os scripts Bash de empacotamento macOS no Windows. A preparação Windows verifica conteúdo antes de extrair ou executar, mantém versões fixadas, recusa caminhos que escapem do destino e não considera um arquivo `.pin` prova suficiente de integridade do cache.

| Componente | Versão/origem fixada | Evidência inicial |
|---|---|---|
| PostgreSQL | `@embedded-postgres/windows-x64@17.11.0-beta.19`, registro npm | SHA-512 conferido no registro; binário será conferido no CI; atualização de patch para investigar falha do PostgreSQL no runner Windows |
| PostgREST | release oficial `v14.12`, Windows x86-64 | SHA-256 conferido; versão executada com as DLLs do pacote PostgreSQL, exit 0 |
| Go | distribuição oficial `go1.25.8.windows-amd64.zip` | SHA-256 conferido; `go version` informa 1.25.8 Windows/amd64 |
| GoTrue | `supabase/auth`, commit `4fa66ba71d8c55b5c95cd5635766ed8bbae6d96a` | Commit e licença MIT conferidos; compilação Windows com CGO desligado aprovada após patch de compatibilidade descrito abaixo |

O PostgREST isolado terminou com código `-1073741515`. A execução com o diretório das bibliotecas do PostgreSQL no ambiente do filho retornou `PostgREST 14.12`, exit 0. O pacote deve fornecer suas bibliotecas verificadas, sem depender de instalação PostgreSQL prévia na máquina nem alterar o PATH global.

## Fronteiras de segurança e ciclo de vida

- Todos os listeners usam endereço explícito `127.0.0.1`; configuração não substitui a prova funcional das portas.
- Ambiente dos filhos é construído por lista permitida. Não herdar proxies, credenciais de nuvem ou opções de execução Node do lançador.
- Processos são iniciados sem shell e sem janela auxiliar. Erros de criação e saída devem ser observados, e descritores de log fechados pelo pai.
- PostgreSQL termina por `pg_ctl.exe`, com diretório do cluster e espera de conclusão. Não tratar sinais POSIX como prova de parada limpa no Windows.
- Diretórios existentes nunca são reinicializados automaticamente. Não apagar `postmaster.pid` nem encerrar processo alheio como solução para conflito de porta.
- Dados persistentes usam a pasta de dados do programa. Testes usam clusters sintéticos separados. Proteção Windows precisa de ACL verificada; modo POSIX `0600` sozinho não comprova isso.
- Logs não devem publicar senha, JWT, chave ou URL credenciada. A integração de cofre e cifragem completa pertence à AP-23; a AP-02 não a declara entregue.

## Validação e limites

Baseline local da base: 12 testes de ambiente, segredos, SQL e gateway aprovados, nenhum ignorado. Dependências de produção do desktop foram instaladas pelo lockfile com scripts de instalação desabilitados.

Ainda pendentes: subida conjunta dos três serviços, saúde e persistência após reinício, cancelamento de boot, encerramento confirmado, recusa pelo endereço da rede, ACL, diagnóstico sem segredo e CI Windows. A configuração atual de migrações não comprova recuperação de atualização interrompida; essa obrigação permanece na AP-22. O instalador e a janela completa pertencem à AP-04.

## Recuperação

Mudanças ficam em branch de fatia e módulos próprios. A importação original da AP-01 permanece identificável. Falha na preparação não substitui artefatos válidos nem apaga dados existentes; qualquer mudança no bootstrap exige repetir os testes de instalação e preservação de dados. Sem as provas acima, AP-02 permanece em andamento e G-BASE aberto.

## Compatibilidade do GoTrue

A tentativa de compilar o commit fixado sem adaptação falhou em `cmd/serve_cmd.go:194`: `unix.SetsockoptInt`, `unix.SOL_SOCKET` e `unix.SO_REUSEPORT` não estão disponíveis no Windows. O patch versionado `programa/desktop/scripts/dz23/gotrue-windows.patch` separa a construção do listener por plataforma: preserva o callback upstream no Unix e usa `net.ListenConfig` padrão no Windows. Não altera rotas, validação de identidade, tokens ou migrações. O bind continua vindo da configuração explícita do serviço.

O comportamento corresponde à [implementação oficial de sockets Windows do Go](https://go.dev/src/net/sockopt_windows.go), também conferida na distribuição 1.25.8 fixada: não adicionar reutilização de endereço ao listener. Teste real com socket sintético de loopback, porta ocupada recusada e reabertura após fechamento passou três vezes. `go build -trimpath` terminou com exit 0. Isso comprova compilação e o comportamento isolado do listener; não comprova login nem serviço completo. Revisão independente do patch por Gibbs: sem achados, com reteste do listener três vezes. O ciclo completo do serviço ainda não foi homologado.

Binário local produzido: SHA-256 `15625a18252650e3824739b7e8b425617e431667f9e61f69fc23a87d69d3321e`; não foi publicado nem incluído no Git. A reprodução deve conferir o commit, aplicar o patch exato e conservar as notices e migrações da mesma origem.

A versão do binário é definida pelo mecanismo de linker já usado no Makefile upstream: `v2.189.0-dz23.windows.1`. O comando `gotrue version` retornou essa identificação, exit 0. O script `build-windows-auth.ps1` registra origem, versão, patch, binário, migrações e licença; sua execução integral reproduzível e revisão ainda estão pendentes.
