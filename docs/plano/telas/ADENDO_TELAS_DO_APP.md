# ADENDO: todas as telas do programa, iguais à prévia

**Para:** Codex, orquestrador do DZ23 Jurídico.IA
**De:** dono do projeto
**Vale a partir de agora.** Onde este texto discordar do GOAL sobre a ordem das telas, vale este texto. O resto do GOAL e do plano continua igual.

## 1. O que eu quero

Quero abrir o programa no meu Windows e ver **todas as telas**, iguais às da prévia, antes de cada função estar ligada de verdade.

- **Desenho oficial:** `docs/plano/telas/PREVIA_APP.html`. Abra no navegador e clique em tudo antes de começar.
- **Lista para conferir:** `docs/plano/telas/LISTA_DE_TELAS.csv`, com 210 endereços. Nenhum pode faltar.
- Os 45 desenhos antigos da pasta `docs/plano/telas/` deixam de valer.

## 2. Tela de conexão: vira opção, não porta de entrada

Hoje o programa abre em "Conectar área de trabalho" e obriga a informar um servidor. **O padrão é funcionar só neste computador, sem servidor.** Mas a conexão é útil para escritório grande, então ela fica como opção.

1. Com dois cliques no ícone, o programa abre direto no "Primeiro uso" ou na tela da Sofia, sem pedir endereço.
2. O que ele precisar ligar por dentro liga sozinho, só em `127.0.0.1`, sem perguntar nada.
3. No "Primeiro uso", a pessoa escolhe entre **"Só neste computador"** (já marcado) e **"Servidor do escritório"**.
4. A tela de conexão vai para **Configurações, Servidor do escritório**, com o desenho da prévia. Aproveite o que já existe em `programa/desktop/src/pages/connect.html`.
5. Ela só aceita `https://`, sem usuário nem senha no endereço, e permite voltar para "Só neste computador" sem perder caso.
6. Na demonstração, a tela simula a conexão. **A conexão real continua no portão da Nuvem (servidor próprio, plano §32.1)**, com cópia antes de mover casos, permissão por pessoa e testes de isolamento. Não adiante essa parte.
7. O roxo dessa tela sai. As cores são as da prévia.

## 3. Mudança na ordem

Crie a fatia **AP-19, Telas completas em modo de demonstração**, e comece por ela agora. Antes de começar:

1. termine ou salve em commit, na própria branch, o que estiver aberto pela metade, e envie ao GitHub pela regra do GOAL §8 e §10, com varredura de segredo e dado pessoal antes;
2. anote no CHECKPOINT as branches, os worktrees e o último commit de cada um;
3. crie a branch da AP-19a a partir da mais recente que já tenha as telas feitas, sem apagar nenhuma outra;
4. use uma branch por lote. Dois agentes nunca mexem no mesmo arquivo: menu, rotas, componentes comuns e dados de demonstração são só do orquestrador;
5. ao integrar, confira que nenhum arquivo ou teste anterior sumiu. Se houver conflito, volte ao commit anotado.

- **Autorizo adiantar a AP-19 antes do G-BASE e do G-APP-1.** Nenhum portão fecha por causa dela.
- **A AP-13 muda:** no modo de demonstração, todas as telas aparecem. Fora dele, a regra da AP-13 continua, e função que não está pronta fica como "Em planejamento".
- O modo de demonstração usa só os dados inventados da prévia, mostra no rodapé "Demonstração com dados inventados" e não grava, não envia e não chama IA.
- **São dois instaladores separados, escolhidos na hora de gerar, nunca por botão ou configuração dentro do programa:**

| | Demonstração | Programa real |
|---|---|---|
| Nome do arquivo | `DZ23-Juridico-IA-DEMONSTRACAO-...exe` | `DZ23-Juridico-IA-...exe` |
| Nome no Windows, identificador e pasta de dados | Próprios, com "Demonstração" | Os do produto |
| Dados inventados e simulação das telas | Dentro do pacote | **Não entram no pacote** |
| Como sai | Só para o dono, para ver as telas | Pelos portões do GOAL |

- **Trava obrigatória, feita na AP-19a, antes de qualquer instalador:**
  - as telas ficam separadas da origem dos dados. Dados inventados e provedor de demonstração moram num módulo só, que o programa real **não compila nem empacota**. Não existe variável, rota ou arquivo que ligue a demonstração no programa real;
  - o pacote real é montado por **lista do que pode entrar**. Arquivo fora da lista reprova;
  - o CI abre o instalador real já pronto e confere tudo o que há dentro, inclusive o que veio compactado. Achou algo da demonstração, reprova. Variante não declarada também reprova. Um exemplo plantado prova que a trava pega;
  - essa checagem é obrigatória para qualquer entrega do programa real. A publicação só aceita o nome e o identificador do programa real, com a soma SHA-256 aprovada no CI, e continua sendo ato do dono.
- **Teste da demonstração rodando:** com a rede bloqueada, ela abre e funciona inteira. O teste prova que ela só fala com `127.0.0.1`, não chama IA, telemetria, atualização nem relatório de erro, e não grava fora da própria pasta.
- **Teste do programa real rodando:** função não pronta mostra "Em planejamento", e nenhuma tela abre com dado inventado. Com as duas versões no mesmo PC, instalar, usar, atualizar e desinstalar uma não toca em banco, cache, registro, cópia ou porta da outra.
- **Aviso sempre à vista:** toda tela da demonstração mostra "Demonstração com dados inventados" no rodapé e no título da janela.
- **Os portões continuam valendo por inteiro para o programa real.** A autorização para adiantar a AP-19 vale só para a demonstração.
- O instalador de demonstração fica no meu computador e como artefato temporário do CI. Nunca vai para release, página pública ou cliente.
- Quando uma função ficar pronta, a mesma tela troca o dado inventado pelo dado real. **Não faça duas telas para a mesma função.**

## 4. Lotes

Ao fim de cada lote, gere o instalador de teste e me diga onde ele está. Não espere o lote seguinte.

| Lote | Telas | Pronto quando |
|---|---|---|
| **AP-19a** | Abertura sem servidor, janela, menu, cabeçalho, abas, busca (Ctrl K), tema claro e escuro, Sofia, Casos, Novo caso e Primeiro uso | Abro com dois cliques, sem digitar endereço, e navego por essas telas |
| **AP-19b** | O caso de Helena Duarte inteiro, com os quatro grupos: Autos, Análise, Estratégia, Pedidos e peça. Também Aprovações e Peça pronta | Faço o caminho completo: ler, debater, escolher pedidos, resolver citações, aprovar e chegar à peça pronta |
| **AP-19c** | Tribunal Virtual com as 17 sessões e as atas, jurados simulados, teste de perguntas e as 50 áreas do Direito | Faço uma sessão do júri do começo ao fim e abro cada área |
| **AP-19d** | Rotina do escritório, Contratos e pareceres, Papel timbrado, Biblioteca, Estúdio, Roteiros, Regras, Configurações e "Quando algo dá errado" | Todas abrem e os botões respondem como na prévia |
| **AP-19e** | Nuvem, Celular, Empresarial e Treinamento | Todas abrem dentro do programa, como demonstração |
| **AP-19f** | Conferência final | As 210 linhas da lista marcadas, com imagem de cada tela ao lado da prévia |

Lotes sem arquivo em comum podem andar ao mesmo tempo, com até 4 agentes, depois que a AP-19a entregar o menu e os componentes.

## 5. Como fazer

1. **Igual à prévia:** mesmos nomes, textos, ordem, cores, espaços, botões e respostas.
2. **Tela de verdade:** feita com os componentes de `programa/frontend`. Não coloque o HTML da prévia dentro da janela nem copie o código dele inteiro.
3. **Botões:** o que funciona na prévia funciona no programa. O que na prévia só mostra um aviso mostra o mesmo aviso. Botão morto é defeito.
4. **Travas da prévia são obrigatórias:**
   - peça só é aprovada depois de resolver as citações e as mudanças da IA;
   - jurado simulado não vota, não conta voto e não mostra tendência;
   - pergunta que induz é apontada, e pedido para treinar testemunha é recusado;
   - sessão simulada só começa depois da conferência inicial, e a ata só sai depois da conferência automática e da confirmação do advogado;
   - voltar uma fase guarda o caminho anterior;
   - ata sai com a marca de simulação;
   - nada promete resultado nem chance de ganhar.
5. **Não leve para o programa**, porque existe só na prévia: o rodapé dela, os selos "Vem do Mike", "Do Mike, adaptado" e "Feito pelo DZ23", o botão "Ocultar origem", a "Árvore do programa" e o grupo "Prévia" do menu. O nome da base só aparece em Licenças e créditos.
6. "Primeiro uso" e "Quando algo dá errado" ficam no programa: o primeiro ao instalar, o segundo quando o problema acontece. Na demonstração, os dois também abrem pelo menu.
7. Tudo em português do Brasil, sem termo de programador.

## 6. Pronto de verdade

Um lote só está pronto com:

- todas as linhas dele marcadas na lista;
- teste automático que abre cada endereço da lista, clica em cada botão e confere que a tela, o aviso ou o estado resultante é o mesmo da prévia, sem erro no console, tela em branco nem sobra de largura;
- comparação de imagem com a prévia em 1440 × 900 e 1024 × 768, nos temas claro e escuro. Título, textos, ordem, colunas e botões são idênticos; diferença acima de 2% dos pixels, fora do que a seção 5.5 manda tirar, precisa de motivo escrito e do meu aceite;
- uso por teclado, zoom de 200% e axe sem violação;
- revisão do Qwen, de um agente de interface e de um de acessibilidade, sem achado crítico ou alto aberto;
- CI verde e instalador de teste gerado.

**Tela de demonstração não conta como função pronta.** Na matriz, ela não vira `CI_VERIFIED` nem `PASS` do requisito. Informe em separado: "telas prontas: X de 210" e "funções prontas: % oficial".

## 7. Arquivos

1. **A prévia fica congelada:** registre a soma SHA-256 dela no CHECKPOINT. Versão nova só vinda de mim. `PREVIA_APP.html`, `LISTA_DE_TELAS.csv` e `ADENDO_TELAS_DO_APP.md` já estão em `docs/plano/telas/`, ainda sem commit. Inclua na primeira fatia.
2. Atualize `docs/plano/telas/README.md`, o GOAL (AP-13, AP-19 e seções 2, 3 e 7), o plano §26 e `docs/f0/F0A04_RASTREABILIDADE_TELAS.md` para apontar para a prévia nova.
3. Depois de corrigir os links, remova os 45 desenhos antigos num commit só deles, depois de uma busca provar que nada mais aponta para eles. O histórico do Git guarda a volta. `npm.cmd run check:plano` precisa continuar verde.
4. A mudança do GOAL e do plano passa pela revisão da seção 9 em paralelo. **Não pare a AP-19 por causa dela.**

## 8. Me avise assim

Ao fim de cada lote, em português simples: onde está o instalador, o que já posso abrir, telas prontas de 210, o que ficou diferente da prévia e por quê, e quando sai o próximo lote. Depois siga sem esperar resposta.

Comece agora pela AP-19a.
