# GOAL: Programa para PC (missão vigente)

**Executor:** Codex, com vários agentes · **Branch de fase:** `fase/web` · **O que já existe:** `GOAL.md` §2
**Promessa:** `PROGRAMA_PC_10_DE_10`, emitida com G-DESK, G-LOCAL-1 e G-WEB-3 aprovados.

> Este é o roteiro da missão: o que fazer, em que ordem e como saber que ficou pronto. Ele não cria requisito nem muda portão. Em divergência, vale esta ordem: **Plano Mestre** → **`GOAL.md`** (segurança, Git, revisão, checkpoints) → **este documento** (sequência das fatias) → **`GOAL_FRONTEND_CODEX.md`** (padrão de interface).

## 1. O que será entregue

Um programa que o advogado instala no Windows dele e usa com a IA dele. Ele envia os autos, confere o que há e o que falta, vê o caso pelos dois lados, monta os pedidos, escreve a peça com a página de cada fato, aprova e exporta em Word e PDF. Os autos ficam no computador.

**Fora desta missão, até o G-WEB-3:** site público, PCs conectados, Nuvem, celular, portal do cliente, MCP e Bloco Escritório. O que já existe disso fica no código, com testes verdes, desligado no programa. Só recebe correção de segurança, de informação errada ou de CI quebrado.

## 2. O que ler

1. Este documento, inteiro.
2. `GOAL.md`: §2, §6 a §11 e §13 a §15.
3. Plano: §2, §4 a §10, §12 a §17, §22 a §24, §26, §28 a §32 e §34.
4. `GOAL_FRONTEND_CODEX.md`: §1, §1.1, §3.3, §5, §6, §10, §12 e §14.
5. [`docs/plano/telas/README.md`](../plano/telas/README.md): desenho de cada tela, o que se aproveita e os achados.
6. `docs/checkpoints/CHECKPOINT.md` e `docs/frontend/PROGRESSO.md`.

## 3. Como trabalhar sem parar

- Execute a próxima fatia pendente e siga para a seguinte. Relatório de fim de fatia **não é pergunta** e não espera resposta.
- Dúvida técnica se resolve com o plano, o código e um ADR curto. Não pergunte o que o plano já decide.
- Falta algo do dono? Marque a linha como `BLOQUEADO_POR_DONO`, com o que falta, custo, alternativa e risco. Siga com o que não depende disso.
- Falta outra fatia? Marque a dependência e pegue a próxima que estiver livre.
- **Só pare** nas condições do `GOAL.md` §10: portão humano sem mais nada livre, risco de perda de dados, segredo exposto, dado real encontrado, plano e código em conflito, anomalia de custo, teste instável sem solução ou três ciclos de revisão sem fechar achado crítico ou alto.
- **Fechar portão nunca é automático** (seção 5). Enquanto espera o parecer ou a assinatura, siga com as fatias livres da etapa seguinte.
- Merge na `main`, tag, release, conta nova, pagamento e contrato são sempre do dono.
- Até 4 agentes de implementação ao mesmo tempo, só em fatias sem arquivo em comum e com as dependências prontas. CHECKPOINT, matrizes, `package-lock.json`, contratos e numeração de migrações são alterados só pelo orquestrador, um de cada vez: os executores entregam o texto, e ele grava na branch da fatia que vai integrar naquele momento.

## 4. Fatias

Uma fatia pode ser dividida (`PC-31a`, `PC-31b`) quando o diff ficar grande para revisar. Dentro da missão, uma fatia livre pode ser adiantada; **o portão só fecha na ordem**. **S** marca fatia sensível, com a revisão reforçada do `GOAL.md` §8; se uma fatia sem **S** acabar tocando acesso, banco, migração, dado, concorrência ou segurança, ela passa a ser **S**. Commit de fatia **S** já integrado entra na lista de pareceres do portão.

### Etapa 0. Guardar e juntar o que existe

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-00 S** | Guardar o trabalho que só existe no computador do executor. Em 27/12/2026 eram 17 branches com commits fora do GitHub e 12 pastas de trabalho com mudanças sem commit, inclusive a pasta principal, `dz23-orquestracao` e a consulta ao DataJud em `dz23-datajud-consulta`. Siga o **procedimento da PC-00**, abaixo da tabela | O CHECKPOINT lista **todas** as branches, pastas de trabalho, arquivos não rastreados e *stashes*, cada um com o commit, onde está guardado e o destino: integrar, já integrado, guardar ou cópia privada. As branches de segurança seguem a regra do passo 5. Nada foi apagado |
| **PC-01 S** | Integrar em `fase/web` a `fatia/passkeys-webauthn`, que já descende da `fase/web` remota e contém a `fatia/site-composicao-visual` (`GOAL.md` §9). Revisar em blocos por assunto (`PC-01a`, `PC-01b`), cada um dentro do limite dos revisores. Preservar o ADR-022 dessa branch, que trata de nota fiscal; a seção que ela acrescenta ao plano antigo não é copiada para o plano novo (`GOAL.md` §2.4). Depois, comparar cada branch restante com o resultado e registrar o que ela tem a mais | CI verde em `fase/web`; integração por merge, sem rebase; nenhum teste removido ou enfraquecido; cada branch restante tem no CHECKPOINT a lista do que falta e a decisão, com motivo. DataJud fica guardado e desligado: a tela é do Bloco Escritório |
| **PC-02 S** | Tirar os autos da pasta temporária: pasta de dados do programa, obrigatória fora dos testes | Sem pasta definida, ou com pasta temporária, a API não inicia e explica o motivo; teste negativo. Arquivo já existente não é apagado nem movido em silêncio |

**Procedimento da PC-00:**

1. `git fetch`, `git worktree list`, `git status` e `git stash list` em cada pasta. Só leitura.
2. **Cópia privada primeiro.** Antes, varredura automática de segredo e dado pessoal nos arquivos e no histórico: se achar, a cópia é feita mesmo assim, para nada se perder, mas o achado é anotado só na pasta privada e o dono é avisado. Se houver autos ou dado real de cliente, não copie: deixe onde está e avise o dono na hora. A pasta privada fica em disco com cifra ligada; sem ela, avise o dono. O dono decide quando apagá-la, depois da PC-01. Antes de qualquer mudança, copiar para uma pasta privada, fora do repositório e com acesso só do usuário do Windows, os arquivos alterados e os não rastreados de cada pasta, e um `git bundle` de todas as branches. Antes do pacote, cada entrada de `git stash list` ganha uma branch local que aponta para ela, com `git branch guarda/stash-<n> stash@{<n>}`, que não altera nem remove o *stash*. Não usar `git stash branch`, `pop`, `apply`, `drop` nem `clear`. Conferir os arquivos por soma de verificação e o pacote com `git bundle verify`, que só cobre commits. `.env` e chaves não são copiados: ficam onde estão, listados só pelo nome.
3. Pasta com mudança: criar uma branch `fatia/*` a partir do ponto em que ela está, inclusive quando estiver sem branch (*detached HEAD*). Adicionar os arquivos **pelo nome**, nunca `git add -A`. Ficam de fora `.env`, chaves, logs, `.revisoes/`, dados e arquivos gerados, listados no CHECKPOINT só pelo nome. **Fazer o commit** e conferir com `git status` que nada ficou de fora sem registro.
4. Antes de cada push, varredura automática de segredo e de dado pessoal em todo o histórico que será enviado. Achado bloqueia aquele envio e chama o dono na hora.
5. **Falha de segurança ainda aberta não vai para o repositório público.** A branch que descreve, testa ou corrige a falha fica **parada**: só na máquina e no `git bundle` conferido da pasta privada. Ninguém a envia, renomeia, reescreve, junta, copia commit dela nem abre branch a partir dela até o dono autorizar por escrito. **Isso não deixa a falha aberta:** o conserto é feito e testado na pasta privada; antes do primeiro cliente, o dono pode autorizar a publicação junto com o conserto; depois, o conserto sai primeiro no pacote assinado, e o código público vem quando os clientes tiverem atualizado. No CHECKPOINT ela aparece só como "branch de segurança guardada, `BLOQUEADO_POR_DONO`", sem nome nem detalhe, com um código neutro (`SEG-01`, `SEG-02`). A correspondência entre código, nome, commit e guarda fica **só** na pasta privada, e a conferência da PC-00 compara as duas listas pela quantidade e pelo código.
6. **Só sai o que está na lista de permitidas.** O orquestrador escreve a lista das branches a enviar. Para entrar, a branch não pode conter nenhum commit de branch parada que ainda não esteja no GitHub: depois de `git fetch`, nenhum resultado de `git rev-list <parada> --not --remotes=origin` pode aparecer em `git rev-list <candidata>`, e nenhum `git patch-id` das duas listas pode coincidir, para pegar cópia do mesmo conteúdo com outro commit. Dúvida ou erro do comando deixa a branch de fora. Branch `guarda/*` nunca entra. Cada permitida é enviada como está, sem reescrever, em `fatia/*`; se tiver outro nome, por uma cópia `fatia/*` da mesma ponta. É **cópia de guarda**: sem PR e sem integração. Teste, CI e revisão do `GOAL.md` §7 e §8 continuam obrigatórios antes de qualquer PR ou integração, a partir da PC-01.
7. Atualizar a `fase/web` local com a `origin/fase/web` só por `git merge --ff-only`. Se não for possível, porque ela tem commit próprio, deixá-la como está, guardar esse commit numa branch, registrar e trabalhar a partir da `origin/fase/web`.
8. `reset --hard`, `clean`, `checkout` ou `restore` por cima de mudança, `stash drop`, remoção de worktree e de branch continuam proibidos **depois** da PC-00, salvo ordem do dono.

### Etapa 1. Interface completa → G-WEB-1

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-10** | F0A-07: `docs/MATRIZ_ACEITE.csv`, e `ACEITE.csv` com `portao`, `sha` e `nivel_ci` | Gerada do plano §28 e §29, com o motor de cada linha. Uma linha por requisito de aceite e por portão, com ID único (inclusive os sufixos, como RQ-88a e RQ-88b), seção de origem no plano, portão e prioridade; uma checagem automática compara a matriz com o plano nos dois sentidos; o percentual é recalculado |
| **PC-10b S** | Segurança do código no CI (NF-13): SAST, dependências, segredos, licenças e lista de componentes (SBOM) em cada PR | NF-13 verde para o G-WEB-1; um exemplo plantado de cada tipo é barrado; o que o CI já faz é aproveitado |
| **PC-11** | Base visual dos desenhos: menu, cabeçalho, etiqueta da folha dos autos (`fls.`), selos e estados | Os componentes são os mesmos em todas as telas; axe sem violação, WCAG 2.2 AA, foco visível e alvos de pelo menos 44 × 44 px |
| **PC-12** | Todos os estados da RQ-14 e textos de [Estados](../plano/telas/Estados.html): sem termo de programador; "sem internet" só afeta o que usa internet | Uma lista de termos proibidos, versionada junto do teste (`tenant`, `backend`, `endpoint`, `payload`, `BLOQUEADO_POR_BACKEND`, `fail-closed`, `mock`), não aparece em nenhum texto visível; NF-17 verde |
| **PC-13 S** | Esconder do menu o que está fora da missão | Endereço direto mostra a tela única "Em planejamento", sem simulação de função |
| **PC-14** | Casos, novo caso, inventário e autos | Critérios da seção 6, com contrato tipado |
| **PC-15** | Provas e debate. Ângulos e simulação podem ser adiantados, mas o aceite deles é do G-WEB-2 | Critérios da seção 6; toda visão traz "simulada" |
| **PC-16** | Peça, citações e aprovações. Busca e pedidos podem ser adiantados (aceite no G-WEB-2), e exportação também (G-WEB-3) | Critérios da seção 6; força do pedido sem percentual e com o nível oculto até a RQ-72b |
| **PC-17 S** | Entrada, perfil, pessoas, IA, auditoria, avisos e ajuda | Critérios da seção 6 |
| **PC-18** | Portão G-WEB-1 | Seção 5 |

As telas de primeiro uso, licença, cópia e atualização podem ser construídas aqui, mas o aceite delas é do G-LOCAL-1.

### Etapa 2. Funcionando de verdade no Windows → G-WEB-2

**Abertura.** A LOC-0 vem primeiro. A F0-A anda em paralelo no que não depende dela, e fecha depois:

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-20 S** | **LOC-0:** num Windows limpo, sem ferramenta de desenvolvimento, sobem banco com busca vetorial, API, executor de tarefas, leitura de páginas e uma janela de prova | Memória, disco e tempo medidos com 1 mil, 5 mil e 20 mil páginas sintéticas; ADR com a forma de empacotar, a máquina mínima e as licenças. **Se um componente não servir, o dono decide antes de o resto seguir** |
| **PC-21 S** | F0A-01 a F0A-06, com G1, ROPA e modelo de ameaças atualizados pelo que a LOC-0 decidir | Em `docs/f0/`: revisão independente das licenças do G1 (F0A-01, por quem não fez o G1), fontes de legislação (F0A-02), custo e qualidade (F0A-03), wireframes (F0A-04, partindo dos desenhos de `docs/plano/telas/`), ROPA e fluxo de dados (F0A-05) e modelo de ameaças (F0A-06). Cada um com revisor, resultado e commit no CHECKPOINT |
| **PC-22 S** | Atualizador de banco com versão, uma vez só por migração, e volta para as que não têm | Instala do zero e atualiza uma base antiga sem perder dado, repetindo e interrompendo no meio |
| **PC-23 S** | LOC-1 e restante da F1: conta, segundo fator, chave de acesso, papéis e troca de senha entre colegas, tudo no próprio computador; a chave de acesso (RQ-68, SHOULD) sai do Supabase; arquivos cifrados e cofre do Windows | Entra sem internet; nada depende do Supabase; isolamento entre escritórios testado em cada camada já construída (a RQ-01 inteira fecha na PC-63); banco e serviços só atendem o próprio computador (`127.0.0.1` ou canal local), com teste negativo pelo endereço da rede; NF-09 e NF-15 verdes |
| **PC-24 S** | Ligar o cliente de API ao serviço local empacotado, num **navegador de teste** (a janela do programa é da PC-70), liberando só o endereço exato, e abrir Casos de verdade | Casos funciona contra a API real, sem a trava de teste; qualquer outro endereço é recusado; resposta autenticada sai com `Cache-Control: no-store, private` e o build do programa para PC **não inclui** service worker, com teste que falha se houver registro ou Cache Storage na área interna (o código do PWA fica no repositório, para a Nuvem) |
| **PC-49 S** | Base dos motores: contratos tipados, teste de arquitetura, registro e ficha dos agentes, credencial da IA sem permissão de decidir. | RQ-90 e RQ-91 verdes; um exemplo plantado de cada violação é recusado no CI; NF-12 e NF-14 verdes |
| **PC-25 S** | Permissão contextual no caso e estado de cobertura no servidor | RQ-125a e RQ-101a verdes: papel, equipe, sigilo, impedimento, ambiente e reforço de autenticação negam cada um sozinho; IA, rito ou função de área não liberada não responde; área que perdeu a liberação segue em modo manual (plano §17.3) |

**Autos (F2):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-30 S** | Executor das filas de ZIP, página e leitura | Sobrevive a queda no meio, repete sem duplicar, avisa o que falhou e não perde página |
| **PC-31** | Leitura de página escaneada em português, dentro do programa | Funciona no Windows limpo; página abaixo do limite de confiança definido no plano §12 ou no ADR da LOC-0 aparece para conferência e nunca conta sozinha como lida; só o aceite de inventário do plano §12.3, com motivo e segundo fator, permite seguir |
| **PC-32 S** | Visualizador: rota que serve a página, busca e ida direta à folha | Limites da RQ-18 no plano §31, com 10 mil páginas; autos de 20 mil abrem na máquina recomendada; quem não tem acesso ao caso recebe recusa; RQ-03 e RQ-18a verdes no nível do G-WEB-2 |
| **PC-33 S** | Inventário, classificação das peças e documento citado que não veio | RQ-02, RQ-16, RQ-17, RQ-21, RQ-22 e RQ-23 verdes, e os cenários de autos da RQ-20, inclusive 20 mil páginas, 500 arquivos e 20 GB, PDF com senha sem vazar a senha, ZIP malicioso recusado e disputa de cota; NF-01 e NF-02 verdes |
| **PC-34 S** | Defesa contra ordem escondida nos autos | Parte de leitura da RQ-27b verde; a parte com IA fecha na PC-55 |

**Provas e citações (F3; o plano §34.2 pede G7 e G8 antes; sem eles, `BLOQUEADO_POR_DONO`):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-40 S** | Fatos, alegações e provas, cada um ligado à folha | RQ-04 verde; nenhum fato sem fonte passa por confirmado |
| **PC-41 S** | Busca no caso e em todos os casos permitidos | RQ-19 verde, com 10 mil páginas; resultado respeita o acesso de cada pessoa (RQ-69, SHOULD); NF-03 verde |
| **PC-42 S** | Conferência de citação, com fonte oficial e data | RQ-05, RQ-05b e RQ-06 verdes; ADV-02 fecha na PC-61, com o bloqueio de exportação; citação inexistente nunca aparece como confirmada |
| **PC-43 S** | Pesquisa de lei e de jurisprudência dentro do editor e da conferência de citações, sem tela nova, só com fonte licenciada (G4 e G5) | ADV-05 e ADV-06 verdes; mostra link, trecho, data e o que a base **não** cobre |

**IA do cliente (F4):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-50 S** | Chave própria e modelo local, com guarda no cofre do Windows | RQ-48 verde; a chave completa nunca aparece em tela (só os quatro últimos caracteres), resposta ou registro |
| **PC-51 S** | Proteção do que sai: troca de nomes por marcadores e inspeção antes do envio | RQ-24 verde; caso proibido de sair não sai, com teste do tráfego |
| **PC-52 S** | Escolha automática do modelo mais barato que dá conta, só dentro do provedor autorizado para a tarefa, limite e gasto por caso e pessoa | RQ-89a, RQ-12 e ADV-07a verdes; NF-11 verde |
| **PC-54 S** | Debate e simulação do rito do piloto (TV-01), em esquema de banco isolado | RQ-07, RQ-30a, RQ-126 e ADV-01a verdes; pausa, limite e intervenção do advogado funcionam; a conta de banco da simulação é recusada nas tabelas reais; NF-04 verde |
| **PC-53 S** | Ângulos, construtor de pedidos e força do pedido | RQ-70, RQ-71 e RQ-72a verdes; visões rotuladas como simuladas |
| **PC-55 S** | Sofia: conversa sobre os autos do caso aberto | ADV-04 e RQ-27b completa verdes; toda resposta mostra a página ou diz que não achou; ação sensível é recusada |

**Peça (F5):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-60 S** | Editor com versões, citações ligadas e Word com marca de rascunho | RQ-10 e NF-05 verdes; ADV-03 fecha na PC-61, com a aprovação; duas edições não se apagam |
| **PC-61 S** | Aprovação presa à versão, com segundo fator | RQ-08, RQ-09, RQ-20 (completa), ADV-02 e ADV-03 verdes; mudar uma letra derruba a aprovação; nenhum agente aprova |
| **PC-62 S** | Pedido do titular dos dados e registro da autorização para uso futuro de caso real na avaliação (aqui, só a função, testada com dado sintético) | RQ-15 e ADV-08a verdes; RQ-124a pronta para o PILOTO; a eliminação fica na PC-74 |
| **PC-63** | Portão G-WEB-2 | Seção 5 |

A chave de IA (PC-50 a PC-52) pode ser adiantada se a F3 estiver esperando o dono.

### Etapa 3. Programa instalável → G-DESK e G-LOCAL-1

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-70 S** | LOC-2: janela que liga, vigia e desliga os serviços e só fala com o serviço local. A mudança de CSP e de permissões, hoje proibida pelos testes do desktop, entra só com ADR revisado e lista exata | RQ-13c verde; `docs/frontend/SEGURANCA_DESKTOP.md` igual à configuração; falham as tentativas de executar comando do sistema, ler fora da pasta permitida e abrir site externo; fechar no meio de uma tarefa não perde trabalho |
| **PC-70b** | Portão G-DESK | Seção 5 |
| **PC-71 S** | LOC-3: instalador, reparo e desinstalação. Os testes que hoje proíbem instalador e plugin passam a aceitar **só** o que um ADR revisado antes lista, item por item; o resto continua proibido por teste | CI em Windows instala, usa e desinstala, com chave **de teste**; desinstalar não apaga os casos sem pedir |
| **PC-72 S** | LOC-4: licença por cadastro e serviço de licença mínimo | RQ-51 e RQ-86 verdes, e a âncora de hashes da RQ-50 (plano §10.1; ligar é opção do cliente, construir e testar é obrigatório), com **todos** os testes negativos do plano §28; cliente em dia nunca é bloqueado por motivo comercial ou técnico nosso (MC7), e as proteções de sigilo, citação e aprovação continuam; nenhum dado de caso sai |
| **PC-73 S** | LOC-5: atualização do programa e da base jurídica | Queda no meio volta para a versão anterior; pacote alterado, antigo ou com chave revogada é recusado; NF-18 verde |
| **PC-74 S** | LOC-6: cópia de segurança, restauração, chaves de recuperação e eliminação | RQ-52, RQ-25b, NF-07 e NF-08 verdes; restaurado em outra máquina |
| **PC-75 S** | Primeiro uso completo, avisos do Windows com a janela fechada e portão G-LOCAL-1 | RQ-50, ADV-11a e NF-16 verdes; seção 5 |

Hospedagem do serviço de licença, guarda das chaves e certificado são do dono. Construa e teste com chave de teste, sem esperar por eles; o portão só fecha com o que o plano §34.2 exige.

### Etapa 4. Homologação → G-WEB-3

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-80 S** | LOC-10: Word e PDF/A com timbre, divididos por tamanho | RQ-88a verde |
| **PC-81 S** | Entrada com a conta ChatGPT ou Claude, só pelo fluxo que o provedor autorizou por escrito (G3) | RQ-53 verde para o provedor registrado; sem registro, fica oculta, e a linha sai como `NAO_APLICAVEL`, com registro, **sem travar o G-WEB-3** (exceção única, plano §32.4) |
| **PC-82** | Relatórios de qualidade: debate, força do pedido, simulação e economia do modelo automático | ADV-01b, RQ-72b, RQ-30b e RQ-89b com evidência |
| **PC-83 S** | Uso por pessoas, leitor de tela, desempenho nas máquinas mínima e recomendada, e teste de invasão | RQ-13, RQ-18a, NF-10 e protocolos do plano §31 verdes; RQ-68 (SHOULD) conferida |
| **PC-84** | Portão G-WEB-3, com homologação por quem não construiu e assinatura do dono | Seção 5 → `PROGRAMA_PC_10_DE_10` |

**Depois**, com documento de missão próprio escrito antes de começar (`GOAL.md` §11): `PRONTO_PARA_PILOTO`, pela lista do `GOAL.md` §14 (inclui RIPD, G7 a G9, simulação de incidente, SBOM e relatório por pessoa); piloto; site (SITE-1) e PCs conectados em paralelo; primeira venda só depois do FECHAMENTO_PILOTO.

## 5. Portões

Nenhum portão fecha só com o trabalho do executor. **Em todos:**

- toda linha MUST daquele portão e dos anteriores em `CI_VERIFIED` ou `PASS`, nas duas matrizes;
- Qwen, Antigravity e **Claude em sessão independente, pedida ao dono**, sem achado crítico nem alto aberto;
- parecer do Claude para **cada commit sensível** da etapa, um por um. Fatia **S** integra marcada como "aguarda revisão do Claude"; sem o parecer, o portão fica aberto;
- onde houver teste com provedor real, execução no *environment* `homologacao`, aprovada pelo dono.

| Portão | Além disso (plano §32.4, §31 e §32.5) |
|---|---|
| **G-WEB-1** | E2E em Chromium, Firefox e WebKit; axe sem violação em todas as rotas do programa; nenhuma linha **MUST** em `PARTIAL` no G-WEB-1. Decisão do dono só resolve uma delas, como a FE-04-02, se mudar o texto do requisito pelo processo do plano §32.3 |
| **G-WEB-2** | Jornada inteira, do envio à aprovação, no Windows limpo, sem servidor da DZ23; contrato frontend × API; empresa A × B; Lighthouse das telas do piloto ≥ 90 em desempenho e ≥ 95 em acessibilidade; resposta à interação p75 ≤ 200 ms; nenhuma linha **MUST** do G-WEB-1 ou do G-WEB-2 em `BLOQUEADO_POR_BACKEND` ou `BLOQUEADO_POR_DONO` (SHOULD e COULD nunca travam); ADV do portão verdes |
| **G-DESK** | Teste de fumaça autenticado em Windows no CI; critérios da PC-70 |
| **G-LOCAL-1** | Pelo menos 5 pessoas sem formação técnica **[H]**, sem ajuda, com roteiro escrito antes: 4 de 5 instalam, copiam e restauram, e ninguém perde dado; hospedagem da licença e certificado contratados pelo dono |
| **G-WEB-3** | Medições nas máquinas mínima e recomendada; leitor de tela NVDA; teste de invasão por especialista; teste de uso; relatórios da PC-82; homologação independente; assinatura do dono |

## 6. Tela pronta

Uma tela só conta como pronta quando:

- segue o desenho em estrutura, textos e estados, reescrita com os componentes do projeto, com crítica de design e comparação de imagem em 1440 × 900 e 390 × 844 (plano §27.1);
- usa dado real da API ou diz, em português claro, que ainda não está disponível;
- mostra carregando, vazio, erro, sem permissão e, onde houver internet, sem conexão;
- funciona por teclado, com zoom de 200% e janela estreita, e passa no axe (o teste manual com leitor de tela é do G-WEB-3);
- não perde o que a pessoa digitou;
- tem teste para cada papel que a usa e para quem **não** deveria ter acesso; na etapa 1, com o transporte de teste, e a partir da etapa 2, contra a API real.

## 7. Toda fatia

1. Registre objetivo, pessoa atendida, aceite, arquivos e checagem no CHECKPOINT.
2. Parta de `fase/web`, em `fatia/pc-<nn>-<nome>`. Escreva o teste antes.
3. Rode `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` e os E2E da área. Para a API, os testes de `apps/api`, com PostgreSQL real quando tocar banco ou acesso. Fatia só de documento roda as checagens de documento.
4. Confira o diff: só o necessário, sem debug, código morto, dado inventado fora de teste ou dependência sem uso.
5. Revise conforme o `GOAL.md` §8: Qwen e, em backend, documento ou fatia **S**, também Antigravity; em fatia **S**, os dois em modo adversarial. Interface passa ainda pelos revisores interno e de acessibilidade. **O Codex não revisa o próprio trabalho.** Falha de revisor não é aprovação.
6. Atualize na própria branch da fatia, antes do PR, CHECKPOINT, `revisoes.md`, `custos.md`, matrizes, memória e handoff (`GOAL.md` §10), e peça ao dono a tag do checkpoint, sem esperar por ela.
7. **Só o orquestrador** faz push, PR e integração. Commit em português, push da `fatia/*` e PR para `fase/web`. **Antes de todo push**, varredura automática de segredo e dado pessoal e conferência de que a fatia não partiu de branch de segurança parada nem copiou nada dela; achado bloqueia o envio. Com CI verde e sem achado crítico ou alto: `git merge --ff-only` na `fase/web`, push e PR fechado como integrado. Se não for fast-forward, traga a fase para dentro da fatia por merge e rode tudo de novo.
8. Informe: % pelo indicador oficial (plano §32.3; até a PC-10, escreva "produto inteiro: indisponível até a PC-10" e informe só a matriz de interface), portões, estimativa marcada **[H]**, o que mudou e o maior risco. **Siga para a próxima fatia.**

## 8. O que nunca fazer

- Usar autos ou dados reais: nesta missão, só sintéticos. Caso real só entra depois do PILOTO fechado, no computador do escritório que o cedeu (plano §24.1).
- Pôr segredo, dado pessoal ou valor do plano no repositório, que é público.
- Prometer resultado, mostrar chance em percentual ou apresentar visão simulada como opinião de juiz.
- Protocolar, assinar ou aprovar pelo advogado.
- Bloquear cliente em dia.
- Enfraquecer teste, permissão ou validação para ficar verde.
- Apagar branch, arquivo ou dado de alguém para arrumar a casa.

## 9. O que depende do dono

Resumo; a lista completa está no plano §34.2. Peça cada item no início da etapa afetada, com custo, recomendação, alternativa e risco.

| Item | Trava |
|---|---|
| Decidir se um componente não servir na LOC-0 | Resto da etapa 2 |
| Revisão do Claude em sessão independente, aprovação das execuções em `homologacao` e Antigravity funcionando | Todos os portões |
| Decisão sobre linhas `PARTIAL` | G-WEB-1 |
| Advogado revisor, assessoria de LGPD e liberação jurídica (G7 e G8), inclusive para validar o rito da simulação | F3, RQ-30a e piloto |
| Dois advogados para validar os wireframes; escritório piloto definido (estado e município); fontes de lei e jurisprudência (G4 e G5) | G-WEB-2 |
| Provedor de e-mail para os avisos de licença | G-LOCAL-1 |
| Lista de provedores de IA aprovados e duas chaves para homologação (G3) | G-WEB-2 |
| Encerrar o projeto Supabase antigo (plano §34.2) | G-WEB-2 |
| Autorizar por escrito a publicação de branch de segurança bloqueada, só depois de a falha estar fechada e a correção valendo no sistema em uso | Publicação dela |
| Máquinas Windows de teste, uma simples e uma recomendada | LOC-0 e G-LOCAL-1 |
| Pessoas para o teste de uso e especialista para o teste de invasão | G-LOCAL-1 e G-WEB-3 |
| Autorização escrita dos provedores para entrada com conta (G3) | Só a PC-81 |
| Hospedagem mínima da licença e guarda de chaves | G-LOCAL-1 |
| Certificado de assinatura do programa | G-LOCAL-1 |
| Preços, termos, reembolso e dados da empresa | Site e primeira venda |
| Repositório privado ou licença proprietária | Primeira venda |

## 10. Texto para iniciar

```
Você é o orquestrador da missão Programa para PC do repositório juridico-ai. Leia inteiro docs/goals/GOAL_PROGRAMA_PC.md e o que a seção 2 dele manda ler. Confira o estado real das branches e dos arquivos fora de commit antes de mudar qualquer coisa. Comece pela PC-00, sem publicar branch de segurança com falha ainda aberta, e execute as fatias na ordem, com vários agentes nas que não têm arquivo em comum. Ao fim de cada fatia, atualize o CHECKPOINT, publique no GitHub, informe a % oficial e a estimativa e siga para a próxima sem me pedir confirmação. Mandar para o GitHub é push da branch da fatia e PR para fase/web (na PC-00 é só push de guarda, sem PR); só integra com CI verde e revisão limpa. Portão só fecha pela seção 5; peça ao dono a revisão do Claude e siga no que estiver livre. Pare só nas condições da seção 3. Não faça merge na main. Fale comigo sempre em português simples.
```
