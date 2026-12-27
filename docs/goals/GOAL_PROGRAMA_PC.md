# GOAL: Programa para PC (missão vigente)

**Executor:** Codex, com vários agentes · **Pedido do dono:** 27/12/2026 · **Branch de fase:** `fase/web`
**Promessa:** `PROGRAMA_PC_10_DE_10`, emitida só com o G-WEB-3 aprovado.

> Este é o roteiro da missão: o que fazer, em que ordem e como saber que ficou pronto. Ele não cria requisito nem muda portão. Em divergência, vale esta ordem: **Plano Mestre** → **`GOAL.md`** (segurança, Git, revisão, checkpoints) → **este documento** (sequência das fatias) → **`GOAL_FRONTEND_CODEX.md`** (padrão de interface).

## 1. O que será entregue

Um programa que o advogado instala no Windows dele e usa com a IA dele. Ele envia os autos, confere o que há e o que falta, vê o caso pelos dois lados, monta os pedidos, escreve a peça com a página de cada fato, aprova e exporta em Word e PDF. Os autos ficam no computador.

**Fora desta missão, até o G-WEB-3:** site público, PCs conectados, Nuvem, celular, portal do cliente, MCP e Bloco Escritório. O que já existe disso fica no código, com testes verdes, desligado no programa. Só recebe correção de segurança, de informação errada ou de CI quebrado.

## 2. O que ler

1. Este documento, inteiro.
2. `GOAL.md`: §7 a §10 e §13 a §15.
3. Plano: §8, §9.1, §10, §18, §29, §31.3, §31.3.1, §31.4 e §32.
4. `GOAL_FRONTEND_CODEX.md`: §1, §1.1, §3.3, §5, §6, §10, §12 e §14.
5. [`docs/plano/telas/README.md`](../plano/telas/README.md): desenho de cada tela, o que se aproveita e os achados.
6. `docs/checkpoints/CHECKPOINT.md` e `docs/frontend/PROGRESSO.md`.

## 3. Como trabalhar sem parar

- Execute a próxima fatia pendente e siga para a seguinte. Relatório de fim de fatia **não é pergunta** e não espera resposta.
- Dúvida técnica se resolve com o plano, o código e um ADR curto. Não pergunte o que o plano já decide.
- Falta algo do dono? Marque a linha como `BLOQUEADO_POR_DONO`, com o que falta, custo, alternativa e risco. Siga com o que não depende disso.
- Falta outra fatia? Marque a dependência e pegue a próxima que estiver livre.
- **Só pare** nas condições do `GOAL.md` §10: portão humano sem mais nada livre, risco de perda de dados, segredo exposto, dado real encontrado, plano e código em conflito, anomalia de custo, teste instável sem solução ou três ciclos de revisão sem fechar achado crítico ou alto.
- Merge na `main`, tag, release, conta nova, pagamento e contrato são sempre do dono.
- Até 4 agentes de implementação ao mesmo tempo, só em fatias sem arquivo em comum e com as dependências prontas. CHECKPOINT, matrizes, `package-lock.json`, contratos e numeração de migrações são alterados só pelo orquestrador, um de cada vez.

## 4. Fatias

Uma fatia pode ser dividida (`PC-31a`, `PC-31b`) quando o diff ficar grande para revisar. Dentro da missão, uma fatia livre pode ser adiantada; **o portão só fecha na ordem**. **S** marca fatia sensível, com a revisão reforçada do `GOAL.md` §8.

### Etapa 0. Guardar e juntar o que existe

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-00** | Guardar o trabalho que só existe no computador do executor: em 27/12/2026 eram 17 branches com commits fora do GitHub (as maiores: `seguranca/auditoria-13`, `fatia/w1-chave-ia` e `fatia/w1-fila-aprovacao`) e 12 pastas de trabalho com mudanças sem commit, inclusive a pasta principal, `dz23-orquestracao` e a consulta ao DataJud em `dz23-datajud-consulta`. A `fase/web` local está atrás da remota: atualizar sem perder o que há na pasta: primeiro `git fetch` e `git status`, depois commit do que está pendente numa branch `fatia/*`, e só então atualizar. Até o CHECKPOINT listar tudo como guardado, são proibidos `reset --hard`, `clean`, `checkout` ou `restore` por cima de mudança, `stash drop` e remoção de worktree. Antes de cada push, varredura automática de segredo e de dado pessoal no histórico que será enviado; achado bloqueia o envio. **Branch que descreve ou corrige falha de segurança ainda aberta, como `seguranca/auditoria-13`, não vai para o repositório público:** guardar cópia com `git bundle` numa pasta privada fora do repositório, conferir com `git bundle verify` e marcar `BLOQUEADO_POR_DONO` | **Segurança com falha aberta:** só na cópia privada conferida, nunca em branch `fatia/*`, PR, CHECKPOINT com detalhe da falha ou qualquer outro lugar público. **Todo o resto:** no GitHub em branch `fatia/*`; se a branch local tem outro nome, criar uma cópia `fatia/*` da mesma ponta, porque o hook só aceita `fatia/*` e `fase/*`. O CHECKPOINT lista cada branch e diz: integrar, já integrada, guardar ou cópia privada. Nada foi apagado |
| **PC-01 S** | Integrar em `fase/web` o que serve, a partir de `fatia/passkeys-webauthn`. Dividir a revisão por assunto. Branches antigas só entram se trouxerem algo que falta | CI verde em `fase/web`; nenhum teste removido ou enfraquecido; o CHECKPOINT diz de onde veio cada parte |
| **PC-02 S** | Tirar os autos da pasta temporária: pasta de dados do programa, obrigatória fora dos testes | Sem pasta definida, ou com pasta temporária, a API não inicia e explica o motivo; teste negativo. Arquivo já existente não é apagado nem movido em silêncio |

### Etapa 1. Interface completa → G-WEB-1

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-10** | F0A-07: `docs/MATRIZ_ACEITE.csv`, e `ACEITE.csv` com `portao`, `sha` e `nivel_ci` | Uma linha por requisito de aceite, com ID único (inclusive os sufixos, como RQ-88a e RQ-88b), seção de origem no plano, portão e prioridade; uma checagem automática compara a matriz com o plano nos dois sentidos; o percentual é recalculado |
| **PC-11** | Base visual dos desenhos: menu, cabeçalho, etiqueta da folha dos autos (`fls.`), selos e estados | Os componentes são os mesmos em todas as telas; contraste, teclado e alvos conferidos |
| **PC-12** | Todos os estados da RQ-14 e textos de [Estados](../plano/telas/Estados.html): sem termo de programador; "sem internet" só afeta o que usa internet | Um teste procura `tenant-scoped`, `BLOQUEADO_POR_BACKEND` e parecidos nos textos visíveis e não acha nada |
| **PC-13** | Esconder do menu o que está fora da missão | Endereço direto mostra a tela única "Em planejamento", sem simulação de função |
| **PC-14** | Casos, novo caso, inventário e autos | Igual ao desenho, com todos os estados e contrato tipado |
| **PC-15** | Provas, ângulos, debate e simulação | O mesmo; toda visão traz "simulada" |
| **PC-16** | Pedidos, peça, citações, aprovações e exportação | O mesmo; força do pedido sem percentual e com o nível oculto até a RQ-72b |
| **PC-17 S** | Entrada, perfil, pessoas, IA, auditoria, avisos e ajuda | O mesmo |
| **PC-18** | Fechar o G-WEB-1 | Critério do plano §29.3 e revisão do portão sem crítico nem alto |

As telas de primeiro uso, licença, cópia e atualização podem ser construídas aqui, mas o aceite delas é do G-LOCAL-1.

### Etapa 2. Funcionando de verdade no Windows → G-WEB-2

**Abertura, nesta ordem:**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-20** | F0A-01 a F0A-06 e atualização do G1, do ROPA e do modelo de ameaças | Em `docs/f0/`: licenças (F0A-01), fontes de legislação (F0A-02), custo e qualidade (F0A-03), wireframes (F0A-04, partindo dos desenhos de `docs/plano/telas/`), ROPA e fluxo de dados (F0A-05) e modelo de ameaças (F0A-06). Cada um com revisor, resultado e commit no CHECKPOINT |
| **PC-21 S** | **LOC-0:** num Windows limpo, sem ferramenta de desenvolvimento, sobem banco com busca vetorial, API, executor de tarefas, leitura de páginas e uma janela de prova | Memória, disco e tempo medidos com 1 mil, 5 mil e 20 mil páginas sintéticas; ADR com a forma de empacotar, a máquina mínima e as licenças. **Se um componente não servir, o dono decide antes de o resto seguir** |
| **PC-22 S** | Atualizador de banco com versão, uma vez só por migração, e volta para as que não têm | Instala do zero e atualiza uma base antiga sem perder dado, repetindo e interrompendo no meio |
| **PC-23 S** | LOC-1 e restante da F1: conta, segundo fator, chave de acesso, papéis e troca de senha entre colegas, tudo no próprio computador; a chave de acesso sai do Supabase e mantém o plano §33 e o ADR-022; arquivos cifrados e cofre do Windows | Entra sem internet; nada depende do Supabase; isolamento entre escritórios testado em cada camada (RQ-01); banco e serviços só atendem o próprio computador (`127.0.0.1` ou canal local), com teste negativo pelo endereço da rede |
| **PC-24 S** | Ligar a janela e o cliente de API ao serviço local, liberando só o endereço exato, e abrir Casos de verdade | Casos funciona no programa, sem a trava de teste; qualquer outro endereço é recusado; erro do serviço local tem mensagem própria |

**Autos (F2):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-30 S** | Executor das filas de ZIP, página e leitura | Sobrevive a queda no meio, repete sem duplicar, avisa o que falhou e não perde página |
| **PC-31** | Leitura de página escaneada em português, dentro do programa | Funciona no Windows limpo; página duvidosa aparece como duvidosa |
| **PC-32 S** | Visualizador: rota que serve a página, busca e ida direta à folha | Abre autos de 20 mil páginas sem carregar tudo; quem não tem acesso ao caso recebe recusa; RQ-03 e RQ-18a verdes no nível do G-WEB-2 |
| **PC-33** | Inventário, classificação das peças e documento citado que não veio | RQ-02 e RQ-16 a RQ-23 verdes |
| **PC-34 S** | Defesa contra ordem escondida nos autos | RQ-27b verde |

**Provas e citações (F3; o plano §29.6 pede G7 e G8 antes; sem eles, `BLOQUEADO_POR_DONO`):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-40** | Fatos, alegações e provas, cada um ligado à folha | RQ-04 verde; nenhum fato sem fonte passa por confirmado |
| **PC-41** | Busca no caso e em todos os casos permitidos | Resultado respeita o acesso de cada pessoa (RQ-69, SHOULD) |
| **PC-42 S** | Conferência de citação, com fonte oficial e data | RQ-05, RQ-05b, RQ-06 e ADV-02 verdes; citação inexistente nunca aparece como confirmada |
| **PC-43** | Pesquisa de lei e de jurisprudência dentro do editor e da conferência de citações, sem tela nova, só com fonte licenciada (G4 e G5) | ADV-05 e ADV-06 verdes; mostra link, trecho, data e o que a base **não** cobre |

**IA do cliente (F4):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-50 S** | Chave própria e modelo local, com guarda no cofre do Windows | RQ-48 verde; a chave nunca aparece em tela, resposta ou registro |
| **PC-51 S** | Proteção do que sai: troca de nomes por marcadores e inspeção antes do envio | RQ-24 verde; caso proibido de sair não sai, com teste do tráfego |
| **PC-52** | Escolha automática do modelo mais barato que dá conta, limite e gasto por caso e pessoa | RQ-89a, RQ-12 e ADV-07a verdes |
| **PC-53** | Ângulos, construtor de pedidos e força do pedido | RQ-70, RQ-71 e RQ-72a verdes; visões rotuladas como simuladas |
| **PC-54** | Debate e simulação do processo | RQ-07, RQ-30a e ADV-01a verdes; pausa, limite e intervenção do advogado funcionam |
| **PC-55** | Sofia: conversa sobre os autos do caso aberto | ADV-04 verde; toda resposta mostra a página ou diz que não achou; ação sensível é recusada |

**Peça (F5):**

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-60** | Editor com versões, citações ligadas e Word com marca de rascunho | RQ-10 e ADV-03 verdes; duas edições não se apagam |
| **PC-61 S** | Aprovação presa à versão, com segundo fator | RQ-08 e RQ-09 verdes; mudar uma letra derruba a aprovação; nenhum agente aprova |
| **PC-62 S** | Pedido do titular dos dados | RQ-15 e ADV-08a verdes |
| **PC-63** | Fechar o G-WEB-2 | Jornada inteira, do envio à aprovação, numa máquina Windows sem servidor da DZ23 |

A chave de IA (PC-50 a PC-52) pode ser adiantada se a F3 estiver esperando o dono.

### Etapa 3. Programa instalável → G-DESK e G-LOCAL-1

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-70 S** | LOC-2: janela que liga, vigia e desliga os serviços | RQ-13c verde e G-DESK aprovado; fechar no meio de uma tarefa não perde trabalho |
| **PC-71 S** | LOC-3: instalador, reparo e desinstalação. Os testes que hoje proíbem instalador e plugin passam a aceitar **só** o que um ADR revisado antes lista, item por item; o resto continua proibido por teste | CI em Windows instala, usa e desinstala, com chave **de teste**; desinstalar não apaga os casos sem pedir |
| **PC-72 S** | LOC-4: licença por cadastro e serviço de licença mínimo | RQ-51 e RQ-86 verdes; cliente em dia nunca é bloqueado por motivo comercial ou técnico nosso (MC7), e as proteções de sigilo, citação e aprovação continuam; nenhum dado de caso sai |
| **PC-73 S** | LOC-5: atualização do programa e da base jurídica | Queda no meio volta para a versão anterior |
| **PC-74 S** | LOC-6: cópia de segurança, restauração, chaves de recuperação e eliminação | RQ-52 e RQ-25b verdes; restaurado em outra máquina |
| **PC-75** | Primeiro uso completo e fechamento do G-LOCAL-1 | Pessoa que nunca viu o programa instala e abre o primeiro caso; RQ-50 e ADV-11a verdes |

Hospedagem do serviço de licença, guarda das chaves e certificado são do dono. Construa e teste com chave de teste, sem esperar por eles; o portão só fecha com o que o plano §29.6 exige.

### Etapa 4. Homologação → G-WEB-3

| Fatia | Entrega | Pronto quando |
|---|---|---|
| **PC-80** | LOC-10: Word e PDF/A com timbre, divididos por tamanho | RQ-88a verde |
| **PC-81 S** | Entrada com a conta ChatGPT ou Claude, só pelo fluxo que o provedor autorizou por escrito (G3) | RQ-53 verde para o provedor registrado; sem registro, fica oculta e `BLOQUEADO_POR_DONO` |
| **PC-82** | Relatórios de qualidade: debate, força do pedido, simulação e economia do modelo automático | ADV-01b, RQ-72b, RQ-30b e RQ-89b com evidência |
| **PC-83 S** | Uso por pessoas, leitor de tela, desempenho nas máquinas mínima e recomendada, e teste de invasão | RQ-13, RQ-18a e protocolos do plano §29.3.4 verdes; RQ-68 (SHOULD) conferida |
| **PC-84** | Homologação por quem não construiu e assinatura do dono | G-WEB-3 aprovado → `PROGRAMA_PC_10_DE_10` |

**Depois:** piloto; site (SITE-1) e PCs conectados em paralelo; primeira venda só depois do FECHAMENTO_PILOTO.

## 5. Tela pronta

Uma tela só conta como pronta quando:

- segue o desenho em estrutura, textos e estados, reescrita com os componentes do projeto;
- usa dado real da API ou diz, em português claro, que ainda não está disponível;
- mostra carregando, vazio, erro, sem permissão e, onde houver internet, sem conexão;
- funciona por teclado, com leitor de tela, zoom de 200% e janela estreita;
- não perde o que a pessoa digitou;
- foi percorrida como cada pessoa que a usa e como quem **não** deveria ter acesso.

## 6. Toda fatia

1. Registre objetivo, pessoa atendida, aceite, arquivos e checagem no CHECKPOINT.
2. Parta de `fase/web`, em `fatia/pc-<nn>-<nome>`. Escreva o teste antes.
3. Rode `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` e os E2E da área. Para a API, os testes de `apps/api`, com PostgreSQL real quando tocar banco ou acesso.
4. Confira o diff: só o necessário, sem debug, código morto, dado inventado fora de teste ou dependência sem uso.
5. Revise conforme o `GOAL.md` §8. **O Codex não revisa o próprio trabalho.** Falha de revisor não é aprovação.
6. Faça commit em português, push e PR para `fase/web`. Integre com CI verde e sem achado crítico ou alto.
7. Atualize CHECKPOINT, matriz e handoff no mesmo passo.
8. Informe: % pelo indicador oficial (plano §29.2), portões, estimativa marcada **[H]**, o que mudou e o maior risco. **Siga para a próxima fatia.**

## 7. O que nunca fazer

- Usar autos ou dados reais: só sintéticos.
- Pôr segredo, dado pessoal ou valor do plano no repositório, que é público.
- Prometer resultado, mostrar chance em percentual ou apresentar visão simulada como opinião de juiz.
- Protocolar, assinar ou aprovar pelo advogado.
- Bloquear cliente em dia.
- Enfraquecer teste, permissão ou validação para ficar verde.
- Apagar branch, arquivo ou dado de alguém para arrumar a casa.

## 8. O que depende do dono

Resumo; a lista completa está no plano §29.6. Peça cada item no início da etapa afetada, com custo, recomendação, alternativa e risco.

| Item | Trava |
|---|---|
| Decidir se um componente não servir na LOC-0 | Resto da etapa 2 |
| Advogado revisor, assessoria de LGPD e liberação jurídica (G7 e G8) | F3 e piloto |
| Lista de provedores de IA aprovados e duas chaves para homologação (G3) | G-WEB-2 |
| Encerrar ou corrigir o projeto Supabase antigo | G-WEB-2 e publicação das branches de segurança |
| Máquinas Windows de teste, uma simples e uma recomendada | LOC-0 e G-LOCAL-1 |
| Pessoas para o teste de uso e especialista para o teste de invasão | G-LOCAL-1 e G-WEB-3 |
| Autorização escrita dos provedores para entrada com conta (G3) | PC-81 |
| Hospedagem mínima da licença e guarda de chaves | G-LOCAL-1 |
| Certificado de assinatura do programa | G-LOCAL-1 |
| Preços, termos, reembolso e dados da empresa | Site e primeira venda |
| Repositório privado ou licença proprietária | Primeira venda |

## 9. Texto para iniciar

```
Você é o orquestrador da missão Programa para PC do repositório juridico-ai. Leia inteiro docs/goals/GOAL_PROGRAMA_PC.md e o que a seção 2 dele manda ler. Confira o estado real das branches e dos arquivos fora de commit antes de mudar qualquer coisa. Comece pela PC-00, sem publicar branch de segurança com falha ainda aberta, e execute as fatias na ordem, com vários agentes nas que não têm arquivo em comum. Ao fim de cada fatia, atualize o CHECKPOINT, publique no GitHub, informe a % oficial e a estimativa e siga para a próxima sem me pedir confirmação. Mandar para o GitHub é push da branch da fatia e PR para fase/web; só integra com CI verde e revisão limpa. Pare só nas condições da seção 3. Não faça merge na main. Fale comigo sempre em português simples.
```
