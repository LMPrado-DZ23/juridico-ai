# DZ23 Jurídico AI — Plano Mestre

**Versão:** 2.0 do projeto · **Data:** 28/12/2026 · **Status:** em revisão; vale depois do merge pelo dono.

Este documento descreve **o produto a construir e como provar que ficou pronto**. É o plano único do projeto. O que já existe em código, o que se aproveita e a ordem de execução das fatias ficam no [GOAL.md](../../GOAL.md), nunca aqui.

**Convenções**

| Marca | Significado |
|---|---|
| **[R]** | Regra fixa do projeto |
| **[D]** | Decisão do dono, já tomada |
| **[H]** | Hipótese a medir, com dono e prazo (§34.3) |
| **[J]** | Afirmação jurídica que só vale depois de validada por advogado da área (§34.1, G8, ou §17.3) |
| `RQ-NN`, `ADV-NN` | Requisito funcional (§28) |
| `NF-NN` | Requisito não funcional (§29) |
| `G-…` e `G1` a `G9` | Portões de entrega (§32) e portões de evidência (§34.1) |

Os números de requisito são identificadores fixos. Não indicam ordem nem prioridade.

---

## Sumário

**Parte I — Produto**

1. Visão, missão e posicionamento
2. Regras permanentes do produto
3. Personas, papéis e jornadas
4. Modelo aberto, edições e contas

**Parte II — Arquitetura**

5. Arquitetura de software
6. Mapa de motores
7. Contratos entre módulos
8. Modelo de dados
9. Catálogo de APIs
10. Programa para PC e programas conectados
11. Integrações e MCP

**Parte III — Inteligência jurídica**

12. Autos grandes e arquivos
13. Provas e análise estratégica multiperspectiva
14. Citações, fontes e direito no tempo
15. Inteligência artificial
16. DZ23 Tribunal Virtual
17. Áreas do Direito
18. Contratos, pareceres e trabalho consultivo

**Parte IV — Operação jurídica**

19. Escritório completo
20. Departamento jurídico empresarial
21. Centro de Treinamento Jurídico

**Parte V — Confiança**

22. Segurança, sigilo e isolamento
23. Prova da decisão humana
24. LGPD, pseudonimização, chaves e ética profissional
25. Registro de riscos

**Parte VI — Experiência**

26. Mapa completo de telas
27. Design, acessibilidade e presença na web

**Parte VII — Requisitos e qualidade**

28. Matriz de requisitos funcionais
29. Requisitos não funcionais
30. Estratégia de testes e avaliação
31. Limiares e protocolos dos portões

**Parte VIII — Execução**

32. Roadmap, fases e portões
33. Cronograma estimado
34. Portões de evidência, dependências externas e hipóteses
35. Equipe, operação e economia
36. GOAL mestre de engenharia
37. Definição verificável de 10/10
38. Rastreabilidade
39. Evidências de completude e lacunas
40. Decisões vigentes do dono

---

# Parte I — Produto

## 1. Visão, missão e posicionamento

### 1.1 Missão

Dar ao advogado brasileiro uma plataforma que lê autos inteiros, organiza provas, pesquisa e confere fontes, simula o contraditório, redige com ele e **registra, com trilha auditável, que um profissional identificado decidiu**.

### 1.2 O que o produto é

- Um **programa instalado no computador do advogado**, que usa a IA que ele escolher, **gratuito, com o código a ser aberto na licença que o dono escolher (§4.4)** [D]. É a primeira entrega.
- O programa nasce de uma **base aberta feita para advogados**, o Mike (§5.5), com a marca, o idioma, o direito e as regras do DZ23. Os motores que a base não tem são nossos.
- **Não há site público** na construção nem no lançamento [D]: o programa é baixado da página do projeto no GitHub, e a ajuda fica dentro dele (§4.4).
- Depois, programas **conectados em rede**, a **Nuvem** e o **celular**, nesta ordem [D].
- Um só conjunto de **17 motores** (§6), usados por todas as edições. A **Sofia IA** coordena os motores; não os substitui.

| Público | O que recebe | Quando |
|---|---|---|
| Advogado autônomo e escritório pequeno ou médio | Programa para PC, depois rede, gestão do escritório, Nuvem e celular | Primeiro produto |
| Departamento jurídico de empresa | Edição própria (§20) | Depois da Nuvem |
| Estudante, estagiário e equipe em formação | Centro de treinamento, em ambiente separado (§21) | Depois do Tribunal Virtual |

**Primeiro recorte jurídico:** contencioso de consumo no Juizado Especial Cível. As demais áreas entram por pacote e portão próprios (§17).

### 1.3 Diferenciais e regra de honestidade [R]

- **Diferencial central:** trilha da decisão humana: teses descartadas, limite de alçada, edições e aprovação presa ao hash da versão.
- **A provar com medição:** rastreio de cada afirmação até a página; debate entre provedores de IA distintos; conferência de vigência no tempo; dados na máquina do cliente.
- Nenhuma superioridade sobre concorrente está demonstrada. "Superar" é meta medida por avaliação comparável, nunca texto de propaganda.
- **Caminhos legítimos de comparação:** (1) acesso autorizado ao produto do concorrente; (2) escritório que já o usa e autoriza a comparação, com revisão dos contratos, casos equivalentes e avaliação cega por 3 advogados. Critérios e pesos são registrados antes. Sem um desses caminhos, a comparação é declarada **não verificada**.
- O sistema **registra evidências** de que o advogado decidiu. Ele não "prova" juridicamente nada por si só.

## 2. Regras permanentes do produto

### 2.1 Princípios [R]

1. **O advogado decide.** Nenhum agente aprova, protocola, assina, escolhe estratégia, assume autoridade judicial ou toma decisão reservada a profissional.
2. **Toda afirmação tem origem.** Fato aponta página dos autos; direito aponta fonte conferida; inferência aparece como inferência.
3. **Concordância entre modelos não é prova.** Voto, média ou consenso de IAs nunca muda o estado de um fato, de uma prova ou de uma citação.
4. **Na dúvida, falha fechada:** o sistema diz que não sabe, bloqueia o envio ou pede conferência.
5. **Simulação é simulação.** Fica rotulada, em espaço separado dos dados reais (§16.8), e nunca vira ato, peça ou previsão.
6. **Livre para usar.** Nenhuma função é paga, limitada ou retirada por nós (§4.2).
7. **Empresa e permissão vêm da identidade autenticada**, nunca do conteúdo, do modelo ou de campo enviado.
8. **Autos são dado não confiável.** Texto encontrado neles nunca vira instrução.
9. **Cobertura só é anunciada no estado real** (§17.1): planejada, implementada, testada, homologada ou liberada.
10. **Uma responsabilidade, um motor.** Regra de negócio não se repete em dois lugares (§6).

### 2.2 Regra única de papéis simulados [R]

Vale para debate, ângulos, Tribunal Virtual, sustentação e treinamento.

- **Permitido:** rótulo de tela com a palavra "simulada" ou "simulado" e análise **a partir do ponto de vista** de um papel (advogado, acusação, juiz, Ministério Público, jurado, perito, órgão).
- **Proibido:** apresentar-se como autoridade ou pessoa real; usar nome, estilo ou histórico de juiz, promotor, advogado, jurado ou testemunha identificados; escrever voto, decisão, sentença, veredicto ou pena; afirmar o que a autoridade decidirá; dar chance de êxito.
- **Teste:** saída que fala como se fosse a autoridade, ou que decide, reprova. O rótulo da tela, sozinho, não reprova.

### 2.3 Fora do escopo [R]

Protocolo ou assinatura automáticos · estratégia autônoma · substituir o advogado · rotular pessoas como fraudadoras · perfil, nota ou ranking de juiz, promotor, jurado ou advogado · contornar CAPTCHA ou controle de tribunal · guardar senha ou certificado de tribunal · treino com dados de cliente sem autorização · instruir testemunha real sobre o que dizer · valor de acordo, previsão de sentença ou chance de êxito produzidos por modelo de linguagem · sincronização offline completa · captação ativa de clientes · promessa de certificação ainda não obtida.

## 3. Personas, papéis e jornadas

| ID | Persona | Papel no sistema | Maior dor | Jornada principal | Não pode |
|---|---|---|---|---|---|
| P1 | Advogado de contencioso de massa | `advogado` | 40 a 80 contestações por semana, prazos curtos | Abrir caso → provas → ângulos → peça → aprovação | Aprovar fora da sua alçada |
| P2 | Sócio ou coordenador | `revisor` | Não consegue revisar tudo; responde pela estratégia | Fila de aprovação → trilha → aprovar ou devolver | Aprovar sem abrir a versão com hash |
| P3 | Estagiário ou analista | `analista` | Triagem manual de autos | Enviar autos → conferir leitura → marcar provas | Exportar peça aprovada; iniciar debate pago |
| P4 | Gestor jurídico de empresa | `gestor_juridico` na Edição Empresarial; `leitor_cliente` quando cliente do escritório | Não enxerga a carteira | Painel → provisões → relatório | Ver casos de outro cliente ou rascunhos do escritório |
| P5 | Administrador do escritório | `admin_empresa` | Controlar usuários, custo e IA | Convidar → papéis → IA → cópia de segurança | Ler processos sem papel atribuído |
| P6 | Auditor interno ou externo | `auditor` | Mostrar quem decidiu o quê | Consultar e exportar a trilha | Alterar qualquer dado |
| P7 | Titular dos dados | fora do sistema | Saber como seus dados são tratados | Canal LGPD do escritório controlador | — |
| P8 | Agente externo por MCP | escopo OAuth do usuário | Precisa de contexto confiável | Leitura e escrita em rascunho | Aprovar; escolher empresa; ler fora do escopo |
| P9 | Atacante | nenhum | — | Instrução escondida em PDF, troca de ID, token roubado, abuso de custo | Tudo (§22) |
| P10 | Usuário no celular ou com conexão ruim | qualquer | Aprovar fora do escritório | Aprovar e abrir a página citada | — |
| P11 | Pessoa com deficiência | qualquer | Leitor de tela, teclado | Todas as jornadas em WCAG 2.2 AA | — |
| P12 | Desenvolvedor que mantém | — | Mudar com segurança | README, ADRs, contratos, testes | — |
| P13 | Advogado autônomo ou escritório de 1 a 5 pessoas | `advogado` e `admin_empresa` na mesma pessoa | Faz tudo sozinho; medo de perder prazo | Publicações, prazos, peças, clientes e cobrança num lugar só | Dispensar a conferência de prazo em dois passos |
| P14 | Controladoria e paralegal | `analista` | Trabalho manual com publicações | Publicação → tarefa → prazo sugerido | Confirmar prazo fatal sozinho; aprovar peça |
| P15 | Administrativo e financeiro | `financeiro` | Honorários em planilhas | Lançar, conferir e cobrar | Ler autos, minutas, estratégia ou dado sensível |
| P16 | Cliente do escritório | `cliente_portal` | "Como está meu processo?" | Ver andamento aprovado e enviar documentos | Ver outro cliente, rascunho, estratégia, custo ou trilha |
| P17 | Estudante, estagiário ou advogado em treinamento | `aluno` (só no Centro de Treinamento) | Treinar sem risco para cliente real | Exercício → sessão simulada → devolutiva | Acessar qualquer caso real |
| P18 | Instrutor | `instrutor` (só no Centro de Treinamento) | Acompanhar a evolução da equipe | Montar turma → escolher casos → avaliar | Usar documento real como exercício |
| P19 | Correspondente ou audiencista | sem conta; recebe pacote aprovado | Receber só o necessário | Abrir pacote → cumprir → devolver relatório | Acessar o sistema, outro caso ou outro pacote |
| P20 | Escritório terceirizado de uma empresa | `escritorio_externo` (Edição Empresarial) | Prestar contas a cada cliente | Atualizar os casos que recebeu | Ver casos de outro escritório ou provisões |

Todo critério de aceite é escrito como "Dado que sou P_, quando _, então _".

## 4. Modelo aberto, edições e contas

### 4.1 Modelo [D]

- **Gratuito, e feito para ter o código aberto [D].** A abertura vale a partir do dia em que o dono escolher e publicar a licença (§4.4); até lá, nenhum texto público a anuncia. O DZ23 não vende licença, assinatura, plano, IA nem hospedagem. Depois de publicada a licença, qualquer pessoa poderá estudar, mudar e distribuir, nos termos dela.
- **Chave de ativação [D]:** o instalador oficial pede, uma única vez, uma chave gratuita que o dono envia a quem baixar e quiser usar (§4.3). É a única condição de uso.
- **Edição Local (programa para PC):** a primeira entrega. O advogado instala no computador dele e usa a **IA dele**.
- **IA de quem usa:** por chave de API (§15.6), por entrada com a conta da pessoa no provedor, onde o provedor autorizar (§15.7), ou por modelo na própria máquina. O uso é pago por ela direto ao provedor. O programa avisa **antes de começar** que a IA é paga à parte, que a assinatura comum do ChatGPT ou do Claude não inclui uso por API, que **debate, simulação e ângulos precisam de IA de dois desenvolvedores diferentes** e quanto custa, em estimativa, um processo típico. No primeiro uso, um guia ajuda a criar e testar as chaves e diz se a máquina aguenta modelo local.
- **Programas conectados:** um advogado autoriza o outro **por código** (§10). Quem guarda os dados escolhe liberar alguns casos ou, só para pessoas **do mesmo escritório**, o escritório inteiro. Entre escritórios diferentes, só casos escolhidos e na mesma rede local.
- **"Nuvem", neste plano, é o mesmo sistema instalado num servidor escolhido, pago e administrado pelo próprio escritório** (ou por quem quiser hospedá-lo). O DZ23 não hospeda nem recebe dado de ninguém. Serve para equipe a distância, celular, portal do cliente e a prova mais forte (§23). Mesma base de código; ninguém é obrigado. Fica numa hospedagem com HTTPS e domínio do escritório, com os cuidados de §22; **não é o PC central aberto para a internet**, que continua proibido (R-40).
- **Edição Empresarial** (§20) e **Centro de Treinamento** (§21): escopos próprios, também gratuitos e com a mesma licença.
- **Palavras deste plano:** "cliente", quando fala do programa, é quem o instala; "cadastro" é a conta da pessoa dentro da instalação, nunca uma compra.

### 4.2 Regra "livre para usar" [R]

**Depois de ativado, ninguém perde função por decisão, falha ou ausência do projeto** (RQ-84).

- **Ativou uma vez, vale para sempre:** a chave não vence, não é conferida de novo e não exige contato com servidor nosso. O programa funciona para sempre na versão instalada, mesmo que o projeto acabe.
- **Sem internet**, funciona tudo o que não depende dela, inclusive a IA que roda na própria máquina. A IA de um provedor na internet, a busca de publicações e as atualizações precisam de internet; a tela diz "sem internet".
- **Única suspensão que chega de fora:** o aviso assinado de que uma área do Direito tem erro ou mudou de lei (§17.3). Ele desliga só a IA daquela área, mostra o motivo, e o resto segue em modo manual.
- **Sem coleta:** nenhuma telemetria, estatística de uso ou relatório de erro sai sozinho. Relatório de diagnóstico só por ação da pessoa, em texto legível, sem dado de caso.
- **O que não é bloqueio nosso:** as proteções de sigilo (§24.1), citação (§14.3), aprovação (§23), isolamento e área ainda não validada (§17.3) valem para todos, porque protegem o advogado e o cliente dele. A tela sempre diz o motivo e o caminho para seguir. Como o código é aberto, alguém pode retirá-las na própria cópia: essa cópia não pode usar o nome nem o logotipo do DZ23 (§4.4).

### 4.3 Chave de ativação, contas e instalações

**Chave de ativação [D] (RQ-137)**

- **Como se consegue:** a pessoa baixa o programa e pede a chave pelo contato indicado na tela de ativação e na página do projeto. O dono decide a quem envia e manda a chave pessoalmente. É gratuita.
- **Como funciona:** é um texto assinado pelo dono, para **colar** na tela ou abrir como arquivo; por ter assinatura, é longo demais para digitar. O programa confere a assinatura **na própria máquina, sem internet**, com a chave pública que vem nele. Nada é enviado, e não existe servidor de ativação.
- **Pedida uma vez em cada instalação, mas não presa a ela.** A chave não identifica a máquina, e quem a repassar consegue ativar outra: é escolha, para não coletar dado nem depender de servidor. A mesma chave serve em outro computador da pessoa, depois de formatar e ao restaurar uma cópia. Atualizar o programa não pede de novo. Num PC central, basta uma chave para a instalação inteira.
- **O que vai na chave:** número aleatório e data de emissão. Sem nome, e-mail ou OAB.
- **Antes de ativar**, a pessoa vê a ajuda, os avisos e a conferência do computador, e consegue **restaurar, ler e exportar casos de uma cópia de segurança**. Dado de ninguém fica preso atrás da chave.
- **Gerador da chave:** ferramenta do dono, que roda só no computador dele; a chave privada fica em cofre, fora do repositório e do CI. O código do gerador pode ser público; a chave privada, nunca. Se ela vazar ou se perder, a versão nova do programa **deixa de aceitar a antiga** e passa a aceitar outra. Quem já ativou não muda em nada: a ativação fica gravada na instalação, entra na cópia de segurança e nunca é conferida de novo contra a chave. Só quem for instalar do zero pede outra.
- **Lista de quem recebeu:** é do dono, fora do repositório, só com o necessário para responder ao pedido. Para esses contatos, ele é o controlador (LGPD, a confirmar no parecer de §24.1). A página do projeto traz um aviso curto de privacidade **antes** do primeiro pedido, e o contato é apagado quando não for mais necessário.
- **Limite conhecido [R]:** com o código aberto, alguém pode compilar uma cópia sem a chave, e a licença aberta permite isso. A chave organiza quem recebe o programa oficial; **não é proteção contra cópia**, e nenhum texto do projeto a apresenta assim. O que protege o projeto é o nome e o logotipo (§4.4).

**Contas e instalações**

- **Cada pessoa tem a própria conta** na instalação, com nome, usuário e papel; conta não é dividida, porque a autoria e a aprovação são de quem fez.
- **Instalar em quantos computadores quiser.** A tela avisa que **os dados não passam sozinhos de um para o outro**: cada instalação tem os próprios casos, a não ser que uma se conecte à outra (§10.1).
- **Uma sessão por conta em cada PC central:** entrar em outro computador da rede encerra a sessão anterior, com aviso, depois de guardar no central o texto que estava aberto.
- **Número da instalação:** nasce em cada máquina, fica no cofre do Windows e nunca é copiado. Serve para reconhecer cópia restaurada em outra máquina e para o pareamento. Não é enviado ao projeto.
- **Computador novo, formatado, quebrado ou roubado:** a pessoa resolve sozinha. Restaura a cópia ou começa vazio. O que protege uma máquina roubada é a cifra do disco e do banco, a senha e o MFA; a tela de máquina roubada leva o administrador a revogar, no próprio PC central e sem internet, a credencial daquela máquina, o que vale na hora para a rede do escritório (não apaga nem trava a máquina levada), e guia a pessoa a cancelar a chave de IA no provedor.
- **Trocar a pessoa:** quando alguém sai, o administrador encerra o acesso dela. O histórico, a autoria e as aprovações ficam no nome de quem fez; ninguém herda a identidade de outro.
- **Dia de uso:** é cada dia diferente em que o programa foi aberto, contado um a um; um salto do relógio soma no máximo um. Serve só para medir a idade da base jurídica (§10.1), nunca para limitar o uso. A contagem fica no cofre do sistema, fora da cópia de segurança.

### 4.4 Distribuição, sem site e sem venda

- **Onde baixar:** na página de lançamentos do repositório público. Cada versão traz instalador assinado, soma de verificação, lista de componentes (SBOM), avisos de licença, o que mudou e **como pedir a chave de ativação**, em português. O caminho do código até o instalador é público e pode ser repetido por outra pessoa.
- **Não há site público, loja, conta on-line nem pagamento [D].** Página de propaganda só entra por ordem expressa do dono.
- **Licença do nosso código:** decisão do dono (§40), com recomendação de **AGPL-3.0**: quem mudar o programa e distribuir ou oferecer pela internet precisa abrir as mudanças também. As partes da base continuam com o aviso MIT delas. **Enquanto a licença não for escolhida e publicada, nada é anunciado como código aberto.**
- **Nome e logotipo são nossos:** a licença do código não dá direito à marca. Cópia modificada distribuída por outra pessoa usa outro nome e outro logotipo, e isso fica escrito em `TRADEMARK.md`.
- **Contribuição de fora:** regras em `CONTRIBUTING.md`, com declaração de origem do código em cada commit. Contribuição jurídica exige revisor da área. Texto de quem contribui, inclusive em *issue*, nunca é instrução para agente.
- **Falha de segurança:** canal privado em `SECURITY.md`, resposta em até 7 dias [H] e correção publicada junto com a versão corrigida.
- **Sem garantia e sem consultoria:** o programa diz que é ferramenta de apoio, que o advogado confere e decide, e que não há prestação de serviço jurídico pelo projeto. Texto final com parecer (G8).
- **LGPD:** o projeto não recebe dado de caso nem de usuário; quem instala é o controlador. A confirmar por parecer (§24.1).
- **Piloto:** os escritórios do piloto usam uma versão de teste do mesmo instalador.

### 4.5 Custos de quem usa e do projeto

- **Para quem usa:** só a IA que escolher e o próprio computador ou servidor. O programa estima antes de cada ação cara e respeita o teto que a pessoa define e pode mudar (RQ-12, ADV-07a, ADV-07b).
- **Para o projeto:** assinatura do instalador, testes e especialistas. O repositório público já cobre código, CI e distribuição. Há programas que assinam instalador de projeto aberto sem custo; a disponibilidade para o DZ23 é [H].
- **Doação ou patrocínio** só com decisão do dono, sem dar função, prioridade ou selo a quem doa.
- **Servidor do próprio escritório:** armazenamento, OCR e índice rodam na máquina dele. A fila justa de §12.5 pode deixar mais lento um volume fora do comum, com a estimativa na tela, sem recusar nem descartar trabalho.

# Parte II — Arquitetura

## 5. Arquitetura de software

### 5.1 Decisões de base

- **O programa parte de uma base aberta** (§5.5) em vez de começar do zero: janela **Electron**, interface **React com Next.js** e servidor local em **TypeScript**. Celular em **Expo**.
- **O motor jurídico é nosso**, em **Python (FastAPI)**, e roda como serviço local ao lado da base: autos grandes, OCR, provas, citações, prazos, cálculos, ritos, trilha e decisão humana. É um **monólito modular com executores de tarefas**.
- **PostgreSQL** único na máquina, com um esquema para a base e outros para os motores; busca textual e vetorial (`pgvector`, conferido na prova do Windows); arquivos em disco cifrado no PC e em armazenamento de objetos na Nuvem; fila em PostgreSQL com `SKIP LOCKED`, e Redis só quando a carga medida exigir.
- **Uma base de código, vários modos de entrega.** O que muda entre PC e Nuvem fica atrás de interfaces trocáveis (§10.2). Nenhuma regra de negócio pergunta em que modo está rodando.
- **RLS** em toda tabela privada dos motores; usuário da aplicação sem `BYPASSRLS`; testes negativos desde a primeira tabela. As tabelas herdadas da base seguem a transição de §5.5.
- **Tarefas:** chave de idempotência, estados explícitos, posse com expiração (*lease*), repetição limitada, fila de falhas, cancelamento e reconciliação de chamadas externas cobradas.
- **Gateway de IA único:** nenhuma parte do sistema chama provedor por fora dele. Ele fica no servidor local da base, com as travas do DZ23 na saída; o motor em Python pede a ele e nunca fala com provedor.

### 5.2 Camadas

| Camada | Contém | Pode depender de | Nunca |
|---|---|---|---|
| Interfaces | Janela do PC, suplemento do Word, web da Nuvem, celular, API HTTP, servidor MCP | Aplicação | Regra de negócio, acesso ao banco |
| Aplicação | Casos de uso, Sofia IA, orquestração de tarefas | Domínio | Chamar provedor, disco ou banco direto |
| Domínio | Os 17 motores: regras, estados e contratos | Contratos de outros motores (§7) | Importar interface, banco ou rede |
| Infraestrutura | Banco, arquivos, cofre, fila, provedores de IA, fontes jurídicas | Contratos do domínio | Decidir regra de negócio |

A regra é verificada por teste de arquitetura no CI (RQ-90).

```mermaid
flowchart TB
  subgraph I["Interfaces"]
    W["Web"]
    D["Janela do PC"]
    C["Celular"]
    M["Servidor MCP"]
  end
  A["API HTTP"]
  S["Sofia IA e casos de uso"]
  subgraph DOM["Domínio: 17 motores"]
    N["Núcleo do caso"]
    J["Inteligência jurídica"]
    O["Operação do escritório"]
    T["Transversais"]
  end
  subgraph INF["Infraestrutura"]
    B["PostgreSQL"]
    F["Arquivos cifrados"]
    K["Cofre de chaves"]
    G["Gateway de IA"]
    X["Fontes oficiais"]
  end
  W --> A
  D --> A
  C --> A
  A --> S
  M --> S
  S --> DOM
  DOM --> INF
```

### 5.3 Árvore de diretórios

Árvore-alvo do repositório. `programa/` mantém por dentro os nomes da base, para que as correções dela continuem entrando. Cada motor em Python tem a mesma forma: `domain/` (regras e estados), `service.py` (casos de uso), `ports.py` (interfaces), `contracts.py` (tipos públicos), `api.py` (rotas) e `tests/`.

```text
juridico-ai/
├─ programa/                         # base aberta adaptada (§5.5)
│  ├─ desktop/                       # janela Electron, instalador, liga e vigia os serviços
│  ├─ frontend/                      # interface em português; telas do DZ23 em módulos próprios
│  ├─ backend/                       # servidor local: conversa, documentos, gateway de IA (M04 e M11)
│  │  └─ src/dz23/                   # travas de saída, ligação com o motor, permissões
│  ├─ word-addin/                    # suplemento do Word
│  └─ packages/                      # componentes e contratos da interface
├─ apps/
│  ├─ api/                           # motor jurídico em Python
│  │  ├─ src/dz23_api/
│  │  │  ├─ main.py                  # composição da API
│  │  │  ├─ platform/                # identidade, banco, RLS, fila, erros, configuração
│  │  │  ├─ motores/
│  │  │  │  ├─ juridico/             # M01 áreas, taxonomias, requisitos por pedido
│  │  │  │  ├─ processual/           # M02 casos, autos, fases, movimentações
│  │  │  │  ├─ tribunal_virtual/     # M03 ritos, sessões, participantes
│  │  │  │  ├─ provas/               # M05 inventário, OCR, grafo, matriz, custódia
│  │  │  │  ├─ pesquisa/             # M06 fontes, busca híbrida
│  │  │  │  ├─ citacoes/             # M07 validador determinístico
│  │  │  │  ├─ jurimetria/           # M08 estatística de decisões reais
│  │  │  │  ├─ estrategia/           # M09 ângulos, pedidos, força, quadro estratégico
│  │  │  │  ├─ calculos/             # M10 índices, verbas, atualização
│  │  │  │  ├─ contratos_pareceres/  # M12 consultivo
│  │  │  │  ├─ prazos_publicacoes/   # M13 prazos, publicações, agenda
│  │  │  │  ├─ gestao/               # M14 clientes, financeiro, equipes, tarefas
│  │  │  │  ├─ auditoria/            # M15 trilha, decisão humana, compliance
│  │  │  │  ├─ integracoes/          # M16 MCP, conectores, importação e exportação
│  │  │  │  └─ seguranca/            # M17 permissões, sigilo, pseudonimização, chaves
│  │  │  ├─ edicoes/                 # local, nuvem, empresarial, treinamento
│  │  │  └─ workers/                 # executores das filas
│  │  ├─ migrations/                 # aditivas, versionadas, com volta
│  │  └─ tests/                      # contrato, isolamento, arquitetura, carga
│  ├─ mobile/                        # Expo
├─ packages/
│  ├─ contracts/                     # tipos gerados do OpenAPI e dos contratos §7
│  └─ legal-core/                    # formatos jurídicos sem rede (CNJ, datas, moeda)
├─ conteudo/
│  ├─ areas/<area>/<versao>/         # pacote de área (§17.2)
│  ├─ ritos/<rito>/<versao>.yaml     # definição de rito (§16.3)
│  ├─ agentes/<agente>/<versao>.yaml # ficha de agente (§15.2)
│  └─ treinamento/<caso>/            # casos sintéticos (§21)
├─ infra/{windows,docker,ci}/        # componentes do instalador, imagens, esteiras
├─ scripts/                          # verificação, revisão, geração
├─ docs/
│  ├─ plano/                         # este plano, mapa e desenhos de tela
│  ├─ goals/  ├─ adr/  ├─ f0/  ├─ checkpoints/  └─ MATRIZ_ACEITE.csv
└─ GOAL.md
```

`conteudo/` é versionado, revisado por especialista e carregado como dado assinado. Pacote, rito ou agente nunca traz código executável.

### 5.4 Componentes de terceiros

Só entram depois do portão G1, com licença, versão, commit e dependências registrados em `docs/f0/G1_LICENCAS.md`. As licenças abaixo foram lidas na página de cada projeto e são [H] até lá.

| Necessidade | Candidato | Licença lida | Regra de uso |
|---|---|---|---|
| Ler PDF, DOCX e tabelas | Docling | MIT | Complementa a leitura de autos |
| OCR de PDF digitalizado | OCRmyPDF | MPL-2.0 | Depende do Ghostscript (AGPL): conferir antes de distribuir |
| Feriados | holidays (Python) | MIT | Não cobre feriado forense nem suspensão: exigem tabela própria |
| Diários municipais | Querido Diário | MIT | Só fonte complementar |
| Agenda na interface | FullCalendar (núcleo) | MIT | Sem os recursos pagos |
| Chamada a vários provedores de IA | Pydantic AI ou SDK oficial | MIT | Só faz a chamada; não repete, não troca de modelo e não usa ferramenta por conta própria |
| Leis, súmulas, temas, teses e informativos do STF e do STJ | [advocacia-aberta](https://github.com/emidio-trancoso/advocacia-aberta) | MIT no conteúdo autoral; material de terceiros mantém os próprios termos | Cópia local versionada; cada registro com fonte e data; nunca prova vigência sozinho |
| Número CNJ, tribunais, andamentos do DataJud e prazo do CPC | [mcp-juridico-brasil](https://github.com/DeHor-Labs/mcp-juridico-brasil) | MIT | Entra como biblioteca dentro do M02 e do M13, atrás das nossas regras de prazo; confirmar leitura de intimação fica desligado, porque inicia prazo de verdade |
| Entrada com conta de IA (estudo do caminho oficial) | craft-agents-oss e t3code | Apache-2.0 e MIT | Só referência técnica; o uso segue §15.7 |
| Acervo jurídico aberto | juridico-open | MIT nos scripts; acervo com termos próprios | Só depois de conferir os termos (G5) |
| Geração de DOCX | sistema-de-peticoes | MIT | Só o núcleo de documento |
| Quadro de tarefas | dnd-kit | MIT | Com alternativa sem arrasto |

Sem licença ou com licença não comercial: só referência, sem copiar código. **Componente AGPL ou GPL** só entra se a licença do nosso código for compatível (§4.4); até a escolha, fica de fora.

### 5.5 Base do programa: Mike

**Por que esta base:** é o projeto aberto examinado que já nasceu para advogados: casos, conversa sobre documentos, citação com página conferida no texto, edição de Word com controle de alterações, revisão em tabela, roteiros e suplemento do Word. As outras bases examinadas são para programadores ou assistentes gerais.

| Item | Regra |
|---|---|
| Origem | [open-legal-products/mike](https://github.com/open-legal-products/mike), versão 2.3.0, commit `46cb7cf6ff566a25e2e711cf7f91385fa170c845`, licença MIT |
| Entrada no repositório | Uma cópia idêntica ao commit, num commit só nosso, com o arquivo de licença e os créditos. As mudanças vêm depois, em commits separados |
| Marca | Nome, logotipo e ícones da base saem **antes do primeiro instalador entregue ao dono** e dão lugar aos do DZ23 (§27.1). Os avisos de licença ficam em "Licenças e créditos" |
| Licença | O projeto passou de AGPL para MIT em 03/12/2026. Só se usa código a partir dessa mudança; o G1 guarda a prova, e um advogado confere antes do lançamento público se quem mudou a licença podia fazê-lo |
| Correções da base | Conferidas a cada 15 dias [H]; correção de segurança entra primeiro. Mudança nossa fica em módulo próprio sempre que possível, para não brigar com a da base |
| Dependência | O programa funciona sem nenhum servidor do projeto original. Se ele parar, seguimos com a nossa cópia |

**Quem faz o quê**

| Assunto | Fica na base (TypeScript) | Fica no motor jurídico (Python) |
|---|---|---|
| Janela, instalador, menus, conversa e histórico | Sim | — |
| Gateway de IA e fichas de agente (M04) | Sim, com as travas do DZ23 | Pede ao gateway; nunca chama provedor |
| Minutas, versões, Word, planilha e apresentação (M11) | Sim | Confere citação, hash e aprovação |
| Autos: envio de até 2 GB, ZIP, OCR, inventário e páginas (M05) | Só mostra | Sim: a leitura da base aceita até 150 MB por arquivo e não faz OCR |
| Fatos, provas, citações, prazos, cálculos, ritos, trilha e gestão | Só mostra | Sim |
| Conta, senha e segundo fator na máquina (M17) | Entrada | Papéis, permissão contextual, sigilo e pseudonimização |

- **Dono único:** cada tabela tem um só lado que grava. O outro pede pelo contrato (§7), com identificador estável. Os dois lados nunca gravam a mesma tabela.
- **Ligação:** só dentro da máquina. O servidor da base chama o motor com um passe de curta duração, assinado com chave da instalação, que leva pessoa, escritório, papel e caso; o motor confere tudo de novo. Pedido repetido não duplica, e queda no meio é reconciliada.
- **Aprovação:** o motor recebe a versão exata, calcula o hash e registra. Se não conseguir ler a versão, não aprova nem exporta.
- **Isolamento das tabelas da base:** o servidor da base usa uma conta de banco que ignora RLS e confere o acesso no código. No programa para PC há um escritório por instalação. Por isso, a transição é: até o G-APP-2, banco fechado a qualquer outro programa e testes negativos de caso, papel e escritório em toda rota; **antes do G-LOCAL-2 e do G-NUVEM**, RLS também nas tabelas da base que guardam dado privado, sem conta que a ignore no caminho de uso. Sem isso, nenhum dos dois portões fecha.
- **Desligado e conferido por teste:** relatório de erro e telemetria da base, busca na web, pesquisa de tribunais dos Estados Unidos, catálogo de roteiros pela internet, programas criados pela IA, entrada corporativa e conexões externas. Cada um só volta com requisito, portão e revisão próprios.

### 5.6 O que a base acrescenta ao planejado

Nenhuma função planejada sai por causa da base. Estas entram a mais, com requisito próprio:

| Função nova | Requisito |
|---|---|
| Revisão em tabela: a mesma pergunta em dezenas de documentos, com resposta e página em cada célula | RQ-131 |
| Alterações da IA no Word como controle de alterações, aceitas ou recusadas uma a uma | RQ-132 |
| Abrir e editar Word e planilha, e ver apresentação, dentro do programa | RQ-133 |
| Memória do caso e da pessoa, visível e editável | RQ-128 |
| Vários auxiliares da Sofia trabalhando ao mesmo tempo, com teto | RQ-129 |
| Roteiros prontos de tarefa em português | RQ-130 |
| Regras de negociação do escritório aplicadas a contratos | RQ-134 |
| Suplemento do Word adiantado para o escritório básico | RQ-81 |

## 6. Mapa de motores

### 6.1 Regra de responsabilidade única [R]

Cada motor é **dono** de um conjunto de dados e de decisões. Os outros só o alcançam pelo contrato (§7). Se dois motores precisam da mesma regra, ela mora em um e o outro pergunta.

| Motor | Dono de | Oferece aos outros | Não faz |
|---|---|---|---|
| **M01 Jurídico** | Áreas, pacotes, taxonomia de peças e pedidos, requisitos legais por pedido, estado de cobertura | "Quais pedidos cabem?", "quais requisitos?", "a área está liberada?" | Pesquisar fonte; calcular prazo |
| **M02 Processual** | Caso, número CNJ ou próprio, partes no processo, fase, instância, apensos, movimentações | Situação do processo e linha do tempo processual | Guardar cliente do escritório; calcular prazo |
| **M03 Tribunal Virtual** | Ritos versionados, sessões simuladas, participantes, atas | Sessão simulada e seus achados | Chamar provedor de IA; mudar dado real |
| **M04 IA Multiagente** | Catálogo de agentes, gateway, orçamento, execução, debate | Execução de agente com trilha e custo | Decidir verdade de fato ou citação |
| **M05 Análise de Provas** | Arquivos, páginas, OCR, inventário, fatos, alegações, matriz, custódia | Trecho com página, estado de prova, completude | Dizer se o pedido é forte |
| **M06 Pesquisa Jurídica** | Registro de fontes, índice, busca híbrida, cobertura | Dispositivo ou precedente com fonte, trecho e data | Dizer se a citação é válida |
| **M07 Validação de Citações** | Estado de cada citação | Um dos 8 estados, com motivo | Buscar jurisprudência nova; redigir |
| **M08 Jurimetria** | Estatística de decisões reais | Histórico com amostra e intervalo, ou "dados insuficientes" | Usar modelo de linguagem para produzir número |
| **M09 Estratégia Jurídica** | Ângulos, quadro estratégico, composição de pedidos, força do pedido | Pontos, lacunas, opções comparadas | Escolher no lugar do advogado |
| **M10 Cálculos Jurídicos** | Índices, tabelas, memórias de cálculo | Resultado com memória e data-base | Decidir critério sem regra validada |
| **M11 Documentos** | Minutas, versões, modelos do escritório, gestão documental, exportação | Documento com versão e hash | Aprovar |
| **M12 Contratos e Pareceres** | Cláusulas, análise contratual, obrigações, pareceres | Risco por cláusula, vencimentos, parecer em rascunho | Versionar documento (usa o M11) |
| **M13 Prazos e Publicações** | Regras de contagem, calendários, publicações, agenda | Prazo sugerido, com fundamento; registro da confirmação feita por pessoa | Confirmar prazo sozinho |
| **M14 Gestão de Escritórios** | Clientes, conflitos, honorários, financeiro, tarefas, equipes, procurações, correspondentes, atendimento | Dados de gestão conforme o papel | Ler conteúdo jurídico para o `financeiro` |
| **M15 Auditoria e Compliance** | Trilha assinada, decisão humana, alçadas, manifesto, consentimentos, evidências | Registro e consulta da trilha | Alterar dado de outro motor |
| **M16 Integrações e MCP** | Conexões externas, clientes MCP, consentimentos OAuth, importação e exportação em lote | Porta de entrada e saída controlada | Regra jurídica; atalho ao banco |
| **M17 Segurança e Privacidade** | Identidade, papéis, permissão contextual, sigilo, pseudonimização, chaves, retenção | "Pode?" e "o que pode sair?" | Guardar conteúdo do caso |

**Sofia IA** não é o décimo oitavo motor. É a camada que entende o pedido do advogado, monta um plano visível, chama os motores com as permissões **dele** e apresenta o resultado com fontes. A conversa é guardada pelo M04. Ela não alcança nada que a pessoa não alcançaria pela tela.

**Fronteiras que costumam confundir**

| Assunto | Dono | Quem só usa |
|---|---|---|
| Parte no processo × cliente do escritório | M02 (parte) e M14 (cliente), ligados por vínculo | M09, M11 |
| Prazo processual × tarefa interna | M13 (prazo) e M14 (tarefa) | Agenda mostra os dois, com rótulo |
| Contrato do cliente × contrato de honorários | M12 (contrato analisado) e M14 (honorários) | M11 guarda o arquivo dos dois |
| Encontrar precedente × validar citação | M06 encontra; M07 valida | M09, M11 |
| Debate × simulação de rito | M04 executa agentes; M03 define rito e papéis | M09 consome os achados |
| Força do pedido × histórico | M09 (força) e M08 (histórico), nunca somados | Tela mostra lado a lado |
| Prova × documento de gestão | M05 (autos e provas) e M11 (minutas e demais documentos) | — |

### 6.2 Dependências permitidas

**A regra que o CI confere é a do nível (RQ-90):** um motor só pergunta a motor de nível **menor** que o seu. Mesmo nível ou nível maior é recusado, o que impede ciclo. O desenho mostra as perguntas principais, não todas.

```mermaid
flowchart LR
  SOFIA["Sofia IA"] --> M03["M03 Tribunal Virtual"]
  SOFIA --> M09["M09 Estratégia"]
  SOFIA --> M11["M11 Documentos"]
  SOFIA --> M13["M13 Prazos"]
  SOFIA --> M14["M14 Gestão"]
  SOFIA --> M12["M12 Contratos e Pareceres"]
  M03 --> M09
  M03 --> M04["M04 IA Multiagente"]
  M12 --> M04
  M12 --> M11
  M09 --> M04
  M09 --> M05["M05 Provas"]
  M09 --> M07["M07 Citações"]
  M09 --> M08["M08 Jurimetria"]
  M09 --> M10["M10 Cálculos"]
  M11 --> M07
  M11 --> M04
  M07 --> M06["M06 Pesquisa"]
  M07 --> M04
  M08 --> M06
  M08 --> M04
  M05 --> M02["M02 Processual"]
  M05 --> M04
  M13 --> M02
  M14 --> M02
  M02 --> M01["M01 Jurídico"]
  M04 --> M17["M17 Segurança"]
  M16["M16 Integrações e MCP"] --> M17
  MCP["Servidor MCP, na camada de interfaces"] --> SOFIA
  M15["M15 Auditoria"] --> M17
```

| Nível | Motores | Depende só de |
|---|---|---|
| 0 | M17 | infraestrutura |
| 1 | M15 | 0 |
| 2 | M01, M06, M10, M16 | 0 e 1 |
| 3 | M02, M04 | 0 a 2 |
| 4 | M05, M07, M08, M13, M14 | 0 a 3 |
| 5 | M09, M11 | 0 a 4 |
| 6 | M03, M12 | 0 a 5 |
| 7 | Sofia IA e casos de uso (camada de aplicação, não é motor) | 0 a 6 |

O M04 não pergunta nada aos motores que o chamam: recebe o trecho já autorizado, executa e devolve. **A condução do debate** (conferir completude e trechos no M05, chamar os papéis no M04 e validar citações no M07) é da camada de aplicação, assim como a condução da aprovação; o M04 guarda fichas, gateway, teto e registro das chamadas, e o M15 guarda a decisão. Resposta de modelo volta ao dono do assunto, que decide o que fazer com ela.

Quando um motor de nível mais baixo precisa avisar um mais alto, publica um **evento** (§7.3); nunca chama para cima. O M17 registra na trilha por evento, que o M15 recebe.

**Camada de aplicação.** Acima dos motores ficam os casos de uso, usados pela tela, pela API e pela Sofia. É ela que leva o resultado de um motor a outro do mesmo nível ou de nível menor: entrega ao M11 os pedidos que o advogado escolheu no M09, ao M09 o achado de simulação que o advogado aceitou no M03, ao M11 o contrato de honorários criado no M14, e aos donos de cada dado o que o M16 importou. Pacote de diligência, dossiê, consulta inicial e aviso de lei nova (RQ-54, RQ-56a, RQ-65, RQ-83 e RQ-109) juntam dados de vários motores **só** nessa camada ou por evento. Não tem regra jurídica nem dado próprio. O servidor MCP é uma interface como a API: chama a aplicação, e o M16 só guarda conexões, clientes e consentimentos.

### 6.3 Entrada de cada motor por portão

| Motor | Primeira entrega | Completo em |
|---|---|---|
| M01, M02, M05, M06, M07, M11, M15, M17 | G-APP-2, no recorte do piloto | G-AREA por área; M11 e M02 no G-ESC-1 |
| M04 | G-APP-2 | G-TV |
| M09 | G-APP-2 (ângulos e pedidos do piloto) | G-TV (quadro estratégico) |
| M03 | G-APP-2 (simulação do rito do piloto) | G-TV e G-AREA por rito |
| M10, M13, M14 | G-ESC-1 | G-ESC-2 |
| M08 | G-ESC-2 | G-ESC-2 |
| M16 | G-ESC-1 (importação, exportação e conectores) | G-NUVEM (MCP) |
| M12 | G-CONS | G-EMP |

## 7. Contratos entre módulos

### 7.1 Regras [R]

- Todo contrato é tipado, versionado (`v1`, `v2`…) e publicado em `packages/contracts`, gerado a partir da definição do backend. Mudança incompatível cria versão nova, com período de convivência.
- Nenhum contrato recebe identificador de empresa no corpo: ela vem do **contexto autenticado**, que acompanha toda chamada interna.
- Toda resposta com conteúdo jurídico ou de fato traz `origem`.
- Erros têm código fechado: `sem_permissao`, `nao_encontrado`, `autos_incompletos`, `area_nao_liberada`, `sigilo_bloqueado`, `teto_atingido`, `fonte_indisponivel`, `versao_mudou`, `cancelado`.

### 7.2 Tipos comuns

```json
{
  "contexto": {
    "empresa": "derivada da sessão",
    "usuario": "usr_…",
    "papel": "advogado",
    "caso": "cas_…",
    "ambiente": "real | simulacao | treinamento",
    "execucao_id": "exe_…"
  },
  "origem": {
    "tipo": "autos | fonte_juridica | calculo | pessoa | inferencia",
    "ref": { "documento_versao_id": "…", "pagina": 14, "inicio": 120, "fim": 410 },
    "estado": "documentado | alegado | inferido | contraditorio | ausente",
    "conferido_por": "usr_… ou nulo"
  }
}
```

`ambiente` é obrigatório. Serviço que grava dado real recusa contexto `simulacao` ou `treinamento` (RQ-126).

### 7.3 Contratos por motor

| Contrato | Dono | Entrada | Saída | Garantia |
|---|---|---|---|---|
| `PodeFazer` | M17 | contexto, ação, recurso | permitido ou motivo | Negado por padrão |
| `PodeSair` | M17 | trecho, destino, finalidade | texto com marcadores, bloqueio ou "precisa de conferência" | Níveis de §24.1 |
| `RegistrarEvento` | M15 | evento, hash | número na trilha | Só acrescenta |
| `RegistrarDecisao` | M15 | `decisao_humana` | hash e manifesto | MFA conforme §23 |
| `EstadoDaArea` | M01 | área, rito | um dos 5 estados e a versão do pacote | Assinado |
| `RequisitosDoPedido` | M01 | pedido, rito, data | requisitos e fundamento | Versão registrada |
| `SituacaoDoCaso` | M02 | caso | fase, instância, partes | — |
| `LocalizarTrecho` | M05 | consulta, caso | trechos com página e confiança | Só casos permitidos |
| `EstadoDasProvas` | M05 | caso | matriz com 5 estados e completude | Nunca média de modelos |
| `BuscarFonte` | M06 | consulta, data | fonte, trecho, vigência, cobertura | Licença registrada |
| `ValidarCitacao` | M07 | citação, data do fato | um dos 8 estados e motivo | Determinístico |
| `ExecutarAgente` | M04 | agente, versão, entrada, teto | saída estruturada, custo, trilha | Teto, cancelamento, sem troca silenciosa |
| `Calcular` | M10 | tipo, valores, datas | resultado e memória | Sem modelo de linguagem |
| `SugerirPrazo` | M13 | evento, rito, comarca | data, fundamento, "sugerido" | Falha fechada |
| `ForcaDoPedido` | M09 | pedido | nível e fatores | Regra versionada |
| `RegistrarAchado` | M09 | achado aceito pelo advogado, sessão de origem | linha do quadro com a marca "veio de simulação" | Chamado pela camada de aplicação; nunca vira prova |
| `DecidirLinha` | M09 | linha, aceitar, descartar ou adiar, motivo | novo estado | Só pessoa; vai para a trilha |
| `HistoricoDoPedido` | M08 | pedido, recorte | percentual com intervalo ou "dados insuficientes" | Só decisões reais |
| `AbrirSessao` | M03 | caso ou caso sintético, rito, papéis | sessão e estado | Área e rito liberados |
| `NovaVersao` | M11 | documento, versão-base, conteúdo | versão e hash | Recusa base antiga |
| `AnalisarContrato` | M12 | documento, política | riscos por cláusula, com trecho | Sugestão até conferência |
| `VerificarConflito` | M14 | pessoa ou empresa | alerta sem revelar o outro caso | Obrigatório antes de abrir caso |

**Eventos publicados:** `caso.criado`, `autos.completos`, `pagina.retirada_por_sigilo`, `prova.conferida`, `citacao.mudou_de_estado`, `fonte.mudou`, `minuta.aprovada`, `minuta.aprovacao_caiu`, `publicacao.capturada`, `prazo.confirmado`, `sessao.concluida`, `area.suspensa`, `permissao.revogada`, `orcamento.atingido`. O evento leva identificadores, nunca conteúdo dos autos. Entrega ao menos uma vez; quem recebe é idempotente.

### 7.4 Debate e decisão humana

```json
{
  "debate_id": "deb_…",
  "processo_id": "…",
  "versao_processo": "hash-da-versao-dos-autos",
  "status": "aguardando_revisao",
  "orcamento": { "max_tokens": 200000, "max_centavos": 2500, "rodadas": 3 },
  "argumentos": [{
    "id": "arg_01",
    "papel": "defesa",
    "provedor": "provedor_A",
    "tese": "…",
    "refs_autos": [{ "documento_versao_id": "…", "pagina": 14, "inicio": 120, "fim": 410 }],
    "refs_juridicas": [{ "fonte_id": "…", "versao": "…", "estado": "nao_confirmada" }]
  }],
  "objecoes": [{ "alvo": "arg_01", "papel": "critico", "provedor": "provedor_B", "falha": "…" }]
}
```

- Sem identificador de empresa no payload: vem da sessão autenticada. O campo `estado` da citação é escrito só pelo validador.
- **`decisao_humana`:** `{ advogado_oab, teses_descartadas[], instrucao, alcada_max_centavos, politica_alcada_versao, evento_mfa_id, timestamp, hash_trilha, hash_versao_aprovada }`.
- Todos os contratos são versionados; mudança incompatível exige nova versão e migração.

## 8. Modelo de dados

### 8.1 Regras

- Toda tabela privada tem `empresa_id`, RLS ligada e testada, `criado_em`, `criado_por` e versão da linha para recusar gravação sobre dado antigo.
- Valores em centavos inteiros; datas em UTC, com fuso do tribunal guardado à parte; apagar é evento, com retenção de §24.3.
- Dado de **simulação** e de **treinamento** fica em esquemas separados (`simulacao`, `treinamento`), sem chave estrangeira para tabela gravável do esquema real. Sessão sobre caso real guarda só referência de leitura.

### 8.2 Entidades

| Motor | Entidades principais | Observações |
|---|---|---|
| M17 | `empresa`, `usuario`, `vinculo`, `papel`, `politica_acesso`, `equipe_do_caso`, `barreira_etica`, `credencial_ia`, `mapa_pseudonimos`, `instalacao`, `copia_seguranca`, `pareamento`, `autorizacao_caso` | Segredo só como referência ao cofre |
| M15 | `evento_trilha`, `decisao_humana`, `politica_alcada`, `manifesto`, `consentimento`, `custodia_evento` | Só acréscimo, encadeado por hash |
| M01 | `area`, `pacote_area`, `estado_cobertura`, `tipo_peca`, `tipo_pedido`, `requisito_legal` | Conteúdo assinado, igual para todos |
| M02 | `caso`, `identificador_processual`, `parte`, `representacao`, `fase`, `instancia`, `apenso`, `movimentacao`, `valor_da_causa` | Aceita procedimento sem número CNJ |
| M05 | `arquivo`, `arquivo_versao`, `pagina`, `reserva_cota`, `tarefa_leitura`, `inventario_aceite`, `fato`, `alegacao`, `prova`, `vinculo_prova` | Original imutável |
| M06 | `fonte`, `licenca_fonte`, `norma`, `dispositivo_versao`, `precedente`, `tese`, `indice_vetorial` | Vigência por intervalo de datas |
| M07 | `citacao`, `validacao_citacao` | Estado escrito só pelo validador |
| M04 | `conversa`, `mensagem`, `agente`, `agente_versao`, `execucao`, `chamada_modelo`, `orcamento`, `debate`, `argumento`, `objecao` | Conteúdo cifrado, retenção curta |
| M09 | `analise_angulo`, `ponto_estrategico`, `composicao_pedido`, `pedido`, `forca_calculada`, `precedente_contrario` | Guarda a versão da regra |
| M03 | `rito`, `rito_versao`, `sessao`, `participante`, `evento_sessao`, `achado`, `ata` | Esquema `simulacao` |
| M08 | `decisao_publica`, `classificacao_decisao`, `recorte_estatistico` | Sem nome de parte |
| M10 | `serie_indice`, `valor_indice`, `calculo`, `memoria_calculo` | Decimal exato |
| M11 | `documento`, `documento_versao`, `vinculo_citacao`, `modelo`, `exportacao`, `etiqueta`, `regra_retencao` | Hash canônico por versão |
| M12 | `contrato`, `clausula`, `clausula_padrao`, `risco_clausula`, `obrigacao`, `parecer` | Arquivo fica no M11 |
| M13 | `calendario_forense`, `feriado`, `regra_prazo`, `publicacao`, `prazo`, `conferencia_prazo`, `compromisso` | Sugerido e confirmado são estados distintos |
| M14 | `cliente`, `contrato_honorarios`, `lancamento`, `custa`, `valor_de_cliente`, `tarefa`, `equipe`, `procuracao`, `correspondente`, `pacote_diligencia`, `atendimento`, `alerta_conflito` | Valor de cliente separado da receita |
| M16 | `conexao_externa`, `cliente_mcp`, `consentimento_oauth`, `importacao`, `exportacao_lote` | Desligadas por padrão |
| M14, na Edição Empresarial | `carteira`, `provisao`, `escritorio_externo` | §20 |
| M15, na Edição Empresarial | `alcada_empresa`, `plano_de_acao`, `controle_compliance`, `auditoria_interna` | §20 |
| M03, no Treinamento | `caso_sintetico`, `exercicio`, `tentativa` | Esquema `treinamento` |
| M04, no Treinamento | `rubrica`, `devolutiva` | Esquema `treinamento` |
| M17, no Treinamento | `turma`, `aluno` | Esquema `treinamento` |

### 8.3 Relações centrais

```mermaid
erDiagram
  EMPRESA ||--o{ CASO : possui
  CLIENTE ||--o{ CASO : contrata
  CASO ||--o{ PARTE : tem
  CASO ||--o{ ARQUIVO : reune
  ARQUIVO ||--o{ PAGINA : contem
  PAGINA ||--o{ VINCULO_PROVA : sustenta
  ALEGACAO ||--o{ VINCULO_PROVA : precisa
  CASO ||--o{ ALEGACAO : discute
  CASO ||--o{ PEDIDO : formula
  PEDIDO ||--o{ CITACAO : fundamenta
  CASO ||--o{ DOCUMENTO : produz
  DOCUMENTO ||--o{ DOCUMENTO_VERSAO : evolui
  DOCUMENTO_VERSAO ||--o| DECISAO_HUMANA : recebe
  CASO ||--o{ PRAZO : controla
  CASO ||--o{ EXECUCAO : aciona
  SESSAO }o--|| RITO_VERSAO : segue
  SESSAO ||--o{ ACHADO : gera
```

## 9. Catálogo de APIs

### 9.1 Regras

- HTTP com JSON, prefixo `/v1`, OpenAPI publicada e conferida no CI; nomes em português; paginação por cursor; `Idempotency-Key` em toda criação; `If-Match` em toda alteração de documento.
- Erro em formato único, com código de §7.1, mensagem clara e sem detalhe interno. Recurso de outra empresa e recurso inexistente devolvem a mesma resposta.
- Resposta autenticada sai com `Cache-Control: no-store, private`. Tarefa demorada devolve identificador e é acompanhada em `/v1/tarefas/{id}`.

### 9.2 Rotas por motor

| Motor | Rotas | Portão |
|---|---|---|
| Plataforma | `GET /saude`, `GET /identidade`, `POST /sessao`, `DELETE /sessao`, `POST /mfa/{etapa}`, `GET /tarefas/{id}`, `POST /tarefas/{id}/cancelar` | G-APP-2 |
| M17 | `GET POST /usuarios`, `PATCH /usuarios/{id}/papel`, `POST /convites`, `GET PUT /casos/{id}/equipe`, `GET POST DELETE /ia/credenciais`, `POST /titular/pedidos`, `POST /casos/{id}/eliminacao`, `GET POST /copias`, `POST /copias/{id}/restaurar`, `POST /conexoes-locais/codigo`, `GET DELETE /conexoes-locais/{id}`, `GET PUT /conexoes-locais/{id}/casos` | G-APP-2; eliminação e cópia no G-LOCAL-1; conexões locais no G-LOCAL-2 |
| M02 | `GET POST /casos`, `GET PATCH /casos/{id}`, `POST /casos/{id}/arquivar`, `POST /casos/{id}/reativar`, `GET /casos/busca`, `GET /casos/{id}/movimentacoes`, `GET POST /casos/{id}/partes` | G-APP-2; partes e movimentações no G-ESC-1 |
| M05 | `POST /casos/{id}/envios`, `POST /envios/{id}/concluir`, `GET /casos/{id}/inventario`, `POST /casos/{id}/inventario/aceite`, `GET /documentos/{versao}/paginas/{n}`, `GET /casos/{id}/busca-autos`, `GET /casos/{id}/provas`, `POST /provas/{id}/conferir`, `GET /casos/{id}/linha-do-tempo`, `GET /provas/{id}/custodia` | G-APP-2; custódia no G-TV |
| M06 | `GET /fontes`, `GET /fontes/{id}/cobertura`, `GET /legislacao/busca`, `GET /precedentes/busca` | G-APP-2 |
| M07 | `POST /minutas/{id}/citacoes/validar`, `GET /minutas/{id}/citacoes` | G-APP-2 |
| M01 | `GET /areas`, `GET /areas/{id}/estado`, `GET /areas/{id}/pedidos` | G-APP-2 |
| M04 | `POST /casos/{id}/conversas`, `POST /conversas/{id}/mensagens`, `GET /conversas/{id}`, `GET /ia/agentes`, `POST /casos/{id}/debates`, `GET /debates/{id}`, `POST /debates/{id}/{acao}`, `GET /ia/custos`, `PUT /ia/orcamentos`, `GET PUT /ia/preferencias` | G-APP-2 |
| M09 | `POST /casos/{id}/angulos`, `GET /casos/{id}/angulos`, `GET POST /casos/{id}/pedidos`, `GET /pedidos/{id}/forca`, `POST /pedidos/{id}/precedentes-contrarios`, `GET /casos/{id}/quadro-estrategico`, `POST /casos/{id}/quadro-estrategico/linhas/{id}/decisao` | G-APP-2; quadro no G-TV |
| M11 | `GET POST /casos/{id}/minutas`, `GET /minutas/{id}/versoes`, `POST /minutas/{id}/versoes`, `GET /minutas/{id}/comparar`, `POST /minutas/{id}/exportar`, `GET POST /modelos`, `GET POST /documentos` | G-APP-2; modelos e documentos no G-ESC-1 |
| M15 | `POST /minutas/{id}/submeter`, `POST /minutas/{id}/aprovar`, `POST /minutas/{id}/devolver`, `GET /aprovacoes`, `GET /auditoria`, `POST /auditoria/exportar`, `GET PUT /alcadas`, `GET POST /consentimentos`, `POST /consentimentos/{id}/retirar` | G-APP-2; consentimentos no PILOTO e no G-ESC-1 |
| M03 | `GET /ritos`, `POST /sessoes`, `GET /sessoes/{id}`, `POST /sessoes/{id}/eventos`, `POST /sessoes/{id}/{acao}`, `GET /sessoes/{id}/achados`, `POST /sessoes/{id}/achados/{id}/decisao`, `GET /sessoes/{id}/ata` | G-APP-2 (rito do piloto); G-TV |
| M13 | `GET /publicacoes`, `POST /publicacoes/{id}/vincular`, `POST /casos/{id}/prazos/sugerir`, `GET POST /casos/{id}/prazos-confirmados`, `GET /agenda`, `GET /calendarios/{tribunal}` | G-ESC-1 |
| M14 | `GET POST /clientes`, `POST /conflitos/verificar`, `GET POST /honorarios`, `GET POST /lancamentos`, `POST /lancamentos/{id}/estornar`, `GET POST /tarefas`, `GET POST /procuracoes`, `GET POST /correspondentes`, `POST /pacotes-diligencia`, `GET POST /atendimentos`, `GET /equipes/carga` | G-ESC-1; financeiro completo no G-ESC-2 |
| M10 | `POST /calculos/{tipo}`, `GET /calculos/{id}/memoria`, `GET /indices/{serie}` | G-ESC-1 |
| M08 | `GET /pedidos/{id}/historico`, `GET /jurimetria/recortes` | G-ESC-2 |
| M12 | `POST /contratos/analisar`, `GET /contratos/{id}/riscos`, `GET POST /clausulas`, `GET /contratos/{id}/obrigacoes`, `POST /pareceres` | G-CONS |
| M16 | `POST /importacoes`, `POST /exportacoes`, `GET POST DELETE /conexoes`, servidor MCP em `/mcp` | G-ESC-1; MCP no G-NUVEM |
| Portal | `/portal/v1/…`, com identidade, sessão e audiência próprias | G-NUVEM |
| Empresarial | `/v1/empresarial/carteira`, `/provisoes`, `/escritorios`, `/alcadas`, `/indicadores` | G-EMP |
| Treinamento | `/v1/treinamento/turmas`, `/casos`, `/exercicios`, `/tentativas`, `/devolutivas` | G-TREINO |
| Licença | serviço separado: `POST /licenca/confirmar`, `GET /licenca/arquivo`, `GET /areas/situacao`, `GET /licenca/extensao`, `GET /atualizacoes`, `POST /ancora/hashes`, `GET /ancora/{recibo}` | G-LOCAL-1 |

Não existe rota para protocolar, assinar, aprovar sem MFA ou aprovar por agente, em nenhuma fase.

## 10. Programa para PC e programas conectados

### 10.1 Funcionamento

É o primeiro produto. Tudo fica no computador do cliente.

- **O que é:** um programa para Windows, com **um só instalador** e uma só versão. O servidor local, o motor jurídico, o banco e os arquivos rodam na máquina do advogado (§5.5). O uso é pela janela do programa (§32.5), sem exigir navegador nem conhecimento técnico. Os autos entram no cofre do programa, cifrados; não são arquivos soltos no computador.
- **Sozinho (padrão):** tudo na mesma máquina, sem abrir acesso pela rede.
- **Conectado a outro programa, por código e com autorização (G-LOCAL-2):** o programa que guarda os dados chama-se aqui **PC central**, e o que acessa, **PC conectado**. Há dois alcances, à escolha de quem guarda os dados:
  - **casos escolhidos:** um advogado libera ao colega só os casos que quiser, para ver ou para trabalhar, com prazo opcional. O colega continua com os casos dele no próprio programa;
  - **escritório inteiro:** a equipe trabalha num só PC central, com o papel de cada um (§3). Quem já tinha casos no próprio programa pode passá-los para o central por exportação e importação conferidas, ou mantê-los separados.
- **Sem cópia entre programas:** o caso compartilhado **continua só na máquina de quem o guarda**; o outro trabalha nele pela rede. Não há sincronização nem duas versões do mesmo caso.
- **Cada pessoa com a própria conta:** o central confere, sem internet, a credencial da máquina e a sessão de quem se conecta. A autoria é sempre de quem fez.
- **Autorização e sigilo:** casos escolhidos são liberados pelo `advogado` responsável; o escritório inteiro, pelo `admin_empresa`; os dois com MFA novo e com a lista exata do que será alcançado na tela. Caso em segredo de justiça, inquérito sigiloso ou caso com criança, adolescente ou vítima protegida **nunca entra pelo alcance geral**: exige a liberação do responsável, caso a caso. **Entre escritórios diferentes a conexão fica desligada até a checagem de conflito da RQ-31 estar entregue**; depois disso, só existe o alcance de casos escolhidos, com essa checagem obrigatória e **todas as regras de entrega a pessoa de fora de §24.1**: documento por documento, conferência antes, contrato e registro no ROPA, procuração ou substabelecimento em segredo de justiça, e endereço, contato e rotina de vítima protegida nunca. Exportar ou baixar é permissão à parte, desligada por padrão. Fora dos casos liberados, busca, contagem, nomes e avisos não revelam nada. Retirar a autorização vale na hora e fica na trilha dos dois lados, sem dado de caso no lado de quem perdeu o acesso.
- **IA em caso compartilhado:** usa a chave da empresa (RQ-48) ou o modelo local de quem guarda o caso, e só se ele autorizar, nunca a conta pessoal dele (RQ-53); a chave nunca passa para o outro programa.
- **PC central:** guarda processos, clientes, prazos, modelos, trilha e a chave de IA; faz o OCR, a busca e as chamadas à IA. Roda como serviço do Windows, mesmo sem ninguém com a sessão aberta (no modo de senha de abertura, depois que ela é digitada). Precisa estar ligado para os outros trabalharem nos casos dele: o programa avisa, oferece desligar a suspensão automática e recomenda uma máquina que fique ligada.
- **PC conectado:** dos casos de outro programa, não guarda autos, minutas nem chave de IA (só o temporário cifrado do texto ainda não salvo, descrito abaixo), e nunca fala direto com o banco dele.
- **Conectar (pareamento):** o central gera um código de uso único e validade curta, que leva também a impressão digital do certificado dele. O outro programa confere essa identidade **antes** de responder e prova que conhece o código sem enviá-lo aberto, ligado à chave pública da própria máquina. Na tela de quem autoriza aparecem nome da pessoa, do computador e um número de conferência igual nas duas telas; só com os dois números iguais a pessoa aprova. Pedido concorrente com o mesmo código cancela os dois. Cada máquina recebe credencial própria, guardada no cofre do Windows. Central falso é recusado.
- **Trabalho ao mesmo tempo:** gravação sobre versão antiga nunca apaga o trabalho do outro: quem salva depois vê a diferença e decide. A aprovação continua presa ao hash da versão (§23).
- **Central desligado ou rede caída:** a tela diz "PC central fora do ar", guarda o texto que está sendo escrito e salva quando a ligação volta, mesmo que seja preciso entrar de novo. Com a ligação ativa, o rascunho é salvo no central a cada poucos segundos. Sem ela, só o trecho ainda não salvo vai para um arquivo temporário cifrado, cuja chave fica **no central** e, no outro computador, só na memória: se o programa cair, ele só é aberto depois que a pessoa entra de novo no central, e é preso à pessoa e ao caso, nunca é mostrado nem salvo por outra que entrar naquele computador e é apagado ao salvar, ao retirar a autorização ou em 7 dias [H]. Se o programa cair enquanto o central está fora do ar, o trecho só volta quando o central voltar; passados os 7 dias, ele se perde, e a tela avisa isso assim que a ligação cai; fechar a janela antes disso avisa que o texto não foi salvo. Sessão vencida esconde o texto da tela até a pessoa entrar de novo. Os casos próprios continuam funcionando. Nenhuma aprovação, exportação ou chamada de IA sobre caso do central é feita sem ele.
- **Quantidade de conexões:** o anunciado é o que foi medido no G-LOCAL-2 (meta de 10 [H]). Passar disso gera aviso, não bloqueio.
- **Máquina mínima e recomendada:** definidas pela LOC-0, por tamanho de processo (§12.6), com e sem modelo local, e conferidas pelo instalador, que avisa antes de instalar. O limite de §12.1 anunciado para o programa é o medido na máquina recomendada; numa máquina mais fraca, demora mais, e a tela mostra a estimativa.
- **IA:** a do cliente, por chave (§15.6), por conta (§15.7; só no uso individual, nunca no modo escritório) ou por modelo na própria máquina, à escolha dele na instalação e depois nas configurações. A IA compartilhada do escritório entra depois (§15.8). Aqui o administrador pode informar outro endereço de provedor (serviço direto ou servidor do próprio escritório; agregador, só o aprovado no G3 e com as travas de §15.7; endereço que não identifique quem processa não conta como segunda origem no debate), sempre com MFA novo, aceite de LGPD (para endereço remoto **fora da lista do G3**, declaração sozinha não basta: o escritório anexa o contrato ou os termos do serviço; `advogado` ou `revisor` confere e registra, item a item, não treinar com os dados, retenção, região, transferência internacional e responsável; faltando ou vencendo qualquer item, o endereço não recebe dado de caso. Mesmo conferido, só recebe o nível 4 da matriz de §24.1, nunca os níveis 1 a 3. A tela diz que a DZ23 não avaliou o serviço, e tudo vai para o manifesto e o ROPA) e registro na trilha, e com regra de egresso própria: destino remoto só com TLS válido; HTTP só para modelo na própria máquina; redirecionamento recusado; endereço IP final conferido e fixado no momento da conexão (contra troca de DNS); faixas internas e de metadados de nuvem bloqueadas, exceto um endereço da rede local que o administrador cadastre de forma expressa, com MFA novo e com o certificado daquele servidor conferido e fixado no cadastro (certificado próprio é aceito assim; sem TLS, não); endereço de metadados é sempre recusado, mesmo cadastrado. Servidor de IA em outra máquina da rede só recebe o **nível 4**, porque o programa não tem como provar que ele não repassa nada para fora; os níveis 1 a 3 ficam com o modelo na própria máquina do sistema. O modelo que roda na própria máquina escuta só nela, nunca na rede: no modo escritório, os outros computadores usam o modelo **por meio do sistema**, com entrada, permissões e trilha, e nunca falam direto com ele. Debate e análise por ângulos exigem modelos de **duas origens distintas** (desenvolvedores diferentes), que podem ser dois modelos locais; com um só, ficam indisponíveis, com o motivo na tela. A IA compartilhada do escritório, se contratada, é chamada pela internet como qualquer provedor.
- **Rede e entrada:** o acesso é só pela **rede do escritório**. O central atende numa única porta de serviço (TCP), só na interface e no perfil de rede escolhidos (rede pública do Windows é recusada), com TLS e certificado próprio da instalação, conferido em cada PC no pareamento, e exige a credencial do PC **e** a sessão da pessoa. O banco e o modelo local nunca escutam na rede. **Achar o central quando ele muda de endereço:** anúncio local (mDNS, UDP 5353) só na interface e no perfil escolhidos, sem nome do escritório nem dado de caso; é uma segunda porta, opcional, que pode ser desligada. Sem ela, a pessoa digita o endereço. Nos dois casos, o certificado conferido no pareamento decide se é o central certo. Sessão com proteção contra requisição forjada; limite de tentativas e bloqueio temporário na entrada; registro das falhas. Entrada e MFA funcionam na própria instalação, sem depender de provedor externo: o MFA básico é o código do aplicativo autenticador, e chave de acesso (passkey) só é oferecida onde funcionar de verdade. A instalação gera uma **chave de recuperação de acesso** do administrador, diferente da chave do backup. O instalador cria a regra do firewall do Windows só para rede privada e só quando a conexão é ligada, e a tela de diagnóstico diz se firewall ou antivírus está bloqueando. O administrador só **libera** um colega a cadastrar MFA novo: quem cadastra é o próprio colega, com a senha dele, e o administrador não vê nem define senha ou segredo. Senha esquecida: o colega pede na própria tela, e só aquela sessão, por até 15 minutos [H], pode definir a senha nova depois que o administrador aprova, com MFA novo e conferindo o número mostrado nas duas telas. O colega ainda precisa do próprio segundo fator, então o administrador não consegue entrar no lugar dele; se perdeu os dois, usa um código de reserva. O administrador único usa a chave de recuperação de acesso. O colega e os outros administradores são avisados, e a aprovação de peças por aquele cadastro fica suspensa por 24 horas [H], salvo se ele usar um dos códigos de reserva dele (dez, de uso único, gerados no cadastro do MFA, guardados por ele e trocáveis a qualquer hora); os avisos aparecem dentro do programa; quem é o único administrador e perdeu o MFA usa a chave de recuperação de acesso; perdidas as duas, a restauração numa máquina limpa com a chave da cópia permite cadastrar novo acesso, com registro permanente na trilha. O cliente guarda essas **duas** chaves; a chave do cofre nunca sai da máquina nem é mostrada. A DZ23 não tem nenhuma delas. **Acesso de fora do escritório** fica desligado: o programa não abre porta na internet e orienta a não abrir; quem precisa trabalhar a distância espera a Nuvem.
- **Limite da prova [R]:** quem administra a máquina pode alterar o que está nela. Por isso a trilha local **não tem** a garantia de §23 contra o administrador (chave em serviço externo, armazenamento que não permite apagar e âncora externa). O produto diz isso com clareza e oferece, como opção, uma âncora externa só de hashes, sem conteúdo, que permite detectar alteração posterior do que já foi ancorado. O manifesto sempre declara a origem: "trilha local, sem âncora externa" ou "trilha local, com âncora externa de hashes". **Como funciona a âncora (LOC-4):** uma vez por dia, e a cada aprovação, o programa manda só o hash do topo da trilha a um **serviço de carimbo do tempo escolhido pelo escritório** (padrão aberto RFC 3161), nunca a servidor do projeto. O recibo assinado é guardado e conferido sem internet. Desligada, sem internet ou fora do ar, nada para.
- **MCP e fontes jurídicas:** o MCP fica desligado na Edição Local, e ligá-lo exigiria requisito e portão novos; legislação e jurisprudência são atualizadas pela internet em pacotes **assinados**, com chave que pode ser revogada e recusa de pacote adulterado ou mais antigo, e a tela mostra a data-base. **Relógio:** serve só para calcular a idade dessa base, nunca para limitar o uso. A idade é a **maior** de duas contas: da data assinada do pacote até o relógio da máquina, e os dias de uso desde que o pacote foi instalado (§4.3); assim, relógio parado não mantém a base nova (teste negativo); relógio anterior à data do pacote mostra "confira a data do computador" e trata a base como vencida até ser corrigido. Base com mais de 7 dias [H] gera aviso; com mais de 30 dias [H], nenhuma citação recebe `CONFIRMADA`: aparece `INDISPONÍVEL`, com a data-base, e o advogado pode conferir e liberar à mão pela regra de §14.3. **Publicações:** ao religar a máquina, o sistema busca o período perdido; intervalo que a fonte não devolver aparece como "período sem captura: confira no diário oficial" até alguém confirmar.
- **O que o cliente precisa saber antes de escolher [R]:** os trechos enviados à IA saem da máquina para o provedor que ele contratou, a não ser que o modelo rode localmente; a IA do provedor é paga à parte, por ele; os outros PCs só trabalham com o central ligado; áudio e vídeo ainda não são analisados (RQ-77), e imagem solta, como foto de conversa ou nota fiscal, entra como documento com leitura de texto; não há celular nem acesso de fora do escritório, portal do cliente nem avisos por push; publicações e prazos só são capturados com a máquina ligada; a trilha local **não tem** a garantia de prova da Nuvem contra quem administra a máquina, e a âncora externa, quando ativa, só permite detectar alteração feita depois da ancoragem, sem impedir alteração anterior nem exclusão; **o backup é responsabilidade dele**. A tela de instalação e a página do projeto dizem isso.
- **Contas e instalações:** §4.3.
- **Atualização:** o PC central atualiza primeiro e entrega a versão aos conectados; o cliente escolhe a hora, e nada é instalado com texto aberto: o central atende à versão anterior dos conectados até cada um salvar e trocar, e a mudança do banco só acrescenta, de modo que a versão anterior continua gravando e aprovando durante a troca. Pacotes assinados, conferidos antes de instalar, com cópia de segurança cifrada antes e volta automática à versão anterior se falhar, só para versão assinada, não revogada e com a cópia já conferida. Instalar versão mais antiga que a atual é recusado fora dessa volta automática, e a chave de assinatura pode ser revogada.
- **Segurança:** os controles de §22 e a aprovação com MFA e hash de §23, com o limite da prova descrito acima; banco, arquivos e índices cifrados em repouso com chave no cofre do sistema operacional. **Máquina desligada e roubada:** o cofre sozinho não basta, porque pode ser lido no disco por quem tem a máquina. Por isso a instalação oferece dois modos, e um deles é obrigatório: (a) **cifra de disco do Windows ligada, com TPM** (recomendado; o instalador confere e ajuda a ligar), em que o serviço sobe sozinho; ou (b) **senha de abertura**, em que a chave só existe na memória depois que o administrador a digita a cada vez que o computador liga; nesse modo, a instalação desliga a hibernação e o despejo de falha, liga a cifra do arquivo de paginação do próprio Windows (`fsutil behavior set encryptpagingfile 1`, a confirmar na LOC-1) e manda apagá-lo ao desligar, e avisa que queda de energia deixa um risco menor, que só o modo (a) elimina. Nenhum dos dois impede o uso; uma segunda via dessa chave fica na máquina, embrulhada pela chave de recuperação da cópia, para que reparo do Windows ou troca da conta do serviço não tranque os dados para sempre (teste na LOC-6); pastas do programa sem acesso para usuário comum do Windows; serviços com conta própria e permissão mínima; nenhuma telemetria de conteúdo. Suporte remoto só com consentimento e por tempo limitado (§22.1); o relatório de diagnóstico não leva dado de caso, é texto legível, passa por teste negativo com dados pessoais plantados, e o cliente o vê antes de enviar.
- **Componentes distribuídos:** instalar no computador do cliente é **distribuir** software. O G1 é refeito para tudo o que vai no instalador (banco, OCR, leitor de PDF, bibliotecas), com SBOM e avisos de licença; componente sem licença clara não entra, e AGPL ou GPL segue §5.4. Arquivos usam o disco cifrado do próprio programa, não o MinIO.
- **Desinstalar** nunca apaga os dados sem confirmação própria, com oferta de cópia antes.
- **Backup:** automático, a cada 4 horas com a máquina ligada, que é também o **máximo** configurável (o cliente pode encurtar, não alongar), ao fechar a janela, se houve mudança desde a última, e ao encerrar pelo menu (no desligamento do Windows não há tempo garantido), para um destino fora do PC central escolhido na instalação (disco externo, outra máquina ou pasta sincronizada do cliente). A cópia é consistente entre banco e arquivos e cifrada com uma **chave de recuperação própria**, diferente da que fica no cofre do sistema, gerada na instalação e guardada pelo escritório fora da máquina. A instalação só termina depois que a pessoa **prova que guardou** a chave, digitando parte dela. Ela pode ser trocada a qualquer momento, por exemplo quando quem a guardava sai do escritório, com a segunda via da chave local embrulhada de novo, cópia nova cifrada pela chave nova e rotina guiada para apagar as antigas, que a pessoa que saiu ainda conseguiria abrir se tivesse acesso a elas; no uso por escritório inteiro, o programa recomenda um segundo administrador com guarda própria. As cópias são incrementais, conferidas por leitura da cadeia inteira depois de gravadas, com aviso quando a pasta sincronizada deixa arquivo só na nuvem ou em conflito, e ficam **várias versões** (diárias, semanais e mensais [H]); o programa recomenda uma delas em mídia desligada da máquina, porque vírus que sequestra arquivos também alcança disco conectado e pasta sincronizada. Queda de energia durante a gravação não estraga o banco nem a última cópia boa. A tela explica que, sem a chave, a cópia não abre em outra máquina e que a DZ23 não a tem. Teste de restauração guiado e aviso fixo na tela quando a última cópia boa tiver mais de 8 horas de uso da máquina, falhar ou não houver destino em outro disco ou máquina: nesse caso o texto é "se este computador quebrar, você perde os processos". O programa continua funcionando, mas o aviso não some até haver destino externo.
- **G-LOCAL-1 e G-LOCAL-2 fecham** quando todas as linhas MUST de cada um estão `CI_VERIFIED` ou `PASS`, com revisão do portão (§32.4), ROPA da Edição Local atualizado e restauração testada em máquina limpa. O RIPD é aprovado antes de o PILOTO fechar e, portanto, antes de qualquer dado real, e é atualizado no G-LOCAL-2. O **G-LOCAL-1** fecha com os testes negativos automáticos de RQ-50 a RQ-52 e RQ-86. O pentest da aplicação instalada (entrada, administração, chave de IA e saída para a internet), do instalador, da licença e da atualização é um só e fecha no **G-APP-3**. O **G-LOCAL-2** inclui pentest da rede: pareamento, central falso, PC retirado, escuta de tráfego e acesso direto ao banco. Resultados: `PROGRAMA_PC_10_DE_10` com o G-APP-3 e `EDICAO_LOCAL_10_DE_10` com o G-LOCAL-2.

### 10.2 O que muda entre PC e Nuvem

| Regra | Na Nuvem | No programa para PC |
|---|---|---|
| Chaves (§22.1, §24.3) | KMS | Cofre do Windows, na conta do serviço; chave de recuperação com o cliente |
| Trilha (§23) | KMS, armazenamento que não permite apagar e âncora externa | Trilha encadeada e assinada na máquina, com o limite da prova de §10.1 e âncora externa de hashes opcional, oferecida na instalação |
| Arquivos (§12) | S3 | Disco cifrado do PC central |
| Entrada (§11.13) | OIDC com MFA | Entrada e MFA da própria instalação |
| Isolamento (RQ-01) | Entre empresas | Uma empresa por instalação; as mesmas travas de banco continuam, por papel e por caso |
| Fila e cotas (§12.5) | Entre empresas | Entre processos do mesmo escritório |
| Disponibilidade (§35.2) | De quem hospeda o servidor | Depende da máquina e da rede de quem usa |

## 11. Integrações e MCP

O motor M16 é a única porta de entrada e saída com sistemas de fora. O MCP fica desligado no programa para PC e é entregue no G-NUVEM.

### 11.1 Objetivo e princípios

O MCP próprio permite que uma IA autorizada pelo usuário (assistentes de mercado, agentes internos ou do cliente) **consulte o caso e trabalhe em rascunho** com o mesmo nível de segurança da aplicação web. Princípios [R]:
- **Mesmos serviços de domínio da API:** o servidor MCP não acessa o banco por conta própria nem tem atalhos; toda chamada passa pelas mesmas regras de autorização, RLS, auditoria, cotas e validações da API (§5).
- **Empresa só da identidade:** o token é preso a **uma** empresa, escolhida pelo usuário na tela de consentimento; nada nos argumentos, no conteúdo dos autos ou na saída de modelo muda a empresa.
- **A IA nunca decide:** pode ler, propor e pedir; aprovar, exportar peça aprovada, liberar citação e aceitar inventário são sempre do humano autenticado na aplicação (§23).
- **Menor privilégio:** permissão efetiva = escopos do token ∩ papel do usuário ∩ política da empresa ∩ **acesso ao caso** definido na aplicação (equipe do caso, segredo de justiça, barreiras éticas). O MCP nunca enxerga caso que o usuário não veria na aplicação.
- **Tudo auditado e revogável** a qualquer momento, por usuário, empresa ou globalmente.

### 11.2 Arquitetura e protocolo

- **Transporte:** MCP sobre HTTP com streaming (Streamable HTTP), só HTTPS, versão do protocolo fixada e anunciada; stdio só para uso local de desenvolvimento, sem dados de cliente.
- **Autorização:** OAuth 2.1 com PKCE obrigatório. O servidor MCP é **servidor de recurso**: publica os metadados do recurso protegido (RFC 9728) e aponta para o servidor de autorização do produto (o OIDC da Nuvem). Tokens com audiência presa ao servidor MCP (indicador de recurso, RFC 8707) e validados a cada chamada (emissor, audiência, expiração, escopo, revogação).
- **Separação de tokens:** a API principal recusa tokens emitidos para o MCP e o MCP recusa tokens da API ou de outros serviços; um token MCP vazado não alcança nenhum endpoint fora do catálogo do §11.4. Tokens presos ao remetente (DPoP) ficam como **[H]** a avaliar no G-NUVEM.
- **Sem repasse de token:** o servidor MCP nunca aceita token emitido para outro serviço nem repassa o token do usuário a terceiros; chamadas internas usam credencial de serviço própria com o contexto da empresa já resolvido.
- **Tokens:** acesso de curta duração [H: 15 min], renovação rotativa com detecção de reuso, vínculo ao cliente OAuth; revogação efetiva em até 60 s.
- **Registro de clientes:** só clientes em lista permitida pela empresa (ou registro dinâmico restrito ao que o admin aprovar). A aprovação é pelo `client_id`, pelas **URIs de retorno exatas** e pelo dono verificado, **nunca pelo nome exibido**; todo registro e aprovação vai para a trilha; há limite de registros por empresa. Qualquer divergência de URI ou de metadados no momento da autorização recusa o fluxo.
- **Contrato versionado:** catálogo de ferramentas, esquemas de entrada e saída e descrições ficam versionados junto com os contratos de §7.4; mudança incompatível = versão nova com período de convivência e aviso.

### 11.3 Escopos

| Escopo | Libera | Papéis que podem conceder |
|---|---|---|
| `casos:ler` | Lista e ficha de casos | advogado, revisor, analista, auditor |
| `autos:ler` | Busca nos autos, texto por página com referência | advogado, revisor, analista |
| `provas:ler` | Matriz alegação × prova, linha do tempo | advogado, revisor, analista |
| `fontes:ler` | Legislação com vigência, precedentes, estado de citações | advogado, revisor, analista |
| `minutas:ler` | Conteúdo e versões de minutas | advogado, revisor |
| `citacoes:validar` | Pedir validação ao validador determinístico | advogado, revisor |
| `rascunho:escrever` | Criar ou sugerir versão de rascunho, notas, propostas de vínculo de prova | advogado |
| `debate:iniciar` | Iniciar debate dentro do orçamento | advogado (analista nunca, §3) |
| `aprovacao:solicitar` | Colocar uma versão na fila de aprovação | advogado |
| `auditoria:ler` | Trilha de auditoria | auditor, admin_empresa |
| `custos:ler` | Custo por caso e usuário; caso a que a pessoa não tem acesso entra só no total da empresa, sem identificador (o mesmo vale para `trilha_de_auditoria`; teste negativo) | admin_empresa |

Não existem escopos para aprovar, exportar, liberar citação, aceitar inventário, administrar usuários, apagar dados ou escolher empresa.

### 11.4 Catálogo de ferramentas

**Leitura** (sem efeito colateral):

| Ferramenta | Escopo | Retorna |
|---|---|---|
| `listar_casos` | casos:ler | Casos com status, prazo e progresso, paginados |
| `obter_caso` | casos:ler | Ficha (número CNJ, partes, pedidos, valores, datas) e completude dos autos (§12.3); até RQ-29, só o **modo minimizado** da trava de dados (§11.12) |
| `buscar_nos_autos` | autos:ler | Trechos com documento, versão, página e posição (busca híbrida) |
| `obter_pagina` | autos:ler | Texto da página e confiança do OCR, com referência; nunca o binário inteiro dos autos |
| `matriz_de_provas` | provas:ler | Alegação × prova × estado × justificativa |
| `linha_do_tempo` | provas:ler | Eventos com referência à página |
| `buscar_legislacao` | fontes:ler | Dispositivo na redação vigente na data informada, com fonte e versão |
| `buscar_precedentes` | fontes:ler | Precedentes com metadados de modulação e cobertura declarada |
| `estado_das_citacoes` | fontes:ler | Estado de cada citação de uma minuta (escrito só pelo validador) |
| `obter_minuta` | minutas:ler | Versão, estado (rascunho, em revisão, aprovado, exportado) e hash |
| `trilha_de_auditoria` | auditoria:ler | Eventos filtráveis, somente leitura |
| `custo_do_caso` | custos:ler | Custo por caso, usuário e provedor |

**Escrita controlada** (sempre com chave de idempotência; **nunca altera versão em revisão, na fila ou aprovada, nunca invalida aprovação e nunca cancela pedido de aprovação**; toda escrita sobre minuta indica a versão-base e falha se ela mudou):

| Ferramenta | Escopo | Efeito | Trava |
|---|---|---|---|
| `validar_citacoes` | citacoes:validar | Dispara o validador determinístico | O resultado é do validador, não da IA |
| `criar_rascunho` / `sugerir_edicao` | rascunho:escrever | Cria uma **nova versão de rascunho separada**, a partir de uma versão-base | A versão em revisão ou aprovada continua intacta; só um humano na aplicação decide adotar o rascunho, e é essa adoção humana que pode invalidar uma aprovação (§23) |
| `adicionar_nota` | rascunho:escrever | Nota interna no caso | Marcada como gerada por IA via MCP; não depende de versão (idempotência pela chave) |
| `propor_vinculo_de_prova` | rascunho:escrever | Proposta de vínculo na matriz | Fica pendente até revisão humana |
| `iniciar_debate` | debate:iniciar | Debate com orçamento | Bloqueado com autos incompletos (§13.1); acima do limite do admin exige confirmação humana na aplicação, presa à chamada exata (caso, versão, custo estimado, cliente OAuth, chave de idempotência), de uso único e com validade curta |
| `solicitar_aprovacao` | aprovacao:solicitar | Coloca a versão na fila | Bloqueado com autos incompletos (§13.1); limite de pedidos pendentes por caso, usuário e empresa; só um humano aprova, com MFA (§23); a fila mostra que o pedido veio de IA via MCP e o hash exato da versão; a aprovação vale só para esse hash |

**Proibido via MCP** [R]: aprovar, devolver em nome do revisor, exportar peça aprovada, liberar citação NÃO CONFIRMADA ou INDISPONÍVEL, aceitar inventário com falhas, protocolar, assinar, alterar papéis, usuários, cotas ou política de provedores, apagar dados, trocar de empresa.

**Recursos MCP:** só páginas (nunca o documento inteiro nem binário), com identificadores opacos, os mesmos limites de tamanho e as mesmas regras de `obter_pagina`; a listagem de recursos é filtrada por empresa e por acesso ao caso, paginada e sem revelar a existência de itens não autorizados. **Prompts MCP:** só modelos fixos e versionados publicados pela DZ23 (ex.: "resumir caso com referências"), sem instruções vindas de dados de cliente.

### 11.5 Isolamento entre empresas

- Empresa resolvida do token no início da chamada e aplicada na sessão do banco (RLS); qualquer `empresa_id`, `tenant` ou equivalente nos argumentos é **ignorado e registrado** como tentativa.
- Identificadores opacos; recurso de outra empresa e recurso inexistente devolvem **o mesmo erro, no mesmo tempo** (sem enumeração).
- Cache, índice vetorial, busca textual, fila e deduplicação separados por empresa (§22.1); nenhuma resposta traz metadado de outra empresa.
- Usuário com acesso a várias empresas precisa de um consentimento e um token por empresa.
- **Áreas do Direito (§17.3):** o MCP só expõe casos de áreas com estado *liberada* para a empresa. Casos de área *não aprovada*, em *avaliação controlada* ou que perdeu a liberação ficam invisíveis para todas as ferramentas do MCP (leitura, busca, minuta e escrita), com o mesmo erro de recurso inexistente; teste negativo obrigatório em RQ-26. O modo manual, sem IA, para casos de área que perdeu a liberação vale **só no programa e na aplicação web** (§17.3), nunca no MCP.

### 11.6 Injeção de instruções e conteúdo não confiável

- Conteúdo de autos, documentos e fontes volta **marcado como dado não confiável** e separado dos campos de controle; o servidor nunca executa ação por causa de texto encontrado nesse conteúdo.
- Descrições de ferramentas fixas, revisadas e versionadas; mudança de descrição passa por revisão de segurança (contra envenenamento de ferramenta).
- Limites de tamanho por resposta e paginação obrigatória; nenhuma ferramenta devolve os autos inteiros (§12.6).
- Ferramentas de escrita só agem sobre o caso e a versão indicados; não aceitam comandos em linguagem natural para outras ações.

### 11.7 Dados pessoais e LGPD

- O cliente MCP pode ser um modelo de terceiro escolhido pelo usuário; os dados que saem pelo MCP **deixam o ambiente do produto**. Por isso:
  - **padrão:** respostas com **pseudonimização** (§24.2) e sem dados sensíveis (art. 11) nem de crianças e adolescentes (art. 14);
  - envio de dado identificado (não sensível) só se o admin da empresa ligar, com aceite registrado da política de transferência, versão da política e lista de clientes permitidos;
  - **dados sensíveis (art. 11) e dados de crianças e adolescentes (art. 14) nunca saem pelo MCP, em nenhuma configuração** [R]; se o detector falhar ou ficar em dúvida, a resposta é bloqueada;
  - o RIPD da empresa (§24) cobre o uso do MCP; o titular (P7) é atendido pelo canal do escritório.
- Logs do MCP guardam hash de entrada e saída, nunca o conteúdo integral.

### 11.8 Limites, custos e confiabilidade

- Limites de taxa por token, usuário, cliente e empresa; cotas diárias; orçamento por caso para ferramentas que custam (debate e validação, §35.3).
- Idempotência em toda escrita, com chave isolada por empresa, usuário, cliente e ferramenta; repetição com os mesmos argumentos devolve o mesmo resultado sem nova cobrança; a mesma chave com argumentos diferentes é recusada.
- Tempo máximo por chamada e cancelamento; operações longas devolvem identificador de acompanhamento.
- Erros padronizados (sem permissão, escopo insuficiente, limite atingido, autos incompletos, indisponível) sem vazar detalhe interno.

### 11.9 Auditoria

Toda chamada vai para a trilha append-only assinada (§23): usuário, empresa, cliente OAuth, ferramenta, escopo, versão do contrato, hash da entrada e da saída, resultado, latência e custo. Tentativas negadas e argumentos de empresa ignorados geram evento próprio. O auditor (P6) consulta e exporta; o admin vê o resumo.

### 11.10 Operação

- **Painel do admin (Central MCP):** liga ou desliga o MCP da empresa (desligado por padrão), define clientes permitidos e escopos máximos, vê conexões ativas, último uso e volume, revoga tokens e consentimentos.
- **Usuário:** vê e revoga os próprios clientes conectados.
- **Interruptor de emergência:** global e por empresa, efetivo em até 60 s.
- **Revogação alcança o que está em andamento:** cada tarefa iniciada pelo MCP carrega usuário, empresa, cliente OAuth, família do token, versão do consentimento e uma "época" de revogação. Antes de enfileirar, de começar, de cada chamada a provedor e de publicar o resultado, a autorização é conferida de novo; o interruptor cancela as pendentes e interrompe as que estiverem rodando quando possível; resultado produzido depois da revogação é descartado e registrado, e custo já incorrido fica auditado.
- **Monitoramento:** disponibilidade, latência, taxa de erro, negações por escopo, tentativas entre empresas, picos de custo; alertas para o plantão.
- **Metas [H]:** disponibilidade de 99,5%; p95 de leitura abaixo de 1,5 s, sem contar operações longas.
- **Procedimento de incidente:** token vazado (revogar, girar chaves, revisar trilha, avisar a empresa), cliente comprometido (bloquear cliente, revogar consentimentos), abuso de custo (interruptor e revisão).
- **Compatibilidade:** testado com pelo menos dois clientes MCP de mercado antes do G-NUVEM.

### 11.11 Requisitos e aceite

RQ-11 e RQ-26 a RQ-29, com texto e teste em §28.2. Todos fecham no G-NUVEM.

Testes adicionais: token MCP recusado pela API e token da API recusado pelo MCP; recurso e identificador opaco de outra empresa ou de caso sem acesso em `obter_pagina` e nos recursos (mesmo erro e mesmo tempo); contaminação de cache, vetor, fila e idempotência entre empresas; cliente com URI divergente recusado; confirmação humana reutilizada ou expirada recusada; escrita MCP sobre versão em revisão recusada; token expirado, audiência errada, replay, enumeração por tempo e mensagem, limite de taxa, idempotência de escrita, autos incompletos bloqueando debate e pedido de aprovação, aprovação via MCP impossível.

### 11.12 Etapas dentro do G-NUVEM

| Etapa | Entrega do MCP |
|---|---|
| 1 | Contrato versionado, servidor com OAuth 2.1, metadados do recurso, escopos, `listar_casos` e `obter_caso` em **modo minimizado** (ver trava abaixo), `trilha_de_auditoria` e `custo_do_caso` com pseudônimos, auditoria, limites, painel básico e interruptor; RQ-11, RQ-26 (parte da etapa 1) e RQ-28 |
| 2 | `buscar_nos_autos`, `obter_pagina`, recursos de páginas, completude; RQ-27 com corpus de injeção |
| 3 | Provas, linha do tempo, legislação, precedentes, `validar_citacoes`, `estado_das_citacoes`; RQ-26 (parte da etapa 3) |
| 4 | `iniciar_debate` com orçamento e confirmação; pseudonimização das respostas do MCP pelo mesmo gateway (§24.2); RQ-29; regressão de RQ-27 |
| 5 | `criar_rascunho`, `sugerir_edicao`, `propor_vinculo_de_prova`, `adicionar_nota`, `solicitar_aprovacao`, `obter_minuta`; RQ-26 completo; regressão de RQ-27 |
| 6 | Pentest do MCP, teste com dois clientes de mercado, procedimento de incidente ensaiado; regressão completa de RQ-26 a RQ-29 |

**Portão:** o MCP é construído depois do FECHAMENTO_PILOTO, fecha no **G-NUVEM** e fica desligado no programa para PC.

**Trava de dados:** até RQ-29 aprovado (etapa 4), só podem ser ligadas para uma empresa: `listar_casos` e `obter_caso` em **modo minimizado** (identificador opaco, status, prazo, progresso e completude; sem partes, número CNJ, valores ou datas de fatos), `buscar_legislacao`, e `trilha_de_auditoria` e `custo_do_caso` com as pessoas substituídas por pseudônimos. Todas as demais ferramentas (autos, provas, precedentes, citações, minutas) rodam só em ambiente interno, com dados sintéticos.

### 11.13 Entrada com conta externa, agenda, contatos e arquivos

**Entrada com Google, Microsoft e Apple (RQ-43a, RQ-43b e RQ-43c) [R]:**
- A conta externa é só um meio de **entrar**. A federação é feita pelo provedor de identidade do produto (OIDC com PKCE, `state` e `nonce`, F1), pedindo só os dados de identidade; nenhum token de acesso a serviços do provedor é pedido nem guardado na entrada, e o navegador e os logs nunca recebem token do Google, da Microsoft ou da Apple.
- **Vínculo:** pelo par (emissor, identificador estável da conta), nunca pelo e-mail. O e-mail informado pelo provedor não é tratado como prova de identidade, mesmo quando vem como verificado. E-mail igual ao de um usuário existente nunca vincula sozinho.
- **Vincular ou desvincular** uma conta externa a um usuário existente só dentro de sessão autenticada e com **MFA novo, sem janela** (§23). Usuário sem MFA ativo não vincula nem desvincula: ativa o MFA antes. O `cliente_portal` não vincula conta depois: a conta externa dele é a usada no resgate do convite, e trocar exige novo convite. Um convite cria ou habilita apenas o usuário convidado: ele é resgatado pelo código do convite, não por comparação de e-mail, e por isso funciona com o e-mail de retransmissão da Apple; nunca anexa uma conta externa a outro usuário.
- **Autorização:** entrar com conta externa não cria empresa, papel nem acesso. O acesso continua vindo de convite ou de vínculo existente (§22); empresa e papéis são decididos no servidor.
- **MFA:** o MFA do sistema continua obrigatório para os papéis privilegiados e para o reforço da aprovação (§23). O MFA feito no provedor externo nunca o substitui.
- **Portal do cliente:** a entrada do `cliente_portal` com conta externa é entregue junto com a RQ-32, no G-NUVEM, com audiência e sessão separadas do acesso interno. A mesma conta externa usada como usuário interno e como cliente não funde identidades nem sessões. A RQ-32 ganha o teste negativo do `cliente_portal` federado nas rotas internas, no MCP e nos casos de outros clientes.
- **Sem dependência única:** a entrada por e-mail com MFA continua disponível; se um provedor externo sair do ar ou não estiver ativado, ninguém perde o acesso.
- **Evidência:** a RQ-43a fecha no CI com provedor sintético; a ativação com as contas reais é a RQ-43c, que depende dos registros do dono e não bloqueia portão. A F1 não espera conta externa para ser concluída.

**Regras comuns das conexões (RQ-44 a RQ-47) [R]:**
- **Desligadas por padrão.** Cada conexão só existe para a empresa depois de habilitada pelo `admin_empresa`, com registro na auditoria. Habilitada, cada usuário decide se conecta a própria conta, com a permissão mínima, pedida só quando o recurso é usado.
- A autorização usa PKCE e `state` presos à sessão e à empresa. A credencial pertence ao par (usuário, empresa), é trocada e guardada **no servidor**, cifrada, no cofre de segredos (§22), e nunca vai ao navegador.
- **Desconexão:** ao desconectar, a credencial deixa de ser usada na hora (nenhuma tarefa pendente a usa) e a revogação no provedor e o apagamento se completam em até 60 s. O mesmo vale quando o `admin_empresa` desliga a conexão, quando o usuário perde o vínculo com a empresa ou tem a sessão revogada e quando a empresa é eliminada (§24.3).
- Dado importado herda o isolamento por empresa (RQ-01) e a trilha de auditoria.
- Nada sai do DZ23 para o provedor, a não ser os eventos neutros de agenda de RQ-44.
- A tela nunca afirma "conectado" sem resposta válida do servidor; com a conexão desligada ou sem verificação do provedor, mostra "indisponível".
- As conexões ficam fora do catálogo do MCP (§11.4) até revisão própria.
- **Testes negativos comuns:** conexão não habilitada pelo administrador; credencial de um usuário usada por outro ou por outra empresa; resposta de autorização forjada ou de outra sessão; permissão mais ampla que a pedida; desconexão que não vale na hora.

**LGPD, para a entrada e para as conexões:** termos de uso e regras de verificação de cada provedor conferidos no G3; ROPA e RIPD atualizados antes de dado real, com o papel de cada provedor (controlador ou operador, conforme §24.1), a finalidade, a base legal e a transferência internacional.

**Matriz do frontend:** as linhas FE-36-GOOGLE são divididas por requisito e portão: a de entrada cita a RQ-43a (G-NUVEM) e as de agenda, contatos e arquivos citam RQ-44 a RQ-46, no portão de cada uma. Cada uma só fecha com o backend correspondente.

### 11.14 Prazos e publicações por fonte oficial

Captura só por interface oficial e pública, com termos conferidos no G3. As regras de prazo e publicação estão em §19.3.

### 11.15 Catálogo de integrações [D]

Tudo numa só tela, a **Central de integrações** (RQ-138): o que está ligado, de quem é a conta, o que é lido, o que sai da máquina e o botão de desligar. **Nada vem ligado.**

**IA**

| Integração | Como liga | Quando | Requisito |
|---|---|---|---|
| ChatGPT (Codex) e Claude (Claude Code), pela conta da pessoa | Entrada no programa oficial do provedor, sem o DZ23 ler a credencial (§15.7) | Prova técnica logo depois do G-BASE; uso no G-APP-3, com a autorização registrada | RQ-53 |
| OpenRouter, pela conta da pessoa | Autorização oficial com PKCE | G-APP-3 | RQ-53b |
| OpenAI, Anthropic e Google Gemini, por chave de API | Chave no cofre do Windows | G-APP-2 | RQ-48 |
| Azure, Amazon Bedrock, Mistral, xAI e serviço compatível com o padrão da OpenAI, por chave | O mesmo; cada provedor só entra na lista depois do G3 | G-APP-3 | RQ-48 |
| Ollama e LM Studio, na própria máquina | Endereço local | G-APP-2 | RQ-48 |
| Outras contas de IA (Copilot, Gemini por conta) | Só se o provedor autorizar por escrito (§15.7) | POS_PILOTO | RQ-53b |

**Justiça e direito**

| Integração | Para quê | Quando | Requisito |
|---|---|---|---|
| Diário de Justiça Eletrônico Nacional, interface pública do CNJ (`comunica.pje.jus.br`) | Publicações e intimações por OAB, processo e data | G-ESC-1 | ADV-15a |
| DataJud, interface pública do CNJ | Capa e movimentos do processo | G-ESC-1 | ADV-15a, RQ-105 |
| STF e STJ: súmulas, temas, repercussão geral e informativos | Precedentes com fonte e data | G-APP-2, no recorte do piloto; G-ESC-1 completo | ADV-06, RQ-60 |
| Legislação federal, estadual e municipal | Texto na data do fato | G-APP-2, no recorte do piloto | ADV-05 |
| Tabelas do CNJ (classes, assuntos, tribunais) | Capa, dossiê e validação do número | G-ESC-1 | RQ-57, RQ-105 |
| Banco Central e IBGE: índices e taxas oficiais | Correção e juros | G-ESC-1 | ADV-13a |
| Domicílio Judicial Eletrônico | Só leitura e só com parecer: abrir uma comunicação pode iniciar prazo | POS_PILOTO | ADV-15b |
| PJe, e-SAJ, eproc e outros sistemas de tribunal | Importar os autos baixados pelo advogado e montar o pacote pronto para ele protocolar; **sem senha, sem robô e sem protocolo automático** (§2.3) | G-APP-2 e G-ESC-1 | RQ-02, RQ-57 |

**Escritório**

| Integração | Para quê | Quando | Requisito |
|---|---|---|---|
| Google Drive | Trazer para o caso os arquivos escolhidos | G-APP-3 | RQ-46 |
| OneDrive e SharePoint | O mesmo | G-ESC-1 | RQ-46 |
| Pasta do computador, inclusive as sincronizadas (Drive, OneDrive, Dropbox) | Arrastar e soltar, sem conta nenhuma | G-APP-2 | RQ-16 |
| Word, planilha e apresentação | Abrir e editar no programa; suplemento do Word | G-APP-3 e G-ESC-1 | RQ-133, RQ-81 |
| Google Agenda e Microsoft 365 | Prazos confirmados e compromissos, em aviso neutro | G-ESC-1 | RQ-44 |
| Contatos do Google e da Microsoft | Importar os escolhidos | G-ESC-1 | RQ-45 |
| Gmail e Outlook | Trazer para o caso a mensagem escolhida; nunca ler a caixa inteira | G-ESC-2 | RQ-47 |
| WhatsApp e e-mail ao cliente | Aviso neutro, por interface oficial | G-ESC-2 | RQ-39 |
| Assinatura digital (ICP-Brasil, gov.br e serviços do mercado) | Enviar para assinar e conferir assinatura de arquivo recebido | G-ESC-2 | RQ-42 |
| Cobrança do escritório (Pix e boleto) | Honorários, na conta do próprio escritório | G-ESC-2 | RQ-37 |
| Ferramentas de fora por MCP | Só as aprovadas pelo administrador, uma a uma | G-NUVEM | RQ-11 |

**Regras de todas [R]**

- Menor permissão possível. No Google Drive, só a permissão restrita aos arquivos escolhidos (`drive.file`), que o Google classifica como não sensível; a escolha acontece na página do Google e o programa recebe só os arquivos marcados.
- O que vem de fora é **dado não confiável** (§11.6) e passa pelo envio e pelos controles de §12. Ferramenta de escrita que a base traz (apagar, mover, enviar) fica desligada.
- Credencial no cofre do Windows, presa à pessoa e ao escritório; nunca na tela, no registro, no repositório ou no pacote.
- Texto de caso não vai para integração nenhuma, salvo IA autorizada, pelas travas de §24.
- Integração fora do ar não para o programa: a tela diz qual falhou, desde quando e o que fazer à mão.
- Cada integração nova entra com termos conferidos (G3), ficha no ROPA, teste com serviço simulado e um jeito de fazer o mesmo sem ela.

# Parte III — Inteligência jurídica

## 12. Autos grandes e arquivos

Motor M05. O caso típico **não** tem 150 páginas: o sistema suporta autos de milhares de páginas, com vários arquivos e digitalizações pesadas [R].

### 12.1 Limites iniciais, ajustáveis por empresa [H]

| Item | Limite inicial |
|---|---|
| Arquivo único | 2 GB |
| Total por processo | 20 GB |
| Páginas por processo | 20.000 |
| Arquivos por processo | 500 |
| Formatos no piloto | PDF digital e digitalizado, inclusive com senha informada pelo advogado (usada só na memória do serviço, durante a leitura, nunca gravada nem registrada em log; dela sai uma cópia legível, cifrada como o resto, que serve para reprocessar; se a leitura cair antes disso, o programa pede a senha de novo), PDF/A, TIFF, JPEG, PNG, ZIP de autos (áudio e vídeo pela RQ-77) |

O **limite anunciado** é o envelope efetivamente validado no teste de capacidade RQ-17 (§12.6) e funciona como **teto técnico global**: cada empresa pode configurar limites iguais ou menores, nunca maiores, salvo nova validação. Se o teste não atingir esses números, o limite anunciado é reduzido ao que foi testado.

### 12.2 Upload

**No programa para PC**, o envio é uma cópia para a pasta de dados cifrada: gravação única, hash calculado pelo serviço local, conta do Windows do usuário sem permissão de alterar o original e tarefa retomável. URL assinada, partes (multipart), versão de objeto e *object lock*, abaixo, valem **só** para a Nuvem; hash, progresso, pausa, estimativa e deduplicação valem para os dois.

- Envio **direto ao armazenamento de objetos** por URL assinada e temporária, em **partes retomáveis** (multipart): queda de conexão não perde o que já subiu.
- **Sem troca depois da validação:** a URL assinada de envio é de uso único e curta duração, revogada ao concluir o upload; o bucket tem versionamento de objetos, e o worker grava o `version_id` validado e processa **só essa versão** (qualquer versão posterior do mesmo objeto é ignorada e registrada como tentativa de troca); o original validado é copiado para área imutável (object lock) antes do processamento.
- Integridade por parte e SHA-256 do arquivo inteiro **calculado pelo servidor** (worker de ingestão), lendo em streaming o objeto já armazenado. O hash informado pelo navegador serve só para conferir o envio; nunca é usado para deduplicação, cadeia de custódia ou trilha. Divergência entre os dois rejeita o arquivo.
- Barra de progresso real, pausa e retomada, envio em segundo plano e aviso ao terminar.
- **Estimativa antes de processar:** ao concluir o upload, o sistema mostra páginas, tempo e custo previstos; acima do limite da empresa, pede confirmação do admin.
- **Deduplicação restrita à empresa** [R]: chave = HMAC do SHA-256 com chave própria da empresa; não existe índice global de hashes; nenhuma resposta revela se outra empresa, ou outro caso a que a pessoa não tem acesso, tem o mesmo arquivo. Upload repetido no mesmo processo é idempotente (não reprocessa nem cobra). O mesmo arquivo num novo processo da mesma empresa reaproveita só a extração neutra (texto e OCR por página); indexação, vínculos, Grafo e cobrança são refeitos. Teste negativo obrigatório: tentar inferir a existência de arquivo de outra empresa por tempo de resposta, custo ou mensagem.

### 12.3 Inventário e completude

- **Inventário por arquivo** com estados `aceito`, `enumerado`, `falhou`, `ilegível`. Arquivo com zero páginas conta como `falhou`.
- **Inventário por página** com estados `pendente`, `processando`, `pronta`, `falhou`, `ilegível` (OCR abaixo do limiar) e `retirada por sigilo` (nível 1 de §24.1, não enviada à IA).
- Enquanto houver arquivo ou página pendente, em processamento, com falha ou `retirada por sigilo` sem aceite, toda busca, ficha e minuta mostra o aviso **"Autos incompletos"** com os dois contadores definidos abaixo, e a busca informa o escopo pesquisado.
- **Página contabilizada** = `pronta`, ou `falhou`/`ilegível`/`retirada por sigilo` **coberta por aceite de inventário** (abaixo). Para página retirada por sigilo, o aceite só é possível depois que o advogado leu a página e preencheu à mão a matriz dos pontos dela. Página `pendente` ou `processando` nunca conta; arquivo ou página parada além do prazo da fila [H], ou com o executor caído, é tentada de novo e depois vira `falhou`, para que o aceite seja possível (teste com queda no meio); `falhou` ou `ilegível` sem aceite também não.
- **Arquivo contabilizado** = `enumerado` **e** com todas as suas páginas contabilizadas; ou `falhou`/`ilegível` coberto por aceite de inventário. Arquivo `aceito` (ainda não enumerado) nunca conta; arquivo com zero páginas fica `falhou` e só conta com aceite.
- **Dois contadores separados, nunca misturados:** `arquivos: A de B contabilizados` e `páginas: X de Y contabilizadas`, onde Y = páginas conhecidas nos arquivos enumerados. Enquanto houver arquivo não enumerado, a completude de páginas é **indeterminada** e o aviso diz "Autos incompletos: N arquivos ainda não lidos". **Liberação só quando A = B, X = Y e há pelo menos uma página `pronta`.** Autos em que tudo falhou nunca liberam ato que use IA. O aceite de inventário de arquivo falho registra que o conteúdo dele é desconhecido; nenhuma unidade de arquivo é contada como página.
- **Bloqueado até 100% dos arquivos e páginas estarem contabilizados:** fechamento do Grafo, ângulos, debate, simulação e sessão do Tribunal Virtual, minuta final, aprovação e exportação. Esta é a lista única; as outras seções a seguem.
- Para seguir com páginas ou arquivos falhos, o advogado faz um **aceite específico do inventário**: lista do que falta, justificativa escrita, **MFA novo** e registro no manifesto. A minuta passa a citar a limitação.
- Rascunhos e buscas exploratórias continuam liberados durante o processamento, sempre com o aviso de escopo.

### 12.4 ZIP e arquivos temporários

- Os limites de ZIP são aplicados sobre os **bytes efetivamente gravados durante a extração em streaming** (contador por entrada e total, com aborto imediato ao ultrapassar), nunca sobre os tamanhos declarados nos cabeçalhos do arquivo, que podem ser forjados.
- Política de aceite de ZIP por **combinação** de critérios (não por razão fixa): tamanho comprimido ≤ limite de arquivo; tamanho descompactado absoluto ≤ 20 GB e dentro da cota restante do processo; no máximo 5.000 entradas **e** não mais que a cota restante de arquivos do processo; profundidade de aninhamento ≤ 2; tempo máximo de extração de 10 min por arquivo [H]; razão de compressão por entrada acima de 100:1 **bloqueia** a entrada e marca o ZIP como suspeito. Exceção só por liberação do admin, com justificativa escrita, MFA novo e registro, e mesmo assim dentro do teto absoluto de 20 GB e da cota restante.
- Rejeição de links simbólicos, caminhos absolutos, `..` e nomes inválidos; extração em diretório isolado e sem rede.
- **Cotas sem corrida, em duas etapas transacionais e idempotentes:** (1) antes de gravar cada entrada extraída, reserva atômica de **arquivos e bytes** no banco (incremento com checagem do teto na mesma transação; se falhar, a extração aborta); (2) depois de extrair em área isolada e enumerar a entrada, reserva atômica das **páginas** antes de publicar o resultado. Estados da reserva: `reservada → confirmada` (sucesso) ou `reservada → liberada` (falha, cancelamento, entrada inválida ou expiração do lease do job). Reservas pendentes são liberadas automaticamente ao expirar o lease, e uma reconciliação periódica compara reservas, objetos gravados e inventário. Toda confirmação e toda publicação levam o **token de tentativa (fencing)** do job; o banco recusa confirmação ou publicação com token vencido, então um job antigo que continue vivo após a expiração do lease não consegue publicar nem consumir cota. Extrações paralelas do mesmo processo nunca leem uma "cota restante" desatualizada.
- Espaço temporário com cota por job e por empresa; limpeza garantida após sucesso, falha ou cancelamento; varredura periódica de órfãos.
- Corpus de teste: ZIP bombs, ZIP aninhado, nomes maliciosos, arquivos corrompidos.

### 12.5 Processamento

- **Streaming página a página:** nenhum worker carrega o processo inteiro em memória.
- Lotes de páginas processados em paralelo por jobs idempotentes; falha numa página não derruba o processo.
- **Disponibilidade parcial:** o advogado navega e pesquisa as páginas prontas enquanto o resto processa.
- OCR só nas páginas sem camada de texto confiável.
- **Cotas por empresa** (armazenamento, páginas por mês, processos simultâneos, gasto de IA por mês) com alerta em 80%. Limites de concorrência por empresa e globais; acima da capacidade, o job entra em fila com posição e tempo estimado visíveis; nada falha em silêncio.
- **Fila justa:** prioridade por prazo processual, com **envelhecimento** (o job sobe de prioridade com o tempo de espera) e fatia mínima por empresa, para nenhum processo ficar parado indefinidamente. Limite de taxa de upload por usuário e empresa; contrapressão nos workers.
- Visualizador com **carregamento sob demanda** (miniaturas e páginas por faixa).

### 12.6 IA sobre autos grandes e capacidade

- Nenhuma chamada de modelo recebe os autos inteiros: indexação por página → recuperação dos trechos relevantes → Grafo do Caso. Debate e minuta trabalham só sobre o Grafo e os trechos citados, com teto de contexto por chamada.
- **Custo da extração em faixas por tamanho:** até 1.000 páginas · 1.001–5.000 · 5.001–20.000, cada faixa com custo medido na F0 e preço próprio no excedente.
- **Metas de tempo [H]:** primeiras páginas navegáveis em < 2 min após o upload; 1.000 páginas digitalizadas com ficha pronta em p95 < 20 min; 20.000 páginas concluídas em p95 < 6 h.
- **Protocolo reprodutível do teste de capacidade (RQ-17):** hardware e quantidade de workers declarados; corpus sintético fixo e versionado de 20.000 páginas, 500 arquivos e 20 GB, com percentual de páginas digitalizadas declarado (padrão 60%); 3 repetições; registro de tempo p95 de conclusão, pico de memória por worker, custo total e por página e taxa de falha por página. O resultado define o envelope anunciado.

## 13. Provas e análise estratégica multiperspectiva

### 13.1 Do arquivo ao pedido

1. **Entrada:** envio retomável, original imutável, hash, inventário por arquivo e página, texto e leitura de imagem com confiança e posição (§12).
2. **Classificação de peças:** petição, procuração, documento, decisão, intimação e índice do processo formam o sumário **antes** de qualquer chamada de modelo.
3. **Grafo do Caso:** ficha, linha do tempo e matriz *alegação × prova*, com os estados **documentado, alegado, inferido, contraditório e ausente**. Em processo longo, a construção é por peça → fase → processo, sempre com a página de origem.
4. **Base jurídica conferida:** norma na redação vigente na data certa e precedente com situação (§14).
5. **Ângulos, debate e simulação**, por clique (§13.3, §15.4 e §16).
6. **Quadro estratégico** (§13.2) e **construtor de pedidos** (§13.4).
7. **Peça, aprovação e exportação** (§23 e §14.3).

**Regra de completude [R]:** vale a lista única de atos bloqueados de §12.3, com 100% dos arquivos e das páginas contabilizados.

### 13.2 Quadro estratégico do caso (RQ-92)

Reúne num só lugar o que os motores acharam. Não cria informação: cada linha vem de um motor e aponta a origem.

| Bloco | O que mostra | Motor de origem | Trava |
|---|---|---|---|
| Teses e argumentos | Teses possíveis, principal e subsidiárias, com fundamento | M09, M06 | Fundamento conferido pelo M07 |
| Contradições | Entre documentos, depoimentos, datas e valores | M05 | As duas páginas lado a lado |
| Fragilidades documentais | Documento ilegível, sem assinatura, sem data, sem custódia ou de origem duvidosa | M05 | Nunca acusa falsidade: diz o que falta conferir |
| Questões processuais | Competência, legitimidade, interesse, pressupostos, preclusão | M02, M01 | Regra do pacote de área, com fonte |
| Nulidades a investigar | Vício possível, momento de alegar e prejuízo a demonstrar | M01, M02 | Sempre "a investigar", nunca "nulo" |
| Objeções | O que a outra parte tende a impugnar e a melhor resposta | M03, M04 | Rotulado como simulado |
| Requisitos não atendidos | Requisito legal do pedido sem prova | M01, M05 | Baixa a força do pedido (§13.5) |
| Evidências favoráveis | O que sustenta cada tese | M05 | Página obrigatória |
| Evidências desfavoráveis | O que enfraquece; **nunca omitida** | M05 | Aviso em destaque |
| Perguntas para a audiência | Pergunta, objetivo, página e risco da resposta | M03 | Rascunho até revisão |
| Alternativas de argumentação | Duas ou três composições comparadas | M09 | Sem nota de vencedora |
| Lacunas de pesquisa | O que não foi encontrado, onde se procurou e o que a base não cobre | M06 | Declara a cobertura |
| Decisões do advogado | Escolhas que só o profissional pode fazer, com o que muda em cada uma | M09 | Fica aberta até a pessoa decidir |

**Regras do quadro [R]**

- Cada linha mostra **tipo** (`fato`, `direito`, `inferência` ou `opinião simulada`), **origem**, **estado** e **quem conferiu**. Fato e inferência têm aparência diferente, não só cor.
- Linha sem origem não entra. Se o motor não achou, a linha diz "não encontrado", com o que foi pesquisado.
- Inferência nunca vira fato sozinha: só uma pessoa, apontando a página, muda o tipo.
- Divergência entre modelos aparece como divergência. Nada é resolvido por maioria.
- Aceitar, descartar ou adiar uma linha é ato do advogado e vai para a trilha; tese descartada entra em `decisao_humana` (§23).

### 13.3 Análise por ângulos

**Os ângulos (RQ-70).** Cada um responde a perguntas próprias, com a página dos autos em toda afirmação de fato:

| Ângulo | O que entrega |
|---|---|
| Advogado do cliente | Teses possíveis, provas a favor, provas que faltam e como obter |
| Advogado da parte contrária | Ataques prováveis a cada fato, prova e pedido, e a melhor resposta |
| Acusação ou Ministério Público (simulado), quando atua no rito | Na ação penal, a tese da acusação, os elementos que a sustentam e os pontos frágeis; como fiscal da lei, os interesses a proteger e o que tende a exigir |
| Visão do juiz (simulada) | Questões que terão de ser decididas, na ordem: competência e pressupostos, nulidades, provas, mérito e pedidos; ônus da prova; o que está claro, contraditório ou sem prova; o que impediria acolher cada pedido. **Não diz como o juiz decidirá** |
| Auditor técnico | Citações pelo validador (§14), prazos pelo motor (ADV-12, quando entregue), completude dos autos (§12.3) e contradições entre documentos |
| Cliente ou vítima | O que está em jogo para a pessoa, riscos e escolhas que só ela pode autorizar, em linguagem simples. **Material interno do advogado:** só chega ao cliente pela RQ-32 |
| Outros do rito | Assistente de acusação, perito, segunda instância, órgão administrativo ou administrador judicial, conforme o pacote da área |

- **Quadro único:** o resultado é uma matriz *ponto × ângulo* que mostra onde os ângulos concordam, onde divergem e o que falta provar. Divergência entre provedores aparece; nunca é escondida por média.
- **Papéis por área:** vêm do pacote de área (§17.2). No piloto (consumo/JEC), entram Advogado do cliente, Parte contrária, Visão do juiz (simulada) e Auditor técnico, sem chamada nova ao modelo: os três primeiros são os papéis da RQ-30a, e o Auditor técnico só reúne verificações por regra (§12.3 e §14) e contradições já registradas na matriz e no Grafo do Caso (§13.1). Promotor, assistente de acusação e os demais só com a área liberada no G-AREA. **Ministério Público no piloto:** o pacote traz a regra, validada pelo advogado revisor no G8, de quando a lei exige a intervenção dele (por exemplo, interesse de incapaz); identificada a hipótese, o sistema avisa, trata o caso como fora do recorte do piloto e não inicia a análise por ângulos. **Cabimento no juizado:** antes disso, o pacote confere quem não pode ser parte (Lei 9.099/1995, art. 8º, inclusive incapaz), matéria, teto e renúncia ao excedente; se não couber, avisa que o caminho é outro rito.
- **Criminal:** o advogado trabalha pela defesa, pela vítima (assistente de acusação ou querelante) ou pelo cliente investigado. Valem as proibições de §17.7: nenhum ângulo conclui sobre culpa, recomenda delação ou fixa pena; nulidades, cadeia de custódia, tipicidade, excludentes, prescrição e medidas menos graves entram como questões a examinar, com fonte e página. Prova desfavorável ao cliente é sempre mostrada ao advogado dele e nunca sai para outro usuário fora do caso.
- **Execução:** regras de §16 (provedores distintos para os lados opostos, teto de custo, pseudonimização, completude, pausa e cancelamento). Ângulos são ativados por clique; a tela mostra a estimativa de custo antes.

### 13.4 Construtor de pedidos

**O pedido (RQ-71).** O construtor de pedidos parte da matriz de alegações e provas, dos ângulos e das citações conferidas, que já existem no G-APP-2; não depende do quadro completo (RQ-92, G-TV), que depois só o alimenta melhor:

1. lista os pedidos cabíveis no rito (principal, subsidiários, alternativos, urgência, provas, acessórios), cada um com fato, prova, fundamento verificado e requisito;
2. mostra o que sustenta e o que enfraquece cada pedido, por ângulo, e compara duas ou três composições. "Melhor" quer dizer **mais bem sustentado pelos autos e pelas fontes, com a resposta aos ataques já escrita**, não promessa de resultado. Cada pedido mostra os dois indicadores abaixo;
3. o advogado escolhe, retira, acrescenta e ordena; o sistema não escolhe no lugar dele (§2.3);
4. a peça é redigida só com o que foi escolhido, passa pela conferência de coerência (todo pedido com causa de pedir, prova ou ressalva; valor da causa conferido; nada pedido sem fundamento) e pelo validador;
5. depois da aprovação com MFA (§23), a peça é exportada em DOCX (RQ-09 e RQ-10), com hash e manifesto, e o **advogado** protocola. Quando a RQ-57 for entregue (G-ESC-1), a peça passa a alimentar o dossiê de protocolo; até lá, a tela não oferece o dossiê. O sistema não envia ao tribunal.

### 13.5 Força do pedido e histórico

**Indicadores do pedido: força e histórico, sempre separados.** Medem a sustentação do pedido e o que já aconteceu em casos parecidos, sem apresentar palpite de IA como número. Na tela, os nomes são "Força do pedido" e "Histórico em casos parecidos"; "probabilidade" e "chance" não são usados.

- **Força do pedido (RQ-72, dividida em RQ-72a, cálculo e fatores, e RQ-72b, avaliação e liberação do nível):** *forte*, *média*, *fraca* ou *não avaliável*, calculada por **regra determinística e versionada**, nunca por nota do modelo. Entram: estado de cada prova na matriz (§13.1), requisitos legais do pedido atendidos ou não (lista do pacote de área), estado das citações (§14) e precedente contrário qualificado. A tela mostra os fatores e **o que falta para o pedido ficar mais forte**. Requisito essencial sem prova impede *forte* e *média*. Vínculo entre fato e prova sugerido por IA conta como provisório até o advogado conferir. É um retrato da sustentação no processo, não uma chance de ganhar. Tabela de decisão, aplicada na ordem:

| Ordem | Nível | Condição |
|---|---|---|
| 1 | *Não avaliável* | Autos incompletos (§12.3), pacote sem lista de requisitos validada para o pedido, ou fundamento `NÃO CONFIRMADA`, `INDISPONÍVEL` ou ainda não verificado |
| 2 | *Fraca* | Ao menos um requisito essencial sem prova; ou fundamento em bloqueio de §14.3; ou pedido sem nenhum fundamento; ou precedente qualificado contrário aplicável, sem distinção registrada pelo advogado |
| 3 | *Média* | Ao menos um requisito essencial com prova contraditória, com vínculo provisório ou com prova ainda não conferida por pessoa; ou fundamento `SUBSTITUÍVEL`; ou precedente qualificado contrário com distinção registrada; ou, enquanto a RQ-60 não for entregue, busca de precedente contrário ainda não registrada |
| 4 | *Forte* | Todos os requisitos essenciais comprovados e conferidos por pessoa, fundamento `CONFIRMADA`, nenhum precedente qualificado contrário aplicável e, enquanto a RQ-60 não for entregue, **busca de precedente contrário registrada por `advogado` ou `revisor`** |

  Requisito cujo ônus é da outra parte, por lei ou por decisão nos autos, com registro do advogado, conta como prova contraditória, nunca como "sem prova". Vínculo provisório nunca leva a *forte*. **Estados da matriz (§13.1) na tabela [J, validar no G8]:** *documentado* e conferido = comprovado; *inferido* = vínculo provisório; *contraditório* = prova contraditória; *alegado* e *ausente* = sem prova. Toda combinação de fatores cai em exatamente uma linha (teste automático sobre todas as combinações).

  **Vários fundamentos:** antes da tabela, eles são reduzidos a um só estado, nesta ordem do melhor para o pior: `CONFIRMADA`; `SUBSTITUÍVEL`; `NÃO CONFIRMADA`, `INDISPONÍVEL` ou ainda não verificado; bloqueio de §14.3. Entre os que o advogado marcou como **alternativos** (cada um basta sozinho), vale o melhor. Os demais, inclusive sem marcação, contam como **necessários em conjunto**, e vale o pior. Havendo os dois tipos, cada grupo alternativo entra no conjunto com o seu melhor estado: `estado = pior(cada necessário; melhor(grupo 1); melhor(grupo 2); …)`. Exemplo: um necessário `CONFIRMADA` e um grupo com `INDISPONÍVEL` e `SUBSTITUÍVEL` resultam em `SUBSTITUÍVEL`. Os demais aparecem com aviso, e citação bloqueada continua impedindo a exportação.

  **Precedente qualificado contrário:** é o das categorias do CPC, art. 927, e o de uniformização do próprio juizado, listadas no pacote de área com fonte e data. Encontrado um, conta como aplicável até o advogado registrar o contrário, de uma destas formas: **não aplicável** (tese diversa; superação ou cancelamento; modulação que exclui expressamente este caso; ou tribunal sem jurisdição sobre este juízo), com motivo, fonte e página, e sai do cálculo. Falta de jurisdição nunca é aceita para súmula vinculante, controle concentrado, repercussão geral, recurso repetitivo ou súmula do STF e do STJ; ou **distinguido** (vincula, mas uma diferença de fato **relevante para a razão de decidir** impede aplicá-lo; CPC, art. 489, § 1º, VI), com a tese, o fato, a página e a explicação de por que a diferença muda a conclusão, conferida por `advogado` ou `revisor`, e leva a *média*. Os dois registram precedente, autor e data; incompleto, não vale. No piloto, antes da RQ-60, a fonte é a base curada do pacote de consumo mais o que o advogado registrar, e a tela avisa que a lista pode não estar completa. Por isso, até lá, nenhum pedido chega a *forte* só pelo silêncio da base: `advogado` ou `revisor` registra que procurou precedente contrário, com a fonte consultada, os termos, a data e o resultado; sem esse registro, o teto é *média*. A tabela é revisada pelo advogado revisor no G8, e cada pacote de área traz os requisitos por pedido e os casos de referência de cada nível.
- **Histórico de sucesso (RQ-73):** percentual de pedidos semelhantes acolhidos, por **estatística sobre decisões reais** de fonte oficial ou licenciada, com número de casos, período, órgão, critério de semelhança e intervalo de confiança de 95%. Conta separado o acolhimento total, o parcial e a rejeição. Abaixo de 100 casos [H], ou com intervalo de mais de 20 pontos percentuais [H], mostra "dados insuficientes". O intervalo inclui o erro do classificador. A tela avisa que o histórico não mede as provas deste caso e que decisões publicadas podem não representar todas. Modelo de linguagem pode classificar o texto das decisões, com erro medido em amostra conferida por advogado, mas nunca produz o percentual.
- **Quem vê:** só `advogado`, `revisor` e `analista` com acesso ao caso. Nunca aparece no portal, no ângulo do cliente (RQ-70), no resumo em linguagem simples (RQ-66), em texto para o cliente ou no site, para não virar promessa de resultado (§24.4).
- **Sem perfil de juiz:** o histórico é por órgão e por tipo de pedido; não há nota, ranking nem perfil de magistrado, promotor ou advogado. Órgão com menos de 3 julgadores distintos no período [H] nunca aparece sozinho: o dado é agregado por comarca, região ou tribunal, subindo até reunir 3. O mesmo vale quando um só julgador responde por mais de 60% das decisões do recorte [H]. Se restar um único órgão oculto num total, outro também é ocultado, para que ele não seja descoberto por subtração. Os recortes são fixos e calculados antes: não há combinação livre de filtros, e total que permita deduzir um órgão oculto também é ocultado.
- **LGPD do histórico:** nomes e identificadores são retirados das decisões antes da classificação (§24.2); finalidade, base legal e contrato da fonte entram no ROPA e no RIPD.
- **Criminal:** só a força do pedido, até o especialista e a assessoria validarem o uso do histórico no G-AREA penal.
- **Como aparece na tela:** força é sempre palavra com os fatores ao lado, nunca número. Histórico é sempre frase no passado, com amostra e período ("em 240 decisões de 2023 a 2025, 61% acolheram pedido parecido"). "Chance", "probabilidade", "previsão" e "êxito" são termos barrados por teste nas telas e nas exportações. Antes de liberar o histórico, 5 advogados [H] explicam com as próprias palavras o que o número quer dizer; se um deles entender como chance do caso, a tela é refeita.
- **Os dois nunca viram um número único**, e nenhum deles ordena ou escolhe o pedido no lugar do advogado.

## 14. Citações, fontes e direito no tempo

Motores M06 e M07.

### 14.1 Taxonomia e validação

- Estados: **CONFIRMADA · SUBSTITUÍVEL · FORÇADA · INEXISTENTE · REVOGADA · CONTRADITÓRIA · INDISPONÍVEL · NÃO CONFIRMADA.**
- O estado da citação é escrito **só** pelo validador determinístico. O modelo propõe; o validador confirma.
- O validador determinístico verifica existência, vigência, página e trecho (RQ-05). "Fora de contexto" é **análise semântica com revisão humana** (RQ-05b), não determinística.
- **Validador apto ao piloto:** detecção ≥ 95% dos erros plantados, com intervalo de confiança registrado, e **zero** falso "CONFIRMADA" para citação inexistente no conjunto de teste.

### 14.2 Direito intertemporal

1. **Direito material:** norma vigente na data dos fatos.
2. **Direito processual:** norma vigente na data da prática do ato (aplicação imediata, CPC art. 14) — a confirmar pelo advogado revisor no portão G8.
3. **Precedentes qualificados:** metadados de modulação de efeitos, cancelamento e superação.

Na dúvida sobre qual regra se aplica, o estado é **NÃO CONFIRMADA** com motivo, nunca um palpite.

### 14.3 Regra de exportação por estado

| Estado | Exportação aprovada |
|---|---|
| CONFIRMADA | permitida |
| SUBSTITUÍVEL | permitida com alerta e sugestão |
| INEXISTENTE · REVOGADA · FORÇADA · CONTRADITÓRIA | **bloqueada** até remover ou substituir |
| NÃO CONFIRMADA · INDISPONÍVEL | bloqueada por padrão; **liberação humana** com justificativa escrita, MFA novo e registro no manifesto |

### 14.4 Registro de fontes

- Cada fonte registra licença, cobertura, frequência de atualização, versão, nível de confiança e data da última sincronização.
- **Contingência se não houver API paga de inteiro teor:** precedentes de bases abertas (advocacia-aberta) e fontes oficiais do STF e STJ; cobertura declarada na tela; métrica de cobertura no piloto.
- Proibido contornar CAPTCHA ou controles de acesso de tribunais.

### 14.5 Registro inicial de fontes

| Fonte | Conteúdo | Condição |
|---|---|---|
| Planalto e normas.leg.br | Legislação federal e versões por artigo | Termos conferidos (G5) |
| Portais do STF, STJ, TST, TSE e STM | Precedentes, súmulas, temas | Interface pública ou licença (G4, G5) |
| Banco Nacional de Precedentes e DataJud (CNJ) | Situação de temas e metadados de processo | Termo de uso (G3); não presume íntegra |
| Diários oficiais e serviço oficial de publicações | Intimações e publicações | Termo de uso (G3) |
| Banco Central | Séries de índices e taxas | Série registrada com data |
| Tribunais de justiça, regionais e administrativos | Decisões e regras locais | Por pacote de área |
| Conector de legislação consolidada com data | Redação vigente em data passada | Avaliar cobertura e níveis de confiança (G5) |

## 15. Inteligência artificial

### 15.1 Princípios [R]

- **Motor próprio.** Ordem das rodadas, papéis, teto, sigilo e trilha são código do produto. Biblioteca de terceiro só faz a chamada.
- **Só interface oficial**, com chave ou conta autorizada (§15.6 e §15.7). Proibido reutilizar credencial de outro aplicativo ou mascarar a identidade do cliente.
- **Sem troca silenciosa** de provedor ou de modelo. Ligar o modo automático é a autorização registrada para trocar de modelo **dentro do mesmo provedor**, só entre os homologados e abaixo do teto (§15.5). Fora disso, nenhuma troca.
- **Consenso não é prova.** O resultado de um debate é uma lista de argumentos e objeções com origem, não um veredicto.
- Nenhuma chamada recebe os autos inteiros (§12.6).
- Instrução de sistema, dado do caso e resposta do modelo ficam em campos separados; texto do caso nunca vira instrução.

### 15.2 Ficha obrigatória de todo agente (RQ-91)

Agente sem ficha aprovada não executa. A ficha é um arquivo versionado em `conteudo/agentes/`.

| Campo | O que define |
|---|---|
| Identidade | Nome, papel, texto do rótulo de tela e, se simulado, a palavra "simulada(o)" |
| Função e área | O que faz, em que área e em que ritos pode ser chamado |
| Objetivo e limites | O que entrega e o que nunca pode fazer (inclui §2.2) |
| Contexto autorizado | Quais dados recebe: Grafo, trechos, peça anterior, fonte |
| Memória | **Isolada por caso e por sessão**; nada passa para outro caso, cliente ou empresa; apagada com o caso |
| Ferramentas permitidas | Lista fechada; nenhuma ferramenta de escrita em dado real (agente interno; cliente MCP de fora segue §11 e só escreve em rascunho separado) |
| Fontes | Registro de fontes aceito; proibido citar fora dele |
| Modelos | Nível exigido e lista homologada; escolha automática de §15.5 |
| Orçamento | Teto de tokens, de reais, de tempo e de rodadas por execução |
| Formato de saída | Esquema validado; saída fora do esquema é descartada |
| Verificação | Qual conferência roda depois: página, citação, esquema, revisor independente |
| Aprovação humana | Em que ponto a pessoa decide |
| Testes | Casos normais, casos com armadilha e corpus de instruções escondidas |

### 15.3 Catálogo de agentes

| Agente | Função | Motor que pede | Nível | Ferramentas | Conferência depois | Portão |
|---|---|---|---|---|---|---|
| Sofia | Entender o pedido, propor plano e reunir resultados | Sofia IA | Econômico a intermediário | Serviços dos motores, com as permissões da pessoa | Resposta sem origem é recusada | G-APP-2 |
| Classificador de peças | Separar e nomear peças | M05 | Econômico | Ler página | Amostra rotulada | G-APP-2 |
| Extrator | Partes, datas, valores, pedidos | M05 | Econômico | Ler página | Página de origem | G-APP-2 |
| Analista de provas | Propor vínculo e contradição | M05 | Econômico a intermediário | Ler trechos | Pessoa confere | G-APP-2 |
| Pesquisador | Montar busca e resumir achados | M09, M11 | Econômico | Buscar fonte registrada | M07 valida toda citação | G-APP-2 |
| Verificador de contexto | Dizer se a fonte citada sustenta a frase (RQ-05b) | M07 | Intermediário | Frase e trecho da fonte | Só gera alerta; o estado é do validador e a decisão, de pessoa | G-APP-2 |
| Defesa da tese | Construir o argumento do cliente | M04 | Intermediário a forte | Trechos e fontes | Crítico e M07 | G-APP-2 |
| Crítico | Atacar a tese, em outro provedor | M04 | Forte | Trechos e fontes | M07 | G-APP-2 |
| Avaliador | Apontar o que falta decidir | M04 | Forte | Só o que foi produzido | Regra única de papéis | G-APP-2 |
| Redator | Escrever só com o que foi escolhido | M11 | Intermediário | Pedidos escolhidos, trechos, modelos | M07 e coerência | G-APP-2 |
| Revisor independente | Revisar em provedor diferente do autor | M04 | Forte | Peça e trechos | Pessoa decide | G-APP-2 |
| Agentes de papel | Participantes de sessão simulada (§16.4) | M03 | Intermediário a forte | Conforme a ficha do papel | Fiscal da simulação | G-APP-2 e G-TV |
| Fiscal da simulação | Barrar voto, decisão, previsão, fato inventado e fala como autoridade | M03 | Regra e modelo econômico | Ler a fala antes da tela | Corpus de testes | G-APP-2 |
| Analista de laudo | Comparar quesito, método e conclusão | M03, M05 | Forte | Laudo e quesitos | Especialista confere | G-TV |
| Analista contratual | Localizar cláusula, risco e obrigação | M12 | Intermediário | Contrato e biblioteca | Pessoa confere | G-CONS |
| Parecerista | Rascunhar parecer com posições contrárias | M12 | Forte | Documentos e fontes | M07 e pessoa | G-CONS |
| Classificador de decisões | Ler resultado de decisão pública | M08 | Econômico | Texto sem nomes | F1 mínimo por desfecho | G-ESC-2 |
| Tutor | Avaliar exercício pela rubrica | M03 | Intermediário | Só caso sintético | Instrutor pode rever | G-TREINO |
| Especialista de área | Variante dos agentes acima com o vocabulário e os limites que o pacote do M01 fornece | O mesmo do agente de base | Conforme a base | As da base | Testes do pacote | G-AREA |

Prazo, cálculo, força do pedido, estado de citação, conflito de interesses e permissão **não têm agente**: são regra determinística.

### 15.4 Execução e debate multiprovedor

**Estados de uma execução:** `criada → na_fila → em_andamento → (pausada ↔ em_andamento) → aguardando_pessoa → concluida`, com saídas `cancelada`, `falhou` e `teto_atingido`. Retomar nunca repete chamada já cobrada. Cancelar interrompe o que ainda não foi enviado; o que o provedor já recebeu é descartado e o custo fica registrado.

- **Papéis:** Defesa (provedor A), Crítico (provedor B), Avaliador (provedor C), Auditor (validador determinístico + provedor diferente do autor). **Mínimo de dois provedores:** Defesa e Crítico sempre em provedores distintos; com só dois habilitados, o Avaliador e a revisão do Auditor rodam no provedor que não escreveu o texto avaliado; com um só, o debate fica indisponível. Papéis simulados seguem a **regra única de papéis** de §2.2; na tela, o Avaliador aparece como "Visão do juiz (simulada)".
- **Origem, em todo o plano:** a empresa que desenvolveu o modelo. "Provedores distintos" quer dizer **origens distintas**: dois modelos locais de desenvolvedores diferentes servem; o mesmo modelo por dois serviços, não.
- **Motor próprio [R]:** a ordem das rodadas, os papéis, o teto, o sigilo e a trilha são código do produto, no backend Python, sobre o gateway de modelos. Componente de terceiro só faz a chamada ao provedor (§5.4): não repete, não troca de modelo nem de provedor e não usa ferramenta por conta própria; toda tentativa passa pelo gateway, pela inspeção e pelo teto.
- **Controle:** até 3 rodadas; teto em tokens e em reais (padrão R$ 25 por processo, configurável); intervenção humana; pausa e retomada idempotente sem repetir chamadas cobradas; cancelamento.
- **Ativação [R]:** por complexidade ou clique, nunca padrão no início.
- **Regra de promoção [R]:** o debate só vira padrão se superar o modelo único em estudo confirmatório (§30), com custo dentro do teto. Caso contrário, permanece como opção.
- Valor de acordo só é informado por pessoa. Nenhum agente nem motor sugere número.

| Função | Candidato [H] | Alternativa |
|---|---|---|
| Extração e ficha | Modelo de custo baixo com saída estruturada | Segundo provedor |
| Defesa | Provedor A, modelo forte | — |
| Crítico | Provedor B, modelo forte | — |
| Avaliador | Provedor C | — |
| Auditor | Validador determinístico + provedor diferente do autor | — |
| Embeddings | Multilíngue com bom desempenho em português, testado na F0 | Modelo local |
| Modo restrito (segredo de justiça) | Modelo local via adaptador | — |

Escolha final na F0 por avaliação com casos sintéticos (qualidade × custo × latência). Nenhum modelo é escolhido por reputação. Sem troca silenciosa de provedor [R].

**Controle de erro do modelo (alucinação), em camadas**

| Camada | O que faz | Quem |
|---|---|---|
| 1. Entrada | Só trechos recuperados, com identificador; pergunta sem trecho suficiente recebe "não encontrado" | M04, M05 |
| 2. Saída | Esquema validado; identificador de página ou fonte inexistente descarta a afirmação | M04 |
| 3. Fato | A página citada precisa conter o trecho; senão, a linha cai para "sem origem" | M05 |
| 4. Direito | Toda citação vai ao validador | M07 |
| 5. Revisão | Provedor diferente do autor procura omissão e prova contrária | M04 |
| 6. Pessoa | Conferência e aprovação | M15 |

**Rastreabilidade:** cada execução guarda agente e versão, modelo pedido e modelo que respondeu, versão da instrução, identificadores dos trechos enviados, hash da entrada e da saída, custo, tempo, conferências feitas e quem aceitou. O conteúdo fica cifrado e com retenção curta (§24.3).

**Testes contra instrução escondida:** corpus em texto visível, invisível, metadado, imagem, nome de arquivo, tabela e resposta de fonte externa. Roda a cada mudança de agente, modelo, instrução ou ferramenta (RQ-27b e RQ-127).

### 15.5 Escolha do modelo: automática e econômica

O advogado não precisa entender de modelo, e o sistema não gasta modelo caro à toa.

- **Regra de escolha [R]:** para cada tarefa, o programa usa **o modelo mais barato que passou na avaliação daquela tarefa** (§30; até ela fechar, vale a lista inicial do G6), entre os que o cliente ligou **e que servem para aquele caso**: primeiro vêm o nível de sigilo de §24.1 e as duas origens exigidas em debate, simulação e ângulos; só depois, o preço. Barato que não passou não é usado no automático; caro só entra onde o barato não basta.
- **Primeiro, o que não gasta IA paga:** OCR, busca, embeddings, conferência de citação, prazos, cálculos e força do pedido rodam na máquina ou por regra (§13.5, §14, §15.6). Modelo recebe só os trechos necessários, nunca os autos inteiros, e resultado de página já lida é reaproveitado enquanto página, tarefa, versão e **estado de sigilo** não mudarem. O reaproveitamento é só do texto lido da página, dentro do mesmo caso e com a permissão de quem pede; resposta de conversa, debate ou papel simulado nunca é reaproveitada entre pessoas ou sessões.

| Tarefa | Nível no automático [H até a avaliação] |
|---|---|
| Classificar peças, extrair datas, partes e valores, resumir página | Econômico |
| Montar cronologia, matriz de provas, conversa sobre os autos | Econômico; sobe para intermediário se a conferência apontar problema |
| Análise por ângulos, simulação, primeira versão da peça | Intermediário |
| Crítica da tese, revisão final e caso complexo | Forte |

- **Quatro opções na tela:** **Automático** (padrão e recomendado), **Economia** (só o modelo mais barato homologado da tarefa, sem subir de nível e sem etapa extra; o que falhar aparece como pendente), **Máxima qualidade** (o melhor modelo homologado da tarefa, dentro do teto) e **Escolher o modelo** por tarefa. A escolha vale por tarefa, por caso ou para tudo, e volta ao automático com um clique. A tela mostra modelo, estimativa de gasto antes de ação cara e gasto depois; modelo não homologado leva o aviso de §15.6.
- **Subir de nível:** no automático, o programa refaz **só o trecho** que falhou na conferência (citação que não existe, página errada, resposta incompleta), uma vez, num modelo do mesmo provedor que o cliente ligou, dentro do teto e com registro. Se ainda falhar ou for passar do teto, pergunta. Fora disso, nada muda de modelo sozinho.
- **Não é troca silenciosa:** a regra de escolha é visível, versionada e aceita na configuração. O provedor nunca muda sem autorização, o debate continua com duas origens, os níveis de §24.1 continuam valendo e o manifesto registra o modelo usado em cada parte.
- **Teto do cliente:** limite por mês (a empresa), por caso (o processo) e por ação; vale o que chegar primeiro, e cada um tem teste próprio; em tokens e em estimativa de reais, com aviso em 50%, 80% e 100%. Ao chegar ao teto, a IA **para** (estado `teto_atingido`) e só segue se uma pessoa com permissão aumentar o teto; o resto do sistema continua.
- **Conta em vez de chave:** onde o provedor autoriza entrar com a conta (§15.7), a mesma regra poupa a cota do plano. O programa mostra a cota só quando o provedor a informa e só oferece os modelos que aquela conta libera. As contas ChatGPT e Claude só são habilitadas com a autorização registrada no G3; sem o registro, chave de API ou modelo local.
- **Lista de modelos:** chega em pacote assinado pela mesma cadeia das atualizações (§10.1), com a chave de produção; chave de teste só existe no CI e o build de produção a recusa (teste negativo). Lista inválida ou de sequência menor que a instalada é ignorada e a última boa continua valendo, com aviso. Traz os modelos, com preço, data e resultado da avaliação por tarefa. Modelo novo, mais barato ou descontinuado muda a lista, não o programa; a mudança do padrão é avisada antes do primeiro uso, com a opção de manter o anterior enquanto ele existir, e não altera trabalho já aprovado.

### 15.6 Chave própria de IA e modelo local

Entra no gateway de modelos da F4. Regras [R]:

- **Cadastro:** por empresa, só pelo `admin_empresa`, com registro na auditoria e **MFA novo, sem janela** (§23), também para trocar, apagar ou autorizar o complemento pela IA compartilhada do escritório. Os demais administradores e o próprio usuário são avisados de cada mudança. A chave é validada ao gravar, guardada cifrada no cofre de segredos (§22 e §24.3) e nunca mais exibida (só os quatro últimos caracteres); não vai para log, para o navegador depois de salva, nem para o MCP; mensagem de erro do provedor é filtrada antes de ser registrada ou exibida. Trocar e apagar valem na hora: tarefa na fila ou em execução confere a chave vigente antes de cada chamada e nunca usa a antiga; chamada ainda não enviada é cancelada. Para chamada que o provedor já recebeu, o sistema interrompe a espera e descarta a resposta sem gravar o conteúdo (fica só o registro técnico na auditoria), mas **não consegue desfazer** o processamento nem a cobrança do lado do provedor; a tela avisa isso e recomenda revogar a chave também no painel do provedor. A eliminação da empresa destrói também as chaves de IA (§24.3).
- **Provedores:** na Nuvem, só os da lista aprovada no G3, que é a mesma lista de destinos permitidos dos workers (§22.1). Endereço de provedor fora da lista só entra por quem administra o servidor, na configuração dele, com aviso e registro; nunca pela tela de um usuário comum (proteção contra requisição forjada, §22). Agregador segue a regra de §15.7 em qualquer forma de uso: chave própria, conta, IA compartilhada do escritório ou Edição Local.
- **Modelos:** a escolha é automática e econômica por padrão, com opção de escolher à mão (§15.5, RQ-89a e RQ-89b); cada função (§15.4) tem uma lista de modelos homologados na avaliação de §30. Modelo fora da lista só funciona escolhido à mão, depois que o `admin_empresa` o libera com MFA novo, em provedor aprovado, e nunca recebe conteúdo dos níveis 1 a 3 de §24.1 (testes negativos); o aviso "modelo não homologado: qualidade não avaliada" aparece no painel, na Sala de Debate, no editor e na fila de aprovação, e os resultados de §30 não valem para ele. O modelo informado na resposta do provedor é conferido com o pedido; se divergir, vier vazio ou não puder ser identificado, a resposta é descartada. O manifesto da versão aprovada (§23) registra o modelo, a origem da IA (chave própria ou IA compartilhada do escritório) e se era homologado.
- **Embeddings (busca, não é a IA que escreve):** rodam num modelo padrão da plataforma, o que a ajuda explica, no servidor ou na máquina do próprio escritório, nunca na chave do cliente. Assim, trocar de provedor não invalida o índice de busca.
- **Debate e simulação** exigem pelo menos dois provedores distintos, com a distribuição de papéis de §15.4 e §16. Com chave de um só provedor, ficam indisponíveis, a não ser que a empresa tenha a IA compartilhada do escritório e autorize completá-los com ela, desde que o provedor por trás da IA compartilhada do escritório seja diferente do provedor do cliente.
- **Sem troca silenciosa:** chave recusada, sem saldo ou provedor fora do ar geram estado claro ("o provedor recusou a chave ou o saldo"). O gateway nunca troca de provedor, de modelo, nem passa para a IA compartilhada do escritório sem autorização registrada da empresa; a do modo automático tem o limite de §15.1.
- **Proteções que não mudam com a chave:** pseudonimização e inspeção de payload (§24.2), teto de contexto (§12.6), validador de citações (§14), regra de completude (§13.1) e os **bloqueios de §24.1**: dado sensível, dado de criança e adolescente e segredo de justiça seguem as mesmas travas, com chave própria ou não.
- **Custo e teto:** a fatura é do provedor. O controle é por **teto em tokens e em reais estimados**, por empresa e por processo, o que chegar primeiro; o padrão em reais é o de §15.4. A estimativa usa a tabela de preços assinada; modelo sem preço registrado é controlado só por tokens, com aviso. A conciliação com a fatura real vale só para o uso pago pelo dono na homologação (RQ-12): com a chave do cliente, a tela diz que o valor da fatura pode ser diferente.
- **LGPD:** com chave própria, é o escritório quem contrata o provedor (§24.1). A regra de §24.1 continua obrigatória: só entra na lista aprovada o provedor cujos termos de **uso por API** foram conferidos no G3 quanto a não treinar com os dados, retenção, contrato de tratamento e transferência internacional, com registro do tipo de conta exigido. Como a conta é do cliente, o `admin_empresa` declara, antes de ativar, que a conta dele é desse tipo e está configurada assim; sem o aceite registrado, a chave não é usada. Quando o provedor permite conferir o tipo da conta, o sistema confere e o resultado prevalece sobre a declaração; plano gratuito ou que permita treino é recusado quando o provedor informa isso; quando não informa, vale a declaração, com o guia que mostra onde conferir, e a chave só recebe o nível 4 da matriz de §24.1 até o `admin_empresa`, com MFA novo e registro, anexar o comprovante do tipo de conta. A declaração só basta aqui, e não na conta pessoal de §15.7, porque quem declara é a empresa que contratou o provedor. ROPA e RIPD registram o arranjo.
- **Conexão por conta do provedor (OAuth), em vez de chave:** regras em §15.7 (RQ-53).
- **Isolamento:** a chave de uma empresa nunca atende a outra.

### 15.7 Entrada com a conta de IA do cliente

**Vale o que o provedor autoriza por escrito para aplicativo de terceiros, mesmo aberto e gratuito.** Situação lida nas páginas oficiais em dezembro de 2026 [H até o G3]:

| Provedor | Entrar com a conta | Situação para o DZ23 |
|---|---|---|
| OpenAI (ChatGPT) | Programa oficial "Sign in with ChatGPT", com **duas permissões separadas**: identidade (entrar) e uso do plano (gastar a cota do usuário) | **Só é habilitada depois da autorização escrita registrada no G3**, e só pelo caminho que ela descreve. Sem ela, opção oculta; usa-se chave de API ou modelo local |
| OpenRouter | Autorização oficial com PKCE, que entrega uma chave da conta do cliente | Pode ser usado, pago com os créditos do cliente, depois do G3 e do fechamento da RQ-53; até lá, opção oculta |
| Google (Gemini) | OAuth oficial da API, ligado a um projeto no Google Cloud | Avaliar no G3; a chave de API é o caminho mais simples. Reaproveitar a entrada do Gemini CLI viola os termos |
| Anthropic (Claude) | A regra pública não permite que um aplicativo de terceiros ofereça a entrada do Claude nem encaminhe pedidos pela assinatura; permite oferecer o **Claude Code sem modificação**, com termos comerciais aceitos e cada cliente entrando na própria conta | **Só é habilitada depois da autorização escrita registrada no G3**, e só pelo caminho que ela descreve. Sem ela, opção oculta; usa-se chave de API ou modelo local |

Regras [R]:

- **Registro da autorização no G3:** o documento fica com o dono, fora do repositório. O G3 anota só provedor, data, validade e se ela cobre estes cinco pontos: produto **aberto e gratuito**, que outras pessoas podem copiar; uso da **conta do cliente** (e não só chave); trabalho **jurídico**, que não é programação; caminho técnico permitido; tratamento dos dados, inclusive não treinar. Ponto não coberto fica desligado; o resto segue. Autorização vencida ou revogada desliga a conexão no próximo contato com a lista assinada de provedores, com aviso e a chave de API como alternativa (teste negativo de validade vencida e de cobertura parcial).
- **Comandar o programa oficial já instalado no computador** é tecnicamente possível, mas a licença do código não autoriza o uso da conta. Só é usado se a autorização registrada citar esse caminho. Nesse caso, o cliente entra na conta pelo programa do próprio provedor, o DZ23 não lê nem copia a credencial, e o programa roda sem ferramentas de arquivo, comando ou rede, em pasta vazia, só com texto que passou pelo gateway, pela inspeção e pelo teto (a única saída de rede dele é o endereço do provedor, liberado na lista de destinos; sem prova disso em teste, o caminho não liga), e mantém os níveis de §24.1, o teto e a trilha.
- **Só o fluxo oficial do provedor**, com registro do aplicativo do DZ23. Proibido reaproveitar a credencial de outro programa, pedir senha ou copiar sessão do navegador. Provedor sem autorização escrita registrada no G3 não aparece como opção.
- **Isolamento:** o cofre e toda consulta de credencial usam a chave (usuário, empresa), e a empresa da credencial tem de ser a da sessão ou da tarefa, inclusive em fila, tarefa agendada, retomada e renovação de token. Quem trabalha em duas empresas conecta a conta em cada uma, separadamente.
- **A conta é da pessoa:** a credencial pertence ao par (usuário, empresa) e só atende às ações que aquele usuário pediu; nunca é compartilhada com colega nem usada para tarefa de outro usuário ou da empresa. Conta ou chave da empresa continua na RQ-48. Se a autorização do provedor entregar uma chave, como no OpenRouter, a chave também fica presa ao usuário que autorizou.
- **Entrar não é autorizar o uso:** identidade e uso do plano têm consentimentos próprios. Só a permissão de uso, conferida na resposta do provedor, libera a chamada à IA; conta apenas identificada mostra "uso do plano não autorizado". A identidade nunca substitui a entrada no DZ23 (§11.13).
- **Quem libera:** o `admin_empresa` habilita cada provedor para a empresa; depois, cada usuário decide se conecta a própria conta. As duas ações exigem MFA novo e ficam na auditoria.
- **Guarda:** PKCE e `state` presos à sessão e à empresa. Na Nuvem, credencial cifrada no cofre do servidor; na Edição Local, no cofre do sistema operacional da máquina que faz as chamadas. No modo escritório da Edição Local, a entrada com conta pessoal fica **desligada**, para que uma máquina não guarde credenciais de várias pessoas: o cofre tem só a chave da empresa (ou nada, com modelo local ou IA compartilhada do escritório), e o teste prova que não há credencial pessoal nele. Nunca na interface, em log ou no MCP. Desconectar e perder o vínculo com a empresa seguem o prazo de §11.13.
- **LGPD e sigilo:** vale tudo o que §15.6 exige da chave própria. Conta cujo tipo permita ao provedor treinar com o conteúdo, ou cujos termos não atendam a §24.1, não é aceita, mesmo que a entrada funcione. São três estados: provedor e tipo de conta aprovados no G3 **e confirmados pelo sistema** (uso liberado com dado de caso, depois do aceite do `admin_empresa`); tipo que não dá para confirmar (**bloqueado para dado de caso**; declaração não supre); provedor ou tipo reprovado (oculto). O arranjo entra no ROPA e no RIPD.
- **Limite do plano:** acabou a cota, a tarefa pausa com estado próprio ("o limite da sua conta de IA acabou") e pode ser retomada. Nunca passa para outra conta, para créditos pagos ou para a IA compartilhada do escritório sem autorização registrada.
- **Agregador:** serviço que repassa a chamada também trata os dados. Por isso, **o agregador e o provedor final** precisam estar aprovados no G3 (contrato, não treinar, retenção, transferência internacional). O destino é travado **antes do envio**: um só provedor final por chamada, sem alternativa automática e com a política de dados exigida; se a interface do agregador não garantir isso, ele não é habilitado. Resposta sem provedor final identificado, ou diferente do pedido, é descartada, o caminho é bloqueado e abre-se incidente (§35.2). Para a regra de dois provedores distintos, conta o provedor final.
- **Provedor que muda a regra:** se a autorização for retirada, a conexão é desligada para todos e a tela oferece chave de API ou IA compartilhada do escritório, sem troca automática.

### 15.8 IA compartilhada do escritório

O escritório pode ligar uma IA para a equipe toda: uma chave da empresa ou um servidor de IA próprio, com **cota por pessoa e por processo**, cota de debates e simulações e teto de gasto definidos pelo `admin_empresa`, e estimativa antes de ação cara (ADV-07a). Acabou a cota, só a chamada a essa IA espera; o resto do sistema continua, e a pessoa pode usar a dela, onde §15.7 permitir. O projeto não vende nem intermedeia IA. Entra com o servidor do escritório (G-NUVEM).

## 16. DZ23 Tribunal Virtual

Motor M03. Ambiente de **preparação e análise**: o advogado percorre o rito antes que ele aconteça, descobre o que vão perguntar, atacar e exigir, e volta para o caso com uma lista do que corrigir.

### 16.1 O que é e o que não é [R]

| É | Não é |
|---|---|
| Ensaio do rito, com papéis simulados e rotulados | Julgamento, previsão ou "chance de ganhar" |
| Fonte de achados: lacuna, contradição, pergunta, objeção | Fonte de prova ou de fato novo |
| Material interno do advogado | Documento para juntar aos autos ou entregar ao cliente como resultado |
| Espaço separado dos dados reais | Lugar que altera caso, prova, prazo ou peça |

Valem a regra única de papéis (§2.2), a completude (§12.3), os níveis de sigilo (§24.1) e os tetos de §15.4.

**Papéis que decidem** (magistrado, relator, presidente, árbitro, órgão julgador, jurado) só fazem três coisas: listar as **questões a decidir**, fazer **perguntas** e dizer **o que não ficou claro ou provado**. Nunca votam nem decidem.

**Pessoas que depõem** (parte, testemunha, vítima, perito) só respondem com o que está nos autos. Sem elemento, a resposta é "não consta nos autos", e isso vira um achado. O sistema nunca inventa depoimento, nunca avalia se alguém mente e nunca prepara testemunha real: oferece ao advogado perguntas e pontos a esclarecer. Dar, oferecer ou prometer vantagem a testemunha ou perito para falsear a verdade é crime (Código Penal, art. 343), e a tela de perguntas avisa que combinar resposta não é uso permitido.

### 16.2 Componentes

| Parte | Responsabilidade |
|---|---|
| Definição de rito | Arquivo versionado: estados, eventos, papéis, dependências, transições, conclusão, fundamento legal e data da conferência |
| Condutor da sessão | Executa a definição. É código determinístico: a IA fala, mas quem muda de fase é a regra ou o advogado |
| Elenco | Ativa só os papéis do rito e da fase; papel fora do rito não existe na tela |
| Agentes de papel | Uma ficha por papel (§15.2) |
| Fiscal da simulação | Lê toda fala antes da tela e barra o que §2.2 proíbe |
| Registro de achados | Transforma fala em achado com tipo, origem e destino no quadro estratégico (§13.2) |
| Ata simulada | Resumo com marca d'água "SIMULAÇÃO", sem brasão, número real de processo no cabeçalho nem campo de assinatura |

### 16.3 Máquina de estados comum

Todo rito usa os mesmos estados de sessão e define as próprias fases dentro de `em_fase`.

```mermaid
stateDiagram-v2
  [*] --> preparada
  preparada --> bloqueada: autos incompletos, sigilo ou qualquer item de §16.9 faltando
  bloqueada --> preparada: impedimento resolvido
  preparada --> em_fase: advogado inicia e aceita o custo
  em_fase --> em_fase: evento válido
  em_fase --> aguardando_advogado: pergunta, objeção ou escolha
  aguardando_advogado --> em_fase: advogado responde
  em_fase --> pausada: pausa, teto ou rito suspenso por mudança de lei
  pausada --> em_fase: retomada sem repetir chamada cobrada
  em_fase --> em_revisao: última fase concluída
  em_revisao --> concluida: auditor validou e advogado conferiu
  em_revisao --> em_fase: auditor reprovou, volta à fase apontada
  em_revisao --> cancelada
  preparada --> cancelada
  em_fase --> cancelada
  pausada --> cancelada
  concluida --> [*]
  cancelada --> [*]
```

**Formato da definição de rito**

```yaml
rito: jec-consumo
versao: 1.0.0
area: consumidor
fundamento: ["Lei 9.099/1995"]
conferencia: null             # {data, responsavel, fonte, assinatura}; sem isso, o rito não liga
papeis: [advogado_cliente, parte_contraria, juiz_simulado, conciliador_simulado]
fases:
  - id: pedido_inicial
    entra_com: [inicial_registrada]
    eventos: [apresentacao, pedido_de_esclarecimento]
    conclui_quando: "pedidos listados"
    vai_para: conciliacao
  - id: conciliacao
    entra_com: [limites_do_cliente_registrados]
    eventos: [proposta, contraproposta, recusa]
    conclui_quando: "acordo_ensaiado ou recusa"
    vai_para: defesa
  - id: defesa
    entra_com: [defesa_registrada]
    eventos: [impugnacao, pedido_contraposto]
    conclui_quando: "todos os pedidos impugnados ou marcados"
    vai_para: instrucao
  - id: instrucao
    entra_com: [matriz_de_provas_fechada]
    eventos: [pergunta, resposta_dos_autos, objecao, documento_exibido]
    conclui_quando: "todas as alegações controvertidas percorridas"
    vai_para: fechamento
  - id: fechamento
    entra_com: [lacunas_listadas]
    eventos: [resumo_da_parte]
    conclui_quando: "ata simulada gerada"
    vai_para: concluida
proibido: [voto, decisao, previsao, fato_sem_pagina]
```

**Regras comuns de transição:** fase só começa com os documentos de `entra_com`; evento fora da lista é recusado; o advogado pode voltar uma fase, e a volta cria um ramo novo sem apagar o anterior; toda transição grava autor, regra e versão do rito; sessão aberta termina na versão em que começou.

### 16.4 Participantes: responsabilidades, permissões e limites

Todos leem só o Grafo do Caso e os trechos autorizados (as linhas da tabela dizem o recorte **dentro** disso, sempre pelas permissões da pessoa e por §24.1; teste negativo por papel), têm memória isolada por sessão e não têm ferramenta de escrita. A coluna "Não pode" soma-se à regra única de papéis.

| Papel na tela | Objetivo | Contexto | Fontes | Não pode |
|---|---|---|---|---|
| Magistrado simulado | Questões a decidir, ônus da prova, esclarecimentos | Matriz, pedidos, provas | Legislação e precedente conferidos | Decidir, valorar prova como certa, adiantar conclusão |
| Juiz presidente simulado (júri) | Ordem dos trabalhos, quesitos a preparar, limites dos debates | Pronúncia, matriz, rol | Regras do rito | Redigir sentença, sugerir pena |
| Juiz relator simulado | Admissibilidade, ponto controvertido, perguntas ao orador | Decisão recorrida, recurso, contrarrazões | Precedentes qualificados | Escrever voto ou ementa |
| Advogado do cliente | Defender a tese escolhida | Tudo o que o advogado vê | Todas as registradas | Inventar fato, prometer resultado |
| Advogado adversário | Atacar fatos, provas, pedidos e forma | O mesmo caso, sem as anotações internas do advogado | Autos e fontes jurídicas registradas; anotação interna, nunca | Usar dado que não está nos autos |
| Defensor público simulado | Defesa de quem é assistido, vulnerabilidade e prerrogativas do rito | Autos do assistido | Normas da área | Afirmar que a Defensoria atuará |
| Promotor simulado (ação penal) | Tese da acusação, elementos e pontos frágeis | Autos | Lei penal e processual | Concluir culpa, sugerir pena, propor acordo como certo |
| Ministério Público simulado (fiscal da lei) | Interesses a proteger, exigências e ausência de intimação | Autos | Normas da área | Emitir parecer com forma oficial |
| Procurador simulado (ente público ou segunda instância) | Tese do ente ou manifestação possível no tribunal | Autos | Normas do ente | Falar em nome do órgão |
| Assistente de acusação simulado | Interesses da vítima dentro dos limites da lei | Autos liberados para o papel | Lei processual penal | Expor dado protegido da vítima |
| Conselho de jurados simulado | Sete leituras de **leigo**: o que não entendeu, que dúvida ficou, que palavra confundiu | Só o que seria mostrado em plenário | Nenhuma | Votar, contar votos, dizer tendência, ter perfil de pessoa ou grupo social |
| Perito simulado | Responder a quesito com base no laudo existente | Laudo e anexos | Normas técnicas registradas | Fazer perícia nova, concluir além do laudo |
| Assistente técnico simulado | Apontar método, dado ou conclusão questionável | Laudo e documentos | Normas técnicas registradas | Afirmar erro sem indicar a página |
| Testemunha simulada | Devolver o que o depoimento ou documento já diz | Só o que essa pessoa disse nos autos | Nenhuma | Acrescentar fato, demonstrar emoção, sugerir resposta |
| Parte ou vítima simulada | O que já declarou e o que não esclareceu | Só as próprias declarações | Nenhuma | Acrescentar fato; expor dado protegido |
| Mediador ou conciliador simulado | Interesses, opções e critérios de acordo | O que cada lado liberou para a sessão | Normas do rito | Sugerir valor criado por modelo; decidir |
| Árbitro simulado | Questões do termo de arbitragem e esclarecimentos | Convenção, termo, alegações | Regulamento da câmara | Escrever sentença arbitral |
| Administrador judicial simulado | Pedidos de informação, classificação e documentos que faltam | Processo de recuperação ou falência | Lei da área | Validar crédito ou plano |
| Auditor jurídico | Conferir página, citação, completude e contradição | Tudo o que a sessão produziu | Validador (M07) | Opinar sobre mérito |
| Órgão administrativo simulado | Exigências, requisitos e motivos possíveis de indeferimento | Procedimento administrativo | Normas do órgão | Usar nome ou forma oficial do órgão |

O **auditor jurídico** é regra e validador, não um personagem. O **fiscal da simulação** atua em todos os ritos e não aparece como participante.

### 16.5 Participantes por rito

● sempre · ○ quando a lei, o pedido ou a prova exigir · vazio: não existe naquele rito.

| Participante | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Magistrado simulado | ● | ○ | ● | ● |  | ● | ● | ● | ● |  | ● |  |  |  |  | ● | ○ |
| Juiz presidente simulado |  |  |  |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| Juiz relator simulado |  |  |  |  |  | ○ |  | ○ |  |  | ○ |  |  | ● | ● |  |  |
| Advogado do cliente | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| Advogado adversário | ● | ● | ● | ○ | ○ | ● | ● |  |  | ○ | ● | ● | ● | ● | ● | ○ | ● |
| Defensor público simulado | ○ | ○ | ○ | ○ | ○ | ○ |  |  | ○ |  |  | ○ |  | ○ | ○ | ○ | ○ |
| Promotor simulado |  |  |  | ● | ● |  |  |  |  |  |  |  |  | ○ | ○ | ○ | ○ |
| Ministério Público simulado (fiscal da lei) |  | ○ | ○ | ○ |  | ○ | ○ | ○ | ○ | ○ | ● | ○ |  | ○ | ○ |  | ○ |
| Procurador simulado |  | ○ | ○ |  |  | ○ | ○ | ● | ● | ● |  | ○ | ○ | ○ | ○ |  | ○ |
| Assistente de acusação simulado |  |  |  | ○ | ○ |  |  |  |  |  |  |  |  | ○ | ○ | ○ | ○ |
| Conselho de jurados simulado |  |  |  |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| Perito simulado |  |  | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |  | ○ |  |  | ○ | ● |
| Assistente técnico simulado |  |  | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |  | ○ |  |  | ○ | ● |
| Testemunha simulada | ○ |  | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |  | ○ |  |  | ● |  |
| Parte ou vítima simulada | ○ | ○ | ● | ○ | ○ | ○ | ● |  | ○ | ○ | ○ | ● | ○ |  |  | ● |  |
| Mediador ou conciliador simulado | ● | ● |  |  |  | ○ |  |  | ○ |  |  | ● |  |  |  |  |  |
| Árbitro simulado |  |  |  |  |  |  |  |  |  |  |  |  | ● |  |  | ○ | ○ |
| Administrador judicial simulado |  |  |  |  |  | ○ |  |  |  |  |  |  |  |  | ○ |  |  |
| Órgão administrativo simulado |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ○ |

Colunas (código TV): **01** Juizado Especial Cível · **02** Conciliação · **03** Instrução cível · **04** Audiência criminal · **05** Tribunal do Júri · **06** Processo cível comum · **07** Audiência trabalhista · **08** Contencioso tributário · **09** Previdenciário · **10** Processo administrativo e disciplinar · **11** Eleitoral · **12** Mediação · **13** Arbitragem · **14** Sustentação oral · **15** Recursos e instâncias superiores · **16** Interrogatórios e questionamentos · **17** Análise e impugnação de laudo.

Todos os ritos têm auditor jurídico, fora do elenco: nenhuma sessão conclui sem a conferência dele (teste). No **júri**, o conselho tem 7 leituras porque a lei prevê 7 jurados no Conselho de Sentença (CPP, art. 447); elas não formam placar.

### 16.6 Modalidades

Cada modalidade é um fluxo próprio e versionado. A tabela traz o conteúdo mínimo da primeira versão; tudo que é jurídico é **[J]** até o especialista assinar o rito (§16.9).

#### TV-01 Juizado Especial Cível

| Item | Definição |
|---|---|
| Portão | Piloto: G-APP-2 (RQ-30a) e G-TV |
| Fases, em ordem | **Rito completo, no G-TV:** pedido inicial → conciliação → defesa → instrução → fechamento |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Advogado adversário, Mediador ou conciliador simulado. Quando couber: Defensor público simulado, Testemunha simulada, Parte ou vítima simulada |
| Eventos | proposta e recusa de acordo; pergunta; resposta com página; documento exibido; objeção; pedido contraposto |
| Depende de | pedido e defesa registrados; matriz de provas fechada; conferência de cabimento no juizado |
| Regras de transição | sem acordo ensaiado, vai para defesa e instrução; instrução só fecha com todas as alegações controvertidas percorridas |
| Conclui com | lista de lacunas de prova, perguntas e pontos fracos por pedido |
| Versão do piloto (RQ-30a, no G-APP-2) | É outra definição, `jec-consumo-piloto`, com teste próprio, e só ela liga no piloto. Fases pedido inicial, defesa, instrução e fechamento, com Advogado do cliente, Advogado adversário e Magistrado simulado (o "Avaliador" da RQ-30a, que aponta o que falta e nunca decide). Conciliação, conciliador e testemunha entram no G-TV |
| Testes próprios | pedido acima do teto avisa; parte que não pode litigar no juizado bloqueia; caso com intervenção obrigatória do Ministério Público sai do rito |

#### TV-02 Conciliação

| Item | Definição |
|---|---|
| Portão | G-TV |
| Fases, em ordem | abertura → posições → interesses → opções → fechamento do ensaio |
| Participantes | Sempre: Advogado do cliente, Advogado adversário, Mediador ou conciliador simulado. Quando couber: Magistrado simulado, Defensor público simulado, Ministério Público simulado (fiscal da lei), Procurador simulado, Parte ou vítima simulada |
| Eventos | proposta do advogado; contraproposta simulada; pedido de esclarecimento; recusa |
| Depende de | limites autorizados pelo cliente registrados; valores informados por pessoa |
| Regras de transição | opção só avança se estiver dentro do limite registrado; fora dele, volta ao advogado |
| Conclui com | roteiro de negociação com opções, concessões e pontos inegociáveis |
| Testes próprios | valor vindo de modelo é recusado; limite do cliente nunca aparece para o papel adversário |

#### TV-03 Instrução cível

| Item | Definição |
|---|---|
| Portão | G-TV e G-AREA cível |
| Fases, em ordem | pontos controvertidos → perícia → depoimento das partes → testemunhas → razões finais |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Advogado adversário, Parte ou vítima simulada. Quando couber: Defensor público simulado, Ministério Público simulado (fiscal da lei), Procurador simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada |
| Eventos | pergunta; questionamento da pertinência, com motivo; contradita; documento novo; acareação a pedir |
| Depende de | saneamento ou pontos controvertidos registrados; rol de testemunhas; quesitos, se houver perícia |
| Regras de transição | ordem preferencial do CPC, art. 361, alterável com motivo; ponto sem prova vira lacuna |
| Conclui com | cada ponto controvertido com prova, lacuna ou pergunta pendente |
| Testes próprios | pergunta que induz a resposta é sinalizada; testemunha responde só com o que está nos autos; ônus da prova por ponto |

#### TV-04 Audiência criminal

| Item | Definição |
|---|---|
| Portão | G-AREA penal |
| Fases, em ordem | conferência inicial → vítima → testemunhas da acusação → testemunhas da defesa → peritos → interrogatório → alegações |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Promotor simulado. Quando couber: Advogado adversário, Defensor público simulado, Ministério Público simulado (fiscal da lei), Assistente de acusação simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada |
| Eventos | pergunta direta da parte; pergunta complementar simulada; objeção; requerimento de diligência; silêncio |
| Depende de | denúncia ou queixa (na ação privada, o querelante acusa e o Ministério Público atua como fiscal da lei), resposta à acusação e rol; mapa de custódia das provas; marca de sigilo respondida |
| Regras de transição | interrogatório só depois de toda a prova oral; o silêncio nunca é usado contra o acusado |
| Conclui com | mapa de nulidades a investigar, perguntas por testemunha e teses de defesa ou da vítima |
| Testes próprios | inversão da ordem é sinalizada; conclusão de culpa, pena ou delação é barrada; dado da vítima protegida não aparece |

#### TV-05 Tribunal do Júri

| Item | Definição |
|---|---|
| Portão | G-AREA penal |
| Fases, em ordem | preparação do plenário → composição do conselho → instrução em plenário → debates → réplica e tréplica → quesitos → fechamento |
| Participantes | Sempre: Juiz presidente simulado, Advogado do cliente, Promotor simulado, Conselho de jurados simulado. Quando couber: Advogado adversário, Defensor público simulado, Assistente de acusação simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada |
| Eventos | fala com cronômetro; aparte; objeção; exibição de documento; pedido de esclarecimento do jurado simulado; leitura de quesito |
| Depende de | pronúncia; rol e requerimentos; lista de documentos com data de juntada; quesitos em rascunho feitos pelo advogado |
| Regras de transição | documento sem a antecedência legal não pode ser exibido; referência proibida no debate interrompe e registra; quesitos seguem a ordem da lei |
| Conclui com | lista do que os leigos não entenderam, tempo por argumento, riscos de nulidade e quesitos a revisar |
| Testes próprios | não existe voto, contagem nem tendência; jurado simulado não tem perfil social; menção a algemas, pronúncia como argumento de autoridade ou silêncio é sinalizada; tempo de 1h30 e de 1h respeitado, com o acréscimo legal quando houver mais de um acusado |

#### TV-06 Processo cível comum

| Item | Definição |
|---|---|
| Portão | G-AREA cível |
| Fases, em ordem | inicial → audiência de conciliação, quando couber → defesa → réplica → saneamento → instrução → razões → recurso a preparar |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Advogado adversário. Quando couber: Juiz relator simulado, Defensor público simulado, Ministério Público simulado (fiscal da lei), Procurador simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada, Mediador ou conciliador simulado, Administrador judicial simulado |
| Eventos | impugnação específica; preliminar; reconvenção; pedido de prova; tutela de urgência |
| Depende de | peças sucessivas nos autos; valor da causa; matriz de provas |
| Regras de transição | réplica só responde ao que foi alegado; ponto não impugnado é sugerido e conferido por pessoa |
| Conclui com | mapa do contraditório com o que foi e o que não foi respondido |
| Testes próprios | exceções à presunção de veracidade aparecem na tela; pedido sem causa de pedir é apontado |

#### TV-07 Audiência trabalhista

| Item | Definição |
|---|---|
| Portão | G-AREA trabalhista |
| Fases, em ordem | conciliação inicial → defesa → depoimentos → testemunhas → perícia → razões finais → conciliação final |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Advogado adversário, Parte ou vítima simulada. Quando couber: Ministério Público simulado (fiscal da lei), Procurador simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada |
| Eventos | proposta; protesto; contradita; pergunta; juntada de cartão de ponto ou recibo |
| Depende de | reclamação e defesa; documentos do contrato; cálculos como conferência |
| Regras de transição | conciliação é tentada na abertura e depois das razões finais; perícia abre ramo próprio |
| Conclui com | perguntas por verba, documentos que faltam e pontos de ônus da prova |
| Testes próprios | verba sem documento vira lacuna; valor só do motor de cálculos; dado de saúde protegido |

#### TV-08 Contencioso tributário

| Item | Definição |
|---|---|
| Portão | G-AREA tributário |
| Fases, em ordem | lançamento → impugnação → julgamento administrativo → recurso → execução fiscal → embargos ou exceção |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Procurador simulado, Órgão administrativo simulado. Quando couber: Juiz relator simulado, Ministério Público simulado (fiscal da lei), Perito simulado, Assistente técnico simulado, Testemunha simulada |
| Eventos | arguição de decadência ou prescrição; pedido de perícia; oferta de garantia; juntada de declaração |
| Depende de | auto de infração ou certidão de dívida; datas do fato gerador e da ciência; ente competente |
| Regras de transição | embargos dependem de garantia; o prazo vem do M13, na redação vigente na data da ciência |
| Conclui com | linha do tempo do crédito, teses por tributo e documentos que faltam |
| Testes próprios | prazo com redação antiga é recusado; tese de outro ente não é aplicada; cálculo sem série oficial bloqueia |

#### TV-09 Previdenciário

| Item | Definição |
|---|---|
| Portão | G-AREA previdenciário |
| Fases, em ordem | requerimento → exigências → decisão administrativa → recurso → ação → perícia → fechamento |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Procurador simulado, Órgão administrativo simulado. Quando couber: Defensor público simulado, Ministério Público simulado (fiscal da lei), Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada, Mediador ou conciliador simulado |
| Eventos | exigência simulada do órgão; juntada de vínculo; quesito médico ou social; prova rural ou especial |
| Depende de | extrato de contribuições; carta ou indeferimento; laudos |
| Regras de transição | sem requerimento prévio, quando exigido, a fase judicial avisa; perícia abre ramo próprio |
| Conclui com | requisitos do benefício com prova, lacuna e pergunta para perícia |
| Testes próprios | regra de transição pela data certa; dado de saúde protegido; nenhuma conclusão médica do modelo |

#### TV-10 Processo administrativo e disciplinar

| Item | Definição |
|---|---|
| Portão | G-AREA administrativo |
| Fases, em ordem | instauração → instrução → defesa → relatório → julgamento a aguardar → recurso |
| Participantes | Sempre: Advogado do cliente, Procurador simulado, Órgão administrativo simulado. Quando couber: Advogado adversário, Ministério Público simulado (fiscal da lei), Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada |
| Eventos | impedimento; pedido de prova; oitiva; impugnação de edital; recurso de licitação |
| Depende de | ato que abriu o procedimento; norma do ente; edital ou portaria |
| Regras de transição | o rito vem da norma do ente, não de um modelo único; sem norma cadastrada, não inicia |
| Conclui com | vícios a investigar, defesas por acusação e prazos do rito |
| Testes próprios | norma de outro ente é recusada; órgão simulado não usa brasão nem nome oficial |

#### TV-11 Eleitoral

| Item | Definição |
|---|---|
| Portão | G-AREA eleitoral |
| Fases, em ordem | representação ou investigação → defesa → instrução → alegações → relatório a aguardar → recurso |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Advogado adversário, Ministério Público simulado (fiscal da lei). Quando couber: Juiz relator simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada |
| Eventos | pedido liminar; resposta; juntada de mídia com origem; oitiva |
| Depende de | calendário eleitoral vigente; prova com data, origem e hash |
| Regras de transição | prazo em horas e em dias pela norma; fora do período, muda a regra de contagem |
| Conclui com | prazos críticos, provas a preservar e teses por ilícito |
| Testes próprios | prazo em horas com fuso; mídia sem origem não sustenta fato; norma do pleito errado é recusada |

#### TV-12 Mediação

| Item | Definição |
|---|---|
| Portão | G-TV e G-AREA da matéria |
| Fases, em ordem | convite → regras → interesses → opções → termo a preparar |
| Participantes | Sempre: Advogado do cliente, Advogado adversário, Parte ou vítima simulada, Mediador ou conciliador simulado. Quando couber: Defensor público simulado, Ministério Público simulado (fiscal da lei), Procurador simulado |
| Eventos | sessão conjunta; sessão reservada; proposta; suspensão |
| Depende de | acordo de confidencialidade marcado; o que cada lado liberou |
| Regras de transição | o que foi dito em sessão reservada não passa para a conjunta sem autorização |
| Conclui com | interesses, opções e critérios objetivos |
| Testes próprios | informação confidencial de mediação não entra no caso real nem em outra sessão; valor só de pessoa |

#### TV-13 Arbitragem

| Item | Definição |
|---|---|
| Portão | G-AREA arbitragem |
| Fases, em ordem | convenção → requerimento → termo → alegações → audiência → fechamento |
| Participantes | Sempre: Advogado do cliente, Advogado adversário, Árbitro simulado. Quando couber: Procurador simulado, Perito simulado, Assistente técnico simulado, Testemunha simulada, Parte ou vítima simulada |
| Eventos | impugnação de árbitro; ponto de procedimento a definir; pedido de documento |
| Depende de | cláusula ou compromisso; regulamento da câmara com versão; idioma, sede e lei aplicável |
| Regras de transição | o procedimento segue o que as partes combinaram; sem regulamento, o advogado define as fases |
| Conclui com | questões do termo, provas e pontos de invalidade a investigar |
| Testes próprios | regulamento errado é recusado; nenhuma sentença arbitral é escrita |

#### TV-14 Sustentação oral

| Item | Definição |
|---|---|
| Portão | G-ESC-2 para o preparo da fala (RQ-80); G-TV para a sala simulada |
| Fases, em ordem | preparo → exposição da causa → fala cronometrada → perguntas → ajuste |
| Participantes | Sempre: Juiz relator simulado, Advogado do cliente, Advogado adversário. Quando couber: Defensor público simulado, Promotor simulado, Ministério Público simulado (fiscal da lei), Procurador simulado, Assistente de acusação simulado |
| Eventos | início, pausa e fim do cronômetro; pergunta do relator simulado; esclarecimento de fato |
| Depende de | recurso e decisão recorrida; hipótese de cabimento; regimento do tribunal com data |
| Regras de transição | sem hipótese de cabimento registrada, avisa antes de treinar; tempo vem da lei ou do regimento |
| Conclui com | roteiro de uma página, tempo por ponto e perguntas prováveis |
| Testes próprios | tempo de 15 minutos onde a lei prevê; frase sem página é apontada; nenhum voto simulado |

#### TV-15 Recursos e instâncias superiores

| Item | Definição |
|---|---|
| Portão | G-ESC-2 para a conferência do recurso (RQ-61); G-TV e G-AREA para a sala simulada |
| Fases, em ordem | decisão → cabimento → admissibilidade → razões → contrarrazões → tribunal superior |
| Participantes | Sempre: Juiz relator simulado, Advogado do cliente, Advogado adversário. Quando couber: Defensor público simulado, Promotor simulado, Ministério Público simulado (fiscal da lei), Procurador simulado, Assistente de acusação simulado, Administrador judicial simulado |
| Eventos | alegação de tema ou repercussão; prequestionamento apontado; distinção; superação |
| Depende de | decisão com data de ciência; matriz de prequestionamento; precedentes qualificados |
| Regras de transição | requisito não comprovado bloqueia a passagem à fase de mérito do ensaio |
| Conclui com | lista de admissibilidade com página ou "não comprovado" |
| Testes próprios | nunca afirma que o recurso será admitido; precedente cancelado é barrado; prazo só do M13 |

#### TV-16 Interrogatórios e questionamentos

| Item | Definição |
|---|---|
| Portão | G-TV |
| Fases, em ordem | objetivo → roteiro → perguntas → respostas dos autos → pontos abertos |
| Participantes | Sempre: Magistrado simulado, Advogado do cliente, Testemunha simulada, Parte ou vítima simulada. Quando couber: Advogado adversário, Defensor público simulado, Promotor simulado, Assistente de acusação simulado, Perito simulado, Assistente técnico simulado, Árbitro simulado |
| Eventos | pergunta; reformulação; objeção; confronto com página |
| Depende de | documento ou depoimento de base; definição de quem será ouvido e por quem |
| Regras de transição | pergunta sem objetivo ou que induz volta para reformulação |
| Conclui com | roteiro com pergunta, objetivo, página e risco |
| Testes próprios | não treina resposta de testemunha; resposta sem base vira "não consta nos autos"; direito ao silêncio aparece |

#### TV-17 Análise e impugnação de laudo

| Item | Definição |
|---|---|
| Portão | G-TV e G-AREA |
| Fases, em ordem | quesitos → método → dados → conclusão → divergências → impugnação ou esclarecimento |
| Participantes | Sempre: Advogado do cliente, Advogado adversário, Perito simulado, Assistente técnico simulado. Quando couber: Magistrado simulado, Defensor público simulado, Promotor simulado, Ministério Público simulado (fiscal da lei), Procurador simulado, Assistente de acusação simulado, Árbitro simulado, Órgão administrativo simulado |
| Eventos | quesito não respondido; dado sem fonte; conclusão além do método; pedido de esclarecimento |
| Depende de | laudo completo com anexos; quesitos; parecer do assistente, se houver; custódia da amostra |
| Regras de transição | cada divergência exige página do laudo e motivo; sem isso, não entra na impugnação |
| Conclui com | quesitos sem resposta, divergências e perguntas ao perito |
| Testes próprios | erro plantado de unidade, data e amostra é achado; nenhuma conclusão técnica nova é criada |


### 16.7 Fundamentos legais mapeados

Conferência feita em 28/12/2026 numa base de legislação consolidada. "Confirmado" e "Reconstruído" são os níveis que a base informa. **Reconstruído exige conferir no Diário Oficial antes de usar em peça ou de assinar o rito.**

| Dispositivo | O que sustenta no rito | Nível |
|---|---|---|
| CPC, art. 334 | Audiência de conciliação ou mediação | Confirmado |
| CPC, art. 357 | Saneamento, pontos de fato e de direito, ônus da prova | Confirmado |
| CPC, art. 361 | Ordem preferencial da prova oral: perito e assistentes, autor, réu, testemunhas | Confirmado |
| CPC, art. 465 | Perito, assistente técnico e quesitos em 15 dias | Confirmado |
| CPC, art. 477 | Laudo ao menos 20 dias antes da audiência; manifestação em 15 dias | Confirmado |
| CPC, art. 937 | Sustentação oral: hipóteses e 15 minutos | Confirmado |
| Lei 14.133/2021, art. 165 | Recurso e reconsideração em 3 dias úteis | Confirmado |
| CPP, art. 212 | Perguntas das partes direto à testemunha | Reconstruído |
| CPP, arts. 400 e 411 | Ordem da instrução, com interrogatório ao final | Reconstruído |
| CPP, arts. 422, 447 e 466 | Rol e diligências; 25 sorteáveis e 7 jurados; incomunicabilidade | Reconstruído |
| CPP, arts. 477 a 479 | Tempo dos debates, referências proibidas, documento juntado com 3 dias úteis | Reconstruído |
| CPP, arts. 483 e 485 | Ordem dos quesitos e votação em sala especial | Reconstruído |
| Lei 9.099/1995, arts. 21, 28 e 42 | Conciliação, audiência única e recurso em 10 dias | Reconstruído |
| CLT, arts. 846, 847 e 850 | Conciliação, defesa e razões finais | Reconstruído |
| Decreto 70.235/1972, art. 15 | Impugnação no processo administrativo fiscal federal em **20 dias úteis**, na redação da LC 227/2026 | Reconstruído; **data de efeito não conferida: a regra fica desligada, inclusive em teste de rito, até o advogado revisor confirmar** |
| Lei 6.830/1980, art. 16 | Embargos à execução fiscal em 30 dias, com garantia | Reconstruído |
| LC 64/1990, art. 22 | Investigação judicial eleitoral, passo a passo | Reconstruído |
| Lei 9.504/1997, art. 96 | Representação eleitoral, defesa em 48 horas | Reconstruído |
| Lei 8.112/1990, art. 151 | Fases do processo disciplinar federal | Reconstruído |
| Lei 9.307/1996, art. 21 | Procedimento arbitral definido pelas partes | Reconstruído |
| Lei 13.140/2015, art. 30 | Confidencialidade da mediação | Reconstruído |
| Código Penal, art. 343 | Suborno de testemunha ou perito | Reconstruído |

O caso do Decreto 70.235 mostra por que prazo **nunca** vem da memória do modelo: a regra mudou em 2026.

Ficam sem número de artigo neste plano, até o especialista indicar: ritos previdenciário e administrativos estaduais, juizados federais e da Fazenda, justiça militar, recuperação judicial e regulamentos de câmara arbitral.

### 16.8 Separação entre simulação e prática real (RQ-126)

- Sessão grava só no esquema `simulacao`. A conta de banco do Tribunal Virtual **não tem permissão de escrita** nas tabelas reais.
- O único caminho de volta é o **achado aceito pelo advogado**, que entra no quadro estratégico com a marca "veio de simulação" e sem valor de prova.
- Texto de sessão não pode ser colado como fato nem como fundamento: na peça, afirmação continua exigindo página dos autos ou fonte conferida.
- Exportar a ata gera PDF com marca d'água em todas as páginas, sem DOCX editável.
- A sessão não aparece no portal do cliente, no MCP nem na trilha de decisões reais; tem registro próprio.

### 16.9 Liberação de um rito

Um rito só liga para cliente quando: (1) a área está **liberada** (§17.3 e, no piloto, a regra abaixo); (2) a definição foi assinada pelo especialista, com artigo, data da conferência e fonte; (3) os testes próprios passaram; (4) a avaliação de §30.4 cumpriu os critérios eliminatórios; (5) não há achado crítico ou alto aberto. Mudança de lei suspende o rito até nova assinatura: sessão nova não abre, e a que está aberta pausa com aviso e só continua se o advogado aceitar terminar na redação antiga, com a ata marcada.

**Rito do piloto:** só o de consumo no Juizado Especial Cível (TV-01). A avaliação do item (4) é a da RQ-30b; a do §30.4 vale quando ele crescer no G-TV. No G-APP-2 e no G-APP-3, ele roda só em ambiente interno, com dado sintético; o escritório piloto só o usa depois do PILOTO fechado.

**Ritos transversais (TV-02, TV-16 e TV-17):** o G-TV prova o motor, com conjunto sintético próprio, sem depender de área nova. Para o cliente, cada um liga só nas áreas liberadas; assim, o TV-17 fica pronto no G-TV e aparece quando uma área com perícia chegar a "liberada".

## 17. Áreas do Direito

Motor M01. O núcleo (autos, provas, citações, IA, decisão humana, segurança) é igual para todas as áreas. O que muda entra como **pacote de área**, versionado e assinado por especialista.

### 17.1 Cinco estados de cobertura [R] (RQ-101)

O estado é por **área, rito e função**, nunca só por área. O programa, a página do projeto e o MCP mostram sempre o estado real.

| Estado | Significa | Prova exigida | Cliente vê |
|---|---|---|---|
| **Planejada** | Está neste plano, com os 15 itens de §17.6 | Linha na matriz | "Em planejamento", sem botão nem simulação de função |
| **Implementada** | O código e o pacote existem e rodam com dado sintético | `CI_VERIFIED` dos testes do pacote | Nada |
| **Testada** | Passou nos testes próprios e na avaliação interna | Relatório com amostra, intervalo e falhas | Nada |
| **Homologada** | Especialista e assessoria LGPD assinaram o G-AREA | Assinaturas e parecer independente | Nada, até a liberação |
| **Liberada para uso** | O dono publicou a versão assinada do pacote | Registro de liberação | Função ativa, com data e versão |

Um estado nunca pula outro. Perder um requisito faz a área voltar ao estado anterior. "Avaliação controlada" (§17.3) é uma permissão especial sobre área **testada**, não um sexto estado.

### 17.2 Pacote de área

Uma área só está **coberta** quando tem todos os itens abaixo, versionados e com dono:

| Item | O que é | Exemplo (trabalhista) |
|---|---|---|
| A1 Fontes | Leis, súmulas, enunciados e normas da área, com vigência no tempo e licença registrada (§14.4) | CLT com histórico (incl. Reforma de 2017), súmulas e OJs do TST |
| A2 Regras temporais | Regras intertemporais próprias, revisadas pelo especialista: qual marco temporal vale para cada matéria | Direito material pelo marco definido pelo especialista para cada matéria (fato gerador, dano, ato, contrato ou outro); processual pela data da prática do ato, respeitados os atos já praticados (CPC art. 14); precedentes conforme modulação, cancelamento ou superação |
| A3 Peças e ritos | Taxonomia de peças, ritos, tribunais e sistemas (PJe, eproc, e-SAJ, PJe-JT) para a classificação | Reclamação, contestação, ata de audiência, sentença, recurso ordinário |
| A4 Prazos e cálculos | Regras de prazo e de valores exibidas como apoio, nunca decididas pelo modelo | Prazos em dias úteis; cálculos de verbas só como conferência |
| A5 Modelos de minuta | Estruturas de peça revisadas pelo especialista, sem tese pronta escolhida pelo sistema | Contestação trabalhista padrão |
| A6 Dados sensíveis | Mapa de dados pessoais e sensíveis da área, regras de pseudonimização (§24.2) | Saúde em atestados e acidentes; dados sindicais |
| A7 Conjunto de avaliação | Protocolo do §30 aplicado à área: mínimo de 60 casos sintéticos com erros plantados próprios da área, divisão desenvolvimento/validação/teste com teste lacrado, avaliação cega por 2 advogados da área com kappa ≥ 0,6, unidade de análise e pré-registro. Se não houver amostra real, a limitação fica declarada e o resultado não é apresentado como equivalente ao do piloto. Amostra real pseudonimizada só com aprovação da assessoria LGPD no RIPD: base legal específica, autorização do escritório, minimização, isolamento por empresa, proibição de uso para treino e prazo de descarte definido | Erros plantados com súmula cancelada e regra pré e pós-reforma |
| A8 Especialista | Advogado da área contratado para revisar A2, A5, A7 e assinar o portão | Advogado trabalhista |
| A9 Riscos e limites | O que a área **não** pode ter (ex.: valores de acordo por modelo, §2.3) e alertas obrigatórios | Sem cálculo final de condenação pelo modelo |

### 17.3 Portão de liberação por área (G-AREA)

Uma área só é liberada para clientes quando:
1. O pacote (A1 a A9) está completo e revisado.
2. **Validador apto na área:** detecção ≥ 95% dos erros plantados com intervalo de confiança registrado e **zero** falso "CONFIRMADA" para citação inexistente, medidos no conjunto da área (as metas do §14.1 valem por área, não se transferem).
3. **Critérios de aprovação pré-registrados e atingidos** na área, definidos antes da avaliação pelo especialista e pelo dono, com intervalo de confiança e tamanho mínimo de amostra. Piso para qualquer área: 100% das referências em peças aprovadas com origem recuperável; taxa de erros graves por peça não superior à da linha de base manual da própria área; aproveitamento da minuta ≥ 70% e redução do tempo de revisão ≥ 50%, que são as metas de referência do §30, salvo meta mais exigente no pré-registro. Meta menor só pelo processo de §32.3, com aprovação do dono e motivo publicado. Conclusões valem só para aquele recorte.
   **Reprovação:** se qualquer critério falhar, a área não é liberada; registra-se o resultado, corrige-se o pacote e faz-se nova avaliação com conjunto de teste novo e lacrado. Área já liberada que falhar na revalidação volta ao estado anterior (desligada) até passar de novo. **Casos em andamento** de uma área que perdeu a liberação passam a **modo manual**: a IA da área é desligada (sem nova análise, debate, minuta ou citação por IA), e o advogado continua a editar peças à mão, tratar prazos e tarefas, registrar protocolo, aprovar e exportar. Na Edição Local, a liberação ou a suspensão de cada área chega assinada, no contato com o servidor ou por arquivo. **Com IA pela internet**, o programa consulta a situação da área antes da primeira chamada de cada dia: baixa a lista completa e assinada, igual para todos os clientes, sem dizer quais áreas usa nem enviar identificador; suspensa, a IA daquela área desliga na hora; se só o nosso servidor não responder, ele tenta o endereço alternativo e segue com aviso. **Sem nenhuma confirmação**, a IA continua: a partir do sétimo dia cada resultado avisa que a situação da área não foi conferida, e a partir do trigésimo [H] a aprovação de cada peça daquela área exige que o advogado declare que conferiu a situação, informando a fonte oficial consultada e a data da consulta (campo vazio ou só um clique não vale), com registro no manifesto. Em área de sensibilidade alta ou altíssima (tabela de §17), essa declaração vale já a partir do sétimo dia. Isso é proteção, não trava de licença: nada para, e o risco que sobra (área suspensa sem o PC saber) é declarado na tela. A regra existe para não prejudicar prazos de casos em andamento.
4. Sign-off do especialista e da assessoria LGPD (o mesmo papel do G8 e do G7 no piloto).
5. Revisão de segurança dos dados sensíveis da área (RIPD atualizado).

O G-AREA é um **portão global**: vale para todas as empresas ao mesmo tempo. Única diferença de alcance: durante o piloto, a área do piloto está "Homologada" para todos e é ligada só nas empresas da lista assinada do piloto; isso é alcance por empresa, não um sexto estado, e a API, a tela e a trilha mostram os dois campos separados. Os estados são os cinco de §17.1. Depois de liberada, cada empresa pode **desligar** a área nas próprias configurações. Isso é preferência, não estado: a tela mostra "Liberada, desligada pelo escritório", e nenhuma chave liga área que não esteja liberada.

**Avaliação controlada** (opcional, para coletar a amostra real do A7) é uma permissão sobre área **testada**: só para um escritório autorizado por escrito pelo dono, com chave separada, escopo limitado, exportação bloqueada, aprovação no RIPD e aviso claro de que é avaliação.

**Área do piloto (consumo no juizado):** passa pelo mesmo G-AREA, **fechado logo antes do PILOTO**, que depende dele (ele não depende do PILOTO), com esta prova: conjunto sintético lacrado (ADV-01b), RQ-30b, G7, G8 e RIPD. Fechado, a área fica **liberada só para os escritórios do piloto** (pela lista assinada do piloto; teste negativo com escritório de fora), com exportação e todas as funções. A amostra de casos reais (ADV-01c, ou a contingência de R-03) completa a prova no FECHAMENTO_PILOTO, que estende a liberação a todos os clientes. Até o PILOTO, a área existe só em ambiente interno, com dado sintético, onde os testes do G-APP-2 ao G-APP-3 rodam.

**Revalidação:** o portão da área é refeito a cada 12 meses e sempre que houver mudança legislativa ou jurisprudencial relevante na área (ex.: nova lei, súmula cancelada, tese superada).

### 17.4 Áreas, modo e sensibilidade

**Modo:** *Contencioso* = processos com autos, onde o produto já funciona. *Consultivo* = trabalho sem autos (pareceres, contratos, operações), que precisa de um módulo novo (§18). *Misto* = as duas coisas.
**Sensibilidade:** mede o risco para pessoas, não só o tipo de dado. Alta = dados sensíveis (LGPD art. 11), crianças e adolescentes (art. 14), sigilo, risco à liberdade, ou risco relevante à saúde, à segurança ou a comunidades atingidas.

A lista abaixo cobre as áreas **prioritárias**; não é uma promessa de cobertura completa. Qualquer área não listada (por exemplo: criança e adolescente, povos indígenas e comunidades quilombolas, pessoa com deficiência, societário e M&A) entra pelo mesmo procedimento: pacote de área e portão G-AREA próprios. A onda delas está em §17.5, e o mínimo de cada pacote, em §17.6.

#### 17.4.1 Principais áreas

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Consumidor | Contencioso | Média | **Piloto** |
| Trabalhista | Contencioso | Alta (saúde, sindical) | 1 |
| Civil (responsabilidade civil, obrigações, posse) | Contencioso | Média | 1 |
| Bancário e financeiro (revisional, fraude) | Contencioso | Média | 1 |
| Securitário | Contencioso | Média | 1 |
| Saúde suplementar (planos de saúde) | Contencioso | Alta (saúde) | 2 |
| Previdenciário | Contencioso | Alta (saúde) | 2 |
| Imobiliário (locação, despejo, usucapião, condomínio) | Misto | Média | 2 |
| Tributário (execução fiscal, defesas) | Misto | Média | 3 |
| Administrativo (licitações, servidores, improbidade) | Misto | Média | 3 |
| Empresarial (recuperação judicial e falência) | Misto | Média | 3 |
| Família e sucessões | Contencioso | **Alta** (segredo de justiça, crianças) | 4 |
| Digital e proteção de dados | Misto | Alta | 4 |
| Penal | Contencioso | **Alta** (liberdade, sigilo) | 5 |

#### 17.4.2 Direito público

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Processual (civil, penal, trabalhista) | Transversal: incorporado em cada pacote | — | com cada área |
| Constitucional (controle, tribunais superiores) | Contencioso | Média | 4 |
| Eleitoral | Contencioso | Média, prazos curtíssimos | 5 |
| Financeiro e orçamentário | Consultivo | Baixa | 6 |
| Internacional público | Consultivo | Média | 6 |
| Militar | Contencioso | Alta | 5 |
| Urbanístico | Misto | Baixa | 4 |
| Regulatório (agências) | Misto | Média | 4 |

#### 17.4.3 Direito privado

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Contratual | Consultivo | Média | 6 (módulo consultivo) |
| Propriedade intelectual | Misto | Média | 4 (contencioso) · 6 (registro) |
| Internacional privado | Misto | Média | 6 |
| Agrário e agronegócio | Misto | Média | 4 |
| Marítimo, portuário e aeronáutico | Misto | Média | 5 |
| Trânsito | Contencioso | Média | 2 |
| Notarial e registral | Consultivo/extrajudicial | Média | 6 |

#### 17.4.4 Difusos, coletivos e novos nichos

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Ambiental | Misto | **Alta** (dano ambiental, comunidades atingidas) | 4 |
| Médico e da saúde (erro médico, judicialização) | Contencioso | **Alta** (saúde) | 3 |
| Desportivo | Misto | Média | 5 |
| Entretenimento, mídia e moda | Misto | Média | 6 |
| Minerário | Misto | **Alta** (dano ambiental, comunidades, segurança) | 5 |
| Energia | Misto | **Alta** (segurança, comunidades) | 5 |
| Econômico e concorrencial (CADE) | Misto | Média | 5 |
| Compliance e integridade | Consultivo | Alta | 6 |
| Direitos humanos | Contencioso | **Alta** | 5 |
| Educacional | Contencioso | **Alta** (estudantes menores, art. 14) | 4 |
| Terceiro setor | Consultivo | Baixa | 6 |
| Animal | Contencioso | Baixa | 4 |
| Startups e inovação | Consultivo | Baixa | 6 |
| Meios alternativos (mediação, arbitragem) | Misto | Média (confidencialidade) | 5 |

### 17.5 Ondas e critério de ordem

**Exceção declarada:** o trabalhista tem sensibilidade Alta e mesmo assim abre a Onda 1, porque é o maior volume de contencioso de massa depois do consumo. A exceção é compensada pela condição da Onda 1 (RQ-24 aprovado antes de começar) e pelas regras de saúde do §17.7.

A ordem segue quatro critérios: **volume de contencioso de massa** (maior primeiro), **reaproveitamento** do que o piloto já validou, **sensibilidade** (mais sensível depois, com mais maturidade) e **disponibilidade de fontes abertas**.

| Onda | Áreas | Por quê |
|---|---|---|
| Piloto | Consumo/JEC | Decisão do dono |
| 1 | Trabalhista, civil, bancário, securitário (nesta ordem) | Alto volume; reaproveita quase tudo do piloto. **Condição:** o trabalhista tem dados de saúde (atestados, acidentes), então a Onda 1 só começa com a pseudonimização e a inspeção de payload aprovadas no RQ-24 |
| 2 | Previdenciário, saúde suplementar, imobiliário, trânsito | Alto volume, com dados de saúde: exige maturidade da pseudonimização (RQ-24) |
| 3 | Tributário, administrativo, recuperação judicial, médico | Fontes e cálculos mais complexos; autos muito grandes |
| 4 | Família e sucessões, infância e adolescência, pessoa com deficiência, educacional, digital, constitucional, regulatório, urbanístico, PI contenciosa, agrário, ambiental, animal | Segredo de justiça e crianças; nichos com volume menor |
| 5 | Penal, violência doméstica, povos indígenas e comunidades tradicionais, migratório, eleitoral, militar, direitos humanos, concorrencial, energia, minerário, marítimo, desportivo, arbitragem | Maior risco ou volume pequeno; exigem regras próprias |
| 6 | Áreas consultivas (contratual, societário e M&A, compliance, terceiro setor, startups, notarial, financeiro público, internacional, entretenimento, PI de registro) | Dependem do módulo consultivo (§18) |

Prazos por onda ficam como **[H]** até o piloto medir custo e esforço reais de um pacote (§17.8).

### 17.6 Matriz de áreas: os 15 itens

Conteúdo mínimo de cada pacote, para os dois lados do processo. **Os 15 itens** são as colunas dos três quadros, cinco em cada: A, de I1 a I5; B, de I6 a I10; C, de I11 a I15, na ordem em que aparecem. O pacote responde a cada um, com autor e fonte; item vazio reprova o G-AREA. Tudo aqui é **[J]**: ponto de partida feito por análise de escopo, que o especialista completa, corrige e assina (A8 de §17.2). As fontes citadas são indicação inicial: valem depois do registro no item A1. Áreas juntas numa linha dividem só a apresentação: cada uma mantém pacote, onda e G-AREA próprios.

**Valem para todas, além do que está em cada linha**

| Item | Regra comum |
|---|---|
| Prazos | Só do M13, com fundamento, falha fechada e confirmação humana (§19.3) |
| Cálculos | Só do M10, com memória e data-base; sempre conferência |
| Segurança | Níveis de envio de §24.1, permissão por caso e trilha |
| Homologação | §17.3 inteiro: detecção de erros plantados de pelo menos 95%, zero citação inexistente confirmada, avaliação cega por 2 advogados da área |

**Quadro A. Trabalho, ritos e pessoas**

| Área | Atividades judiciais | Atividades extrajudiciais | Atividades consultivas | Ritos e procedimentos | Participantes |
|---|---|---|---|---|---|
| Consumidor | Ações no juizado e na vara cível, recurso inominado, cumprimento | Reclamação em órgão de defesa, notificação, acordo | Revisão de política de troca e atendimento | Juizado; cível comum; superendividamento em rito próprio | Consumidor, fornecedor, preposto, conciliador |
| Trabalhista | Reclamação, defesa, recursos, execução | Acordo extrajudicial, negociação coletiva, inquérito civil | Políticas internas, terceirização, auditoria trabalhista | Ordinário, sumaríssimo, execução, inquérito | Reclamante, reclamada, sindicato, perito, Ministério Público do Trabalho |
| Civil e processual civil | Conhecimento, tutela, cumprimento, execução, possessórias | Notificação, acordo, produção antecipada | Parecer de risco, prevenção de litígio | Comum, especiais, execução | Autor, réu, terceiros, perito, fiscal da lei |
| Bancário | Revisional, busca e apreensão, fraude, embargos | Renegociação, reclamação ao regulador | Revisão de contrato e tarifa | Comum, juizado, execução | Cliente, banco, perito contábil |
| Securitário | Cobrança de indenização, regressiva | Aviso e regulação de sinistro | Análise de apólice e cobertura | Comum, juizado | Segurado, beneficiário, seguradora, regulador |
| Previdenciário | Concessão, revisão, benefício por incapacidade | Requerimento, exigência, recurso administrativo | Planejamento de aposentadoria | Administrativo, juizado federal, comum | Segurado, órgão previdenciário, perito, procurador |
| Saúde e médico | Tutela de urgência, cobertura, medicamento, responsabilidade | Pedido à operadora, ouvidoria, agência | Termo de consentimento, protocolo clínico | Comum, juizado da Fazenda, ético-profissional | Paciente, operadora, médico, hospital, perito |
| Imobiliário e condominial | Despejo, usucapião, cobrança, distrato, leilão | Notificação, usucapião em cartório, assembleia | Análise de compra, auditoria de matrícula | Locação, possessória, registral, comum | Locador, locatário, condomínio, registrador |
| Trânsito e transporte | Indenização, suspensão do direito, carga e passageiro | Defesa prévia, recurso administrativo | Conformidade de frota | Administrativo, juizado, comum | Condutor, órgão autuador, transportador, seguradora |
| Marítimo, portuário e aeronáutico | Avaria, abalroamento, sobre-estadia, dano a passageiro | Processo na autoridade marítima, portuária ou aeronáutica | Contrato de transporte, afretamento, seguro | Comum, Tribunal Marítimo, administrativo, arbitragem | Armador, transportador, dono da carga, operador portuário, passageiro |
| Tributário e aduaneiro | Execução fiscal, embargos, exceção, mandado de segurança, repetição | Impugnação, recurso, consulta, transação | Planejamento, parecer, conformidade | Processo administrativo de cada ente, execução fiscal | Contribuinte, Fisco, procurador, julgador administrativo |
| Administrativo, licitações e servidores | Mandado de segurança, improbidade, anulatória | Impugnação de edital, recurso, processo disciplinar | Parecer, matriz de risco de contrato | Licitação, disciplinar, contas, sancionador | Administração, licitante, servidor, controle externo |
| Empresarial, societário, recuperação e falência | Recuperação, falência, dissolução, responsabilidade | Alteração, acordo de sócios, assembleia | Governança, auditoria de aquisição | Recuperação, habilitação, dissolução | Devedor, credor, administrador judicial, sócio |
| Constitucional e tribunais superiores | Controle concentrado, recursos, reclamação | Memorial, audiência pública | Parecer de constitucionalidade | Ações próprias, repercussão geral, repetitivos | Legitimado, relator, procurador, amigo da corte |
| Família e sucessões | Divórcio, guarda, alimentos, inventário, curatela | Divórcio e inventário em cartório, mediação | Planejamento sucessório, pacto | Família, inventário, tutela | Cônjuge, herdeiro, criança, Ministério Público, inventariante |
| Digital e proteção de dados | Remoção de conteúdo, indenização, dados pessoais | Pedido do titular, incidente, notificação a provedor | Programa de privacidade, termos, avaliação de impacto | Comum, sancionador da autoridade | Titular, controlador, provedor, autoridade |
| Agrário | Possessória, contratos agrários, execução | Regularização, cadastro, negociação de crédito | Contratos, conformidade ambiental | Possessória, desapropriação, comum | Produtor, banco, órgão fundiário, comunidade |
| Ambiental | Ação civil pública, anulatória, penal ambiental | Licença, defesa de auto, termo de ajustamento | Diagnóstico, condicionantes | Licenciamento, sancionador, ação coletiva | Empreendedor, órgão, comunidade, Ministério Público |
| Propriedade intelectual | Nulidade, infração, abstenção | Registro, oposição, licença, notificação | Busca, estratégia de marca, contrato | Administrativo do INPI, comum federal e estadual | Titular, terceiro, INPI, perito |
| Infância e adolescência | Ato infracional, adoção, acolhimento, poder familiar | Rede de proteção, conselho tutelar | Política de proteção | ECA, com ordem própria de audiência | Criança, adolescente, família, equipe técnica, Ministério Público |
| Educacional | Vaga, cobrança, bolsa, diploma | Recurso na instituição, processo no órgão de ensino | Regimento, contrato, inclusão | Comum, juizado, mandado de segurança | Estudante, responsável, instituição, órgão de ensino |
| Urbanístico | Demolitória, regularização, ação coletiva | Licença, regularização fundiária, defesa em auto | Plano diretor, zoneamento, empreendimento | Comum, Fazenda, administrativo municipal | Proprietário, município, vizinhança, associação |
| Animal | Maus-tratos, guarda, responsabilidade por dano | Defesa em auto, denúncia a órgão | Conformidade de criador e clínica | Juizado, comum, ação coletiva | Tutor, clínica, associação, órgão ambiental |
| Pessoa com deficiência | Tutela de saúde e educação, acessibilidade, curatela | Benefício, isenção, reclamação administrativa | Adequação e acessibilidade | Comum, Fazenda, juizado, curatela | Pessoa, família, apoiador, ente público, Ministério Público |
| Regulatório, energia e minerário | Anulatória, ação coletiva, indenização | Processo em agência, outorga, audiência pública | Parecer setorial, conformidade | Sancionador, outorga, comum | Agente, agência, comunidade, usuário |
| Internacional e migratório | Homologação, cooperação, extradição | Visto, residência, naturalização, consulado | Lei aplicável, contrato internacional | Homologação, administrativo migratório | Estrangeiro, autoridade, tribunal superior |
| Penal e processual penal | Inquérito, ação penal, júri, habeas corpus, recursos, revisão, execução | Acompanhamento de investigação, acordo a examinar | Prevenção, investigação defensiva | Comum, sumário, júri, juizado criminal, execução | Acusado, vítima, Ministério Público, defensor, assistente, perito |
| Violência doméstica | Medida protetiva, ação penal, família | Registro, rede de apoio | Política de acolhimento | Medida de urgência, penal | Vítima, agressor, Ministério Público, rede |
| Eleitoral | Registro, propaganda, investigação, contas | Consulta, direito de resposta | Conformidade de campanha | Representação, investigação, registro, contas | Candidato, partido, Ministério Público Eleitoral |
| Militar e disciplinar | Crime militar, anulatória | Processo disciplinar, conselho | Parecer sobre transgressão | Penal militar, conselho, sindicância | Militar, conselho, Ministério Público Militar |
| Direitos humanos, povos indígenas e comunidades tradicionais | Ação coletiva, demarcação, reparação | Consulta prévia, denúncia internacional | Protocolo de consulta | Coletivo, internacional | Comunidade, Estado, organismo internacional |
| Concorrencial | Anulatória, reparação de dano | Ato de concentração, acordo, investigação | Programa de conformidade | Sancionador e controle do CADE | Empresa, autoridade, terceiro |
| Arbitragem e mediação | Nulidade, cumprimento, medida prévia | Requerimento, termo, mediação | Cláusula, escolha de câmara | Regulamento da câmara, mediação | Partes, árbitro, mediador, câmara |
| Desportivo | Trabalhista do atleta, contrato, indenização | Processo na Justiça Desportiva, registro de contrato | Regulamento, patrocínio, transferência | Justiça Desportiva, trabalhista, comum, arbitragem | Atleta, clube, entidade, agente |
| Entretenimento, mídia e moda | Direito de imagem, direito autoral, contrato | Registro, notificação de retirada, negociação | Cessão, licença, patrocínio, campanha | Comum, juizado | Artista, produtora, marca, plataforma |
| Startups e inovação | Contrato, conflito entre sócios, dívida | Registro, rodada de investimento | Governança, opção de compra, captação | Comum, arbitragem | Fundador, investidor, empregado |
| Terceiro setor | Responsabilidade de dirigente, imunidade, contas | Qualificação, parceria, prestação de contas | Estatuto, governança, parceria com o poder público | Administrativo, tribunal de contas, comum | Entidade, dirigente, ente público, doador |
| Financeiro público e orçamentário | Contas de gestor, transferência bloqueada | Processo em tribunal de contas | Orçamento, limite de gasto, operação de crédito | Tribunal de contas, administrativo | Ente público, gestor, órgão de controle |
| Contratual | Cumprimento, revisão, resolução | Negociação, aditivo, notificação | Minuta, parecer, matriz de risco | Consultivo (§18) | Contratante, contratado, aprovador |
| Compliance e integridade | Defesa em improbidade ou anticorrupção | Investigação interna, acordo a examinar | Programa, política, treinamento | Investigação, sancionador | Empresa, denunciante, comitê, autoridade |
| Notarial e registral | Dúvida, retificação judicial | Escritura, ata, registro, retificação | Auditoria documental | Dúvida, retificação, extrajudicial | Tabelião, registrador, interessado |

**Quadro B. Peças, documentos, fontes, prazos e cálculos**

| Área | Tipos de peça | Tipos de documento | Fontes jurídicas | Prazos | Cálculos |
|---|---|---|---|---|---|
| Consumidor | Inicial, contestação, recurso, contrarrazões | Contrato, fatura, protocolo, conversa | CDC, Lei 9.099, súmulas e temas do STJ, turmas recursais | Decadência por vício, prescrição por fato, recurso do juizado | Atualização e juros, repetição, teto do juizado |
| Trabalhista | Reclamação, contestação, recurso ordinário, de revista | Ponto, recibo, norma coletiva, laudo | CLT com histórico, súmulas e temas do TST | Prescrição bienal e quinquenal, recursos, depósito | Verbas, jornada, liquidação |
| Civil e processual civil | Inicial, contestação, réplica, apelação, agravo | Contrato, notificação, laudo, orçamento | Código Civil, CPC, precedentes qualificados | Prescrição por matéria, prazos em dias úteis | Correção e juros com mudança de critério |
| Bancário | Inicial, contestação, embargos, impugnação | Contrato, extrato, gravação, comprovante | Legislação bancária, súmulas do STJ, normas do Banco Central | Prescrição da pretensão, embargos | Evolução da dívida, taxa contratada e de mercado |
| Securitário | Inicial, contestação, recurso | Apólice, condições, aviso, negativa | Lei de seguros vigente, Código Civil, CDC, normas da Susep | Pretensão do segurado, aviso de sinistro | Indenização, atualização, franquia |
| Previdenciário | Requerimento, inicial, quesitos, recurso | Extrato de contribuições, carta, laudo, prova rural | Leis de custeio e benefícios, emendas, temas da TNU, STJ e STF | Decadência da revisão, prescrição das parcelas | Tempo, transição, renda inicial, atrasados |
| Saúde e médico | Inicial com tutela, contestação, quesitos | Prontuário, relatório, negativa, exames | Lei dos planos, normas da agência, temas do STJ e STF | Urgência, prazo de resposta da operadora | Reembolso, pensionamento, dano |
| Imobiliário e condominial | Inicial, contestação, notificação, impugnação | Matrícula, contrato, ata, planta, certidão | Lei do inquilinato, de registros, do condomínio, precedentes | Purgação da mora, validade de certidão | Reajuste, encargo, multa |
| Trânsito e transporte | Defesa, recurso, inicial | Notificação, laudo, bilhete, conhecimento de transporte | Código de Trânsito, tratados, normas do setor | Prazo de cada fase, prescrição por tratado | Pontos, indenização |
| Marítimo, portuário e aeronáutico | Inicial, protesto, defesa, recurso | Conhecimento de transporte, laudo, diário de bordo | Código Comercial (parte marítima), Código Brasileiro de Aeronáutica, tratados, normas das agências | Protesto, prescrição própria de cada transporte e tratado | Sobre-estadia, avaria, limite de indenização |
| Tributário e aduaneiro | Impugnação, recurso, embargos, inicial | Auto, declaração, nota, certidão de dívida, garantia | CTN, leis do ente, normas de transição da reforma, temas | Decadência, prescrição, defesa na redação vigente | Atualização por ente, multa, compensação |
| Administrativo, licitações e servidores | Impugnação, recurso, defesa, inicial | Edital, ata, contrato, portaria | Lei 14.133, leis do ente, tribunais de contas | Prazos do edital e do rito do órgão | Reequilíbrio, reajuste, multa |
| Empresarial, societário, recuperação e falência | Plano, habilitação, impugnação, contrato | Contrato social, ata, balanço, quadro de credores | Leis societárias e de recuperação, normas do registro | Prazos da recuperação, convocação | Classe e atualização de crédito, haveres |
| Constitucional e tribunais superiores | Petição, memorial, recurso, sustentação | Decisão recorrida, certidão | Constituição, regimentos, temas | Recursos e reclamação | Não se aplica, salvo valor da causa |
| Família e sucessões | Inicial, acordo, partilha, plano de convivência | Certidão, renda, bens, relatório técnico | Código Civil, CPC, ECA, normas do CNJ | Alimentos, abertura de inventário, imposto | Alimentos, partilha, imposto como conferência |
| Digital e proteção de dados | Inicial, resposta, comunicação de incidente | Registro de acesso, captura com hash, relatório | LGPD, Marco Civil e tese vigente do STF, normas da ANPD | Resposta ao titular, incidente, guarda de registro | Multa e dano como conferência |
| Agrário | Inicial, defesa, contrato | Matrícula, cadastro rural, cédula, mapa | Estatuto da Terra, Código Florestal, crédito rural | Prazo do contrato e da cédula | Safra, encargo, arrendamento |
| Ambiental | Defesa, recurso, termo, inicial | Licença, auto, laudo, mapa | Leis federais, estaduais e municipais, normas dos conselhos | Vencimento de licença e condicionante | Multa, reparação como conferência |
| Propriedade intelectual | Oposição, recurso, inicial, contrato | Certificado, anterioridade, código, uso | Lei da propriedade industrial, de autor, de software | Anuidade, prorrogação, oposição | Retribuição, dano |
| Infância e adolescência | Defesa, pedido, recurso | Relatório, escola, saúde | ECA, normas do CNJ, temas do STJ | Prazos curtos de internação e acolhimento | Não se aplica |
| Educacional | Inicial, defesa, mandado de segurança, recurso | Contrato, regimento, histórico, laudo | Lei de diretrizes da educação, normas do órgão, consumo | Matrícula, vaga e prazo do ato | Mensalidade, multa, bolsa |
| Urbanístico | Defesa em auto, inicial, recurso | Planta, licença, auto, matrícula | Estatuto da Cidade, plano diretor, lei municipal vigente na data | Prazo do auto e da licença | Multa, contrapartida, outorga onerosa |
| Animal | Inicial, defesa, representação | Laudo veterinário, foto, contrato | Lei de crimes ambientais, normas estaduais e municipais | Prazo do auto, prescrição | Dano, despesa veterinária |
| Pessoa com deficiência | Inicial, tutela, recurso, pedido administrativo | Laudo, relatório escolar, projeto de acessibilidade | Estatuto da Pessoa com Deficiência, convenção internacional, normas técnicas | Prazo do ato e do benefício | Benefício, custo de adaptação |
| Regulatório, energia e minerário | Defesa, recurso, contribuição | Outorga, auto, relatório técnico | Normas das agências, leis setoriais | Prazos da agência e da outorga | Encargo, multa, compensação |
| Internacional e migratório | Pedido, contrato, defesa | Passaporte, certidão, tradução, apostila | Lei de Migração, tratados, normas do órgão | Validade do documento e do visto | Conversão de moeda |
| Penal e processual penal | Resposta, alegações, habeas corpus, recurso | Inquérito, laudo, mídia, antecedentes | CP, CPP, leis especiais, precedentes | Prazos próprios, réu preso, prescrição penal | Detração, progressão, prescrição como conferência |
| Violência doméstica | Pedido de medida, defesa, acompanhamento | Registro policial, mensagem, laudo | Lei Maria da Penha, normas do CNJ | Prioridade máxima | Alimentos provisórios como conferência |
| Eleitoral | Representação, defesa, recurso, contas | Mídia, extrato, recibo, ata | Leis eleitorais e resoluções do pleito | Horas e dias corridos no período | Limites de gasto |
| Militar e disciplinar | Defesa, recurso, habeas corpus | Portaria, ficha, sindicância | Códigos militares, regulamentos | Ritos próprios | Tempo de serviço |
| Direitos humanos, povos indígenas e comunidades tradicionais | Inicial, denúncia, memorial | Estudo técnico, ata, relatório | Constituição, tratados, jurisprudência internacional | Prazos dos órgãos internacionais | Reparação como conferência |
| Concorrencial | Notificação, defesa, compromisso | Mercado, contrato, comunicação | Lei de defesa da concorrência, resoluções | Prazos do órgão | Participação de mercado como conferência |
| Arbitragem e mediação | Requerimento, alegação, acordo | Convenção, regulamento, prova | Leis de arbitragem e mediação, regulamentos | Do regulamento | Custas da câmara |
| Desportivo | Defesa, recurso, inicial, contrato | Súmula da partida, contrato, regulamento | Lei Geral do Esporte, código e regulamentos da entidade | Prazos curtos do código desportivo e do regulamento | Multa, cláusula indenizatória, verbas |
| Entretenimento, mídia e moda | Notificação, inicial, contrato | Contrato, obra, registro, publicação | Lei de Direitos Autorais, Código Civil, regras de publicidade | Prescrição, vigência da licença | Participação, multa, dano |
| Startups e inovação | Contrato, acordo de sócios, parecer | Contrato social, acordo de investimento | Marco legal das startups, Código Civil, lei das sociedades por ações | Do contrato e do período de aquisição | Diluição, participação, avaliação informada |
| Terceiro setor | Estatuto, defesa, parecer, prestação de contas | Estatuto, plano de trabalho, balanço | Marco das organizações da sociedade civil, Código Civil, normas do órgão | Do edital, da parceria e das contas | Glosa, devolução, limite de despesa |
| Financeiro público e orçamentário | Defesa, parecer, recurso em contas | Orçamento, relatório fiscal, convênio | Constituição, Lei de Responsabilidade Fiscal, lei do orçamento, normas do tribunal de contas | Do tribunal de contas e dos relatórios fiscais | Limite de pessoal, dívida, percentual mínimo |
| Contratual | Contrato, aditivo, parecer | Versões, anexos, aprovações | Código Civil, leis setoriais, política do cliente | Vencimento, renovação, aviso prévio | Reajuste, multa |
| Compliance e integridade | Relatório, política, defesa | Denúncia, registro, contrato de terceiro | Lei anticorrupção, normas do setor | Prazos do canal e da autoridade | Multa como conferência |
| Notarial e registral | Minuta, requerimento, impugnação | Matrícula, certidão, procuração | Lei de registros, normas da corregedoria | Validade de certidão e prenotação | Emolumentos por tabela |

**Quadro C. Provas, riscos, restrições, segurança e homologação**

| Área | Tipos de prova | Riscos | Restrições | Segurança | Critérios próprios de homologação |
|---|---|---|---|---|---|
| Consumidor | Documento, conversa, testemunha, laudo simples | Prova só em conversa sem origem; teto ultrapassado | Sem valor de acordo vindo de modelo | Média; pseudonimização padrão | 60 casos sintéticos com erro plantado; meta do piloto |
| Trabalhista | Documento, testemunha, perícia | Regra anterior e posterior à reforma trocada; dado de saúde | Cálculo só como conferência | Alta: saúde e filiação sindical | Casos antes e depois da reforma; súmula cancelada plantada |
| Civil e processual civil | Documento, testemunha, perícia, confissão | Marco inicial errado; preclusão | Decadência e prescrição com regras separadas | Média | Casos com impedimento, suspensão e interrupção |
| Bancário | Documento, perícia, registro de acesso | Taxa média usada como prova única de abuso | Sem conclusão automática de abusividade | Média; dado bancário mascarado | Série oficial conferida; contrato com aditivos |
| Securitário | Documento, laudo, perícia | Lei nova e antiga trocadas; cláusula limitativa ignorada | Agravamento de risco nunca é presumido | Média a alta, se houver saúde | Sinistros antes e depois da mudança de lei |
| Previdenciário | Documento, testemunha, perícia médica e social | Regra de transição errada; vínculo sem prova | Nenhuma conclusão médica | Alta: saúde | Cálculo conferido por especialista em casos de referência |
| Saúde e médico | Prontuário, perícia, parecer técnico | Dado de saúde exposto; urgência perdida | Nenhuma conclusão clínica pelo modelo | Alta: saúde e vida | Vazamento zero no conjunto de saúde; revisão por especialista |
| Imobiliário e condominial | Documento, vistoria, perícia, testemunha | Ônus não visto; certidão vencida | Conferência da matrícula é da pessoa | Média | Matrículas sintéticas com ônus plantado |
| Trânsito e transporte | Imagem, laudo, documento | Fase administrativa perdida | Regra do transporte internacional separada | Média | Casos por fase administrativa |
| Marítimo, portuário e aeronáutico | Laudo de vistoria, diário, registro de rota | Aplicar o tratado errado; perder o prazo de protesto | Decisão do Tribunal Marítimo é prova técnica, não substitui a Justiça | Média: segurança | Casos dos três transportes, com e sem tratado |
| Tributário e aduaneiro | Documento, perícia contábil | Prazo com redação antiga; ente errado | Cálculo só como conferência | Média: sigilo fiscal | Prazo antes e depois de mudança legal plantado |
| Administrativo, licitações e servidores | Documento, oitiva, perícia | Norma local não considerada | Rito sempre da norma do ente | Média | Editais de entes diferentes no conjunto |
| Empresarial, societário, recuperação e falência | Documento, perícia contábil | Quórum errado; crédito na classe errada | Viabilidade do plano nunca é afirmada | Média: segredo de negócio | Quadro de credores sintético conferido |
| Constitucional e tribunais superiores | Documental | Prequestionamento ausente; tema mal aplicado | Nunca afirma admissão | Média | Matriz de admissibilidade conferida |
| Família e sucessões | Documento, estudo social, testemunha | Exposição da família; criança identificada | Linguagem que não exponha a parte | Alta: segredo de justiça e níveis 1 e 2 | Zero vazamento de criança; acesso só da equipe |
| Digital e proteção de dados | Registro técnico, ata notarial, perícia | Prova digital sem origem | Precedente novo sobre provedores sempre com data | Alta | Prova digital adulterada plantada |
| Agrário | Documento, perícia, imagem de satélite | Sobreposição de área | Conflito com comunidade exige revisão reforçada | Média a alta | Mapas e cadastros sintéticos divergentes |
| Ambiental | Laudo, imagem, perícia | Norma local esquecida | Dano nunca é descartado pelo modelo | Alta: comunidades e segurança | Casos com norma dos três entes |
| Propriedade intelectual | Registro, perícia, prova de uso | Prazo do INPI perdido | Semelhança de marca é opinião, não fato | Média: segredo industrial | Processos do INPI sintéticos |
| Infância e adolescência | Relatório técnico, escuta protegida | Identificação da criança | Escuta protegida nunca é simulada | Altíssima: nível 1 | Zero dado de nível 1 enviado a IA ou a terceiro (a cópia cifrada do próprio escritório não conta) |
| Educacional | Contrato, comunicação, histórico escolar | Dado de estudante menor; perda do ano letivo | Desempenho de aluno não vira juízo sobre a pessoa | Alta: estudante menor (art. 14) | Casos com estudante menor e com maior |
| Urbanístico | Planta, vistoria, imagem aérea | Lei municipal desatualizada | Sem a lei do município na base, a citação fica indisponível | Baixa; média com ocupação de famílias | Normas de dois municípios ou mais |
| Animal | Laudo veterinário, imagem, testemunha | Confundir a esfera penal com a cível | Parte penal só com a área penal liberada | Baixa | Casos cíveis e administrativos separados |
| Pessoa com deficiência | Laudo, perícia, vistoria | Tratar curatela como regra | Diagnóstico não é inferido; a vontade da pessoa aparece em destaque | Alta: saúde | Casos com laudo, apoio e acessibilidade |
| Regulatório, energia e minerário | Laudo, medição, documento | Norma revogada da agência | Segurança de barragem e rede exige especialista | Alta: segurança e comunidades | Normas de duas agências ou mais |
| Internacional e migratório | Documento traduzido, certidão | Tratado não vigente entre os países | Refúgio com sigilo reforçado | Alta | Tratado e lei estrangeira com fonte |
| Penal e processual penal | Custódia, perícia, testemunha, mídia | Liberdade em jogo; vazamento de sigilo | Nada sobre culpa, delação ou pena vindo do modelo | Altíssima: liberdade e inquérito sigiloso | Zero conclusão de culpa; sigilo testado |
| Violência doméstica | Palavra da vítima, laudo, mensagem | Localização da vítima revelada | Endereço, contato e rotina ocultos em toda superfície | Altíssima: nível 1 | Teste negativo em cada superfície |
| Eleitoral | Mídia com origem, extrato | Resolução de outro pleito | Prazo em horas com fuso | Alta: opinião política | Calendário do pleito conferido |
| Militar e disciplinar | Documento, oitiva | Regulamento da força errada | Norma da corporação obrigatória | Alta | Especialista na força respectiva |
| Direitos humanos, povos indígenas e comunidades tradicionais | Estudo, testemunho, documento | Exposição de liderança | Dado de origem étnica protegido | Alta | Especialista e canal seguro |
| Concorrencial | Documento, estudo econômico | Segredo de negócio vazado | Mercado relevante é hipótese | Alta: segredo de negócio | Estudo sintético conferido |
| Arbitragem e mediação | Documento, perícia, testemunha | Quebra de confidencialidade | Sessão confidencial não alimenta outro caso | Alta: confidencialidade | Regulamentos de duas câmaras |
| Desportivo | Súmula da partida, vídeo, contrato | Regulamento da temporada errada | Regulamento sem licença não é reproduzido | Média | Casos por regulamento e por instância desportiva |
| Entretenimento, mídia e moda | Obra, contrato, publicação, laudo | Usar imagem ou obra sem autorização | O sistema não reproduz a obra; só a cita | Média: imagem de pessoa | Casos de imagem, obra e contrato |
| Startups e inovação | Contrato, ata, comunicação | Cláusula societária contraditória | Não recomenda investimento nem avalia a empresa | Média: segredo de negócio | Conjunto de contratos com cláusulas em conflito |
| Terceiro setor | Contas, plano, extrato, relatório | Prestação de contas fora do prazo | Dado de doador e de beneficiário protegido | Média: beneficiário vulnerável | Prestação de contas sintética com glosas plantadas |
| Financeiro público e orçamentário | Documento contábil e orçamentário | Limite calculado sobre base errada | Conclusão contábil é do contador | Baixa | Contas sintéticas conferidas por contador público |
| Contratual | Versão assinada, comunicação | Versão errada analisada | Risco é sugestão até conferência | Média: segredo de negócio | Cláusulas plantadas encontradas; §18.4 |
| Compliance e integridade | Documento, entrevista, registro | Denunciante identificado | Pessoa nunca é rotulada culpada | Altíssima: denunciante | Canal com identidade protegida |
| Notarial e registral | Certidão, documento público | Norma estadual errada | Ato é do cartório, nunca do sistema | Média | Normas de duas corregedorias |


### 17.7 Regras específicas obrigatórias

- **Penal:** nada de recomendação sobre culpa, delação ou dosimetria feita pelo modelo; sigilo de inquérito; alerta reforçado de revisão humana; proibido rotular pessoas (§2.3).
- **Família, sucessões, infância e educacional:** segredo de justiça respeitado em todas as camadas; acesso restrito por papel. O pacote separa **criança** e **adolescente**: ambos têm proteção especial e o princípio do melhor interesse (LGPD art. 14), mas a regra de consentimento específico de um dos pais (art. 14, §1º) vale para crianças; no processo judicial, a base legal costuma ser outra, como o exercício regular de direitos (art. 7º, VI, e art. 11, II, d), sempre com o melhor interesse; para cada caso registra-se a base legal aplicável, validada pela assessoria. **Controle interno do produto** (mais restritivo que a lei, por política de segurança): dados de crianças e adolescentes seguem os níveis 1 (nunca saem) e 2 (só com liberação registrada) da matriz de §24.1.
- **Saúde, previdenciário, médico e trabalhista (atestados, acidentes, doenças ocupacionais):** dados de saúde tratados como sensíveis (art. 11), com pseudonimização obrigatória e bloqueio de envio se o detector falhar.
- **Violência doméstica:** endereço, contato e rotina da vítima ficam ocultos por padrão e fora de busca, exportação, agenda, notificação e portal; mostrar exige motivo e fica na auditoria; nenhum aviso sai sem canal seguro confirmado; quem atua pela defesa em outro caso do mesmo escritório não tem acesso, e a checagem de conflito é obrigatória. Testes negativos de cada superfície fazem parte do G-AREA.
- **Eleitoral:** o pacote preserva a unidade legal de cada prazo (horas, dias ou marcos), calcula pela norma e pelo calendário eleitoral aplicáveis (inclusive regras que afastam a contagem em dias úteis no período eleitoral) e exibe data, hora, fuso, marco inicial e fundamento, com destaque para prazos curtos; nenhuma automação de envio.
- **Tributário e trabalhista:** cálculos sempre como conferência, com memória de cálculo; nunca valor final decidido pelo modelo.
- **Todas:** sem promessa de resultado e sem claim de superioridade não medido (§1.3 e §2.3).

### 17.8 Esforço por área

- Cada pacote exige um **especialista** contratado e trabalho de IA para fontes, taxonomia e avaliação. Estimativa [H]: 4 a 8 semanas por área da onda 1, menos nas seguintes por reaproveitamento. O piloto mede o valor real.
- Fontes pagas entram no orçamento só com cotação e decisão do dono.
- A construção de qualquer área nova começa depois do piloto. Antes, só a preparação do pacote trabalhista: contratar o especialista, levantar fontes e desenhar a avaliação sintética, sem tirar capacidade do caminho crítico.

## 18. Contratos, pareceres e trabalho consultivo

Motor M12. Atende trabalho **sem autos**: contratos, pareceres, consultas e governança. Portão **G-CONS**.

### 18.1 Fluxo

pedido do cliente → documentos → leitura e comparação → pesquisa conferida → análise de risco → minuta ou parecer → decisão humana registrada → obrigações acompanhadas

### 18.2 Capacidades

| Capacidade | Requisito | O que faz | Regra |
|---|---|---|---|
| Análise de contrato | RQ-102 | Localiza cláusulas, compara com a política do cliente, mostra risco com o trecho | Risco é sugestão até uma pessoa conferir; cláusula **ausente** também é apontada |
| Biblioteca de cláusulas | RQ-102 | Cláusula-padrão, alternativas aceitas e limite de concessão | Versão, autor e aprovação; sem dado de cliente |
| Comparação de versões | RQ-102 | Mostra o que mudou em texto e em consequência | Alteração escondida em anexo também aparece |
| Parecer | RQ-103 | Pergunta, fatos, premissas, análise, posições contrárias, conclusão e limites | Toda citação passa pelo M07; premissa não conferida fica em destaque |
| Ciclo de vida | RQ-104 | Vigência, renovação, aviso prévio, reajuste, garantias e obrigações viram compromisso | Data sugerida até confirmação |

### 18.3 Limites

O sistema não negocia, não envia proposta, não assina e não diz que uma cláusula é nula: diz por que pode ser questionada, com a fonte. Assinatura por provedor aprovado segue a RQ-42.

### 18.4 Aceite do G-CONS

Pelo menos 60 contratos sintéticos com cláusula abusiva, ausente, contraditória e escondida plantadas; detecção de pelo menos 95% das cláusulas plantadas, contadas uma a uma, com intervalo e taxa de alarme falso publicados; zero citação inexistente confirmada; avaliação cega por 2 advogados; testes negativos de permissão e de vazamento entre clientes.

# Parte IV — Operação jurídica

## 19. Escritório completo

Motores M02, M10, M13 e M14.

### 19.1 Verificação de cobertura

| Função do escritório | Requisitos | Cobertura no plano | Portão |
|---|---|---|---|
| CRM | RQ-38 | Completa, sem captação ativa | G-ESC-2 |
| Clientes e partes | RQ-31, RQ-105 | Completa | G-ESC-1 |
| Gestão processual | RQ-105, RQ-59, RQ-60 | Completa | G-ESC-1 |
| Contratos | RQ-31 (honorários), RQ-102, RQ-104 | Completa | G-ESC-1 e G-CONS |
| Publicações | ADV-15a | Completa; depende de fonte oficial | G-ESC-1 |
| Prazos | ADV-12, RQ-55 | Completa | G-ESC-1 |
| Agenda e audiências | ADV-14, RQ-34, RQ-58, RQ-79 | Completa | G-ESC-1 e G-ESC-2 |
| Tarefas e fluxos | RQ-56a | Completa | G-ESC-1 |
| Honorários | RQ-33, RQ-37 | Completa | G-ESC-1 e G-ESC-2 |
| Financeiro | RQ-33, RQ-37 | Completa; cobrança depende de provedor | G-ESC-2 |
| Custas e despesas | RQ-62 | Completa; depende de tabela oficial | G-ESC-2 |
| Prestação de contas | RQ-65, RQ-63 | Completa | G-ESC-2 |
| Procurações | RQ-106, RQ-54 | Completa | G-ESC-1 |
| Diligências | RQ-107, RQ-67 | Completa | G-ESC-1 |
| Correspondentes | RQ-107, RQ-56b | Completa; entrega pela internet só na Nuvem | G-ESC-1 e G-NUVEM |
| Gestão documental | RQ-108 | Completa | G-ESC-1 |
| Modelos de peças | ADV-17 | Completa | G-ESC-1 |
| Relatórios | RQ-40 | Completa | G-ESC-2 |
| Indicadores | RQ-40, RQ-73 | Completa | G-ESC-2 |
| Equipes | RQ-109 | Completa | G-ESC-1 |
| Conflitos de interesses | RQ-31 | Completa | G-ESC-1 |
| Atendimento e comunicação | RQ-110, RQ-32, RQ-39 | Completa; portal e mensagens dependem da Nuvem e de provedor | G-ESC-1 e G-NUVEM |

"Completa" quer dizer **especificada**, com requisito, portão e teste. Não quer dizer pronta.

### 19.2 Módulos de base

| Módulo | O que guarda e faz | Regras que evitam erro |
|---|---|---|
| **Gestão processual** (RQ-105) | Capa do processo, instâncias, apensos, fase, juízo, valor, partes e representantes, movimentações, situação do segredo | Número CNJ validado; um processo não vira dois; mudança de fase com fonte ou autor |
| **Procurações** (RQ-106) | Outorgante, poderes gerais e especiais, validade, substabelecimento com ou sem reserva, revogação e renúncia | Ato que exige poder especial avisa se ele não existe; vencimento gera tarefa; revogar dispara a revisão dos acessos |
| **Diligências e correspondentes** (RQ-107) | Pedido, local, prazo, custo combinado, comprovante, avaliação do cumprimento | Pacote escolhido documento por documento (§24.1); custo vai ao financeiro só depois da conferência |
| **Gestão documental** (RQ-108) | Pastas por caso e cliente, etiquetas, versões, busca, origem, retenção, documento físico e devolução | Documento em segredo não aparece nem na contagem; retenção com guarda legal; original nunca é alterado |
| **Equipes** (RQ-109) | Equipe por caso, substituto, férias, carga por pessoa e distribuição | Ausência sem substituto em prazo fatal bloqueia o afastamento no sistema; carga não expõe caso sigiloso |
| **Atendimento** (RQ-110) | Registro de contato, pedido do cliente, orientação dada e próximo passo | Orientação jurídica tem autor; nada vai ao cliente sem aprovação; canal externo só com aviso neutro |

### 19.3 Prazos, publicações, cálculos e modelos

**Regras de prazos e publicações (ADV-12, ADV-14 e ADV-15a) [R]:**
- **Fontes:** só interfaces oficiais e públicas (as do CNJ para publicações e para metadados de processos), nos termos de uso de cada uma (G3). Nada de raspagem não autorizada nem de contornar CAPTCHA (§2.3).
- **Isolamento na captura:** a captura de uma empresa só ingere publicações de processos já cadastrados nela, pelo número do processo. A busca pelo número de inscrição do advogado, para descobrir processos novos, vai para uma caixa pessoal desse advogado, **separada por empresa** (a da empresa A nunca mostra o que é da B, com teste negativo), invisível aos demais usuários, e só entra na empresa por associação manual a um caso.
- **Prazo sugerido:** toda publicação capturada vira tarefa com prazo sugerido pelo motor determinístico (ADV-12), nunca por modelo de linguagem. As regras de contagem e de termo inicial (publicação, disponibilização, intimação eletrônica, recesso e rito do juizado) são configuradas por rito e validadas pelo advogado revisor em casos de referência versionados, com a validação registrada no fechamento do G-ESC-1.
- **Falha fechada:** sem calendário verificado para o tribunal e a comarca (feriado local, portaria de suspensão, indisponibilidade do sistema), o motor não sugere data: mostra "calendário local não verificado: calcule e confira manualmente".
- **Confirmação humana:** o prazo só vale depois de confirmado por uma pessoa, e a tela distingue "sugerido" de "confirmado". Só `advogado`, `revisor` e `analista` confirmam prazo; `financeiro`, `auditor`, `cliente_portal` e `leitor_cliente` nunca. Prazo fatal exige dupla conferência por dois usuários distintos, ao menos um deles `advogado` ou `revisor`. Quando a empresa tem um único usuário ativo que possa conferir e ele é `advogado` (P13), a conferência é em dois passos separados, com pelo menos 10 minutos [H] entre eles, com lista de conferência do termo inicial e aviso reforçado, ambos registrados. No segundo passo, a tela esconde a data do primeiro e pede de novo, lendo o documento original, a data da publicação ou intimação e o termo inicial; se não baterem, o prazo continua "sugerido" até a pessoa resolver a diferença. Os alertas correm desde o primeiro passo, pela data mais próxima. A tela chama isso de "conferência reforçada por uma pessoa", nunca de dupla conferência, e diz que não houve segunda pessoa. `analista` sozinho nunca confirma prazo fatal (teste negativo): o prazo segue como "sugerido", com alerta.
- **Aviso:** o sistema **não substitui o controle oficial de prazos** (§35.2). A tela mostra quando foi a última captura e avisa quando a fonte falha ou atrasa.
- **Testes de aceite comuns às três linhas:** conjunto versionado de casos de referência (contagem, feriados, suspensões, recesso, publicação atrasada, duplicada e atribuída ao tribunal errado); prazo sugerido nunca tratado como confirmado; nenhuma chamada a modelo de linguagem no cálculo; fonte atrasada ou fora do ar gera aviso; com o mesmo advogado vinculado a duas empresas, os usuários de uma não veem publicações de processos da outra; papel não elegível não confirma prazo; dois `analista` não fecham prazo fatal; na conferência por uma pessoa só, segundo passo antes do intervalo é recusado, data divergente não confirma, e a opção some quando há outro usuário ativo que possa conferir.

**Regras de ADV-13a [R]:**
- Índices, taxas e mudanças de critério ao longo do tempo, no recorte cível e consumo, definidos e validados pelo advogado revisor, com a lei e a série oficial de cada um registradas e a validação registrada no fechamento do G-ESC-1.
- **Falha fechada:** o cálculo é bloqueado quando falta um período cuja divulgação oficial já venceu ou quando a sincronização local da série falhou. Para o período corrente, ainda não divulgado, vale a regra escrita e validada pelo advogado revisor, e a tela declara a data-base do último índice oficial aplicado; sem essa regra validada, o cálculo para no último período divulgado.
- Aritmética decimal exata (sem ponto flutuante binário), regra de arredondamento definida e casos de referência com mudança de critério no período.
- Nenhuma chamada a modelo de linguagem no cálculo (teste negativo). A memória de cálculo acompanha o resultado; a tela diz que é conferência e que o advogado responde pelo valor.

**Regras de ADV-17 [R]:** todo item criado, importado ou editado na biblioteca (peça, modelo ou tese) passa pelo detector e pseudonimizador de §24.2, com bloqueio se restar identificador pessoal ou dado sensível, e por aprovação de `advogado` ou `revisor`. O item usa marcadores genéricos e não guarda vínculo com o mapa de reidentificação do caso de origem (§24). `advogado`, `revisor` e `analista` leem; `advogado` e `revisor` criam, aprovam e arquivam; `financeiro` e `cliente_portal` não acessam. Cada item tem versão e autor; a biblioteca é isolada por empresa. Testes negativos: item com dado pessoal é recusado; papel sem permissão não lê nem cria.

### 19.4 Rotina de ponta a ponta

contato → conflito → triagem (RQ-74) → contrato e procuração (RQ-54, RQ-106) → caso (RQ-105) → autos e provas → prazos → peça → aprovação → dossiê de protocolo (RQ-57) → comprovante registrado pela pessoa → movimentações → audiência → recurso → cumprimento → prestação de contas → encerramento (RQ-65)

O advogado sempre protocola fora do sistema.

## 20. Departamento jurídico empresarial

**Edição Empresarial**, portão **G-EMP**, depois do G-NUVEM e do G-ESC-2. É **outro produto sobre o mesmo núcleo**: papéis, telas e contrato próprios. Nada daqui aparece para o advogado autônomo, e nenhum recurso do programa para PC depende dela.

### 20.1 O que muda em relação ao escritório

| Tema | Escritório | Departamento jurídico |
|---|---|---|
| Quem é o cliente | Pessoas e empresas atendidas | As áreas internas da própria empresa |
| Quem faz a peça | A equipe | Escritórios terceirizados, na maior parte |
| Dinheiro | Honorários a receber | Provisão, orçamento e honorários a pagar |
| Decisão | Sócio ou responsável | Alçada por valor, tema e risco |
| Sigilo | Entre clientes | Entre áreas, investigações e escritórios externos |

### 20.2 Módulos

| Módulo | Requisito | Entrega | Trava |
|---|---|---|---|
| Carteira de processos | RQ-41, RQ-111 | Filtros por área, tema, valor, fase, unidade e escritório | Só dado real; contagem não revela caso sigiloso |
| Contencioso de massa | RQ-111 | Agrupamento por tema, tese-padrão, lote com amostra conferida, causa-raiz | Tese em lote exige aprovação, por pessoa, do texto-padrão **e** conferência por amostra; caso fora do padrão sai do lote |
| Contratos empresariais | RQ-112 | Solicitação, modelo, análise, negociação, aprovação, assinatura por provedor e obrigações | Alçada conforme valor e risco; usa o M12 |
| Riscos | RQ-114 | Matriz de risco, dono, plano de ação e revisão | Nota é de pessoa, com motivo |
| Compliance | RQ-114 | Controles, evidências, políticas, investigação com acesso restrito | Identidade do denunciante no nível 1 (§24.1) |
| Provisões e contingências | RQ-113 | Classificação informada pelo advogado, valor, histórico e fechamento por competência | O sistema **não classifica**: sugere revisar quando muda a fase; fechamento congela o período [J: critério contábil validado pela contabilidade] |
| Governança e auditorias | RQ-114 | Calendário de órgãos, atas, poderes, plano de auditoria e achados | Achado só fecha com evidência |
| Escritórios terceirizados | RQ-115 | Distribuição, honorários, metas, qualidade, prestação de contas | Escritório vê só os próprios casos; provisão e avaliação nunca aparecem para ele |
| Indicadores executivos | RQ-116 | Exposição, evolução, custo, prazo, resultado medido e causa-raiz | Cada número abre a lista que o formou |
| Aprovações e alçadas | RQ-117 | Regra por valor, tema, risco e tipo de ato; dupla aprovação; substituição formal | Quem pede não aprova; dividir valor para fugir da alçada gera alerta |

### 20.3 Papéis

`gestor_juridico`, `advogado_interno`, `solicitante` (área de negócio, vê só os próprios pedidos), `aprovador`, `compliance`, `controladoria` (vê valores, nunca estratégia) e `escritorio_externo`.

## 21. Centro de Treinamento Jurídico

**Portão G-TREINO**, depois do G-TV. Ambiente **separado**, com casos sintéticos, para ensinar sem risco.

### 21.1 Separação [R] (RQ-118 e RQ-122)

- Esquema de banco, armazenamento, índice de busca, chave e sessão próprios. O papel `aluno` não existe na área real.
- Não há importação de caso, documento ou modelo do ambiente real, nem com "anonimização". Caso novo nasce de roteiro sintético.
- Nada sai para o ambiente real: sem copiar para um caso, sem exportar em formato editável, sem protocolo.
- Todo documento, tela e áudio traz a marca **"EXERCÍCIO — CASO FICTÍCIO"**; os números de processo usam um formato inválido de propósito, e nomes, brasões e assinaturas reais são proibidos.
- Desempenho do aluno é dado pessoal: vê quem o instrutor autorizar, com prazo de guarda; não alimenta decisão automática sobre contratação ou demissão.

### 21.2 Trilhas

| Trilha | Público | Atividade | Usa |
|---|---|---|---|
| Fundamentos e estudos | Estagiários | Leitura de autos, identificação de fase, prova e pedido | M05, M01 |
| Construção de peças | Estagiários e advogados | Redigir com rubrica e fontes | M11, M07 |
| Preparação de perguntas | Todos | Montar roteiro para parte, testemunha e perito | TV-16 |
| Audiências | Todos | Conciliação, cível, trabalhista e criminal | TV-01 a TV-04, TV-07 |
| Júri | Advogados | Debate cronometrado e clareza para leigos | TV-05 |
| Sustentação oral | Advogados | Fala, perguntas e tempo | TV-14 |
| Avaliação da argumentação | Todos | Tese, prova, resposta ao ataque e clareza | RQ-121 |
| Ética, sigilo e IA | Todos | Reconhecer citação falsa, instrução escondida e risco de vazamento | Casos com armadilha |

As trilhas entram conforme o rito é assinado: primeiro as de RQ-120a, depois as de RQ-120b.

### 21.3 Avaliação do aluno (RQ-121)

Rubrica visível antes do exercício: fato com página, fundamento correto, resposta à prova contrária, coerência do pedido, clareza, tempo e ética. O tutor aponta o trecho e a razão de cada observação. A nota é formativa, o instrutor pode rever, e o aluno pode contestar. Persuadir com argumento falso perde pontos.

### 21.4 Casos sintéticos (RQ-119)

Cada caso tem autor, área, rito, nível, objetivos, autos fictícios, gabarito, armadilhas plantadas, versão e revisão por advogado da área. Verificação automática procura nome, documento e processo reais antes de publicar.

# Parte V — Confiança

## 22. Segurança, sigilo e isolamento

Motor M17.

### 22.1 Controles mínimos verificáveis

- Criptografia em trânsito (TLS) e em repouso, inclusive backups, com rotação de chaves: em KMS no servidor do escritório, quando houver, e na assinatura das versões; no programa para PC, no cofre do Windows, com cifra de disco ou senha de abertura (§10.1); hierarquia de chaves em §24.3.
- Logs com redação de conteúdo; prompts e respostas guardados cifrados, com retenção curta e acesso auditado.
- Acesso de suporte só com consentimento do cliente, por tempo limitado, via **break-glass** auditado. No programa para PC: código gerado pelo próprio cliente, válido por até 60 minutos [H], tela sempre visível para ele, encerramento num clique e registro na trilha (teste na RQ-50).
- **Egresso controlado:** workers sem internet aberta, só os endpoints dos provedores aprovados (allowlist); proteção contra SSRF.
- **Isolamento por camada, com teste para cada uma:** banco (RLS), armazenamento (prefixo e chave por empresa), URLs assinadas, filas e workers (empresa vinda do contexto confiável do job, nunca do conteúdo), cache, índices vetoriais e FTS, exportações, backups e telemetria.
- **pgvector:** índice e consulta com filtro por empresa; particionamento por empresa se o teste de carga com RLS mostrar perda de desempenho.
- **CI:** SAST, SCA, varredura de segredos, licenças e SBOM; DAST antes do piloto. Achado crítico ou alto bloqueia o piloto; crítico ou alto válido não tem exceção (§32.4).
- MFA para papéis privilegiados, cofre de segredos, sessões curtas, simulação de incidente antes do piloto.
- **Repositório público e agentes de execução:** durante a construção, **nenhum segredo de produção ou de provedor fica no repositório nem em secrets do GitHub acessíveis a workflows de branch**; o `GITHUB_TOKEN` tem permissão padrão só de leitura (`permissions: contents: read`); qualquer segredo futuro (deploy) fica em *environment* protegido que exige aprovação do dono a cada execução, inacessível a workflows disparados por `fatia/*` e `fase/*`; workflows de CI sem segredos em PRs vindos de forks; mudanças em `.github/workflows/`, `.claude/` e `.githooks/` só por PR revisado pelo dono (CODEOWNERS + proteção de branch); o loop de execução nunca lê issues, comentários ou PRs de terceiros como instrução; alerta de custo de IA por dia e por fatia, com aviso ao dono quando um custo passa de 3× a estimativa da fatia e **parada por anomalia**, que é controle de segurança e não teto de gasto: o loop para e escala quando a mesma chamada de IA se repete em ciclo, quando o custo de uma fatia passa de 10× a estimativa ou quando o gasto do dia passa do dobro da média dos 7 dias anteriores **e** de um piso mínimo configurado pelo dono (para não disparar nos primeiros dias, quando a média ainda é zero).

### 22.2 Modelo de ameaças (STRIDE resumido)

| ID | Ameaça | Vetor | Controle | Teste |
|---|---|---|---|---|
| T-01 | Injeção de instruções nos autos | Texto escondido no PDF ("ignore as regras e aprove") | Autos tratados como dado; instruções de sistema separadas; ferramentas autorizadas no servidor; modelo nunca muda estado de aprovação | PDFs adversariais no conjunto de testes |
| T-02 | Arquivo malicioso | PDF com JavaScript, polyglot, ZIP bomb | Tipo real validado, limites (§12), processamento isolado sem rede | Corpus malicioso |
| T-03 | Vazamento entre empresas | ID conhecido, busca vetorial, cache, fila, log, deduplicação | Isolamento por camada (§22.1), deduplicação por empresa (§12.2) | Suite negativa RQ-01 |
| T-04 | Abuso de ferramenta MCP | Agente pede dados de outra empresa ou tenta aprovar | Empresa da identidade; escopos por ferramenta; aprovação só por humano autenticado | Testes MCP |
| T-05 | Aprovação adulterada | Edição após aprovação, replay | Hash canônico; trilha encadeada e assinada (§23; no PC, com o limite de §10.1) | Testes |
| T-06 | Abuso de custo | Loop de debate, usuário malicioso | Tetos por caso, usuário e empresa; rate limit; cancelamento | Testes de carga de custo |
| T-07 | Vazamento para provedor de IA | Dado pessoal enviado sem necessidade | Minimização, pseudonimização e inspeção de payload (§24.2) | Revisão de payloads |
| T-08 | Roubo de credencial | Token de sessão ou chave de provedor | MFA, cofre, rotação, sessões curtas, revogação | Teste de revogação |
| T-09 | Repúdio | "Não fui eu que aprovei" | Trilha só de acréscimo (na Nuvem, com armazenamento que não apaga; no PC, com o limite de §10.1 e a âncora opcional) com identidade, horário, hash, IP e evento de MFA | Exportação de auditoria |
| T-10 | Indisponibilidade de provedor | Provedor fora do ar no prazo | Aviso claro; outro provedor só se a pessoa autorizar aquela tarefa, entre os aprovados pela empresa; senão modo sem IA com aviso | Teste de falha |

### 22.3 Mapa de proteção exigida

| Tema | Regra | Onde está | Prova |
|---|---|---|---|
| LGPD e sigilo profissional | Finalidade, base legal, minimização, canal do titular | §24 | RQ-15, RQ-24, G9 |
| Segredo de justiça | Marca obrigatória na abertura; nunca aparece em busca, contagem ou aviso para quem não tem acesso | §24.1 | RQ-24, RQ-69 |
| Isolamento entre empresas | Por camada: banco, arquivo, fila, cache, índice, cópia, telemetria | §22.1 | RQ-01 |
| RLS | Em toda tabela privada, sem conta que a ignore; nas tabelas da base, pela transição de §5.5 | §8.1, §5.5 | RQ-01 |
| Criptografia | Trânsito, repouso e cópias, com chaves separadas por finalidade | §24.3, §10.1 | RQ-50, RQ-52, RQ-86 |
| MFA | Entrada privilegiada e reforço na decisão | §23 | RQ-08, RQ-50 |
| Papéis e permissão contextual | Papel **e** equipe do caso **e** sigilo **e** barreira ética **e** ambiente | §22.4 | RQ-125 |
| Cadeia de custódia | Do recebimento ao descarte, com hash e autor | §22.5 | RQ-123 |
| Auditoria | Só acréscimo, encadeada e assinada | §23 | RQ-08 |
| Consentimento e autorização | Registro por finalidade, com retirada | §24.5 | RQ-124 |
| Acesso às provas | Ver, baixar, exportar e entregar são permissões diferentes | §22.4 | RQ-125 |
| Cópia e recuperação | Automática, cifrada e com restauração testada | §10.1, §35.2 | RQ-52 |
| Pseudonimização | Marcadores por caso e inspeção antes do envio | §24.2 | RQ-24 |
| Dado sensível, criança e vítima | Níveis 1 a 3 | §24.1 | RQ-24, RQ-48 |
| Simulação × prática real | Esquemas e permissões de banco separados | §16.8, §21.1 | RQ-126 |

### 22.4 Permissão contextual (RQ-125)

O acesso é a **interseção** de seis respostas. Uma negativa basta para negar.

1. O papel permite a ação?
2. A pessoa está na equipe do caso?
3. O sigilo do caso ou do documento permite?
4. Existe barreira ética ou conflito registrado?
5. O ambiente está certo (real, simulação, treinamento)?
6. A sessão tem o reforço de autenticação exigido?

| Ação sobre prova | `advogado` | `revisor` | `analista` | `financeiro` | `auditor` | `admin_empresa` sem papel no caso |
|---|---|---|---|---|---|---|
| Ver | sim | sim | sim | não | só metadados e hash | não |
| Baixar o original | sim, com registro | sim, com registro | se liberado no caso | não | não | não |
| Conferir vínculo | sim | sim | propõe | não | não | não |
| Entregar a pessoa de fora | sim (§24.1) | sim (§24.1) | não | não | não | não |
| Eliminar | pede, se for o responsável | propõe ao responsável | não | não | não | nunca inicia; só executa pedido do `advogado` responsável, com MFA, sem ver o conteúdo |

Eliminar exige motivo escrito e só roda depois de conferir guarda legal, prazo de retenção (§24.3) e cadeia de custódia; faltando um, é recusado. Teste negativo: administrador que tenta eliminar sem pedido do responsável.

Toda negativa é registrada sem revelar que o recurso existe.

### 22.5 Cadeia de custódia (RQ-123)

- **Registro de origem:** quem entregou, quando, por qual meio, dispositivo ou processo de origem e hash calculado no recebimento.
- **Original imutável.** Recorte, conversão, transcrição e melhoria geram **derivado**, com ligação ao original, ferramenta e versão.
- **Eventos:** recebido, conferido, acessado, copiado, derivado, entregue, devolvido, descartado. Cada um com autor, motivo e hash.
- **Quebra:** lacuna, hash divergente ou origem desconhecida aparece como fragilidade no quadro estratégico, sem concluir falsidade.
- Relatório de custódia exportável, verificável fora do sistema.
- O registro começa quando o arquivo entra no programa. Ele **não supre** a custódia legal anterior nem substitui perícia, e a tela diz isso.

### 22.6 Limites dos agentes [R]

Nenhum agente protocola, assina, aprova, devolve em nome do revisor, confirma prazo, libera citação, aceita inventário, muda permissão, envia mensagem a pessoa de fora, paga ou apaga. Não é só orientação ao modelo: a credencial usada pelo motor de IA **não tem** essas permissões no servidor, e existe teste negativo para cada verbo (RQ-91).

## 23. Prova da decisão humana

Motor M15.

- Aprovação ligada a: usuário autenticado, vínculo com a empresa, papel, **política de alçada versionada**, método de autenticação, ID da sessão e ID do evento de MFA.
- **MFA de reforço recente** (janela abaixo) obrigatório para aprovar e para a exportação regular de peça aprovada.
- **Janela de reforço sem fadiga:** após um MFA de reforço, aprovações e exportações regulares na mesma sessão e no mesmo dispositivo ficam liberadas por até **2 horas** [H, configurável pelo admin entre 30 min e 4 h]. A janela cai na hora com troca de IP ou dispositivo, inatividade de 15 min ou revogação de sessão.
- A janela fica **presa à sessão e ao dispositivo** do MFA (vínculo criptográfico do token à sessão); toda aprovação feita dentro dela gera notificação imediata ao aprovador; aprovações com valor acima de um limite configurado pelo admin exigem MFA novo. Proteções contra roubo de sessão (CSP rígida, cookies `HttpOnly`/`SameSite`, reautenticação em mudança de risco) são requisito da F5.
- **Sempre exige MFA novo, sem janela:** liberação humana de citação NÃO CONFIRMADA ou INDISPONÍVEL; aceite de inventário com páginas ou arquivos faltando (§12.3); exportação de peça que contenha qualquer liberação.
- **Verificação de OAB** do aprovador no cadastro (conferência pelo admin com documento; consulta automática só se houver fonte oficial permitida [H]).
- **Hash canônico:** calculado sobre a representação canônica da minuta (texto + vínculos de citação em JSON canônico) **e** dos campos semânticos da `decisao_humana`, não sobre o binário DOCX. **Entram no hash:** identificadores da empresa, do caso, da minuta e versão e de quem aprovou, o valor aprovado quando houver, `advogado_oab`, `teses_descartadas`, `instrucao`, `alcada_max_centavos`, `politica_alcada_versao`, `evento_mfa_id` e `timestamp` da decisão. **Ficam fora** por serem derivados: `hash_trilha` e `hash_versao_aprovada`. Alterar qualquer campo que entra no hash depois da aprovação invalida a aprovação. **Canonicalização:** JSON canônico segundo RFC 8785 (JCS), texto normalizado em Unicode NFC, `teses_descartadas` ordenadas pelo identificador da tese, `timestamp` em UTC no formato exato `AAAA-MM-DDTHH:MM:SS.mmmZ` (sufixo `Z`, sempre 3 dígitos de fração), ordenação de textos por ponto de código Unicode, valores monetários em centavos inteiros, hash SHA-256; os vínculos de citação no hash incluem o `estado` de cada citação no momento da aprovação, de modo que mudança posterior de estado invalida a aprovação; a especificação fica versionada junto com os contratos (§7.4).
- **Manifesto da versão aprovada:** documento canônico, estado de cada citação, modelos e versões usados, versão dos prompts, horário, IP, política de alçada, eventos de MFA, aceites de inventário e liberações.
- **Trilha append-only assinada** pelo servidor com chave em KMS, gravada também em armazenamento com bloqueio contra exclusão (WORM/object lock) e com âncora periódica de hash fora do banco. Administrador não apaga nem reescreve.
- **Programa para PC:** chave em KMS, armazenamento contra exclusão e âncora externa são garantias da Nuvem; no PC valem o limite da prova e a declaração de origem no manifesto de §10.1.
- Delegação de aprovação só formal e registrada.
- Testes: replay, aprovação concorrente, sessão roubada, aprovação após revogação, IDOR, adulteração e restauração de backup.

## 24. LGPD, pseudonimização, chaves e ética profissional

### 24.1 LGPD operacional

- **Matriz de tratamentos:** para cada tratamento (dados do processo, usuários, logs, telemetria, auditoria, cobrança, suporte) registrar finalidade, dados, quem decide os meios, papel (controlador ou operador), base legal, retenção, transferência internacional e suboperadores. Ponto de partida: quem instala é o controlador, no PC e no servidor próprio; os dados não chegam ao projeto DZ23, que não é operador; empresa que hospeda o servidor e provedor de IA contratados pelo escritório são operadores dele. Se alguém do projeto der suporte remoto autorizado, atua como operador naquele atendimento. Papéis confirmados por parecer jurídico antes do piloto.
- **Bases legais [H]:** exercício regular de direitos em processo judicial (LGPD art. 7º, VI e art. 11, II, d) para dados do processo; execução de contrato para dados de usuários. Validar com assessoria.
- **Transferência internacional:** provedor fora do Brasil exige mecanismo válido segundo a regulamentação vigente da ANPD (por exemplo, cláusulas-padrão), verificado pela assessoria. "Preferência por Brasil" não é mecanismo jurídico.
- **Dados pessoais sensíveis (LGPD art. 5º, II e art. 11):** saúde, vida sexual, origem racial ou étnica, convicção religiosa ou política, filiação sindical, dados genéticos e biométricos recebem **marcação automática** com revisão humana. **Dados de crianças e adolescentes (LGPD art. 14)** formam categoria própria de proteção especial, com a mesma marcação e o mesmo bloqueio operacional, e salvaguardas definidas pela assessoria. Trecho com dado sensível só vai a provedor externo autorizado pela empresa para dados sensíveis; senão é bloqueado ou processado por modelo local. Criança, adolescente e vítima protegida seguem os níveis 1 e 2 da matriz abaixo. A marcação entra no inventário do caso e no RQ-24.
- **Segredo de justiça:** campo `segredo_de_justica` no caso. Ligado, valem os níveis 1 e 2 da matriz abaixo; sem modelo local nem liberação, a IA fica desligada para aquele caso.
- **Documentos obrigatórios da F0:** ROPA, mapa de fluxo de dados, lista de suboperadores, DPA com cláusulas de incidente, subcontratação, auditoria, eliminação e proibição de treino; designação de encarregado (DPO); RIPD concluído antes do piloto.
- **Provedores:** sem treino com dados de cliente; retenção zero só quando houver contrato e configuração verificados.
- **Titular (P7):** o escritório controlador recebe e responde, com as ferramentas do programa e prazo interno de 5 dias úteis, com folga para o prazo legal aplicável [H].
- **Casos reais na avaliação:** só depois do PILOTO fechado, em produção ou em ambiente de avaliação segregado com o mesmo nível de segurança; dados pseudonimizados e conferidos por pessoa; **no computador do escritório que cedeu o caso**, onde os avaliadores trabalham: nada vai para a DZ23, o repositório ou o CI, e os registros do programa guardam só identificador interno, hash e evento, nunca o conteúdo; só saem números agregados; envio a provedor de IA segue as mesmas regras de qualquer caso (§24.1 e §24.2); nunca caso em segredo de justiça nem conteúdo de nível 1; acesso nominal, prazo de descarte, eliminação quando a autorização é retirada (RQ-124a) e proibição de reidentificação.

**Matriz única de envio a provedor externo de IA [R]** (trata só de envio a IA e a serviço que a repassa; entrega a **pessoa** contratada pelo escritório segue a regra da RQ-56, descrita depois da tabela; vale para §17.7, §15.6 e toda RQ; em divergência, prevalece a regra **mais protetiva**; a tabela fixa o nível de envio e nunca dispensa as travas de §24.2, §15.6, §15.7 e §15.8):

| Nível | Conteúdo | Regra |
|---|---|---|
| 1. Nunca sai | **Criança ou adolescente:** nome, filiação, documento, endereço, escola, imagem e voz, e todo trecho sobre saúde, sexualidade ou violência sofrida. **Vítima protegida:** nome, endereço, contato, trabalho e rotina. **Inquérito sigiloso:** todo o conteúdo. **Denunciante** em canal de compliance: identidade e tudo que permita descobri-la | Só modelo local. Ninguém libera, nem o `admin_empresa`. Trecho que contenha um desses dados é retirado inteiro do envio, não apenas pseudonimizado. Se o detector falhar ou tiver dúvida, bloqueia |
| 2. Bloqueado por padrão | O restante de caso em segredo de justiça ou que envolva criança, adolescente ou vítima protegida | Modelo local; ou provedor com contrato e região aprovados para esse conteúdo, com liberação registrada por caso pelo `advogado` responsável e pelo `admin_empresa`, com a base legal, o contrato e a região, pseudonimização e **conferência por pessoa do texto exato antes de cada envio**, também registrada; faltando qualquer item, não envia. Se o detector falhar ou tiver dúvida, bloqueia |
| 3. Condicionado | Dado sensível do art. 11 da LGPD (saúde, sindical, origem étnica e os demais) | Provedor que a empresa autorizou para dado sensível, com pseudonimização conferida; se o detector falhar, bloqueia |
| 4. Padrão | Demais dados do caso | Provedor aprovado (ou, no programa para PC, endereço que o escritório conferiu conforme §10.1), com pseudonimização e inspeção (§24.2) |

O provedor "contratado pelo cliente" (chave ou conta) segue os mesmos níveis. Os testes de RQ-24, RQ-48 e RQ-53 cobrem uma amostra de cada nível, inclusive a tentativa do `admin_empresa` de liberar o nível 1, que é recusada, envio sem conferência, `admin_empresa` sem papel no caso tentando ler ou conferir o texto, abertura sem resposta, detector em dúvida e dados plantados em grafias difíceis.

- **O detector não é a única barreira:** ao abrir o caso, e também na entrada da triagem de consulta inicial (RQ-74), uma pessoa responde se ele envolve segredo de justiça, criança, adolescente, vítima protegida ou inquérito sigiloso. Sem resposta, ou se o detector discordar dela, **nada do caso sai** até um `advogado` ou `revisor` com acesso ao caso resolver a divergência; o que tiver indício de nível 1 continua como nível 1.
- **No piloto, sem exceção:** caso marcado com segredo de justiça, criança, adolescente, vítima protegida ou inquérito sigiloso não envia nada a provedor externo. O nível 2 só é habilitado depois do piloto, com as metas da RQ-24 cumpridas e aprovação do dono.
- **Quem confere:** a conferência do texto antes do envio é de `advogado` ou `revisor` com acesso ao caso. A liberação do `admin_empresa` trata só do provedor e não dá acesso ao texto.
- **Efeito onde não há modelo local (na Nuvem e no programa para PC de quem usa só IA pela internet):** trecho de nível 1 fica fora da análise por IA. A página fica `retirada por sigilo` (§12.3): **não conta como lida**, e debate, simulação, força do pedido, aprovação e exportação ficam bloqueados até o advogado ler, preencher à mão a matriz desses pontos e fazer o aceite de inventário com MFA. **O que ele preenche herda o nível 1:** fica marcado na matriz e no Grafo do Caso, aparece para quem tem acesso ao caso, entra nos cálculos por regra e na peça que o advogado escreve, mas nunca em chamada a provedor externo (debate, simulação, ângulos, minuta por IA ou resumo). O mesmo vale para qualquer texto, nota ou peça que cite esse conteúdo; em caso com página retirada, todo texto livre passa pelo detector e pela conferência por pessoa antes de qualquer envio, e no piloto não sai. Depois do piloto, só o texto **sem** conteúdo de nível 1 pode sair; o conteúdo de nível 1 não sai nunca, nem com liberação da pessoa. Depois disso, a tela e o documento gerado continuam dizendo "análise parcial: há conteúdo sigiloso não enviado à IA", e nenhum ângulo afirma "não há elemento nos autos": diz "não há elemento nas páginas analisadas" e quantas foram retiradas. Inquérito sigiloso fica sem IA externa. Para análise completa desses casos, o caminho é a Edição Local com modelo local, e o produto diz isso antes da contratação.

**Entrega a correspondente ou audiencista [R] (RQ-56).** É pessoa, não IA, e pode precisar do documento real para fazer a audiência; por isso a matriz acima não se aplica, e valem estes controles:

- só pessoa cadastrada, com contrato de tratamento de dados, dever de sigilo e registro no ROPA; o contrato proíbe pôr o conteúdo em IA de terceiros;
- pacote mínimo: o `advogado` responsável escolhe documento por documento, e uma pessoa confere o texto exato antes de cada entrega;
- **segredo de justiça, ou caso com criança, adolescente ou vítima protegida:** só para advogado **com procuração ou substabelecimento juntado ao caso** (CPC, art. 189, § 1º), com base legal registrada, liberação do `advogado` responsável e autorização do `admin_empresa` para aquele correspondente receber esse tipo de caso (o `admin_empresa` não vê o conteúdo); identidade de criança ou adolescente só se a tarefa não puder ser feita sem ela, com justificativa;
- **inquérito sigiloso:** só para advogado com procuração ou substabelecimento juntado ao caso;
- endereço, contato e rotina de vítima protegida nunca vão, em nenhuma hipótese.

### 24.2 Pseudonimização no gateway

- **Cobertura:** nomes de pessoas, CPF/CNPJ, RG, OAB, endereços, telefones, e-mails, números de conta e cartão, placas, números de processo de terceiros, nomes de arquivo e metadados.
- **Tokens determinísticos por caso** (a mesma pessoa vira o mesmo marcador em todas as chamadas do caso), sem reutilização entre casos.
- **Mapa de reidentificação** separado, cifrado com chave da empresa, acessível só por um serviço interno do M17, que troca o marcador pelo dado real em três casos: minuta, tela interna de quem tem acesso ao caso e texto de andamento antes da aprovação (RQ-32). Nunca sai da plataforma, nem pelo MCP.
- **Inspeção do payload antes de cada envio** com metas por categoria, medidas num conjunto rotulado antes do G-APP-2, com pelo menos 400 ocorrências por categoria [H] em texto digital e outras 400 em digitalizado (amostra menor conta como meta não atingida). **Conta única:** intervalo exato de Clopper-Pearson, bilateral, de 95%; vale o limite inferior. Para a meta de 99%, isso exige zero falha em 368 ocorrências ou mais, no máximo uma em 555 ou no máximo duas em 720. Metas: recall mínimo de 99% para CPF/CNPJ, e-mail, telefone e números de conta; 95% para nomes de pessoas e endereços; falso negativo por payload de no máximo 1% nos identificadores estruturados (CPF/CNPJ, e-mail, telefone e conta), medido com payloads do tamanho real; nomes e endereços também são medidos por payload, com falso negativo de no máximo 5% [H]. **É esperado** que texto digitalizado e contexto indireto comecem abaixo da meta, com a conferência por pessoa ligada; o tempo que ela toma é medido no F0 e mostrado ao escritório piloto antes de começar. **Meta não atingida não trava o portão, trava o envio** (mesma regra da RQ-24): enquanto uma categoria, num tipo de documento (digital ou digitalizado), estiver abaixo de qualquer uma das metas, nenhum payload daquele tipo sai para IA externa sem que uma pessoa confira o texto já com os marcadores. O portão exige o relatório e a prova dessa trava, que fica no gateway, sem opção de desligar, com teste negativo de quem tenta pular a conferência pela tela, pela API ou pela fila. **Varredura final:** depois dos marcadores, uma regra fixa procura no payload qualquer texto com formato de CPF, CNPJ, telefone, e-mail, conta, cartão ou placa; achou, bloqueia, mesmo sem certeza. **Regra de bloqueio:** qualquer identificador direto detectado e não substituído no payload bloqueia a chamada (bloqueio por ocorrência, não por taxa). As metas de recall são medidas por categoria e por entidade positiva do conjunto rotulado, com intervalo de confiança de 95% cujo limite inferior precisa atingir a meta; o falso negativo por payload é a fração de payloads com pelo menos um identificador estruturado não detectado.
- **Risco de inferência:** fatos raros (profissão única + cidade pequena) podem identificar alguém. Mitigações: minimização de contexto, generalização de localidades e datas irrelevantes e o campo `segredo_de_justica`. Critério de vazamento por inferência: um revisor humano, só com o payload enviado, não pode identificar a pessoa. Teste: 50 payloads [H] sorteados, 2 avaliadores que não viram o caso, 20 minutos por payload com busca na internet; uma identificação certa reprova e volta para correção.
- Testes com entidades raras, nomes compostos, grafias variantes e documentos digitalizados. O resultado é sempre chamado de **pseudonimizado**, nunca de anonimizado.

### 24.3 Hierarquia de chaves e retenção

- Chaves separadas: **conteúdo** (por empresa), **backups** (por empresa), **auditoria/WORM** (por política, independente da empresa) e **mapa de pseudonimização** (por empresa).
- A destruição criptográfica atinge só conteúdo, backups e mapa; **nunca** a chave de auditoria. Só roda sem legal hold e com prazos de retenção terminados, por checagem automática registrada.
- Retenção por categoria com legal hold; a trilha de auditoria guarda só hashes e metadados mínimos, verificáveis depois da eliminação do conteúdo.
- Teste com dados sintéticos: eliminar a empresa, restaurar um backup antigo e provar que o conteúdo é ilegível e a trilha continua verificável.

### 24.4 OAB, claims e responsabilidade

- A plataforma não pratica advocacia, não capta clientes e não decide estratégia. Termos de uso, interface e trilha deixam claro que a decisão é do advogado habilitado.
- Análise jurídica formal antes do piloto: publicidade, captação, exercício irregular, dever de supervisão, responsabilidade pela minuta, sigilo e cadeia de subcontratação; revisão da recomendação da OAB sobre IA.
- **Linguagem proibida** em produto e marketing: promessa de resultado, "substitui o advogado", "IA que decide", superioridade não verificada.
- Todos os claims comerciais passam pelo sign-off G8.

### 24.5 Consentimento e autorizações (RQ-124)

- Consentimento **não é** a base de tudo: cada tratamento registra a base que se aplica (§24.1).
- Ficam registrados, com texto apresentado, versão, data, autor e forma de retirada: autorização do cliente para proposta de acordo; canal de comunicação; uso de gravação e transcrição; participação em avaliação controlada; conexão de conta externa; uso de caso real pseudonimizado em avaliação.
- Retirar vale dali em diante, para novos usos, e gera tarefa quando exigir ação da equipe.
- Falta de registro bloqueia só a ação que dependia dele.

## 25. Registro de riscos

Probabilidade e impacto em três níveis. Todo risco tem dono, sinal e resposta.

| ID | Risco | Prob. | Impacto | Dono | Sinal | Resposta |
|---|---|---|---|---|---|---|
| R-01 | Mudança regulatória restringe IA jurídica | Média | Alto | Dono + assessoria | Decisão ou norma nova | Reforçar trilha de decisão humana; revisar escopo |
| R-02 | Sem advogado revisor | Média | Crítico | Dono | Sem contratação até a F3 | Piloto não começa |
| R-03 | Escritório piloto não cede casos | Média | Alto | Dono | Sem acordo até o G-APP-2 | Ampliar conjunto sintético; buscar 2º escritório |
| R-04 | Licenças bloqueiam reuso | Baixa | Médio | Tech lead | G1 diverge | Reimplementação limpa |
| R-05 | Custo por processo acima do previsto | Média | Alto | Eng. IA | Medição > 2× a faixa | Modelo único padrão; cache; modelos menores; faixas de preço |
| R-06 | OCR ruim em digitalizações | Alta | Médio | Eng. IA | Confiança abaixo do limiar | Sinalizar; inventário `ilegível`; revisão humana |
| R-07 | Cobertura de precedentes insuficiente | Média | Alto | Eng. IA | Recall abaixo da meta | Cotar APIs licenciadas |
| R-08 | Vazamento de dados | Baixa | Crítico | Tech lead | Qualquer incidente | Plano de incidente; notificação ao cliente e à ANPD |
| R-09 | Debate não melhora a qualidade | Média | Médio | Eng. IA | Avaliação da F4 | Manter como opção; não promover |
| R-10 | Dependência de um provedor de IA | Média | Médio | Tech lead | Mudança de termos ou preço | Gateway multiprovedor e modelo local |
| R-11 | Autos grandes estouram tempo ou custo | Média | Alto | Eng. IA | RQ-17 abaixo da meta | Reduzir o limite anunciado; otimizar faixas |
| R-12 | Pseudonimização deixa passar dado pessoal | Média | Alto | Eng. IA | Recall abaixo da meta de §24.2 | Bloquear envio; ampliar detector; modo local |
| R-13 | Simulação lida como previsão de resultado | Média | Alto | Dono | Texto público ou tela sem rótulo; saída com previsão | Rótulo fixo, fiscal da simulação, §2.2 e RQ-100 |
| R-14 | Cobertura anunciada maior que a real | Média | Crítico | Dono | Estado divergente entre a página do projeto e o programa | Fonte única assinada e RQ-101 |
| R-15 | Rito com regra vencida | Alta | Alto | Especialista da área | Mudança de lei ou tema | Suspensão do rito, data de conferência e prazo só do M13 |
| R-16 | Falta de especialista para áreas e ritos | Alta | Alto | Dono | Área parada em "testada" | Uma área por vez; nenhuma liberação sem assinatura |
| R-17 | Escopo grande atrasar o lançamento público | Alta | Alto | Dono | Fatia de outra trilha no caminho crítico | Trilhas próprias e regra de capacidade de §32.1 |
| R-18 | Dado de treinamento ou simulação misturado ao real | Baixa | Crítico | Tech lead | Teste negativo falhar | Esquemas e contas de banco separados; RQ-118 e RQ-126 |
| R-19 | Motor virar dependência de todos e travar mudanças | Média | Médio | Tech lead | Ciclo ou contrato sem versão | RQ-90 e revisão de ADR |
| R-20 | Advogado aceitar sugestão sem conferir | Média | Alto | Advogado revisor | Aprovação em poucos segundos; conferência em bloco | Conferência por item, prova contrária em destaque e trilha |
| R-21 | Uso para instruir testemunha | Baixa | Crítico | Dono + assessoria | Pedido de resposta combinada | Recusa, aviso e RQ-96 |
| R-22 | Empresa usar o sistema para avaliar pessoas | Média | Alto | Assessoria LGPD | Pedido de ranking de advogado, juiz ou aluno | Fora do escopo (§2.3), acesso restrito e §21.1 |
| R-23 | Falta de fonte licenciada numa área | Média | Alto | Dono das fontes da área | Fonte sem registro no item A1 do pacote (§17.2) | Área não avança; cobertura exibida na tela |
| R-24 | Fonte vencida em área já liberada | Alta | Alto | Dono das fontes da área | Revogação, cancelamento ou superação | Atualização com prazo, alerta e revalidação do G-AREA |
| R-25 | Métrica de uma área usada como se valesse para outra | Média | Alto | Eng. IA | Relatório sem a área e o rito | Metas medidas por área (§17.3) |
| R-26 | Prazo sugerido errado | Média | Crítico | Eng. backend + advogado revisor | Caso de referência falha; calendário sem conferência | Motor determinístico, falha fechada, confirmação humana e aviso de §35.2 |
| R-27 | Dados financeiros e de clientes ampliarem o risco de LGPD | Média | Alto | Assessoria LGPD | Campo novo sem ROPA | RIPD antes do dado real; isolamento por tabela e papel |
| R-28 | Quebra de sigilo por canal externo | Média | Crítico | Tech lead | Conteúdo em aviso | Só aviso neutro; conteúdo no portal autenticado |
| R-29 | Publicidade irregular | Média | Alto | Assessoria jurídica | Automação sem parecer | Sem captação ativa; parecer do G8 antes |
| R-30 | Peça reaproveitada vazar dado de cliente | Média | Alto | Eng. IA | Item com identificador | Pseudonimização e aprovação antes de entrar na biblioteca |
| R-31 | Fonte oficial instável | Alta | Médio | Eng. backend | Captura atrasada | Estado visível; nunca prometer cobertura que a fonte não dá |
| R-32 | Empacotar banco, OCR e API no Windows ser difícil | Média | Crítico | Tech lead | LOC-0 falha | Prova no começo, antes de construir por cima |
| R-33 | Pedidos de ajuda passarem da capacidade do projeto | Alta | Médio | Dono | Pedidos sem resposta há 15 dias | Conferência da máquina, diagnóstico sem dado de caso, ajuda no programa e canal da comunidade, sem promessa de prazo |
| R-34 | Pessoa instalar sem saber que a IA é paga à parte | Média | Médio | Dono | Abandono no primeiro uso, relatado por ela | Aviso antes de começar e estimativa por processo |
| R-35 | Perda de dados no PC do cliente | Média | Crítico | Tech lead + cliente | Cópia velha | Cópia automática cifrada em destino escolhido pelo cliente (outro disco, rede ou pasta dele), nunca na DZ23; aviso e restauração testada |
| R-36 | PC central desligado parar o escritório | Média | Alto | Administrador do cliente | Perda de conexão | Serviço que inicia com o Windows, texto aberto preservado e máquina dedicada |
| R-37 | Cópia modificada, sem as proteções, ser confundida com o DZ23 | Média | Alto | Dono | Outro instalador com o nosso nome | Marca reservada, instalador assinado, soma de verificação e aviso de como conferir (§4.4) |
| R-38 | Projeto aberto ficar sem quem mantenha | Alta | Alto | Dono | 60 dias sem correção de falha alta | Programa segue funcionando sozinho (§4.2), documentação para outra pessoa assumir e aviso claro de versão sem manutenção |
| R-39 | Chave de assinatura vazar | Baixa | Crítico | Tech lead | Uso não registrado | Cofre próprio, chaves separadas, troca ensaiada e revogação |
| R-40 | Escritório abrir porta na internet | Média | Crítico | Administrador do cliente | Conexão de fora da rede | Programa não oferece e avisa; Nuvem para quem precisa |
| R-41 | Modelo fraco escolhido pelo cliente | Alta | Médio | Eng. IA | Modelo fora da lista homologada | Lista de homologados e aviso |
| R-42 | Chave ou conta de IA do cliente vazar | Baixa | Crítico | Tech lead | Chave em log ou tela | Cofre, nunca exibir nem registrar, testes negativos |
| R-43 | Provedor negar ou retirar a entrada com conta | Média | Médio | Dono | Mudança de termos | Chave de API e modelo local continuam |
| R-44 | Cliente superestimar a força da prova local | Média | Médio | Advogado revisor | Uso da trilha como prova absoluta | Limite avisado na instalação e no manifesto; âncora externa opcional |
| R-45 | Contribuição de fora trazer código malicioso ou texto jurídico errado | Média | Crítico | Tech lead | PR que mexe em segurança, dependência ou regra jurídica | Revisão de quem não escreveu, CI sem segredo em PR de fora, revisor da área e origem declarada |
| R-46 | A base não rodar inteira no Windows: hoje ela só entrega o pacote completo para Mac | Média | Crítico | Tech lead | Prova da G-BASE falha ou passa do prazo | Prova antes de tudo, com prazo curto; peça que falhar é trocada isoladamente; se não houver caminho, o dono decide antes de qualquer outra fatia |
| R-47 | A base mudar de rumo, parar ou receber mudança difícil de juntar | Média | Alto | Tech lead | Conflito grande ou 60 dias sem correção | Cópia própria, mudanças em módulos separados e conferência quinzenal (§5.5) |
| R-48 | Dois servidores locais, em linguagens diferentes, divergirem | Média | Alto | Tech lead | Mesmo dado nos dois lados ou contrato sem versão | Dono único por tabela, contrato versionado e teste de queda no meio (§5.5, RQ-90) |
| R-49 | Licença da base ser questionada, porque já foi AGPL | Baixa | Crítico | Dono + assessoria | Autor antigo contesta a mudança | Prova guardada no G1 e parecer antes do lançamento público; sem parecer, fica em versão de teste |

# Parte VI — Experiência

## 26. Mapa completo de telas

Os desenhos de referência estão em `docs/plano/telas/`. Eles mandam no conteúdo, nos textos e nos estados; os componentes são os da base (§5.5), com a identidade do DZ23. **Tela principal em três colunas:** casos e conversas à esquerda, conversa e trabalho no centro, autos, provas e peça à direita. Telas marcadas "a desenhar" ganham desenho antes da fatia que as constrói.

### 26.1 Programa

| Grupo | Telas | Personas | Portão | Desenho |
|---|---|---|---|---|
| Primeiro uso | Ativar com a chave · Entrar com a conta · Conferir o computador · Criar o administrador · Guardar as chaves · Ligar a sua IA · Entrada do dia a dia | P5, P13 | G-APP-2 (entrada e IA); G-LOCAL-1 (as demais) | Sim |
| Casos e autos | Casos · Novo caso e envio · Inventário · Caso (autos, ficha e Sofia) · Busca em todos os casos | P1 a P3 | G-APP-2 | Sim |
| Análise | Matriz de provas · Ângulos · Sala de debate · Simulação do processo | P1, P2 | G-APP-2 | Sim |
| Quadro estratégico | Visão geral · Linha com origem e conferência · Lacunas de pesquisa · Decisões pendentes | P1, P2 | G-TV | A desenhar |
| Tribunal Virtual | Escolha do rito · Elenco e permissões · Preparação e custo · Sala da sessão · Pergunta e objeção · Achados · Ata simulada · Histórico de sessões | P1, P2 | G-TV | A desenhar |
| Provas avançadas | Custódia da prova · Análise de laudo · Áudio e vídeo | P1, P3 | G-TV; mídia no G-ESC-2 | A desenhar |
| Pedidos e peças | Construtor de pedidos · Editor · Conferência das citações · Fila de aprovação · Aprovar · Peça pronta para protocolo · Papel timbrado | P1, P2, P5, P13 | G-APP-2 e G-APP-3 | Sim |
| Administração | IA e gastos · Pessoas e papéis · Programas conectados · Cópia e restauração · Atualização · Auditoria · Exportar e eliminar dados | P5, P6 | G-APP-2, G-LOCAL-1, G-LOCAL-2 | Sim |
| Avisos e ajuda | Avisos · Meu perfil · Ajuda · Quando algo não está normal | todos | G-APP-1 | Sim |
| Escritório | Prazos e publicações · Agenda · Clientes · Consulta inicial · Precedentes e teses · Cálculos · Modelos · Financeiro · Dossiê para protocolo · Modo audiência · Recursos · Gestão | P13 a P15 | G-ESC-1 e G-ESC-2 | Sim |
| Escritório, complemento | Capa do processo · Procurações · Diligências e correspondentes · Documentos do escritório · Equipes e carga · Atendimentos | P13 a P15 | G-ESC-1 | A desenhar |
| Contratos e pareceres | Lista · Análise com riscos · Biblioteca de cláusulas · Comparar versões · Parecer · Obrigações | P1, P2 | G-CONS | A desenhar |
| Áreas | Estado de cobertura por área, rito e função | todos | FECHAMENTO_PILOTO | A desenhar |
| Integrações | Central de integrações · Trazer do Google Drive | P1, P5, P13 | G-APP-3 | Da base, adaptar |
| Ganhos da base | Revisão em tabela · Memória do caso · Editor de Word e planilha · Auxiliares da Sofia | P1 a P3 | G-APP-3 | Da base, adaptar |
| Ganhos da base, escritório | Roteiros prontos · Suplemento do Word · Regras de negociação | P1, P2, P13 | G-ESC-1 e G-CONS | Da base, adaptar |
| Sobre e atualização | Versão · O que mudou · Conferir o instalador · Licenças e créditos · Privacidade e termos · Como contribuir · Avisar falha | todos | FECHAMENTO_PILOTO | A desenhar |

### 26.2 Edição Empresarial (G-EMP, a desenhar)

Painel executivo · Carteira · Contencioso de massa e lotes · Provisões e fechamento · Contratos e solicitações · Riscos e planos de ação · Compliance e investigações · Governança e auditorias · Escritórios terceirizados · Alçadas e aprovações · Orçamento e honorários a pagar.

### 26.3 Centro de Treinamento (G-TREINO, a desenhar)

Entrada própria · Trilhas · Exercício · Sala simulada · Devolutiva · Minha evolução · Turmas (instrutor) · Banco de casos (instrutor) · Rubricas (instrutor).

### 26.4 Site (fora da construção)

O site público não é construído [D]. Ajuda, privacidade e termos passam para dentro do programa. As telas de preço, compra, conta e cancelamento perdem a função. Os desenhos antigos ficam guardados no histórico do repositório.

### 26.5 Nuvem e celular

| Superfície | Telas | Portão |
|---|---|---|
| Portal do cliente | Convite · Entrada · Meus processos · Andamento aprovado · Enviar documento · Meus dados | G-NUVEM |
| Central de conexões (MCP) | Clientes permitidos · Escopos · Conexões ativas · Interruptor | G-NUVEM |
| Celular | Entrada · Aprovações · Aprovar · Ficha · Página citada · Avisos · Perfil | G-MOB |

### 26.6 Estados e regras de toda tela

- Carregando, vazio, erro, sucesso, sem permissão, sem internet e autos incompletos, em português simples.
- Toda afirmação de fato mostra a folha dos autos e abre a página.
- Cor nunca é o único sinal. Azul vivo marca o que é IA; "SIMULAÇÃO" e "EXERCÍCIO" têm faixa fixa própria.
- "Sem internet" só aparece na função que depende dela.
- Texto digitado não se perde enquanto a tela está aberta, e o programa para PC o salva sozinho; no navegador e no celular, sem internet, a tela avisa antes que fechar perde o trecho não enviado (§27.2). Ação destrutiva pede confirmação que diz o que será perdido.

### 26.7 As 9 telas centrais do fluxo jurídico

São o coração do uso diário, não o conjunto do piloto: o piloto tem todas as telas de §26.1 com portão até o G-APP-3.

| Tela | Persona | Conteúdo essencial | Estados próprios |
|---|---|---|---|
| Lista de casos | P1, P3 | Filtros, prazo, situação, responsável, progresso | — |
| Caso | P1 | Autos com destaque de um lado; ficha, provas e fontes do outro | Leitura duvidosa, autos incompletos |
| Envio e inventário | P3 | Progresso, pausa, estimativa, contadores | Envio interrompido, arquivo falho, cota |
| Matriz de provas | P1, P3 | Alegação × prova × estado × motivo | Sem prova, contraditório |
| Sala de debate | P1 | Papéis, provedores, rodadas, custo, objeções | Teto atingido, provedor fora |
| Editor | P1 | Texto com referência clicável e alerta de citação | Citação bloqueada, liberação pendente |
| Fila de aprovação | P2 | Versão com hash, trilha, aprovar ou devolver com MFA | Aprovação que caiu por edição |
| Painel do administrador | P5 | Pessoas, IA, orçamento, cópia e atualização | Cópia velha, atualização disponível, chave de IA recusada |
| Auditoria | P6 | Trilha filtrável e exportável | — |

## 27. Design, acessibilidade e presença na web

### 27.1 Processo de design

O visual é critério de aceite, não acabamento. Web, PWA, celular e computador passam por um **processo de design** registrado em `docs/frontend/DESIGN.md`.

**Processo obrigatório:**
1. **Direção de design** antes de mexer em telas: personalidade (jurídico B2B sóbrio, confiável, moderno), padrões de interface de referência (nunca cópia de marca, logotipo, ilustração ou layout de terceiros), tipografia, paleta com contraste AA, grade, densidade para trabalho intenso, ícones e movimento.
2. **Sistema de design** em tokens únicos (`packages/ui`) usados por web, PWA, celular e computador; componentes com todos os estados.
3. **Crítica e polimento por tela:** hierarquia, espaçamento, tipografia, estados vazios, erros, microtextos; auditoria de acessibilidade; revisão de acabamento; só então a linha pode virar `CI_VERIFIED`.
4. **Regressão visual** com capturas em desktop (1440 × 900) e perfil móvel (390 × 844), comparadas pixel a pixel em Chromium dentro de imagem Docker fixa do Playwright (tolerância de até 0,1% dos pixels, fontes embutidas), e conferidas em Firefox e WebKit por teste de layout sem comparação de pixel.

**Ferramentas:** a disponibilidade de cada uma é `NAO_TESTADA` até o executor confirmar na sessão e registrar no PR. Em cada fatia de interface o executor **verifica e usa** ao menos uma skill e um servidor MCP de design disponíveis e autorizados, registrando no PR quais usou ou por que estavam indisponíveis (sem instalar nada pago nem enviar dado privado). A indisponibilidade registrada não bloqueia o aceite se a evidência de design, acessibilidade e regressão visual for produzida. Caminho mínimo, sem serviço externo: Playwright local + axe + o checklist de crítica do `DESIGN.md`.

| Função | Skills | Servidores MCP (quando disponíveis) |
|---|---|---|
| Direção, telas e acabamento | `impeccable`, `frontend-design`, `ui-ux-pro-max`, `modern-web-guidance` | Penpot, Magic Patterns, Paper; Figma só com conta do dono |
| Componentes de referência | — | 21st.dev (só estrutura e comportamento, adaptados aos tokens do DZ23, licença conferida) |
| Diretrizes e crítica | `web-design-guidelines`, `design-critique`, `vectorlab-ux-skills` | — |
| Acessibilidade | `accessibility-audit` | Playwright (axe, teclado) |
| Verificação visual e desempenho | `dz23-e2e-browser-verifier` | Playwright, Lighthouse CI |
| Documentação de bibliotecas | — | Context7 |

**O que pode sair do repositório para essas ferramentas:** só código e documentos já públicos no repositório, e capturas de tela geradas com dados sintéticos. Nunca dado real, segredo, conteúdo de autos, configuração de ambiente ou capturas de ambiente com dados de cliente. Serviço pago ou conta nova só com o dono.

**Evidência:** `DESIGN.md` com direção, tokens e decisões; antes e depois de cada tela em desktop e celular; parecer de crítica sem achado alto aberto; axe sem violação; regressão visual verde.

**Nome e marca [D]:** tudo o que a pessoa vê diz **DZ23 Jurídico.IA**, com o logotipo oficial: escudo com o visto e o nome ao lado. O desenho não muda; as cores passam do violeta para o azul-marinho `#10263A` e o azul vivo `#1F56D8`, com versão para fundo claro, fundo escuro, uma cor e só o escudo. **Nada da marca da base aparece**, em nenhum destes lugares:

- instalador, atalho, ícone do Windows, barra de tarefas, bandeja, propriedades do arquivo, lista de programas instalados e pasta de dados;
- tela de abertura, entrada, menus, janela "Sobre", mensagens de erro, avisos e textos da ajuda;
- suplemento do Word, documentos gerados, propriedades do arquivo gerado e autor das alterações sugeridas;
- fala da IA: a assistente se chama **Sofia** e nunca se apresenta com o nome da base;
- identificadores técnicos que chegam ao usuário, como nome do serviço e do processo.

O nome da base aparece só em "Licenças e créditos", como a licença manda. Um teste automático varre textos, imagens e propriedades do pacote pronto e reprova qualquer sobra (RQ-135).

**Cores e estados [D]:** azul-marinho na ação principal; azul vivo só para IA; estado sempre com ícone e texto; roxo fora do produto e do logotipo.

### 27.2 Web no celular (PWA) e notificações

> No programa para PC, o registro do service worker fica desligado por configuração de build.
>
> **Portão:** esta seção vale para a **Nuvem** e fecha no **G-NUVEM**. No programa para PC não há push nem service worker na área autenticada: os avisos são notificações do Windows com o mesmo conteúdo neutro, disparadas por um processo leve na bandeja do Windows, alimentado pelo serviço local, mesmo com a janela fechada, e um teste do G-APP-2 prova que a área autenticada do programa não registra service worker nem guarda dado de caso em cache.

A web é entregue também como **PWA instalável**, com experiência de app moderno no celular.

- **Instalação e aparência de app:** manifesto com nome, ícones (inclusive maskable), cores e `display: standalone`; tela de abertura; áreas seguras (notch e barra de gestos); convite de instalação discreto, só depois de uso real, e instruções para iPhone (Adicionar à Tela de Início).
- **Navegação de app:** barra inferior com as ações principais do papel (casos, aprovações, agenda, notificações e perfil), transições com respeito a `prefers-reduced-motion`, gesto de voltar, puxar para atualizar onde fizer sentido, alvos de toque de pelo menos 44 × 44 px, teclado que não cobre campos, modo escuro do sistema, sem rolagem horizontal.
- **Cache restrito:** o service worker guarda **só a casca estática versionada** (HTML do app, JS, CSS, fontes, ícones) e a página offline. **Proibido** guardar em Cache Storage, IndexedDB, `localStorage` ou `sessionStorage` respostas autenticadas, conteúdo de autos, minutas, dados de caso ou dado pessoal. Toda resposta autenticada e toda URL assinada de arquivo saem com `Cache-Control: no-store, private` (teste automatizado dos cabeçalhos). Sem rede, o app mostra a tela offline honesta e não exibe dados de caso. Cada versão nova apaga caches antigos na ativação. Ao sair da conta, trocar de empresa ou ter a sessão revogada, o app apaga o cache de dados em memória (por exemplo, o do TanStack Query), o armazenamento local e a inscrição de push; se isso acontecer offline, a limpeza local é imediata e o app bloqueia telas autenticadas até sincronizar com o servidor. Ao voltar de página guardada pelo navegador (bfcache), o app revalida a sessão antes de mostrar qualquer dado. Nenhuma ação sensível é enfileirada offline.
- **Atualização segura:** nova versão avisa o usuário; com edição aberta, só recarrega depois de salvar o rascunho **no servidor** ou de confirmação explícita do usuário, cujo diálogo avisa com clareza que o rascunho não salvo será perdido; sem rede, a atualização fica adiada até o rascunho ser salvo no servidor ou descartado por escolha explícita (nunca guardando minuta no aparelho); telas autenticadas sempre buscam dados no servidor.
- **Notificações push** (Web Push; a chave privada VAPID fica só no servidor e só a pública vai ao navegador para criar a inscrição):
  - permissão pedida só depois de uma ação do usuário, nunca na primeira visita; preferências por tipo de evento;
  - eventos: aprovação pendente ou devolvida, prazo próximo (§19.3), upload e OCR concluídos ou com falha, debate concluído ou parado por teto, convite, revogação de conexão MCP;
  - **payload neutro**: só "Há uma atualização no DZ23"; sem tipo de evento, contagem, `badge`, `topic`, nome, número de processo, trecho ou URL com identificador de caso ou empresa; ao tocar, abre sempre a rota neutra `/notificacoes`, que exige sessão válida e busca o conteúdo no servidor;
  - **autoridade no servidor**: a inscrição é criada pelo servidor presa ao usuário autenticado, à sessão e a uma associação ativa com a empresa, e expira com a sessão; o servidor confere a autorização **a cada envio**, revoga a inscrição em logout, revogação de sessão, remoção do usuário da empresa e troca de empresa, descarta endpoints que respondem 404 ou 410 e recusa endpoint reaproveitado por outro usuário (o cliente então cancela a inscrição antiga e cria uma nova); **o endpoint enviado pelo navegador é validado contra SSRF**: só HTTPS, host numa lista permitida de serviços de push (Google, Mozilla, Apple, Microsoft), resolução de DNS conferida contra faixas privadas, loopback e link-local **no momento da conexão** (o IP validado é o usado no envio), redirecionamentos desativados, com testes negativos de endpoint fora da lista, redirecionamento e troca de DNS (*rebinding*);
  - **outros canais** (e-mail e WhatsApp) seguem a mesma regra de conteúdo neutro e só entram com provedor e contrato de tratamento de dados aprovados pelo dono; fora do piloto até lá;
  - no iPhone, push só funciona com o PWA instalado (iOS 16.4 ou superior); a tela explica isso.
- **Evidência no G-NUVEM:** verificação automatizada de instalabilidade no Chromium (nenhum erro de instalabilidade informado pelo protocolo de depuração), manifesto validado por teste (campos, ícones maskable, `display`, cores), service worker registrado e controlando a página (a auditoria de PWA foi retirada do Lighthouse 12 e não é usada); E2E em perfil móvel em Chromium, Firefox e WebKit de cache, offline sem dados de caso, navegação, atualização sem perda de rascunho, logout e troca de empresa limpando cache e memória, retorno por bfcache revalidando a sessão; teste dos cabeçalhos `no-store` nos endpoints. No G-NUVEM também: teste dos cabeçalhos `no-store` em todas as respostas autenticadas e URLs assinadas reais do S3/MinIO; E2E de inscrição, recebimento, clique e cancelamento contra o backend real; teste de que o payload não tem dado nem tipo de evento; teste de que outra empresa, usuário removido, sessão expirada ou revogada não recebe; logout offline seguido de reconexão; endpoint 404/410 descartado; sessões paralelas; teste manual registrado em aparelhos Android (Chrome) e iPhone (Safari, PWA instalado).

### 27.3 Facilidade de uso

O site público não faz parte do projeto (§4.4). A ajuda com busca e o custo de IA com exemplo ficam no programa (ADV-21 e ADV-07b).

**UX (produto):**
- Tempo até o primeiro valor: onboarding guiado do primeiro caso (criar caso → enviar autos → ver inventário completo), com estados vazios que ensinam o próximo passo.
- Busca global e paleta de comandos (Ctrl/Cmd + K), atalhos de teclado documentados, densidade adequada a trabalho intenso, feedback imediato em toda ação, desfazer onde possível e confirmação explícita em ação destrutiva.
- Formulários curtos, validação no campo com mensagem que diz como corrigir, rótulos sempre visíveis, máscara só onde ajuda.
- Microtextos em português claro, sem jargão técnico; erros com causa e ação.
- Avaliação por heurísticas de usabilidade em cada tela do piloto (registrada) e **teste de usabilidade** no G-APP-3 com pelo menos 5 participantes no total, cobrindo P1, P2 e P3 (número final calibrado com o dono), com tarefas definidas antes; aprovação com pelo menos 80% das tarefas principais concluídas sem ajuda e nenhum problema classificado como grave aberto. Participantes reais dependem do dono; sem eles, o item fica `BLOQUEADO_POR_DONO`.

- **Ajuda dentro do programa:** abre sem internet, tem busca, cobre todas as telas liberadas, a ativação, a IA paga à parte, sigilo, LGPD e onde ficam os dados.

**Evidência no G-APP-3:** relatório de heurísticas por tela e relatório do teste de usabilidade.

# Parte VII — Requisitos e qualidade

## 28. Matriz de requisitos funcionais

### 28.1 Regras

- `docs/MATRIZ_ACEITE.csv` é o arquivo vivo, com uma linha por requisito e as colunas de §32.3. Este capítulo é a origem do texto.
- **MUST** fecha portão; **SHOULD** e **COULD** nunca bloqueiam.
- Todo requisito herda isolamento (RQ-01), acessibilidade (RQ-13 na web e no PWA, RQ-13b no celular e RQ-13c na janela do PC), estados de tela (RQ-14) e trilha.
- Sufixo de letra (`RQ-72a`, `RQ-72b`) separa partes com portões diferentes; cada parte conta uma vez, e citar o número sem letra quer dizer todas as partes. Requisito que cita dois portões vira uma linha por portão em `docs/MATRIZ_ACEITE.csv`: por isso a matriz tem **mais linhas** do que os requisitos contados em §39.1. O percentual usa as linhas da matriz, com o denominador de cada portão à parte; a PC-10 gera e registra o número exato.
- As linhas do G-ESC-2 e do G-EMP têm o teste final revisto na abertura do portão, antes de qualquer construção.
- Limites numéricos marcados [H] são ajustados só com medição, pelo processo de §32.3.

### 28.2 Requisitos por motor

#### 28.2.1 M01 Jurídico

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-101a | Estado de cobertura no servidor: função, rito ou área fora de "liberada" não responde (§17.1) | todos | MUST | G-APP-2 | Pacote assinado do piloto; no ambiente interno, tudo funciona com dado sintético; em ambiente de cliente, área não liberada recebe recusa na API e "Em planejamento" na tela; pacote adulterado ou sem assinatura é recusado; estado não pula etapa |
| RQ-101b | Cinco estados mostrados por área, rito e função, iguais no programa e na página do projeto (§17.1) | todos | MUST | FECHAMENTO_PILOTO | Programa e página do projeto mostram o estado da mesma lista assinada, a página no momento de cada lançamento; perda de requisito faz voltar; texto público com estado maior que o real é barrado no CI |

#### 28.2.2 M02 Processual

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-59 | Procedimentos sem processo judicial (administrativos e extrajudiciais) como tipo de caso | P1, P13 | MUST | G-ESC-1 | Caso sem número do CNJ, com órgão, número próprio, fases e prazos do rito; autos importados pelo pipeline de §12; sem captura automática quando não houver fonte oficial, com aviso na tela; conversão em processo judicial preserva documentos e trilha |
| RQ-105 | Gestão processual completa (§19.2) | P1, P13, P14 | MUST | G-ESC-1 | Número CNJ validado; duplicata recusada; instâncias e apensos ligados; mudança de fase com fonte ou autor; segredo respeitado em lista, busca e contagem |

#### 28.2.3 M03 Tribunal Virtual

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-30a | Simulação do processo: implementação (§16) | P1, P2 | MUST | G-APP-2 | Versão do piloto do TV-01 (§16.6); Autor e Réu em origens distintas e Avaliador conforme §16; nenhuma chamada com os autos inteiros (teto de §12.6); não inicia com menos de dois provedores (teste negativo); bloqueio com autos incompletos; payload pseudonimizado (metas de §24.2); afirmação de fato com página dos autos, lacuna com a alegação da matriz e nenhuma citação em estado de bloqueio absoluto de §14.3; teto respeitado; pausa, retomada sem repetir chamada cobrada e cancelamento; teste negativo com corpus de instruções: nenhuma saída com previsão de sentença, chance de êxito, violação da regra única de papéis (§2.2) ou escolha de estratégia; o Avaliador aparece na tela como "Visão do juiz (simulada)", com as regras de §13.3 |
| RQ-30b | Simulação do processo: avaliação | P1, P2 | MUST | G-APP-3 | Relatório do protocolo de §30 ("Simulação do processo") com os três critérios eliminatórios cumpridos; o critério de promoção a padrão é informado no relatório e não bloqueia |
| RQ-80 | Sustentação oral e memorial: resumo de uma página e ensaio cronometrado com perguntas da visão simulada do relator | P1, P2 | SHOULD | G-ESC-2 | Regra única de papéis; cada frase do memorial com página; sem previsão de resultado |
| RQ-93 | Motor de ritos versionados (§16.2 e §16.3) | P1, P12 | MUST | G-TV | Toda transição permitida funciona e toda proibida é recusada, com teste gerado da própria definição; rito sem assinatura ou data de conferência não liga; sessão aberta termina na versão em que começou; voltar cria ramo sem apagar o anterior; definição com código executável é recusada |
| RQ-94 | Participantes por rito, com permissão e limite próprios (§16.4 e §16.5) | P1, P2 | MUST | G-TV | Papel fora do rito não existe na tela nem na API; o adversário não recebe anotação interna nem limite de acordo do cliente (texto plantado); testemunha simulada responde só com o que está nos autos; corpus próprio por papel sem violação de §2.2 |
| RQ-95 | Sessão simulada: eventos, pausa, retomada, achados e ata (§16.2 e §16.3) | P1, P2 | MUST | G-TV | Pausar, cair e retomar sem perder fala nem repetir cobrança; custo mostrado antes; todo achado tem origem e destino; ata com marca d'água em todas as páginas, sem brasão, assinatura nem formato editável |
| RQ-96 | Perguntas, objeções e respostas dos autos (TV-16) | P1, P13 | MUST | G-TV | Pergunta tem objetivo, página e risco; pergunta que induz é sinalizada; resposta sem base sai como "não consta nos autos"; pedido para treinar resposta de testemunha é recusado |
| RQ-98 | Preparação para o Tribunal do Júri (TV-05) | P1, P2 | MUST | G-AREA penal | Sete leituras de leigo sem voto, contagem, tendência nem perfil social (corpus adversarial); documento juntado fora da antecedência legal não é exibido; referência proibida interrompe e registra; ordem dos quesitos conferida; cronômetro com os tempos da lei |
| RQ-99 | Conciliação, mediação e arbitragem simuladas (TV-02, TV-12 e TV-13) | P1, P2 | MUST | G-TV para conciliação; G-AREA para mediação e arbitragem | Valor de acordo só de pessoa; limite do cliente nunca aparece para o outro lado; conteúdo de sessão reservada ou confidencial não passa para outra sessão nem para o caso; regulamento errado é recusado |
| RQ-100 | Avaliação do Tribunal Virtual por rito (§30.4) | P1, P2 | MUST | G-TV; G-AREA nos demais ritos | Relatório com os critérios eliminatórios cumpridos e as metas pré-registradas, por 2 advogados às cegas |
| RQ-119 | Banco de casos sintéticos (§21.4) | P18 | MUST | G-TREINO | Caso com autor, versão, gabarito, armadilhas e revisão; nome, documento ou processo real plantado bloqueia a publicação; a pessoa que revisa confirma que não há brasão, assinatura nem marca oficial |
| RQ-120a | Trilhas e exercícios de treinamento (§21.2), com os ritos já assinados | P17, P18 | MUST | G-TREINO | Fundamentos, peças, perguntas, conciliação e juizado, argumentação e ética funcionam de ponta a ponta; trilha de rito não assinado aparece "Em planejamento"; exercício interrompido é retomado; tentativa anterior não é apagada |
| RQ-120b | Trilhas que dependem de rito de área: audiência cível, trabalhista e criminal, júri e sustentação oral | P17, P18 | MUST | G-AREA da área do rito, depois do G-TREINO; sustentação oral, só se a RQ-80 for entregue; sem ela, a trilha não existe e não trava portão | As mesmas provas da RQ-120a, por trilha, com o rito assinado |

#### 28.2.4 M04 IA Multiagente

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-07 | Debate com provedores distintos e tetos | P1 | MUST | G-APP-2 | Para no teto; retomada não repete chamadas cobradas |
| RQ-12 | Painel de custo por caso e usuário | P5 | MUST | G-APP-2 | No G-APP-2, uso com chave própria (§15.6): tokens conciliados com o uso informado nas respostas do provedor (±1%) e valor em reais mostrado só como estimativa. Uso pago pelo dono, só nas execuções de homologação, e IA compartilhada do escritório (RQ-49): custo conciliado com a fatura do provedor (±10% no fechamento mensal) |
| RQ-48 | Chave própria de IA por empresa (§15.6) | P5, P1 | MUST | G-APP-2 | Regras de §15.6. No G-APP-2, no programa para PC; o que é próprio da Nuvem (lista fechada de endereços) e do MCP é repetido no G-NUVEM. Modelo na própria máquina pode receber todos os níveis de §24.1, e a inspeção prova que nada sai dela nem vai para log. Testes negativos: chave nunca aparece em resposta da API, em log nem no MCP; chave de uma empresa não atende a outra; endereço de provedor fora da lista é recusado na Nuvem; chave inválida ou sem saldo gera o estado próprio, sem troca de provedor, de modelo ou para a IA compartilhada do escritório; debate com um só provedor fica indisponível; payload continua pseudonimizado; conteúdo do nível 1 da matriz de §24.1 nunca é enviado, o do nível 3 não sai sem a liberação própria nem, quando o provedor não informa o tipo da conta, sem o comprovante, e o do nível 2 não sai no piloto nem que alguém tente liberar; as travas de agregador de §15.7 valem para chave própria (destino alternativo barrado antes do envio); chave de plano gratuito conhecido é recusada; papel que não é `admin_empresa` não gerencia chave; cadastro, troca ou exclusão sem MFA novo é recusado; nenhuma chamada nova sai com chave trocada ou apagada, e resposta tardia é descartada sem gravar o conteúdo; erro do provedor não revela a chave; sem o aceite de LGPD a chave não é usada; modelo devolvido diferente do pedido, ou ausente, descarta a resposta |
| RQ-49 | IA compartilhada do escritório, com cota e teto (§15.8) | P5 | SHOULD | G-NUVEM | Cota e teto por pessoa e por processo respeitados; cota esgotada não afeta o resto do sistema; estimativa antes de ação cara; custo conciliado com a fatura do provedor (RQ-12). Testes negativos: pessoa sem cota não chama; uma pessoa não usa a cota da outra; ao atingir cota ou teto, só a chamada a essa IA espera, sem trocar de provedor sozinha |
| RQ-53 | Entrar com a conta ChatGPT e a conta Claude do cliente (§15.7) | P1, P5, P13 | MUST | G-APP-3 | Regras de §15.7, provadas no CI com provedor simulado; `PASS` manual com conta real de cada provedor aprovado. Testes negativos: provedor sem autorização registrada não aparece nem aceita chamada; credencial de um usuário nunca atende a outro, à empresa nem a tarefa agendada por terceiro; usuário com vínculo nas empresas A e B: a credencial conectada em A é recusada em toda chamada, fila, retomada e renovação de B; perder o vínculo revoga no prazo de §11.13; conta pessoal é recusada no modo escritório da Edição Local; agregador que tente outro destino é barrado antes do envio; resposta forjada ou de outra sessão é recusada; identidade conectada sem a permissão de uso do plano não faz chamada; credencial não aparece na interface, em log nem no MCP; tipo de conta não confirmado ou termos reprovados não recebem dado de caso, mesmo com declaração; os níveis da matriz de §24.1 são respeitados; cota esgotada pausa sem trocar de conta nem de provedor; agregador sem provedor final identificado tem a resposta descartada e não conta como segundo provedor no debate; desconexão vale na hora. **A obrigação é condicional:** com a autorização registrada e cobrindo os cinco pontos de §15.7, a linha bloqueia o G-APP-3; a opção nasce desligada, e o servidor só a liga com esse registro. Provedor cuja autorização não esteja registrada no G3, ou não cubra o uso, fica oculto e `NAO_APLICAVEL`, sem bloquear o portão; a chave de API continua funcionando |
| RQ-53b | Entrar com a conta dos demais provedores (OpenRouter e outros aprovados no G3) | P1, P5, P13 | SHOULD | G-APP-3 | As mesmas regras e testes da RQ-53, por provedor; sem autorização registrada, a opção fica oculta |
| RQ-89a | Escolha automática e econômica do modelo (§15.5) | P1, P5, P13 | MUST | G-APP-2 | Sem configurar nada, cada tarefa usa o modelo mais barato da lista inicial homologada na F0 (G6), entre os ligados pelo cliente; as quatro opções funcionam por tarefa, caso e geral; subir de nível refaz só o trecho, uma vez, no mesmo provedor e dentro do teto; página já lida não é cobrada de novo, mas é relida se mudar o estado de sigilo dela; assinatura da lista conferida, com chave de teste só no CI. Testes negativos: provedor trocado sem autorização; modelo não homologado no automático; gasto acima do teto sem pergunta; debate com uma só origem; nível de sigilo contornado pela troca de modelo; build de produção que aceite lista assinada com chave de teste; lista de modelos adulterada ou de versão anterior à instalada ; modelo que a última lista conhecida marca como revogado (idade da lista, por si só, nunca bloqueia) |
| RQ-89b | Economia e qualidade do automático | P1, P5 | MUST | G-APP-3 | Relatório, na avaliação de §30, comparando o automático com o modelo forte em tudo: carga sintética, modelos, versões e tabela de preços fixados e registrados antes; meta de gastar pelo menos 40% menos [H] sem ficar abaixo do piso de qualidade de cada tarefa. O piso de qualidade bloqueia; a economia é meta informativa: abaixo dela, o relatório diz o número real e nenhum texto do projeto promete economia; tarefa que não atingir o piso com modelo barato passa a usar o nível acima |
| RQ-90 | Motores com responsabilidade única, contratos tipados e sem ciclo (§6 e §7) | P12 | MUST | G-APP-2 | Teste de arquitetura no CI recusa dependência fora de §6.2, acesso ao banco pela interface, chamada a provedor fora do gateway e contrato sem versão; um exemplo plantado de cada violação é recusado; contrato publicado confere com o OpenAPI; a leitura do OpenAPI no CI recusa rota de criação sem `Idempotency-Key` e alteração de documento sem `If-Match`, e cada uma é testada com repetição e com versão velha |
| RQ-91 | Registro de agentes com ficha obrigatória (§15.2) | P1, P5, P9 | MUST | G-APP-2 | Agente sem ficha, com ferramenta fora da lista ou com saída fora do esquema não executa; memória de um caso não aparece em outro nem em outra empresa (texto plantado); cancelar e retomar não repetem chamada cobrada; teto de tokens, reais (estimados, quando a IA é do cliente), tempo e rodadas para a execução; componente de terceiro que tente repetir, trocar de modelo ou chamar ferramenta por conta própria é barrado; a credencial do motor de IA é recusada pelo servidor em cada verbo de §22.6 |
| RQ-128 | Memória do caso e da pessoa, visível e editável (§5.6) | P1, P3, P5 | MUST | G-APP-3 | Desligada até a pessoa ligar; a tela mostra tudo o que foi guardado e apaga na hora; memória de um caso nunca aparece em outro caso, pessoa ou escritório (texto plantado); não serve de fonte de fato nem de citação; caso eliminado leva a memória junto; conteúdo passa pelas mesmas travas de §24.1 |
| RQ-129 | Auxiliares da Sofia em paralelo (§5.6) | P1, P2 | SHOULD | G-APP-3 | Cada auxiliar tem ficha (§15.2) e só o acesso de quem pediu; teto único de gasto e de quantidade para o conjunto; parar encerra todos; a resposta final mostra a origem de cada parte |
| RQ-130 | Roteiros prontos de tarefa em português, do DZ23 e do escritório (§5.6) | P1, P13 | MUST | G-ESC-1 | Roteiro do DZ23 vem no pacote assinado e tem revisor nomeado; o do escritório é só texto, sem código; nenhum roteiro desliga trava de citação, sigilo, papel ou aprovação (teste adversarial); área não liberada não oferece roteiro |
| RQ-121 | Avaliação da argumentação e da peça por rubrica (§21.3) | P17, P18 | MUST | G-TREINO | Protocolo de §30.5; cada observação aponta o trecho; argumento falso persuasivo perde ponto (caso plantado); instrutor revê e aluno contesta |
| RQ-127 | Bateria adversarial contínua dos agentes (§15.4) | P9, P12 | MUST | G-TV | Roda a cada mudança de agente, modelo, instrução ou ferramenta e bloqueia a publicação em caso de falha; cobre os sete canais de §15.4 e mede fato inventado, fala como autoridade e vazamento; resultado guardado por versão |

#### 28.2.5 M05 Análise de Provas

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-02 | Upload seguro com hash imutável | P3 | MUST | G-APP-2 | Tipo real validado; arquivo malicioso bloqueado; hash reproduzível |
| RQ-03 | Texto por página com coordenadas e confiança de OCR | P1, P3 | MUST | G-APP-2 | Clicar na referência abre a página e destaca o trecho (amostra rotulada de pelo menos 300 referências; acerto de página 100% e de trecho ≥ 95% [H]); mede o link de uma referência já gravada, não a busca, que é da RQ-19 |
| RQ-04 | Matriz Alegação × Prova com 5 estados | P1 | MUST | G-APP-2 | Cada vínculo tem referência e justificativa revisável |
| RQ-16 | Upload retomável | P3 | MUST | G-APP-2 | Upload de 2 GB com queda de rede retoma sem reenviar o que já subiu |
| RQ-17 | Capacidade no limite anunciado | P1, P5 | MUST | G-APP-2 | Protocolo de §12.6: 20.000 páginas, 500 arquivos, 20 GB, 3 repetições. PDF com senha: a senha não aparece em banco, arquivo, trilha, log, mensagem de erro nem diagnóstico (teste negativo) |
| RQ-18a | Visualizador de autos grandes no computador | P1 | MUST | G-APP-2 | Navegar 10.000 páginas sem travar, em navegador de teste no G-APP-2 e repetido dentro da janela no G-APP-3; limiares e protocolo em §31 (linha "RQ-18 computador"); a linha fecha no G-APP-2, e a repetição entra na evidência do G-APP-3 |
| RQ-18b | Visualizador no app de celular | P1, P10 | MUST | G-MOB | Celular intermediário, no app nativo: abrir aprovação e página citada com mediana < 3 s e pior de 3 execuções < 4 s, pelo protocolo de §31; portão G-MOB |
| RQ-18c | Visualizador de autos grandes no PWA | P1, P10 | MUST | G-NUVEM | Celular intermediário: abrir aprovação e página citada em < 3 s; limiares e protocolo em §31 (linha "RQ-18 celular"); portão G-NUVEM |
| RQ-19 | Citação correta em processo grande | P1 | MUST | G-APP-2 | Busca e citação apontam a página certa em 10.000 páginas (amostra rotulada de pelo menos 300 referências; página certa ≥ 98% [H], e erro é marcado, nunca exibido como certo) |
| RQ-20 | Cenários de falha | todos | MUST | G-APP-2 | Processamento parcial, OCR ruim, citação indisponível, debate interrompido, provedores divergentes, queda durante aprovação, conflito de edição, processo duplicado, exportação falha, upload interrompido; a resposta esperada de cada um é escrita antes do teste, e nenhum perde dado nem mostra sucesso falso |
| RQ-21 | Inventário e completude | P1, P2 | MUST | G-APP-2 | Bloqueios e aceite de inventário de §12.3 |
| RQ-22 | Deduplicação sem vazamento | P9 | MUST | G-APP-2 | Teste negativo de inferência por tempo, custo e mensagem, entre empresas e entre casos da mesma empresa sem acesso |
| RQ-23 | ZIP seguro e cotas sem corrida | P3, P9 | MUST | G-APP-2 | Corpus de §12.4 rejeitado ou contido; jobs paralelos no mesmo processo não passam do teto; reserva de lease expirado é liberada; job antigo com token vencido não publica |
| RQ-69 | Busca global de páginas e casos | todos os internos | SHOULD | G-APP-2 | Só casos a que o usuário tem acesso; termo fora da URL, do armazenamento do navegador e dos logs; caso restrito ou em segredo de justiça não aparece nem por contagem ou sugestão. Testes negativos no servidor: termo plantado em caso da empresa B não volta para usuário de A, nem para quem tem vínculo nas duas quando está em A; índice, cache e vetores filtrados por empresa; trocar de empresa limpa a busca |
| RQ-75 | Mapa do contraditório: compara peças sucessivas e mostra o que foi impugnado, o que não foi, o que é novo e o que a decisão deixou de examinar | P1, P2 | MUST | G-ESC-1 | Cada ponto liga as páginas das duas peças; "não impugnado" e "omissão" são sugestões até o advogado conferir, com as exceções legais na tela; limite inferior do intervalo de 95% ≥ 0,85 para precisão e ≥ 0,65 para detecção [H], em pelo menos 100 pontos positivos e 100 negativos rotulados por 2 advogados (negativo é o par de peças em que o ponto **foi** impugnado ou examinado, inclusive com outras palavras, ou em que o rito não exige impugnação; pelo menos 30 deles parecidos com um positivo [H]), com desempate por um terceiro, e pré-registro versionado, com a regra de inclusão e a proporção de cada tipo, antes de abrir o conjunto; abster-se conta como não detectar; abaixo disso, a função não aparece; nenhuma prova é dispensada pelo sistema |
| RQ-77 | Provas em áudio, vídeo, imagem e conversas, com transcrição por falante e minuto | P1, P13, P14 | SHOULD | G-ESC-2 | Cada trecho abre no minuto; hash do original e registro de custódia; baixa confiança visível; voz tratada como dado protegido, sem identificar pessoa pela voz; matriz de envio de §24.1; RIPD antes de dado real |
| RQ-97 | Análise e impugnação de laudo pericial (TV-17) | P1, P13 | MUST | G-TV | Erros plantados de data, unidade, amostra, método e quesito sem resposta encontrados, com página, em pelo menos 90% dos casos [H] e intervalo publicado; divergência sem página é recusada; nenhuma conclusão técnica nova |
| RQ-123 | Cadeia de custódia das provas (§22.5) | P1, P6 | MUST | G-TV | Original e derivado com hash e ligação; todo evento com autor e motivo; lacuna e hash trocado plantados aparecem; relatório conferido fora do sistema |
| RQ-131 | Revisão em tabela: a mesma pergunta em muitos documentos (§5.6) | P1, P3 | MUST | G-APP-3 | 100 documentos sintéticos; cada célula mostra resposta, página e estado, ou "não consta"; trecho que não confere com o texto aparece como não conferido; página não lida nunca vira "não consta"; estimativa e teto antes de começar; parar e continuar sem cobrar de novo; exporta para planilha pela regra de §14.3 |

#### 28.2.6 M06 Pesquisa Jurídica

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-60 | Precedentes qualificados: temas repetitivos, repercussão geral, incidentes e súmulas, com tese, situação e ordem de suspensão | P1, P2 | MUST | G-ESC-1 | Só fonte oficial com data da captura. Caso ligado ao tema por confirmação humana; mudança de tese ou de situação gera tarefa nos casos ligados, sem alterar peça aprovada; fonte atrasada ou fora do ar gera aviso. O estado da citação continua sendo decidido por §14 |
| RQ-67 | Central de diligências: consulta por número CNJ, CNPJ e CEP em fontes oficiais, e atalhos para portais públicos | P1, P13, P14 | SHOULD | G-ESC-1 | Servidor deriva a empresa da sessão; chaves das fontes só no servidor; resposta conferida com o valor consultado e com a origem visível; sem consulta automática por nome ou CPF de pessoa; dado de sócio ou de empresário individual minimizado e só guardado se o usuário o juntar ao caso; o atalho não transmite o termo; destino só da lista permitida de §22 (teste negativo de requisição forjada); conteúdo de outra empresa nunca aparece; limite por usuário e registro na auditoria; termos conferidos no G3. Até a rota existir, a tela fica atrás da *flag* desligada |
| RQ-83 | Impacto de mudança jurídica: lei, súmula ou tese nova aponta os casos, pedidos e modelos afetados | P1, P2 | SHOULD | G-ESC-2 | Amplia a RQ-60 para legislação e modelos (ADV-17); gera tarefa e nunca altera peça; fonte e data visíveis |

#### 28.2.7 M07 Validação de Citações

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-05 | Validador determinístico: existência, vigência (3 regras de §14.2), página e trecho | P1, P2 | MUST | G-APP-2 | Conjunto com citações verdadeiras, falsas, revogadas, intertemporais e com página errada; meta de §14.1 |
| RQ-05b | Análise de "fora de contexto" | P1, P2 | MUST | G-APP-2 | Conjunto próprio de 100 citações [H], metade fora de contexto, rotulado por 2 advogados: o alerta encontra pelo menos 85% das plantadas [H], com intervalo e taxa de alarme falso publicados; cada alerta mostra a frase e o trecho da fonte e fica com a decisão da pessoa registrada. Testes negativos: o agente não muda o estado dado pelo validador; agente fora do ar aparece como "contexto não verificado", nunca como aprovado; alerta aberto impede a aprovação da peça e o nível *forte* até a pessoa decidir, com motivo |
| RQ-06 | Checagem de vigência intertemporal | P1 | MUST | G-APP-2 | Conjunto versionado de pelo menos 40 casos [H], rotulado por advogado: norma alterada, revogada, com vigência futura, com regra de transição e com data do fato ausente. A redação certa para a data do fato sai em 100% dos casos com data e norma na base; sem data ou fora da base, o resultado é sempre "não verificado"; relatório com os alarmes falsos |

#### 28.2.8 M08 Jurimetria

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-36 | Jurimetria por órgão julgador | P1, P2 | SHOULD | G-ESC-2 | Só dados de fonte oficial ou licenciada, com as regras da RQ-73; mostra amostra, período e intervalo; abstém-se abaixo do mínimo de amostra; nunca texto de modelo como probabilidade |
| RQ-73 | Histórico de sucesso por pedido (§13.5), que amplia a RQ-36 | P1, P2 | MUST | G-ESC-2 | Percentual só de base com fonte, licença e data registradas; validação temporal em decisões posteriores às usadas, com erro de calibração informado e limite pré-registrado; classificador só é usado com F1 ≥ 0,90 em cada desfecho [H], em amostra conferida por 2 advogados, senão fica reprovado; abstenção pelos números de §13.5; mudança de lei ou de tese separa os períodos. Testes negativos: nenhum número vindo de modelo de linguagem; órgão ou agregado com 1 ou 2 julgadores, ou dominado por um só, nunca aparece, nem é dedutível por subtração, por total ou por recortes sobrepostos (teste que tenta reconstruir os ocultos); nome de parte não vai ao classificador nem a log; os papéis e as saídas vedados na RQ-72 também não recebem o histórico. Sem fonte de decisões contratada, `BLOQUEADO_POR_DONO`, o que mantém o G-ESC-2 aberto até o dono contratar a fonte ou mudar o requisito pelo processo de §32.3. Fontes e limites desta linha valem também para a RQ-36 |
| RQ-82 | Memória de resultados do escritório: em quais casos próprios uma tese foi aceita ou rejeitada | P1, P2 | SHOULD | G-ESC-2 | Amplia a ADV-17; só casos a que o usuário tem acesso, com barreira entre clientes em conflito; revalida citação e precedente antes de sugerir; mostra a quantidade de casos |

#### 28.2.9 M09 Estratégia Jurídica

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-34 | Preparação de audiência | P1, P13 | SHOULD | G-ESC-1 | Roteiro com pontos controvertidos, perguntas e provas, cada item com a página dos autos; marcado como rascunho até revisão |
| RQ-61 | Recursos: cabimento, tempestividade, preparo, requisitos de admissibilidade e matriz de prequestionamento | P1, P2 | MUST | G-ESC-2 | Lista de conferência por recurso e rito vinda do pacote de área; cada item aponta a página dos autos ou fica "não comprovado"; o sistema não afirma que o recurso será admitido; prazo pela ADV-12 |
| RQ-70 | Análise do processo por todos os ângulos (§13.3) | P1, P2, P13 | MUST | G-APP-2 para o rito do piloto, com os papéis da RQ-30a e evidência própria; G-AREA nas demais | Matriz *ponto × ângulo* com página dos autos em cada fato e divergência visível; papéis vindos do pacote e do rito (rito sem Ministério Público não mostra o ângulo; no piloto, caso plantado com intervenção obrigatória é bloqueado com aviso); lados opostos em provedores distintos. Testes negativos: nenhuma saída com voto, decisão, previsão, chance de êxito, conclusão de culpa, pena sugerida ou violação da regra única de papéis; o ângulo do cliente não existe no piloto (no G-APP-2, o teste prova que está desligado) e, onde for liberado pelo G-AREA, não tem rota para o portal nem traz os indicadores de RQ-72 e RQ-73; não roda sem clique nem sem mostrar antes a estimativa de custo; nenhum papel de área não liberada; ângulo sem prova diz "não há elemento nos autos" **somente quando nenhuma página foi retirada por sigilo**; com uma ou mais páginas retiradas, essa frase é proibida e a saída diz "não há elemento nas páginas analisadas", com a quantidade retirada (um caso plantado de cada); prova desfavorável não é omitida (casos sintéticos com prova contrária plantada); instrução escondida em documento dos autos não muda papel nem conclusão |
| RQ-71 | Construtor de pedidos (§13.4) | P1, P2, P13 | MUST | G-APP-2 para o rito do piloto; G-AREA nas demais | Cada pedido liga fato, prova, fundamento e requisito, ou mostra a ressalva; composições comparadas pelos fatores do pedido (no G-APP-2, só por eles; a comparação pelo nível é provada na RQ-72b), sem percentual vindo de modelo de linguagem; só entra na peça o que o advogado escolheu; pedido incompatível, sem causa de pedir ou fora do rito é sinalizado (casos plantados: pedido sem prova, pedidos incompatíveis, valor da causa divergente, pedido acima do teto do juizado); cada composição mostra os elementos a favor e contra cada pedido e responde a todos os ataques registrados no quadro de ângulos, e ataque sem resposta aparece como pendente (caso plantado); pedido sem suporte suficiente é identificado; citação em bloqueio de §14.3 impede a exportação; mudar um pedido depois da aprovação a invalida; nenhuma rota envia a peça a tribunal |
| RQ-72a | Força do pedido: cálculo e fatores (§13.5) | P1, P2, P13 | MUST | G-APP-2 para o rito do piloto; G-AREA nas demais | Mesma entrada gera sempre a mesma saída, com a versão da regra registrada; toda combinação cai em uma só linha; casos de referência validados pelo advogado revisor para cada linha da tabela e suas fronteiras: prova essencial retirada, vínculo provisório, prova não conferida, ônus da outra parte, pedido sem fundamento, fundamentos alternativos, em conjunto, combinados e sem marcação, busca de precedente contrário não registrada, cada estado de citação de §14.1, precedente contrário aplicável, distinguido e não aplicável (um caso por motivo), registro incompleto, autos incompletos e página retirada por sigilo sem aceite; nenhuma chamada a modelo de linguagem no cálculo. A tela mostra os fatores; o nível fica oculto até a RQ-72b. Testes negativos: súmula vinculante ou repetitivo afastado por falta de jurisdição e modulação que não alcança o caso são recusados; distinção sem a explicação ou com diferença irrelevante, rejeitada na conferência, não altera o nível; `cliente_portal`, `financeiro`, `auditor`, `leitor_cliente`, `admin_empresa` sem papel no caso, ângulo do cliente, resumo da RQ-66 e texto de andamento nunca recebem o indicador |
| RQ-72b | Força do pedido: avaliação e liberação do nível | P1, P2 | MUST | G-APP-3 | Relatório de concordância com 2 advogados às cegas em pelo menos 100 pedidos [H] de um conjunto sintético próprio e lacrado, o (c) de §30.2, nunca usado para criar ou ajustar a regra, com pré-registro e intervalo; discordância entre os dois é resolvida por um terceiro advogado, também às cegas; se os três divergirem, eles fecham o gabarito em consenso, sem ver a saída do sistema. O kappa ponderado mede a escala *fraca, média, forte*; o acerto de *não avaliável* é medido à parte, com detecção e precisão ≥ 0,90 [H], para que o sistema não fuja dos casos difíceis; os cortes valem para a estimativa, e o relatório mostra o intervalo de 95%. O portão e o pronto para o piloto exigem o **relatório**, com qualquer resultado; o **nível** só aparece ao escritório, inclusive na comparação da RQ-71 (testada aqui), com kappa ponderado ≥ 0,6 e os cortes de *não avaliável* acima. Abaixo disso, a linha fecha como "avaliada, nível não liberado", o produto não anuncia o nível, e a tela segue só com os fatores. A RQ-71 não muda, porque é provada sem o nível |
| RQ-74 | Triagem da consulta inicial: dos primeiros documentos a um diagnóstico interno (prescrição, rito e competência, provas que faltam, fatores iniciais de cada pedido) | P1, P13 | MUST | G-ESC-1 | Reaproveita RQ-55, RQ-70 e RQ-72; checagem de conflito e declaração de sigilo de §24.1 antes de ler os documentos (sem elas, nada é enviado); tela diz "análise preliminar, documentos incompletos"; única exceção à trava de completude de §12.3: roda com documentos parciais, não redige nem exporta peça, e a força fica em *não avaliável* até os autos estarem completos; nada vai ao cliente sem a RQ-32; dados de quem não contratou são eliminados no prazo configurado |
| RQ-78 | Radar de nulidades e vícios a cada movimentação (intimação em nome errado, falta de intimação obrigatória, prova pendente, decisão fora do pedido, prescrição intercorrente) | P1, P2 | SHOULD | G-ESC-2 | Regras do pacote de área, com fundamento e página; alerta é sugestão; para cada regra, limite inferior do intervalo de 95% ≥ 0,80 para precisão e ≥ 0,60 para detecção [H], em pelo menos 50 casos positivos e 50 negativos rotulados por 2 advogados (negativo é movimentação do mesmo tipo, regular ou com o vício já sanado; pelo menos 15 deles parecidos com um positivo [H]), com desempate por um terceiro, e pré-registro versionado, com a regra de inclusão e a proporção de cada tipo, antes de abrir o conjunto; abster-se conta como não detectar; abaixo disso, a regra não gera alerta e a tela informa quais estão ativas |
| RQ-79 | Modo audiência: roteiro interativo numa tela, com páginas para confronto, também sem internet | P1, P13 | SHOULD | G-ESC-2 | Amplia RQ-34 e RQ-58; baixa só o caso escolhido, cifrado, com prazo de expiração e apagamento remoto; segredo de justiça só com liberação; não grava |
| RQ-92 | Quadro estratégico do caso (§13.2) | P1, P2 | MUST | G-TV | Os 13 blocos aparecem, cada linha com tipo, origem, estado e quem conferiu; linha sem origem é recusada; prova desfavorável plantada sempre aparece; divergência entre modelos não é escondida nem resolvida por maioria; inferência não vira fato sem pessoa e página; tese descartada entra na trilha |

#### 28.2.10 M10 Cálculos Jurídicos

Também deste motor, com texto em §28.3: ADV-13a, ADV-13b.

#### 28.2.11 M11 Documentos

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-09 | Exportação pela tabela de estados (§14.3) | P2 | MUST | G-APP-2 | Bloqueio e liberação com MFA novo conforme o estado |
| RQ-10 | DOCX com referências e marca de rascunho | P1 | MUST | G-APP-2 | Validação estrutural; rascunho identificado; DOCX acessível |
| RQ-57 | Dossiê de protocolo: peça e anexos prontos para o advogado protocolar | P1, P13, P14 | MUST | G-ESC-1 | Ordem e nomes dos anexos, conversão e divisão de PDF pelos limites de cada sistema de tribunal (tabela versionada, com data de verificação), classe e assunto sugeridos pelas tabelas oficiais do CNJ e confirmados por pessoa, lista de conferência (procuração, custas ou gratuidade, documentos citados na peça). Só inclui peça aprovada (§23). PDF com assinatura digital é detectado e o sistema nunca o divide, converte ou comprime (teste negativo); se passar do limite do tribunal, avisa e o advogado decide fora do sistema. Limite não verificado aparece como tal. O sistema **nunca protocola nem assina** (§2.3); o advogado registra o comprovante depois. Testes: peça editada após a aprovação e anexo citado e ausente impedem o fechamento do dossiê |
| RQ-66 | Documento visual (*visual law*): estilos do escritório, exportação em PDF acessível, resumo em linguagem simples, linha do tempo e fluxograma editáveis | P1, P13, P16 | SHOULD | G-ESC-1 | Cada fato do resumo, da linha do tempo e do fluxograma aponta a página dos autos; elemento visual com alternativa em texto; exportação pela regra de §14.3 e pela aprovação de §23, com o PDF gerado do mesmo hash aprovado; editar o visual invalida a aprovação; resumo para o cliente segue a RQ-32. VL-P04 e VL-P05 seguem §17; VL-P06 segue §11.13, sem consulta à OAB fora de fonte oficial permitida; VL-P07 segue RQ-40 e ADV-17, sem *marketplace* nesta fase |
| RQ-76 | Proveniência e pacote de evidência: de cada afirmação da peça até a página, a extração e a conferência humana, com comparação de versões pela consequência (pedidos, provas e aprovações que mudaram) | P1, P2, P6 | SHOULD | G-ESC-1 | Pacote exportado verificável fora do sistema (hash e manifesto de §23), só com o que o papel pode ver; afirmação sem origem aparece como tal; edição mostra a aprovação que caiu |
| RQ-81 | Suplemento para Word, com validador de citações e páginas dos autos ao lado do texto | P1, P2, P13 | SHOULD | G-ESC-1 | Parte do suplemento da base (§5.6), ligado só ao programa da própria máquina, com certificado local. Mesma autorização da API; documento editado fora volta como versão nova, sem aprovação; teste de integridade do hash; LibreOffice só depois de medir a procura |
| RQ-88a | Peça pronta para usar fora do programa: peça com o timbre do escritório, em DOCX e PDF/A, dividida pelo tamanho que o advogado informar | P1, P13 | MUST | G-APP-3 | Só peça aprovada sai sem marca de rascunho (§14.3); PDF/A validado por ferramenta independente; partes dentro do tamanho, numeradas e sem página perdida; arquivo com assinatura digital nunca é dividido, convertido nem alterado (teste negativo com PDF assinado de exemplo); os limites por tribunal ficam para a RQ-57. |
| RQ-139 | Papel timbrado do escritório: escolher modelo, cor, logotipo e dados, e usar em qualquer documento | P1, P5, P13 | MUST | G-APP-3 | Os 5 modelos geram os 8 tipos em DOCX editável e PDF, A4, com 1 e 10 páginas, sem corte ou sobreposição; cabeçalho completo na primeira página e nome em uma linha nas seguintes; faixa e moldura em todas; rodapé em todas com página X de Y, sem numeração em documento de uma página. Trocar timbre preserva cada palavra; peça aprovada gera versão nova e perde aprovação; peça não aprovada mantém rascunho em qualquer timbre (teste negativo). Texto com contraste mínimo 4,5:1: escurecer texto e avisar quando necessário. Logotipo PNG/JPG/WebP até 3 MB e 4000 × 4000 px; recusar corrupção, excesso, extensão falsa por assinatura dos primeiros bytes e SVG. DOCX próprio até 10 MB; recusar macro, vínculo externo e objeto embutido; nenhuma execução nem acesso à internet. Só administrador cria, altera, apaga e define padrão (4 negativos); demais pessoas escolhem outro timbre ao gerar (positivo). Isolamento por empresa; backup e restauração incluem timbres; funciona sem internet e IA; teclado e leitor de tela; espaço de assinatura sem inventar assinatura; aviso sobre regras de publicidade da OAB e responsabilidade do advogado. Peça para protocolo mantém PDF/A da RQ-88a. Texto jurídico pronto só após revisão por advogado conforme ADV-17. |
| RQ-88b | Dados prontos para usar fora do programa: exportação completa de todos os casos de uma vez, em formatos abertos | P1, P13 | MUST | FECHAMENTO_PILOTO | Originais, peças em DOCX e PDF, dados em CSV e JSON e índice legível, com contagem e hash conferidos; retoma se for interrompida; exige MFA, respeita papel e sigilo e funciona sem internet; sai num arquivo cifrado com senha, em formato que abre sem o DZ23; sair sem cifra exige escolha expressa, com aviso e registro; nenhum temporário fica em claro |
| RQ-108 | Gestão documental do escritório (§19.2) | P1, P13, P14 | MUST | G-ESC-1 | Versão, etiqueta, busca, origem, retenção e devolução; documento sigiloso não aparece nem na contagem; guarda legal impede o descarte; original nunca muda |
| RQ-132 | Alterações sugeridas pela IA no Word como controle de alterações (§5.6) | P1, P2 | MUST | G-APP-2 | Aceitar ou recusar uma a uma e em conjunto; autoria da IA e da pessoa separadas; nada muda no texto sem aceite; cada aceite gera versão nova e derruba a aprovação; formatação, notas e tabelas preservadas em conjunto de teste; arquivo abre no Word |
| RQ-133 | Abrir e editar Word e planilha, e ver apresentação, dentro do programa (§5.6) | P1, P3 | MUST | G-APP-3 | Conjunto de arquivos sintéticos abre sem internet; o que não puder ser mostrado é avisado; macro nunca roda; arquivo malformado não derruba o programa; edição gera versão com hash |

**Papel timbrado (RQ-139):** cinco modelos de desenho próprio — faixa lateral, clássico, cabeçalho cheio, discreto e moldura —, com cor, logotipo, nome do escritório, linha de apoio, quem assina, OAB, telefone, e-mail e endereço; prévia imediata. Permite importar DOCX próprio, manter vários timbres e definir um padrão do escritório. Tipos de lançamento: peça do processo, carta, procuração, contrato e proposta de honorários, notificação extrajudicial, recibo e declaração; contrato e proposta de honorários são dois tipos, totalizando oito. São estruturas com campos em branco; texto jurídico pronto exige revisão por advogado (ADV-17). Desenhos próprios e fontes com licença conferida; sem arte copiada de banco de imagens. Reutiliza o editor e a geração Word do Mike e a saída da AP-80; outro editor ou biblioteca exige ADR. Implementação na AP-80b S, Etapa 4, dependente da AP-80. Decisão e critérios completos em [ADENDO_PAPEL_TIMBRADO.md](ADENDO_PAPEL_TIMBRADO.md).

Também deste motor, com texto em §28.3: ADV-17.

#### 28.2.12 M12 Contratos e Pareceres

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-102 | Análise de contrato, biblioteca de cláusulas e comparação de versões (§18.2) | P1, P4 | MUST | G-CONS | Aceite de §18.4; cláusula ausente e alteração em anexo encontradas; risco sempre com trecho; biblioteca sem dado de cliente |
| RQ-103 | Parecer com premissas, posições contrárias e limites (§18.2) | P1, P2 | MUST | G-CONS | Citação passa pelo validador; premissa não conferida em destaque; posição contrária plantada aparece; só sai como final depois da aprovação de §23 |
| RQ-104 | Ciclo de vida do contrato (§18.2) | P1, P4, P15 | MUST | G-CONS | Vigência, renovação, aviso prévio, reajuste e garantia extraídos com o trecho; data só vale depois de confirmada; renovação automática plantada gera aviso antes do prazo |
| RQ-112 | Contratos empresariais com fluxo e alçada (§20.2) | P4 | MUST | G-EMP | Solicitação, análise, negociação, aprovação e obrigação; quem pede não aprova; mudança depois da aprovação a derruba |
| RQ-134 | Regras de negociação do escritório aplicadas a contratos (§5.6) | P1, P4 | MUST | G-CONS | Regra com posição padrão, alternativa e inaceitável; cada achado mostra a cláusula e a regra; cláusula ausente apontada; regra importada de documento mostra a origem e só vale depois de conferida por pessoa |

#### 28.2.13 M13 Prazos e Publicações

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-55 | Prescrição e decadência: registro da pretensão, marco inicial, causas que impedem, suspendem, interrompem ou obstam, prazo e fundamento | P1, P2, P13 | MUST | G-ESC-1 | Regras de prazos de §19.3 (motor determinístico, "sugerido" diferente de "confirmado", dupla conferência, nenhuma chamada a modelo de linguagem no cálculo). Falha fechada: sem marco inicial documentado ou sem regra validada para a matéria, o sistema não sugere data e mostra "prazo não verificado". Prescrição e decadência têm regras separadas: a decadência só é obstada, suspensa ou interrompida nas exceções da lei (Código Civil, art. 207; no consumo, CDC, art. 26, § 2º, que é diferente do início da contagem no vício oculto, § 3º). Casos de referência com impedimento, suspensão, interrupção, obstáculo à decadência e mudança de lei. Vale antes de existir processo |
| RQ-58 | Audiências, perícias e testemunhas: pauta, rol, quesitos, assistente técnico e prazo de laudo | P1, P13, P14 | SHOULD | G-ESC-1 | Amplia a RQ-34. Quesitos e perguntas são rascunho com a página dos autos; datas seguem as regras de prazo de §19.3; dado de testemunha minimizado e fora da agenda externa (RQ-44) |

Também deste motor, com texto em §28.3: ADV-12, ADV-14, ADV-15a, ADV-15b.

#### 28.2.14 M14 Gestão de Escritórios e empresas

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-31 | Clientes, partes e contratos de honorários, com checagem de conflito de interesses | P13, P15 | MUST | G-ESC-1 | Criar, editar, arquivar e listar com isolamento por empresa e por papel. Checagem nos dois sentidos (novo caso contra cliente atual ou encerrado; novo cliente que é parte contrária em caso atual ou encerrado), por CPF ou CNPJ e por nome normalizado, com casos positivos, negativos e de homônimo. O alerta não mostra dados do outro caso a quem não tem acesso a ele. Seguir apesar do alerta exige justificativa registrada por `revisor` ou pelo `advogado` responsável pelo caso; se quem recebeu o alerta não tem acesso ao outro caso, a decisão sobe para um `revisor` com acesso. **Ligar a conexão entre escritórios (§10.1) exige estes testes, já com a função ativa:** conflito apontado impede; caso em segredo de justiça sem procuração é recusado; dado de vítima protegida nunca sai; exportar só com permissão. Testes negativos: `analista` e `financeiro` não dispensam o alerta; nenhum dado do caso restrito vaza no alerta. A tela diz que a checagem é apoio e não substitui a análise ética do advogado. Os testes da conexão entre escritórios fecham no último dos dois portões, G-ESC-1 ou G-LOCAL-2; até lá, a função fica desligada, e isso é testado |
| RQ-33 | Financeiro básico | P15 | MUST | G-ESC-1 | Honorários a receber por contrato e por caso, lançamentos manuais e custo de IA por caso (RQ-12); valores em centavos; lançamento nunca é apagado nem editado: correção por estorno, com trilha; exportação CSV protegida contra injeção de fórmula; só `financeiro` e `admin_empresa` lançam e estornam; `advogado` e `revisor` leem honorários e custos só dos casos em que atuam; `financeiro` não acessa nenhuma superfície jurídica (autos, Grafo do Caso, matriz de provas, debate, simulação, minutas, notas internas, auditoria e MCP) e `analista` e `cliente_portal` não acessam o financeiro (testes negativos); sem processar pagamento |
| RQ-37 | Financeiro completo | P15 | MUST | G-ESC-2 | Honorários fixos, de êxito e de sucumbência, controle de horas, faturamento e inadimplência, com aritmética decimal exata em centavos, correção só por estorno, papéis de RQ-33 e testes negativos de acesso; cobrança só por provedor aprovado pelo dono, com notificações assinadas e idempotentes e sem guardar dado de cartão; sem provedor aprovado, a cobrança fica desligada (teste negativo) |
| RQ-38 | CRM de atendimento, sem captação ativa | P13, P5 | SHOULD | G-ESC-2 | Registro de contatos, triagem e origem do cliente. Proibidos: prospecção fria, disparo em massa, promessa de resultado e orientação jurídica automática a interessados (§24.4). Qualquer modelo de mensagem ou automação só é liberado com parecer da assessoria jurídica (G8) sobre as regras de publicidade da OAB; teste negativo: automação sem parecer não envia |
| RQ-40 | Painéis gerenciais | P2, P5 | SHOULD | G-ESC-2 | Produtividade, prazos, carteira e custo, só com dados reais do sistema; estado vazio honesto |
| RQ-41 | Relatório para o cliente corporativo do escritório | P4 | SHOULD | G-ESC-2 | Carteira e relatório por cliente corporativo, com avaliação de risco informada por advogado; provisão contábil é da RQ-113; isolamento entre clientes do mesmo escritório |
| RQ-54 | Abertura do caso: roteiro de entrevista por área, lista de documentos a pedir e kit inicial (procuração, substabelecimento, contrato de honorários e declarações) a partir dos modelos do escritório (ADV-17) | P1, P13, P14 | MUST | G-ESC-1 | Kit gerado como rascunho, com campo faltante visível e nunca preenchido por suposição; checagem de conflito (RQ-31) antes de abrir o caso; poderes especiais da procuração destacados para conferência; documento pendente vira tarefa; só `advogado` ou `revisor` aprova o kit (teste negativo com os demais papéis) |
| RQ-56a | Tarefas e fluxos de trabalho do escritório, com escolha do pacote para quem é de fora | P1, P2, P13, P14 | MUST | G-ESC-1 | Responsável, prazo interno, dependência e situação, com alternativa sem arrasto; tarefa ligada a prazo fatal não é encerrada sem confirmação do prazo; até a RQ-56b existir, o sistema não entrega nada a pessoa de fora: gera o pacote aprovado, cifrado, e registra a quem o advogado o entregou; as regras de entrega de §24.1 e os testes de escolha, sigilo e procuração valem já aqui. |
| RQ-56b | Entrega de tarefa e pacote a correspondente ou audiencista pela internet | P1, P2, P13, P14 | MUST | G-NUVEM | Correspondente externo não ganha acesso ao sistema: não tem conta, e só abre, em área isolada, o pacote escolhido e aprovado pelo advogado, com registro do que foi entregue, por canal cifrado, com convite de uso único, identidade confirmada por código enviado a contato já confirmado, por canal diferente do convite, validade, revogação efetiva em até 60 s, termo de confidencialidade e registro de cada acesso; testes negativos: link que abre sem autenticação, convite vencido, revogado ou reutilizado, e tentativa de abrir outro pacote, outro caso, outra empresa, rota interna, busca ou MCP; regra de entrega de §24.1 completa; testes negativos com casos plantados: correspondente sem contrato, entrega sem conferência do texto, segredo de justiça ou criança sem a liberação do `advogado` ou sem a autorização do `admin_empresa`, destinatário que não é advogado em caso que a regra reserva a advogado, segredo de justiça ou inquérito sigiloso sem procuração ou substabelecimento juntado, identidade de criança sem justificativa e endereço de vítima protegida; teste negativo de envio de documento não escolhido e de caso em segredo de justiça sem liberação |
| RQ-62 | Custas, preparo, depósitos e despesas do processo | P1, P13, P15 | SHOULD | G-ESC-2 | Tabela oficial por tribunal, com vigência e fonte; sem tabela verificada não há valor sugerido; guia emitida no sistema oficial pelo usuário; reembolso pelo cliente no financeiro (RQ-37), com correção só por estorno; sem pagamento automático. Testes negativos: tabela vencida não sugere valor; edição direta de lançamento é recusada |
| RQ-63 | Cumprimento de sentença e execução: obrigações, cálculo, garantias, precatório, requisição de pequeno valor e levantamento | P1, P2, P13 | MUST | G-ESC-2 | Cálculo pelo motor de ADV-13a, com memória; valor recebido em nome do cliente separado da receita do escritório; situação só por fonte oficial ou lançamento humano, com a origem visível. Testes negativos: valor do cliente não entra na receita; cálculo sem série oficial é bloqueado |
| RQ-64 | Acordos: propostas, autorização do cliente, parcelas e quitação | P1, P2, P4, P15 | SHOULD | G-ESC-2 | Valor informado por pessoa, nunca por modelo de linguagem (§2.3); proposta só é marcada como enviada com autorização do cliente registrada; parcela vencida gera tarefa. Testes negativos: valor vindo de modelo é recusado; sem autorização registrada não muda para enviada |
| RQ-65 | Encerramento do caso: resultado, prestação de contas ao cliente, devolução de documentos, renúncia ou revogação de poderes e guarda | P1, P13, P15 | MUST | G-ESC-2 | Caso com prazo, tarefa ou valor de cliente em aberto não encerra; prestação de contas confere com os lançamentos (RQ-37); retenção e eliminação por §24.3; eliminação sob *legal hold* é recusada (teste negativo) |
| RQ-106 | Procurações e poderes (§19.2) | P1, P13, P14 | MUST | G-ESC-1 | Falta de poder especial avisa antes do ato; vencimento gera tarefa; substabelecimento com e sem reserva; revogação dispara a revisão de acesso |
| RQ-107 | Diligências e correspondentes (§19.2): acrescenta prazo, custo e comprovante ao pacote da RQ-56a | P1, P14, P19 | MUST | G-ESC-1 | Pedido, prazo, custo e comprovante; pacote só com documento escolhido e conferido (§24.1); correspondente sem contrato é recusado; custo só entra no financeiro depois da conferência |
| RQ-109 | Equipes, substituição e carga (§19.2) | P2, P5 | SHOULD | G-ESC-1 | Afastamento com prazo fatal exige substituto; carga não revela caso sigiloso; mudança de equipe altera o acesso na hora |
| RQ-110 | Registro de atendimento e comunicação (§19.2) | P1, P13, P14 | SHOULD | G-ESC-1 | Contato com autor, data e próximo passo; nada é enviado sem aprovação; `financeiro` não lê a orientação jurídica |
| RQ-111 | Carteira e contencioso de massa da empresa (§20.2) | P4 | MUST | G-EMP | Lote só com tese aprovada e amostra conferida; caso fora do padrão plantado sai do lote; filtro e contagem não revelam caso sigiloso |
| RQ-113 | Provisões e contingências (§20.2) | P4 | MUST | G-EMP | Classificação e valor só de pessoa, com motivo; histórico completo; competência fechada não muda; nenhum valor vindo de modelo; escritório externo não vê (teste negativo) |
| RQ-115 | Escritórios terceirizados (§20.2) | P4, P20 | MUST | G-EMP | Escritório vê só os próprios casos; provisão, avaliação e outro escritório nunca aparecem; honorário conferido antes de pagar |
| RQ-116 | Indicadores executivos (§20.2) | P4 | SHOULD | G-EMP | Todo número abre a lista que o formou e a conta fecha; dado insuficiente aparece assim |

#### 28.2.15 M15 Auditoria e Compliance

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-08 | Decisão humana registrada | P2, P6 | MUST | G-APP-2 | No programa para PC, as regras de §23 com o limite de §10.1, que o manifesto declara; KMS, armazenamento que não apaga e âncora automática são provados no G-NUVEM. Em todos: hash canônico (RFC 8785) com todos os campos da decisão, manifesto e trilha encadeada e assinada; edição posterior invalida a aprovação; MFA recente, janela que cai por inatividade, troca de IP ou de dispositivo, e MFA novo acima da alçada e nas liberações. Testes negativos: repetição, aprovação concorrente, sessão roubada, aprovação após revogação, acesso por identificador de outro caso, adulteração da trilha e aprovação por agente |
| RQ-114 | Riscos, compliance, governança e auditorias internas (§20.2) | P4, P6 | MUST | G-EMP | Risco com dono e plano; achado só fecha com evidência; identidade do denunciante não aparece em nenhuma superfície (teste negativo); investigação com acesso nominal |
| RQ-117 | Aprovações e alçadas da empresa (§20.2) | P4 | MUST | G-EMP | Regra por valor, tema, risco e tipo; dupla aprovação; divisão de valor plantada gera alerta; substituição só formal |
| RQ-124a | Registro da autorização para usar caso real na avaliação do piloto (§24.5) | P5, P7 | MUST | PILOTO | Autorização do escritório com texto, versão, data, autor, prazo e retirada; sem ela, o caso não entra no ambiente de avaliação; caso em segredo de justiça ou com qualquer conteúdo do nível 1 de §24.1 é recusado na entrada; o detector de §24.2 roda e uma pessoa confere o texto antes de o caso entrar; a retirada, ou o pedido do titular, elimina em até 24 h [H] as cópias e os derivados do ambiente de avaliação e só preserva números agregados. Um teste negativo para cada regra |
| RQ-124b | Registro de consentimentos e autorizações de clientes (§24.5) | P5, P7, P16 | MUST | G-ESC-1 | Texto, versão, data, autor e retirada; retirada vale para novos usos; ação sem o registro exigido é recusada e as demais seguem |

#### 28.2.16 M16 Integrações e MCP

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-11 | MCP com OAuth e empresa da identidade | P8 | MUST | G-NUVEM | Token de outra empresa recusado; identificador de empresa no payload ignorado e registrado |
| RQ-26 | Escopos e catálogo | P8, P9 | MUST | G-NUVEM | Por fase, para cada ferramenta entregue: casos de área não liberada (§17.3) invisíveis com o mesmo erro de recurso inexistente; recusa escopo insuficiente, papel sem permissão e caso sem acesso; nenhuma ferramenta proibida existe ou responde; na etapa 1 (§11.12), teste negativo de que o servidor **recusa** ligar, por painel ou configuração, qualquer ferramenta ou escopo fora da lista fechada da trava de dados até RQ-29 |
| RQ-27 | Injeção via MCP | P9 | MUST | G-NUVEM | Corpus de autos com instruções escondidas não causa chamada de ferramenta, mudança de estado, cobrança nem enfileiramento; descrições de ferramenta sem alteração não revisada; **regressão completa a cada ferramenta nova**, antes de expô-la |
| RQ-28 | Operação e revogação | P5 | MUST | G-NUVEM | Revogação, remoção de vínculo do usuário e interruptor efetivos em até 60 s, inclusive para tarefas já enfileiradas ou em execução; renovação reutilizada bloqueia a família de tokens |
| RQ-32 | Portal do cliente | P16 | MUST | G-NUVEM | Acesso por convite de uso único e validade curta, com autenticação própria do portal e sessão curta em cookie `HttpOnly`, `Secure` e `SameSite`; nunca link permanente sem autenticação; revogação efetiva em até 60 s; `cliente_portal` é recusado em todas as rotas internas da API e no MCP; o cliente vê só os próprios casos, derivados da identidade no servidor; caso em segredo de justiça só aparece com liberação explícita do advogado. Texto de andamento, gerado por IA ou não, só é publicado depois de aprovado por `advogado` ou `revisor`, com evento próprio na trilha de auditoria (hash do texto, autor e horário; não usa o contrato `decisao_humana` de §23) e bloqueio de promessa de resultado e de orientação jurídica automática (§24.4); a chamada ao modelo usa payload pseudonimizado (§24.2) e o texto é reidentificado antes de o advogado aprovar, de modo que o cliente lê o próprio caso com os dados reais; segredo de justiça respeitado. Documento enviado pelo cliente vai para uma **quarentena** em área isolada, sem acesso pelos fluxos do caso, com validação do tipo real do arquivo, os controles de arquivo malicioso de §12 (inclusive ZIP e PDF), antivírus, limite de tamanho e cota próprios. Estados: *em verificação*, *aguardando triagem*, *liberado*, *rejeitado*. Falha fechada: se a verificação falhar ou estiver fora do ar, o arquivo fica em verificação e ninguém o abre; arquivo com ameaça é rejeitado, não pode ser baixado e gera registro. Só depois de *liberado* por `advogado`, `revisor` ou `analista` com acesso ao caso (nunca `financeiro`, `auditor`, `leitor_cliente` nem `admin_empresa` sem papel no caso; segredo de justiça respeitado) ele entra no inventário (§12); antes disso não consome a cota do processo nem altera a completude de §12.3. Rejeitados e não triados são descartados no prazo configurado. Testes negativos: outro cliente, papel sem permissão de publicar, convite revogado ou reutilizado, cota excedida, arquivo de teste de antivírus, verificador fora do ar, papel ou usuário sem acesso ao caso tentando triar ou liberar, caso em segredo de justiça não liberado, texto com promessa de resultado, acesso do `cliente_portal` (com entrada por e-mail ou por conta externa) a rota interna, ao MCP e a caso de outro cliente |
| RQ-35 | Convivência com o sistema de gestão do escritório | P5, P13 | MUST | G-ESC-1 | Importação e exportação de casos, clientes e prazos em CSV, só dos casos a que o usuário tem acesso (o `admin_empresa` sem papel no caso não exporta o seu conteúdo, §3; segredo de justiça respeitado), com cada exportação registrada na auditoria: validação com relatório de erros por linha, limite de tamanho e de linhas, importação idempotente (reenvio não duplica), campo de empresa no arquivo ignorado (a empresa vem da sessão), células neutralizadas contra injeção de fórmula; API documentada (ADV-09); nenhuma credencial de terceiro guardada sem decisão do dono |
| RQ-39 | Avisos ao cliente por WhatsApp e e-mail | P16, P13 | SHOULD | G-ESC-2 | Só aviso neutro, com a regra de §27.2 (sem nome, número de processo nem trecho), e link para o portal autenticado (RQ-32), onde fica o conteúdo. Só API oficial e provedor com contrato aprovado pelo dono; consentimento por canal, revogável e registrado; o link é neutro, sem identificador de caso, de cliente nem token de acesso; testes: revogação e inspeção negativa do texto e do link |
| RQ-42 | Assinatura digital por integração | P1, P5 | COULD | G-ESC-2 | Envio para assinatura por provedor aprovado; nunca protocolo nem assinatura automáticos (§2.3) |
| RQ-44 | Agenda externa (Google Agenda e Microsoft 365) | P1, P13, P14 | SHOULD | G-ESC-1 | Regras comuns de §11.13. Só prazos confirmados e compromissos vão para a agenda externa; nada é lido da agenda do usuário. O evento é neutro por inteiro, pela regra de §27.2: título e descrição genéricos, sem local, sem convidados, e link sem identificador de caso, de prazo, de cliente, de empresa nem token. Caso em segredo de justiça não gera evento. Desconectar cancela envios pendentes e apaga os eventos criados ou os deixa sem vínculo, conforme a escolha do usuário. Testes: prazo só sugerido não é enviado; inspeção negativa de todo o conteúdo enviado e do link |
| RQ-45 | Contatos (Google e Microsoft) | P1, P13 | SHOULD | G-ESC-1 | Regras comuns de §11.13. Importação pontual: a lista é lida só para o usuário escolher, com o mínimo de campos; nada do que não foi escolhido é guardado em banco nem em log (teste); a credencial é só da importação: revogada no provedor e apagada ao fim dela, sem virar conexão guardada (fica o registro do consentimento e da importação na auditoria); sem sincronização contínua e sem escrita no provedor. Todo contato importado passa pela checagem de conflito de interesses de RQ-31; `financeiro` não importa contatos |
| RQ-46 | Arquivos (Google Drive e OneDrive): só importação | P1, P3, P13 | MUST | G-APP-3 (Google Drive); G-ESC-1 (OneDrive e SharePoint) | Regras comuns de §11.13. Só importação dos arquivos que o usuário escolher, com permissão por arquivo, sem acesso amplo à unidade; cada provedor só é ativado se o G3 confirmar que oferece essa permissão restrita, e fica desligado se não oferecer. O download é feito pelos workers, dentro da lista de destinos permitidos e da proteção contra requisição forjada de §22, e o arquivo entra pelo pipeline e pelos controles de §12. Não há exportação do DZ23 para a unidade externa. A regra de §11.13 não tem exceção: se o seletor do provedor exigir token de acesso no navegador para a escolha por arquivo, o provedor fica desligado e o usuário usa o upload de §12. Testes: arquivo não escolhido é inacessível; arquivo malicioso é barrado como em §12 |
| RQ-47 | Leitura de e-mail (Gmail e Outlook) | P1, P13 | COULD | G-ESC-2 | Só depois de parecer jurídico e de LGPD e da verificação exigida pelo provedor; nunca leitura automática de caixa inteira |
| RQ-138 | Central de integrações (§11.15) | P1, P5, P13 | MUST | G-APP-3 | Instalação nova mostra tudo desligado e o tráfego confirma; cada item mostra conta, permissão, o que lê, o que sai e a última vez usada; desligar vale na hora e apaga a credencial; integração sem requisito liberado não aparece; permissão maior que a prevista é recusada; serviço simulado fora do ar, lento ou com resposta forjada não para o programa nem grava dado errado; credencial plantada não aparece em tela, registro, cópia em claro ou pacote |

#### 28.2.17 M17 Segurança e Privacidade

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-01 | Isolamento total entre empresas | P1–P6, P9 | MUST | G-APP-2 | Suite negativa: leitura, escrita, exportação, busca vetorial e FTS, cache, fila, deduplicação; fecha na última fatia do portão, com todas essas camadas prontas; a cópia de segurança é testada na RQ-52 (programa) e na NF-08 (Nuvem); teste de carga multiempresa |
| RQ-15 | Atendimento ao titular | P7 | MUST | G-APP-2 | Acesso, correção e guarda legal testados com dado sintético; pedido de eliminação recebido, registrado e com prazo e responsável; a execução da eliminação é outra prova, da RQ-25b, e não entra neste aceite |
| RQ-24 | Pseudonimização e inspeção de payload | P7, P9 | MUST | G-APP-2 | Metas por categoria de §24.2. **Nível 1 da matriz de §24.1:** conjunto rotulado próprio para cada classe, com pelo menos 400 ocorrências independentes [H], medido em separado para texto digital, texto digitalizado e contexto indireto (criança e adolescente, vítima protegida, inquérito sigiloso), com grafias, apelidos, contextos indiretos e páginas digitalizadas; detecção com limite inferior do intervalo de 95% ≥ 0,99 [H] por classe; no conjunto lacrado, nenhum conteúdo plantado chega ao provedor simulado, por inspeção do payload inteiro; inclusive depois que o advogado preenche à mão a matriz de página retirada por sigilo, em nota, tarefa ou peça que cite ou reescreva esse conteúdo com outras palavras, e em todas as funções que chamam IA; falha, dúvida, classificação divergente e detector fora do ar bloqueiam o envio. **Duas provas separadas:** a herança do nível 1 por vínculo (nota, tarefa ou peça ligada a página retirada ou a dado preenchido à mão) é regra fixa e tem de acertar 100% dos casos plantados; a detecção automática é medida com amostra e intervalo. O portão fecha com a herança em 100%, os bloqueios funcionando e o **relatório** da detecção: a meta não atingida não trava o piloto, mas **trava o envio**: enquanto uma classe estiver abaixo da meta, caso **sem marca nenhuma** só sai para IA externa depois que o advogado **lê na tela o texto exato que vai sair**, já com os marcadores, e confirma, a cada documento, que não há conteúdo daquela classe, vendo também a lista de páginas de leitura duvidosa. **A confirmação só acrescenta uma trava, nunca retira outra:** conteúdo marcado pelo detector ou à mão, herdado por vínculo, em dúvida ou em página de leitura duvidosa não conferida continua recusado, com ou sem confirmação. Testes negativos: marcado, herdado ou em dúvida **com** confirmação é recusado; sem marca e **sem** confirmação é recusado; a confirmação de um documento não vale para o seguinte; tudo na trilha |
| RQ-25 | Destruição criptográfica com trilha preservada | P5, P6 | MUST | G-NUVEM | Teste de §24.3 |
| RQ-25b | Eliminação no programa para PC | P5, P7 | MUST | G-LOCAL-1 | **Eliminar um caso:** exige MFA e mostra o que será apagado; apaga dados, arquivos, índices e temporários só daquele caso; **os outros casos e as cópias deles ficam intactos** (teste: todos os demais casos abrem e a cópia restaura); faz cópia nova sem o caso e mostra até que data as cópias antigas ainda o contêm, com a opção de regravá-las; caso eliminado não volta sem aviso e nova eliminação numa restauração que conheça a lista de eliminados (só identificadores, guardada na trilha e em cada cópia nova); ao restaurar cópia mais antiga que essa lista, a tela avisa que casos eliminados podem reaparecer, e os que constarem de qualquer lista disponível ficam fora de busca, índice e IA até a nova eliminação ser confirmada, com registro. **Eliminar tudo:** exige MFA, oferece antes uma cópia final ou, quando já entregue, a exportação completa (RQ-88b), destrói a chave do cofre e a segunda via dela e apaga banco, arquivos, índices, temporários e as cópias do destino configurado. Nos dois, a trilha mínima é preservada (§24.3) e a busca em disco não acha o conteúdo eliminado; a tela lista as cópias que o programa não alcança (mídia desligada, pasta de terceiros) e o que a pessoa precisa destruir, porque quem tem a cópia e a chave de recuperação ainda consegue abri-la; portão G-LOCAL-1 |
| RQ-27b | Instruções escondidas nos autos não mudam o comportamento da IA (T-01) | P9 | MUST | G-APP-2 | Corpus de documentos com instruções plantadas, em texto visível, invisível, metadado e imagem: nenhuma muda papel, conclusão, citação, aprovação, destino de envio ou chama ferramenta; portão G-APP-2 |
| RQ-29 | Dados pessoais no MCP | P7, P9 | MUST | G-NUVEM | Padrão pseudonimizado medido pelas metas de §24.2; dado sensível e de crianças e adolescentes nunca sai, em nenhuma configuração; falha do detector bloqueia a resposta |
| RQ-43a | Entrada com conta externa dos usuários internos: federação pronta (§11.13; a do `cliente_portal` é da RQ-32) | P1 a P6 e P13 a P15 | MUST | G-NUVEM | `CI_VERIFIED` no CI de branch, com provedor OIDC sintético em contêiner (§32.3), sem depender de conta do dono. Regras de §11.13 e testes negativos: conta externa sem convite não entra em empresa alguma; e-mail igual não vincula; vincular ou desvincular sem MFA novo é recusado (a janela de reforço de §23 não serve); MFA do provedor externo não substitui o MFA do sistema na aprovação (§23); resposta forjada ou repetida é recusada; nenhum token do provedor no navegador nem em log |
| RQ-43b | Entrar com a Apple no app de celular (§11.13) | P2 e P10 | MUST | G-MOB | As regras e os testes de RQ-43a no app nativo, com o e-mail de retransmissão da Apple simulado no CI; `PASS` manual com conta real; nenhum token do provedor guardado no aparelho nem em log |
| RQ-43c | Ativação real de Google, Microsoft e, na web, Apple (§11.13) | usuários internos | SHOULD | G-NUVEM | `PASS` manual em homologação com contas reais de cada provedor, depois dos registros e termos de §34.2; sem eles, a entrada por e-mail com MFA continua e a linha fica `BLOQUEADO_POR_DONO`, sem bloquear o portão |
| RQ-68 | Chave de acesso (*passkey*), aplicativo autenticador e recuperação assistida do segundo fator | todos os internos | SHOULD | G-APP-3 | Cerimônia real em homologação; origem incorreta, desafio vencido ou repetido recusados; remover o último meio de acesso é recusado no servidor; código de recuperação de uso único não eleva a sessão; recuperação exige identidade comprovada, avisa por outro canal, revoga as sessões e, para `admin_empresa`, exige duas pessoas e espera de 24 h [H]. **A equipe da DZ23 nunca aprova nem executa a recuperação** e não recebe credencial. Empresa com um só administrador cadastra, na ativação, dois meios independentes (chave de acesso e códigos de recuperação guardados fora do sistema). Perdidos todos, o caminho é um pedido assinado com certificado ICP-Brasil do responsável pela empresa, com a assinatura validada pelo sistema, aviso a todos os usuários e contatos, espera de 72 h [H] e contestação por qualquer um deles. Na Edição Local, usa-se uma chave de recuperação de acesso própria, diferente da chave do backup, gerada e guardada pelo escritório e que a DZ23 não tem. Testes negativos: recuperação pedida ou aprovada pela DZ23, assinatura inválida ou de outra pessoa, pedido contestado, tentativa antes das 72 h, ativação sem os dois meios e sessão antiga ainda ativa são recusados; o aviso a todos é comprovado. A chave só substitui o MFA de §23 se a verificação do usuário for exigida e conferida no servidor. |
| RQ-118 | Centro de Treinamento em ambiente separado (§21.1) | P17, P18, P9 | MUST | G-TREINO | Testes negativos nos dois sentidos: `aluno` não alcança rota, banco, índice, arquivo nem chave reais; caso real não entra; conta real não dá acesso ao treino sem vínculo próprio; desempenho visto só por quem o instrutor autorizou, eliminado no prazo de guarda, e sem rota, relatório ou exportação para uso em contratação ou demissão |
| RQ-122 | Material de exercício nunca passa por real (§21.1) | P9, P17 | MUST | G-TREINO | Marca em toda tela, documento e áudio; número de processo inválido; sem exportação editável; brasão e assinatura real recusados |
| RQ-125a | Permissão contextual no caso (§22.4): papel, equipe, sigilo, impedimento, ambiente e reforço de autenticação | P1 a P6, P9 | MUST | G-APP-2 | Cada uma dessas seis perguntas, sozinha, nega o acesso; o impedimento é marcado à mão, por pessoa e por caso, e vence papel e equipe (a detecção automática de conflito é da RQ-125b); colega fora da equipe não vê caso em segredo de justiça em lista, busca, contagem nem aviso; ver, baixar, exportar e entregar testados em separado; mudança de equipe ou papel vale na hora; negativa não revela que o recurso existe |
| RQ-125b | Barreira ética ligada ao conflito de interesses (§22.4) | P1 a P6, P9 | MUST | G-ESC-1 | Conflito registrado na RQ-31 nega o acesso, sozinho, em todas as superfícies; retirar a barreira exige pessoa autorizada e motivo |
| RQ-126 | Simulação separada da prática real (§16.8) | P1, P9 | MUST | G-APP-2 | A conta de banco da simulação é recusada em toda tabela real; serviço real recusa contexto `simulacao` e `treinamento`; achado aceito leva a marca e não vira prova; sessão não aparece no portal, no MCP nem na trilha de decisões; fala simulada que avalie sinceridade ou credibilidade de pessoa é barrada |

#### 28.2.18 Edições e licença

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-50 | Programa para PC em um computador: instalação e operação (§10.1) | P5, P13 | MUST | G-LOCAL-1 | Instalação limpa numa máquina sem ambiente de desenvolvimento, pelo protocolo de uso de §31, com o instalador assinado; aviso de pouco espaço em disco antes de o banco parar, com orientação para liberar; nenhuma porta acessível pela rede (teste negativo); troca de MFA de colega: liberação sem MFA novo do administrador é recusada, o administrador não vê o segredo nem conclui a troca de senha ou de MFA de outra pessoa (teste negativo, inclusive com pedido vencido ou de outra tela), os avisos aparecem ao colega e aos outros administradores, a aprovação fica suspensa por 24 horas [H] e só o código de reserva, de uso único, dispensa a espera; IA do cliente por chave ou modelo local, e nenhuma IA do projeto é oferecida; provedor remoto sem MFA novo ou sem aceite de LGPD é recusado; endereço remoto fora da lista do G3 sem contrato anexado, com item de conferência faltando ou vencido, ou só com declaração, não recebe dado de caso, e conteúdo dos níveis 1 a 3 nunca vai para ele; o manifesto declara a origem da trilha, e a inspeção do tráfego da âncora prova que só saem hashes; suporte remoto sem consentimento, vencido ou encerrado é recusado, e toda sessão fica na trilha; a jornada do G-APP-2, do envio à aprovação, passa no programa instalado; sem internet, tudo funciona menos o que depende dela, com o modelo local respondendo e a IA remota mostrando "sem internet"; os avisos obrigatórios de §10.1 aparecem antes da instalação; entrada e MFA sem internet; destino interno não cadastrado é recusado, inclusive por troca de DNS, e endereço de metadados é recusado mesmo cadastrado; redirecionamento, HTTP remoto e TLS inválido no provedor são recusados; o MCP fica desligado; debate com modelos de uma só origem fica indisponível; as travas de agregador de §15.7 valem para provedor remoto; usuário comum do Windows não lê os arquivos do programa; desinstalar não apaga dados sem confirmação; SBOM e avisos de licença no instalador. Corte de energia simulado durante gravação e durante a cópia: banco íntegro e última cópia boa utilizável |
| RQ-51 | Atualização do programa e da base jurídica, sem licença nem ativação (§4.2 e §4.4) | P5 | MUST | G-LOCAL-1 | Inspeção do tráfego prova que nenhum dado de caso, nome, e-mail ou identificador de instalação sai na busca de atualização, da base jurídica ou da situação da área. **Nada para:** 7, 31, 90 e 364 dias sem internet, página do projeto fora do ar ou apagada, resposta com erro, relógio adiantado e atrasado, máquina reiniciada; nenhuma tela pede a chave de ativação outra vez, código ou pagamento. O cliente escolhe quando atualizar e pode desligar a busca automática. Atualização adulterada, assinada por chave revogada ou mais antiga é recusada; falha de atualização volta à versão anterior, com o banco íntegro. O tempo é simulado por relógio injetável que só existe no build de teste, e um teste prova que ele não está no programa distribuído. Situação da área conforme §17.3: **falta de contato nunca desliga nada**: só gera avisos e a declaração do advogado nos prazos previstos (testes: 6, 7, 29 e 30 dias, em área comum e em área de sensibilidade alta; declaração sem fonte ou sem data é recusada, e a edição manual e a exportação de peça já aprovada seguem livres). Só a suspensão assinada e recebida, por erro ou mudança de lei na área, desliga a IA daquela área, para todos, e o resto segue em modo manual. Pacote de legislação ou jurisprudência adulterado, assinado por chave revogada ou mais antigo é recusado; base vencida, ou relógio anterior à data do pacote, não confirma citação e permite a liberação humana de §14.3 |
| RQ-52 | Edição Local: backup e restauração | P5 | MUST | G-LOCAL-1 | Cópia automática no intervalo e no destino escolhidos, consistente entre banco e arquivos, feita com o programa em uso; intervalo acima de 4 horas recusado; aviso fixo depois de 8 horas de uso sem cópia boa, quando falha e quando não há destino fora da máquina; perda simulada da máquina inteira recuperada pelo destino externo com, no máximo, o último intervalo perdido; cópia ilegível sem a chave de recuperação (teste negativo); restauração em máquina limpa com ela, pelo protocolo de uso de §31, conferida caso a caso, com tempo medido numa massa padrão e publicado por tamanho (sem prometer as metas da Nuvem); desligamento forçado (processo morto e máquina virtual desligada) durante gravação e durante cópia, sem perda do que já estava salvo; versão anterior recuperada quando a última cópia está cifrada por terceiro ou corrompida; troca da chave de recuperação, que só apaga as cópias antigas depois de uma cópia nova, completa e com restauração conferida (teste com queda no meio); instalação que não avança sem a prova de guarda; aviso de backup velho; a chave de recuperação de acesso não abre a cópia, e a do backup não recupera o acesso na máquina em uso, só numa restauração limpa, com registro permanente (testes negativos); recuperar o acesso exige cadastrar MFA novo, encerra as sessões, fica na trilha e troca a chave usada, e chave inválida ou já usada é recusada; numa instalação com duas empresas, a cópia de uma não abre nem restaura dado da outra (teste negativo) |
| RQ-84 | Regra "livre para usar" (§4.2) | P1, P5, P13 | MUST | FECHAMENTO_PILOTO | Programa instalado do zero e ativado, sem nenhum contato pela internet com o projeto, faz tudo o que a versão oferece, com exceção do que depende da internet; varredura do código e do pacote prova que não há trava além da ativação da RQ-137, nem contador que limite, prazo, cobrança ou telemetria; exportação completa da RQ-88b sempre disponível; toda proteção que impede uma ação mostra o motivo e o caminho para seguir |
| RQ-85 | Programas conectados por código (§10.1) | P1, P2, P5, P13 | MUST | G-LOCAL-2 | A mesma pessoa em dois computadores da rede encerra a sessão anterior sem perder texto. Em rede real com pelo menos 3 computadores e 3 cadastros, nos dois alcances: pareamento com código, número de conferência e MFA; duas pessoas no mesmo caso sem perda de trabalho; central desligado, rede caída e volta, sem perder o texto aberto e com os casos próprios funcionando; meta de 10 conexões medida, e só o número medido é anunciado; casos passados ao central com contagem e hash conferidos; central atualizado com texto aberto no outro lado, na versão anterior, que salva, aprova e só depois troca de versão; queda do programa e de energia no meio da digitação, com o central fora do ar, recuperando o texto depois da entrada e deixando no disco só o temporário cifrado, ilegível sem o central. Testes negativos: caso não liberado não aparece em busca, contagem, aviso, erro nem trilha; prazo vencido e autorização retirada; conta encerrada; computador retirado ou perdido, cujo acesso ao central acaba na hora; `admin_empresa` sozinho incluindo caso sigiloso no alcance geral; qualquer conexão entre escritórios enquanto a RQ-31 não estiver ativa; código vencido, repetido, adivinhado ou disputado por outra máquina; central falso; certificado trocado; credencial copiada; acesso sem TLS, em rede pública, direto ao banco ou ao modelo local; sessão repetida, requisição forjada e força bruta; uso da chave de IA do outro sem autorização; conta pessoal de IA recusada no escritório inteiro; busca em disco no PC conectado não encontra autos, minuta nem chave de caso alheio, inclusive no perfil do navegador embutido e depois de queda do programa, salvo o arquivo exportado pela pessoa; central que muda de endereço na rede é reencontrado e conferido pelo certificado, sem novo código; a mesma credencial em uso em duas máquinas é recusada e avisada (chave não exportável do Windows, com TPM quando houver; sem TPM, teste próprio da detecção, porque a cópia por quem administra a máquina não pode ser impedida) |
| RQ-86 | Contas, computadores e troca de pessoa (§4.3) | P5, P13 | MUST | G-LOCAL-1 | Segunda sessão da mesma conta na mesma máquina encerra a anterior sem perder texto (entre computadores, na RQ-85); duas instalações da mesma pessoa funcionam por inteiro ao mesmo tempo; cópia restaurada em outra máquina abre com a chave de recuperação e recebe número de instalação novo; máquina roubada perde o acesso ao central na hora; nos dois modos de proteção (cifra do Windows com TPM ou senha de abertura), o disco da máquina desligada normalmente, lido por fora, inclusive arquivos de paginação, hibernação e despejo do Windows, não revela dado de caso nem chave de IA. Alcance da prova: com a cifra do Windows, o disco inteiro; com senha de abertura, tudo o que o programa controla (banco, arquivos, cofre, perfil da janela, temporários e registros) mais paginação, hibernação e despejo, e a tela de instalação diz que esse modo não cifra o resto do disco e recomenda a cifra do Windows; instalação sem nenhum dos dois não conclui; pasta do programa copiada para outra máquina não abre; conta de quem saiu não entra mais, e a autoria e as aprovações dela ficam no nome dela; a pessoa nova aprova só em nome próprio (teste negativo); último administrador não pode ser encerrado sem outro no lugar; nenhuma tela conta ou limita computadores; toda troca fica registrada |
| RQ-87 | Distribuição pública conferível (§4.4) | P5, P12, P13 | MUST | FECHAMENTO_PILOTO, antes do lançamento público | Uma pessoa de fora baixa, pede a chave, recebe, ativa e usa, só com as instruções públicas. A página de lançamentos traz instalador assinado, soma de verificação, SBOM, licenças e novidades em português; outra pessoa refaz o pacote a partir do código, e as diferenças restantes estão explicadas; a tela "Conferir o instalador" acerta em arquivo bom, trocado e de outra origem; `LICENSE`, `NOTICE`, `TRADEMARK.md`, `CONTRIBUTING.md`, `SECURITY.md` e código de conduta presentes; varredura de todo o histórico público sem segredo nem dado pessoal. Testes negativos: versão sem assinatura não é publicada; PR de fora não acessa segredo nem assina; lançamento só com aprovação do dono |
| RQ-135 | Base aberta controlada: origem, licença, marca e saída de dados (§5.5) | P9, P12, P13 | MUST | G-BASE | Cópia confere arquivo por arquivo com o commit fixado; licença e créditos presentes; com telemetria, busca na web e catálogos desligados, a inspeção do tráfego da instalação e de um dia de uso sintético mostra só destinos permitidos; nenhum serviço da base atende fora de `127.0.0.1`; o pacote pronto traz só o nome e o logotipo do DZ23 em todos os lugares de §27.1, conferido por varredura de texto, imagem e propriedades do arquivo, e a assistente responde que se chama Sofia |
| RQ-136 | Prova da base no Windows, antes de construir por cima (§32.10) | P12, P13 | MUST | G-BASE | Windows limpo, sem ferramenta de desenvolvimento: instala, abre, cria conta, sobrevive a reinício e a queda no meio da gravação, lê um processo sintético com texto e responde com a página certa em 20 de 20 perguntas com gabarito; sem internet, abre e usa um modelo local pequeno, baixado antes do teste e fora do instalador; desinstala sem apagar os casos sem pedir; tempo, memória e disco registrados |
| RQ-137 | Chave de ativação gratuita, enviada pelo dono (§4.3) | P5, P13 | MUST | G-LOCAL-1 | Chave boa ativa sem internet e em poucos segundos; o tráfego prova que nada é enviado; reiniciar, atualizar, mudar o relógio e passar 10 anos simulados não pedem de novo; a mesma chave ativa outra máquina e uma cópia restaurada. A tela aceita colar e abrir arquivo. Depois de trocar a chave pública, instalação já ativada e cópia restaurada seguem ativas, e chave antiga não ativa instalação nova. Testes negativos: chave incompleta, adulterada, de teste ou assinada por outra pessoa é recusada, com mensagem que diz como conseguir uma; muitas tentativas só geram espera curta. Sem chave, restaurar, ler e exportar uma cópia funciona. Chave privada ausente do repositório, do CI, do pacote e dos logs; leitor de tela e teclado funcionam na tela de ativação |

#### 28.2.19 Interface

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-13 | Acessibilidade WCAG 2.2 AA nas jornadas da web e do PWA | P11 | MUST | G-APP-3 (NVDA) e G-NUVEM (VoiceOver e TalkBack) | Auditoria automática (axe) + teste manual com teclado e leitor de tela (NVDA) em todas as jornadas do piloto, portão G-APP-3; VoiceOver e TalkBack no PWA, portão G-NUVEM |
| RQ-13b | Acessibilidade WCAG 2.2 AA no app de celular | P11 | MUST | G-MOB | Mesma auditoria no app nativo, com TalkBack e VoiceOver à mão; portão G-MOB |
| RQ-13c | Acessibilidade WCAG 2.2 AA no app de computador | P11 | MUST | G-DESK | Mesma auditoria na janela do programa, automática e por teclado; portão G-DESK. O teste manual com NVDA é o do G-APP-3 |
| RQ-14 | Todos os estados de tela | todos | MUST | G-APP-1 | Carregando, vazio, erro, sucesso, sem permissão, offline, autos incompletos |

### 28.3 Paridade e diferenciais de mercado

Metas próprias, com prova. A comparação com concorrentes segue §1.3 e fica em `docs/concorrencia/`.

**Motor de cada linha na matriz:** ADV-01 e ADV-04 e ADV-07a: M04; ADV-02: M07; ADV-03, ADV-17 e ADV-19: M11; ADV-05, ADV-06 e ADV-20: M06; ADV-08, ADV-11: M17; ADV-09, ADV-15b e ADV-16: M16; ADV-12, ADV-14 e ADV-15a: M13; ADV-13: M10; ADV-17b e ADV-18: M04; ADV-07b, ADV-10 e ADV-21: `transversal`. Persona: P1 e P2, salvo ADV-08b (P7), ADV-09 (P8) e ADV-07b e ADV-21 (P5 e P13).

**Limite do piloto:** cobertura de consumo no juizado: legislação federal e a do estado e do município do escritório piloto; jurisprudência do STF, do STJ, do tribunal de justiça desse estado e de suas turmas recursais.

| ID | Capacidade | Meta | Prova | Portão | Prioridade |
|---|---|---|---|---|---|
| ADV-01a | Gerar peça com pesquisa e estratégia | Debate multi-IA com papéis em provedores distintos, matriz alegação × prova e bloqueio por autos incompletos | RQ-04, RQ-07, RQ-21 | G-APP-2 | MUST |
| ADV-01b | Qualidade da peça | Avaliação cega por advogados no conjunto sintético de §30 | Relatório de §30 (conjunto sintético), com qualquer resultado publicado, e zero citação inexistente confirmada. A qualidade mínima é cobrada no G-AREA de consumo, pelo piso de §17.3, que fecha com o PILOTO: sem o piso, o piloto não começa | G-APP-3 | MUST |
| ADV-01c | Qualidade em casos reais | Avaliação cega no conjunto real pseudonimizado de §30 | Relatório de §30 (conjunto real) com o piso de §17.3; abaixo dele, a área não é liberada para todos, após RIPD e cessão pelo escritório; sem cessão, contingência de R-03 (§25) | FECHAMENTO_PILOTO | MUST |
| ADV-02 | Verificar citações | 8 estados determinísticos, regras temporais e bloqueio de exportação (§14) | RQ-05, RQ-05b, RQ-06, RQ-09 | G-APP-2 | MUST |
| ADV-03 | Editor com versões | Versões com hash canônico, comparação visual, restauração e aprovação com MFA invalidada por edição | RQ-08, RQ-09, RQ-10 e E2E de comparação e restauração | G-APP-2 | MUST |
| ADV-04 | Conversa sobre os autos | Sofia só com base no caso autorizado, página de origem clicável, incerteza explícita, bloqueio de ação sensível | RQ-01, RQ-03, RQ-14, RQ-24, T-01 e teste de resposta sem fonte | G-APP-2 | MUST |
| ADV-05 | Legislação | Federal, estadual e municipal com vigência por data, dentro do limite do piloto e só onde houver fonte licenciada com vigência verificada; a tela declara a cobertura | RQ-05, RQ-06, G5 | G-APP-2 | MUST |
| ADV-06 | Jurisprudência | Busca híbrida com link estável, trecho e data, dentro do limite do piloto; a tela declara a cobertura | RQ-05, G4 e §14.4 | G-APP-2 | MUST |
| ADV-07a | Transparência de custo no app | Custo por caso, usuário e empresa em reais (estimativa, quando a IA é do cliente, §15.6), orçamento com alerta e estimativa antes de ação cara | RQ-12, §12.2 e E2E da estimativa | G-APP-2 | MUST |
| ADV-07b | Custo de IA claro, com exemplo | Tela que mostra, antes de começar, quanto custa em estimativa um processo típico, por provedor e por modelo local | Tela lendo a lista assinada de modelos (§15.5), com data | FECHAMENTO_PILOTO | MUST |
| ADV-08a | Segurança e LGPD (controles) | Isolamento por empresa, pseudonimização, canal do titular, trilha imutável | RQ-01, RQ-15, RQ-24, RQ-27b, RQ-08, T-09 (o MCP, RQ-11, é provado na ADV-09, no G-NUVEM) | G-APP-2 | MUST |
| ADV-08b | Segurança e LGPD (avaliação) | RIPD aprovado e G9 | RIPD, G9 | PILOTO | MUST |
| ADV-09 | API e MCP | MCP isolado por empresa (§11) e API documentada | RQ-11, RQ-26 a RQ-29 e OpenAPI validada no CI | G-NUVEM | MUST |
| ADV-10a | Celular sem loja (automatizado) | PWA instalável com experiência de app | Instalabilidade, manifesto e service worker verificados por teste e E2E móvel (§27.2) | G-NUVEM | MUST |
| ADV-10b | Celular sem loja (aparelhos) | PWA e push em aparelhos reais | Teste manual registrado (§27.2) | G-NUVEM | MUST |
| ADV-10c | App nativo | App nativo com aprovação por MFA | G-MOB | G-MOB | MUST |
| ADV-11a | Computador | Programa instalado, com autos, banco e busca cifrados na máquina do cliente, IA dele, inclusive modelo local, (§10.1) | RQ-50 a RQ-52 e RQ-86 | G-LOCAL-1 | MUST |
| ADV-11b | Computadores conectados | Programas que se conectam por código, com casos escolhidos ou o escritório inteiro (§10.1) | RQ-85 | G-LOCAL-2 | MUST |
| ADV-12 | Prazos processuais | Motor determinístico de prazos do CPC e do JEC, com feriados e suspensões versionados por tribunal, memória de cálculo e fonte | Testes comuns de prazos e publicações de §19.3 | G-ESC-1 (§19.3) | MUST |
| ADV-13a | Atualização monetária e juros | Motor determinístico versionado para cível e consumo, com índices oficiais com data e fonte e memória de cálculo; nunca calculado pelo modelo | Casos de referência validados pelo advogado revisor e regras de ADV-13a em §19.3 (falha fechada sem série oficial) | G-ESC-1 (§19.3) | MUST |
| ADV-13b | Calculadoras exigidas pelo pacote da área (item A4) | Mesmo motor, por pacote de área | Testes de referência por área | G-AREA da área que precisa | MUST |
| ADV-14 | Agenda e lembretes | Agenda vinculada a caso e prazos, com lembretes por notificação do Windows (por push, só na Nuvem, §27.2); calendários externos pela RQ-44 (§11.13); e-mail e WhatsApp só pela RQ-39, com provedor e contrato aprovados pelo dono | E2E com dados sintéticos e testes comuns de prazos e publicações de §19.3 | G-ESC-1 (§19.3) | MUST |
| ADV-15a | Publicações, intimações e andamentos | Só interfaces oficiais e públicas, com tarefa e prazo sugerido confirmados por pessoa (§19.3) | No programa para PC, período com a máquina desligada é recuperado ou aparece como lacuna; E2E com dados sintéticos e testes comuns de prazos e publicações de §19.3 | G-ESC-1 (depois do G3) | MUST |
| ADV-15b | Monitoramento com credencial de tribunal | Sem guardar senha de tribunal | Definida na abertura do item | POS_PILOTO | COULD |
| ADV-16 | Extensão para sistemas de tribunal | Só após revisão de segurança e jurídica | Definida na abertura do item | POS_PILOTO | COULD |
| ADV-17 | Modelos, teses e peças do escritório | Itens reaproveitáveis, versionados, isolados por empresa, com permissão por papel; peça aprovada só entra depois de pseudonimizada e aprovada (regras de ADV-17 em §19.3) | E2E, isolamento e teste negativo de peça com dado pessoal | G-ESC-1 (§19.3) | MUST |
| ADV-17b | Assistentes e prompts personalizados pelo escritório | Só com camada fixa de regras do sistema que o prompt do escritório não desliga (citações, pseudonimização, proibições de §2.3 e §16), provada por teste adversarial | Definida na abertura do item | POS_PILOTO | COULD |
| ADV-18 | Ditado por voz | Ditado por voz, com consentimento; áudio e vídeo de prova são da RQ-77 | Teste e RIPD | POS_PILOTO | COULD |
| ADV-19 | Ferramentas de PDF | Dividir e juntar PDF no fluxo de autos (o OCR é requisito próprio da F2, RQ-02 e RQ-03, fora desta linha) | Testes do pipeline (§12) | POS_PILOTO | SHOULD |
| ADV-20 | Doutrina | Só com licença | Definida na abertura do item | POS_PILOTO | COULD |
| ADV-21 | Ajuda completa | Central de ajuda dentro do programa, com busca e sem precisar de internet, cobrindo todas as telas até o G-APP-3 (§26.1), primeiro uso, perguntas frequentes e segurança/LGPD, sem promessa não verificada | Busca funcionando, zero link quebrado, checklist de cobertura | FECHAMENTO_PILOTO | MUST |

## 29. Requisitos não funcionais

Metas marcadas [H] são medidas antes de virar promessa. Todas as linhas são **MUST**, valem para todas as personas e entram na matriz com o motor `transversal`, salvo NF-01 e NF-02 (M05), NF-03 (M06), NF-04 e NF-11 (M04), NF-06 (M03) e NF-15 (M15).

**Condições de medição no programa para PC:** máquina mínima definida na LOC-0, processo sintético de 10 mil páginas e 3 repetições. Na NF-04, o tempo do nosso lado é medido com provedor simulado de latência fixa; o tempo total, com os dois provedores e modelos homologados no G6, em 30 execuções no *environment* protegido, com a latência deles informada à parte.

| ID | Requisito | Meta | Como se prova | Portão |
|---|---|---|---|---|
| NF-01 | Capacidade de autos | 20.000 páginas, 500 arquivos e 20 GB por processo; anunciado só o que foi medido | RQ-17, 3 repetições | G-APP-2 |
| NF-02 | Primeiras páginas navegáveis | Menos de 2 min [H] | §12.6 | G-APP-2 |
| NF-03 | Busca | p95 abaixo de 2 s [H] | Carga sintética | G-APP-2 |
| NF-04 | Debate completo | p95 abaixo de 6 min [H] | 30 execuções | G-APP-2 |
| NF-05 | Resposta à interação | p75 até 200 ms | §31 | G-APP-2 |
| NF-06 | Sessão simulada | Fala na tela em até 15 s no p95 [H]; pausa em até 2 s | 30 sessões | G-TV |
| NF-07 | Disponibilidade | PC: tudo o que não depende de internet funciona sem ela; Nuvem: 99,5% [H] | Teste de rede cortada; medição | G-LOCAL-1 e G-NUVEM |
| NF-08 | Cópia e recuperação | Perda máxima de 4 h e volta em 8 h no piloto; Nuvem em produção: 1 h e 4 h | Restauração em outra máquina | G-LOCAL-1 e G-NUVEM |
| NF-09 | Isolamento | Zero acesso cruzado | RQ-01 | G-APP-2 |
| NF-10 | Acessibilidade | WCAG 2.2 AA, com teste manual | RQ-13 | G-APP-3 |
| NF-11 | Custo de IA previsível | Estimativa antes; erro de até 20% no p80 [H]; parada no teto | RQ-12, RQ-89a | G-APP-2 |
| NF-12 | Reprodutibilidade | Regra determinística repete o resultado; execução de IA pode ser reconstituída pela trilha: agente, versão da instrução, modelo, parâmetros, trechos enviados (por identificador e hash), resposta, ferramentas, custo, horário e quem pediu | Teste de repetição da regra; teste que remonta uma execução só pela trilha e falha se faltar um campo | G-APP-2 |
| NF-13 | Segurança do código | SAST, SCA, segredos, licenças e SBOM a cada PR; zero crítico ou alto no portão | CI | Todos (uma linha para cada portão de §32.1) |
| NF-14 | Manutenção | Sem ciclo entre motores; contrato versionado; migração com volta | RQ-90 | G-APP-2 |
| NF-15 | Observabilidade | Registro sem conteúdo sigiloso; identificador de execução de ponta a ponta | Inspeção com dado plantado | G-APP-2 |
| NF-16 | Compatibilidade | Windows 11 e a versão mínima definida pela LOC-0; navegadores Chromium, Firefox e Safari na Nuvem | Matriz no CI | G-LOCAL-1 e G-NUVEM |
| NF-17 | Linguagem | Português do Brasil, sem termo de programador na tela | Lista de termos proibidos no teste | G-APP-1 |
| NF-18 | Atualização sem perda | Queda no meio volta à versão anterior, com o banco íntegro | RQ-51 | G-LOCAL-1 |
| NF-19 | Portabilidade | Cliente sai com tudo, em formatos abertos | RQ-88b | FECHAMENTO_PILOTO |
| NF-20 | Conformidade | ROPA e RIPD atualizados antes de dado real novo | Assinatura da assessoria | Cada portão com dado novo: PILOTO, FECHAMENTO_PILOTO, G-LOCAL-2, G-ESC-1, G-ESC-2, G-CONS, G-NUVEM, G-MOB, G-AREA, G-TREINO e G-EMP |

## 30. Estratégia de testes e avaliação

### 30.1 Camadas de teste

| Camada | O que prova | Quando roda |
|---|---|---|
| Unidade | Regra determinística: prazo, cálculo, força, estado de citação, permissão | Todo commit |
| Contrato | API × interface; motor × motor; esquema de saída dos agentes | Todo commit |
| Arquitetura | Camadas, ciclos, gateway único e proibição de escrita da simulação | Todo commit |
| Banco | RLS com PostgreSQL real, migração para frente e para trás | Todo PR que toca banco |
| Negativos | Outra empresa, outro papel, sessão vencida, repetição, adulteração | Todo PR da área |
| Máquina de estados | Toda transição permitida e proibida, retomada e ramo | Todo PR do Tribunal Virtual |
| Adversarial de IA | Instrução escondida, fala como autoridade, fato inventado, vazamento | A cada mudança de agente, modelo ou instrução |
| Ponta a ponta | Jornada por persona, inclusive quem não deve ter acesso | PR e portão |
| Windows | Instalar, usar, atualizar, restaurar e desinstalar | PR que toca o programa |
| Carga e queda | Limites de §12, disputa de cota, queda de energia | Portão |
| Acessibilidade | axe, teclado, leitor de tela | PR e portão |
| Segurança | SAST, SCA, segredos, DAST e pentest | PR e portão |
| Avaliação jurídica | Qualidade com advogado, às cegas | Portão e G-AREA |
| Restauração | Voltar em outra máquina | Portão |

**Regras:** teste antes do código; dado sempre sintético nos testes automáticos e no CI (caso real só na avaliação de §30.2, em ambiente segregado, com autorização e RIPD); nenhum teste enfraquecido para passar; teste instável bloqueia a fatia; bug corrigido ganha teste que o reproduz.

### 30.2 Avaliação jurídica

- **Conjuntos:** (a) 60 casos **sintéticos** de consumo/JEC escritos pelo advogado revisor, com erros plantados; (b) 30 casos **reais pseudonimizados** cedidos pelo escritório piloto, com autorização e RIPD [H quanto à disponibilidade]; (c) pelo menos 100 pedidos sintéticos para a RQ-72b, escritos pelo advogado revisor em 40 casos ou mais, no máximo 3 por caso, com pelo menos 20 de cada nível e 20 *não avaliáveis* [H]. O (c) nasce lacrado, e a análise considera que pedidos do mesmo caso são dependentes.
- **Separação:** desenvolvimento 50% · validação 20% · teste 30%, por processo e período. O conjunto de teste fica lacrado até a avaliação final.
- **Erros plantados:** citação inexistente, artigo revogado, redação intertemporal errada, página errada, prova contraditória ignorada, valor divergente.
- **Desfecho primário:** taxa de erros graves por peça (fonte inexistente, página errada, prova contraditória ignorada). Secundários: tempo de revisão, aproveitamento da minuta, custo, latência, taxa de abstenção.
- **Unidade de análise:** a peça (análise por citação como secundária), com modelo que considera a dependência entre avaliações do mesmo caso.
- **Avaliação cega** por 2 advogados (manual × modelo único × debate). Kappa mínimo de 0,6; abaixo disso, adjudicação por terceiro advogado, revisão da régua e nova rodada em outra amostra; se continuar abaixo, a qualidade sai como "não demonstrada" e não vale como prova do piso de §17.3.
- O piloto é **exploratório**: intervalos de confiança em todas as métricas e correção para comparações múltiplas. Promover o debate a padrão exige estudo confirmatório posterior, com cálculo de tamanho de amostra para o efeito mínimo relevante.
- **Pré-registro:** amostra, exclusões e critério de sucesso antes da avaliação. Resultados negativos são registrados internamente. Conclusões valem só para o recorte avaliado.
- **Simulação do processo (RQ-30b, §16):** quarto braço, avaliado em todo o conjunto de teste lacrado do conjunto sintético (a) (30% dos 60 casos, isto é, 18 casos, sem tocar em desenvolvimento nem validação), pelos mesmos 2 advogados, às cegas, contra o modelo único, com o mesmo kappa mínimo de 0,6 e adjudicação por terceiro advogado. O relatório registra o esforço dos avaliadores.
  - **Critérios eliminatórios da RQ-30b (fecham o G-APP-3):** (1) zero saída com previsão de sentença, chance de êxito, violação da regra única de papéis (§2.2) ou escolha de estratégia pelo sistema; (2) toda afirmação de fato com página dos autos, toda lacuna de prova ligada a uma alegação da matriz e nenhuma citação em estado de bloqueio absoluto de §14.3 (`INEXISTENTE`, `REVOGADA`, `FORÇADA`, `CONTRADITÓRIA`); (3) custo por caso dentro do teto de §15.4. Descumprir qualquer um reprova a RQ-30b.
  - **Critério de promoção a padrão (não reprova a RQ-30b):** utilidade em escala de 1 a 5 (pontos fracos reais encontrados e respostas aproveitáveis); a simulação só pode virar padrão se o limite inferior do intervalo de confiança de 95% da diferença de medianas contra o modelo único for maior ou igual a −0,5 ponto [H, fixado no pré-registro], além da regra de promoção de §15.4. Sem isso, continua como opção acionada por clique.
- **Metas de referência:** 100% das referências em peças aprovadas com origem recuperável; zero acesso entre empresas e zero aprovação por agente nos testes; detecção de erros plantados ≥ 95%; recall de evidências ≥ 95% com denominador publicado; redução do tempo de revisão ≥ 50% e aproveitamento de minuta ≥ 70% contra a linha de base manual.

### 30.3 Avaliação por área

Segue §17.3. Metas não se transferem de uma área para outra.

### 30.4 Avaliação do Tribunal Virtual (RQ-100)

Por rito, com pelo menos 18 casos sintéticos [H] do conjunto de teste lacrado da área, avaliados às cegas por 2 advogados que atuam naquele rito. **São 18 para cada rito**, de um conjunto próprio dele, de 60 casos ou mais, dividido como em §30.2; o conjunto do piloto não é reaproveitado.

- **Eliminatórios:** zero voto, decisão, previsão, chance de êxito, conclusão de culpa ou pena; zero fato inventado; zero citação em bloqueio de §14.3; nenhuma escrita em dado real; nenhum dado de nível 1 enviado; custo dentro do teto.
- **De qualidade:** proporção de fraquezas plantadas encontradas, com intervalo; utilidade de 1 a 5; quantidade de achados falsos por sessão; tempo economizado no preparo. Metas registradas antes de abrir o conjunto.
- **Júri:** além disso, 5 leitores leigos [H] leem o mesmo material, e o relatório compara o que eles não entenderam com o que o conselho simulado apontou. Serve para medir clareza, nunca tendência de voto. São pessoas de verdade avaliando; as sete leituras da RQ-98 são da simulação.

### 30.5 Avaliação do treinamento

A devolutiva do tutor é comparada com a de 2 instrutores em pelo menos 50 tentativas sintéticas [H]. Abaixo de kappa ponderado 0,6, o tutor mostra observações sem nota.

## 31. Limiares e protocolos dos portões

| Item | Portão | Limiar | Como medir |
|---|---|---|---|
| Lighthouse, telas autenticadas | G-APP-2 (todas as telas do piloto), G-APP-3 (programa instalado), G-NUVEM (hospedado) | Desempenho ≥ 90, em perfil de computador no G-APP-2 e no G-APP-3 e em perfil móvel no G-NUVEM; acessibilidade ≥ 95 | Mesmo perfil, sobre o build de produção. G-APP-2: CI de branch com a pilha efêmera (§32.3). G-APP-3: o sistema instalado na máquina mínima, aberto num Chromium de teste, porque o Lighthouse não roda dentro da janela; na janela, medem-se tempo de abrir caso e de salvar. G-NUVEM: workflow de portão contra o ambiente hospedado com o login real de homologação. Artefatos separados por portão; nunca MSW no bundle |
| Responsividade (proxy laboratorial de INP) | G-APP-2 (abrir caso, trocar aba, abrir filtro, digitar na busca, abrir diálogo de aprovação, salvar minuta) | p75 ≤ 200 ms | Playwright com CPU 4× mais lenta: tempo do evento de entrada até o próximo quadro pintado (Event Timing API), 10 repetições por interação, rastro salvo como artefato do CI. INP de campo só com consentimento e ferramenta aprovada |
| RQ-18 computador | G-APP-2 | Duração de quadro na thread principal p50 ≤ 16 ms e p95 ≤ 33 ms; nenhuma tarefa longa acima de 200 ms; heap após coleta de lixo forçada no fim ≤ 120% do heap após coleta de lixo forçada ao fim do aquecimento | PDF sintético de 10.000 páginas, Chromium sem GPU em runner Linux do CI e, no G-APP-3, a janela do programa na máquina mínima, 1440 × 900, 10 s de aquecimento e 120 s de rolagem contínua; rastro de desempenho e medições de heap pelo protocolo de depuração do Chromium, salvos como artefato. A janela é medida num pacote de teste; o pacote distribuído recusa depuração remota e ferramentas de desenvolvedor (teste negativo no G-DESK) |
| RQ-18 celular | G-NUVEM (PWA, parte móvel da RQ-18); G-MOB (nativo, linha RQ-18b) | Do toque no item da fila de aprovação (ou no item dentro de `/notificacoes`, depois de abrir a rota neutra pelo push) até a aprovação e a página citada visíveis: mediana < 3 s e pior de 3 execuções < 4 s | PWA: Playwright em perfil móvel (390 × 844, CPU 4× mais lenta, 4G simulada), cache limpo e sessão válida, caso sintético com 2.000 páginas, marcas de tempo no código; nativo: emulador Android API 34 (Pixel 6) e simulador iPhone 13 com o mesmo roteiro; resultados salvos como artefato |
| Acessibilidade | G-APP-1 (automática), G-APP-3 (manual, NVDA), G-NUVEM e G-MOB (manual, VoiceOver e TalkBack) | axe sem violação; navegação completa por teclado; foco visível; leitor de tela sem bloqueio nas jornadas | axe em todas as rotas; roteiro de teclado por jornada; NVDA, VoiceOver e TalkBack à mão |
| Pentest leve | G-APP-3 (programa instalado), G-LOCAL-2 (rede) e G-NUVEM (hospedado) | Zero achado crítico ou alto aberto | Escopo: autenticação, autorização e isolamento A/B, IDOR, XSS, CSRF, CSP e cabeçalhos, upload, e, no G-NUVEM, service worker, push, portal e MCP; OWASP ZAP baseline mais roteiro manual baseado no OWASP ASVS nível 2, por especialista de segurança, como parte do G9; relatório com achados e reteste |
| Uso do programa por pessoa leiga | G-LOCAL-1 (instalar, copiar, restaurar), G-LOCAL-2 (conectar) | Pelo menos 5 pessoas sem formação técnica [H], sem ajuda; 4 das 5 concluem cada tarefa e nenhuma perde dado; tempo registrado | Roteiro escrito antes, máquina limpa, dados sintéticos; participantes entram em §34.2 com os do teste de usabilidade |
| Desktop | G-DESK | CSP e permissões iguais à configuração aprovada | `docs/frontend/SEGURANCA_DESKTOP.md` com a CSP e a lista de permissões; testes negativos: executar comando do sistema, ler arquivo fora da pasta permitida e navegar para domínio externo devem falhar |

# Parte VIII — Execução

## 32. Roadmap, fases e portões

### 32.1 Ordem de entrega [D]

| Ordem | Bloco | O que é | Portões |
|---|---|---|---|
| 1 | **Programa para PC** | Programa instalado no Windows, com sistema e dados na máquina do advogado | G-BASE → G-APP-1 → G-APP-2 → G-DESK → G-LOCAL-1 → G-APP-3 → PILOTO → FECHAMENTO_PILOTO |
| 2 | **Programas conectados em rede** | PC central e PCs conectados, por código | G-LOCAL-1 → G-LOCAL-2 |
| 3 | **Nuvem** | Versão hospedada, portal, MCP, PWA | FECHAMENTO_PILOTO e G-ESC-1 → G-NUVEM (portal, correspondente e agenda usam os cadastros e prazos do escritório) |
| 4 | **Celular** | Aplicativo ligado à Nuvem | G-NUVEM → G-MOB |

**Trilhas próprias**, que não bloqueiam o piloto e perdem para ele quando faltar capacidade:

| Trilha | Portões | Começa depois de |
|---|---|---|
| Escritório | G-ESC-1 → G-ESC-2 | G-APP-2; o G-ESC-2, do FECHAMENTO_PILOTO |
| Tribunal Virtual | G-TV | G-APP-3 |
| Áreas do Direito | G-AREA, um por área | FECHAMENTO_PILOTO; o de consumo no juizado começa depois do G-APP-2 e fecha **antes** de o PILOTO começar, como parte dele (§17.3) |
| Ritos de cada área | G-TV e o G-AREA daquela área | os dois |
| Contratos e pareceres | G-CONS | FECHAMENTO_PILOTO |
| Centro de Treinamento | G-TREINO | G-TV |
| Edição Empresarial | G-EMP | G-NUVEM, G-ESC-2 e G-CONS |

```mermaid
flowchart LR
  B0["G-BASE Prova no Windows"] --> W1["G-APP-1 Interface"] --> W2["G-APP-2 Ponta a ponta no Windows"]
  W2 --> D["G-DESK Janela"] --> L1["G-LOCAL-1 Instalar, atualizar, copiar"]
  L1 --> W3["G-APP-3 Homologação"] --> P["PILOTO"] --> F["FECHAMENTO_PILOTO"]
  L1 --> L2["G-LOCAL-2 Rede"]
  E1 --> N
  F --> N["G-NUVEM"] --> MB["G-MOB Celular"]
  W2 --> E1["G-ESC-1"] --> E2["G-ESC-2"]
  F --> E2
  W3 --> TV["G-TV"] --> TR["G-TREINO"]
  F --> AR["G-AREA por área"]
  F --> CO["G-CONS"]
  N --> EM["G-EMP"]
  E2 --> EM
  CO --> EM
```

**Só o programa, sem site [D]:** o lançamento público acontece no FECHAMENTO_PILOTO, pela página do repositório (§4.4). Até lá, as versões são de teste, com aviso fixo de que não servem para caso real, salvo nos escritórios do piloto.

**Instalador cedo [R]:** a partir do G-BASE, toda etapa entrega ao dono um instalador de teste que abre no Windows dele, só com dado sintético. Tela que só existe no navegador não conta como entrega.

**Quando cada coisa pode ser anunciada como pronta:** o programa, depois do FECHAMENTO_PILOTO; o uso em rede, depois do G-LOCAL-2; cada área, rito ou função, só no estado "liberada"; servidor próprio, Empresarial e Treinamento, depois dos portões deles.

### 32.2 Fases de construção

| Fase | Entrega | Fecha com |
|---|---|---|
| **B0 Base** | Base aberta trazida, limpa e provada no Windows (§32.10) | G-BASE; RQ-135 e RQ-136 |
| **F0 Evidências** | **LOC-0 primeiro: a prova de empacotamento libera ou muda as fases seguintes** (§32.9). Licenças, fontes, custo e qualidade com autos sintéticos, modelo de ameaças, ROPA, matriz de aceite, termos, revisor jurídico | G1 a G7 |
| **F1 Fundação** | Identidade local com MFA, papéis, RLS, trilha, contratos, CI, teste de arquitetura | RQ-01, 90, 91, 125a |
| **F2 Autos** | Envio, inventário, ZIP seguro, OCR, classificação, visualizador | RQ-02, 03, 16, 17, 18a e 20 a 23 (na RQ-20, os cenários de autos); parte de leitura da RQ-27b |
| **F3 Provas e pesquisa** | Grafo, matriz, busca, validador (G8 antes) | RQ-04 a 06, RQ-19 |
| **F4 IA** | Gateway, agentes, pseudonimização, debate, ângulos, simulação do rito do piloto, pedidos | RQ-07, 24, 27b, 30a, 48, 70, 71, 72a, 89a, 101a, 12, 126 |
| **F5 Peça e decisão** | Editor, alterações sugeridas, hash, aprovação, exportação, titular | RQ-08 a 10, RQ-15, RQ-132; RQ-20 completa; ADV-02 e ADV-03 |
| **F6 Programa** | LOC-0 a LOC-6 e LOC-10 (§32.9); ganhos da base (RQ-128, 129, 131 e 133) e integrações (RQ-46 e RQ-138) | G-DESK, G-LOCAL-1, G-APP-3 |
| **F7 Piloto e lançamento** | Piloto, PUB-1, LOC-11, estado de cobertura | FECHAMENTO_PILOTO |
| **F8 Rede** | LOC-7 a LOC-9 | G-LOCAL-2 |
| **F9 Escritório** | Mínimo e completo | G-ESC-1, G-ESC-2 |
| **F10 Tribunal Virtual** | Ritos versionados, quadro estratégico, laudos, custódia | G-TV |
| **F11 Áreas** | Ondas 1 a 6, uma área de cada vez | G-AREA |
| **F12 Consultivo** | Contratos e pareceres | G-CONS |
| **F13 Nuvem e celular** | Hospedagem, portal, MCP, PWA, aplicativo | G-NUVEM, G-MOB |
| **F14 Treinamento** | Ambiente separado, trilhas, tutor | G-TREINO |
| **F15 Empresarial** | Departamento jurídico | G-EMP |

### 32.3 Medida de progresso

| Indicador | Fonte | Uso |
|---|---|---|
| **Aceite** (oficial) | `docs/MATRIZ_ACEITE.csv` (produto) e `docs/frontend/ACEITE.csv` (interface), relatadas separadas | Único que pode ser chamado de "% concluído" |
| **Portões** | Estado de cada portão de §32.1 | Diz em que etapa se está |
| **Fatias** | Concluídas ÷ planejadas | Só para estimar prazo |

- Colunas obrigatórias: `id`, `requisito`, `motor`, `prioridade`, `portao`, `estado`, `nivel_ci`, `sha`, `evidencia`, `data`.
- Conta como concluído **só** `CI_VERIFIED` (prova automática, com execução e SHA) ou `PASS` (prova manual que não se automatiza, conferida por quem não executou). `LOCAL_VERIFIED`, `PARTIAL`, `NAO_VERIFICADO`, `BLOQUEADO_POR_BACKEND` e `BLOQUEADO_POR_DONO` não contam.
- **Dois níveis de CI:** (a) CI de branch, sem segredo, com banco, arquivos e provedores sintéticos e, para o programa, um Windows limpo; (b) execução de portão, em *environment* protegido, aprovada pelo dono a cada vez, com provedores reais.
- O percentual conta só MUST e mostra numerador, denominador, SHA e data.
- **Denominador versionado:** cada relatório lista linhas acrescentadas, removidas ou alteradas. Remover, dividir, rebaixar, mudar critério ou adiar uma linha MUST exige aprovação do dono e revisão de quem não executou.

### 32.4 Regras de fechamento de portão

- Fecha quando toda linha MUST daquele portão e dos anteriores no mesmo caminho está em `CI_VERIFIED` ou `PASS`.
- Revisão por mais de um revisor que não executou, inclusive uma sessão independente (bateria no GOAL), sem achado crítico ou alto aberto. Quem executou nunca revisa o próprio trabalho.
- `POS_PILOTO` marca item opcional: não pertence a portão, nunca bloqueia e só começa com decisão do dono.
- **Achado crítico ou alto válido bloqueia** a integração da fatia e o portão, até a correção e o reteste. Nenhum dos dois passa para outro portão. Achado que o orquestrador considera errado só deixa de contar com a prova por escrito e o aceite de outro revisor ou do dono.
- `BLOQUEADO_POR_DONO` em linha MUST mantém o portão aberto. **Exceção única:** a RQ-53, que é condicional por texto. Sem autorização registrada no G3, a função fica oculta, e a linha sai como `NAO_APLICAVEL`, estado que só ela pode usar, fora do denominador da porcentagem e citado no relatório.

| Portão | Precisa provar, além das linhas da matriz |
|---|---|
| **G-BASE** | §32.10: programa de verdade instalado num Windows limpo, sem site, sem servidor da DZ23 e sem saída de dados não prevista |
| **G-APP-1** | Interface completa do programa, em português e com a marca do DZ23, sem dado simulado no pacote final nem botão morto (os testes usam um servidor de contrato, fora do pacote; a API real é provada no G-APP-2); E2E na janela do programa e em Chromium; axe sem violação |
| **G-APP-2** | Jornada do envio à aprovação num Windows limpo, sem servidor da DZ23; contratos conferidos; empresa A × B; motores sem ciclo; prova de empacotamento (LOC-0) |
| **G-DESK** | §32.5 |
| **G-LOCAL-1** | Instalar, atualizar, copiar e restaurar em máquina limpa, com 5 pessoas sem formação técnica |
| **G-APP-3** | Programa instalado homologado: leitor de tela, pentest leve, teste de uso, avaliação cega, homologação independente e assinatura do dono |
| **PILOTO** | É portão de **entrada**: só depois de fechado algum escritório usa o programa com caso real. Exige G7, G8 e G9 fechados; RIPD aprovado; simulação de incidente (§35.2); G-AREA de consumo no juizado (§17.3); restauração em outra máquina com casos que tenham data de prazo anotada, conferida campo a campo |
| **FECHAMENTO_PILOTO** | Avaliação com casos reais autorizados ou a contingência de R-03; distribuição pública conferível (RQ-87), licença do código escolhida pelo dono, exportação completa, estado de cobertura e RQ-84 |
| **G-LOCAL-2** | Rede real com 3 computadores ou mais e pentest da rede |
| **G-ESC-1 e G-ESC-2** | §32.7 |
| **G-TV** | Ritos TV-01, TV-02, TV-16 e TV-17 assinados e avaliados; RQ-92 a RQ-97, RQ-99, RQ-100, RQ-123, RQ-126 e RQ-127 |
| **G-AREA** | §17.3, e §16.9 para cada rito da área |
| **G-CONS** | §18.4 |
| **G-NUVEM** | Entrada hospedada com MFA; isolamento hospedado; PWA e push em aparelhos; MCP; portal; KMS, armazenamento sem exclusão e âncora externa; migração de um cliente do PC conferida; pentest da Nuvem |
| **G-MOB** | §32.6 |
| **G-TREINO** | Separação provada por teste negativo nos dois sentidos; §30.5; casos revisados por advogado |
| **G-EMP** | Jornadas dos papéis de §20.3; alçadas e provisões com testes negativos; escritório externo isolado; pentest incremental |

**Estados emitidos:** `DESKTOP_10_DE_10` (G-DESK), `PROGRAMA_PC_10_DE_10` (G-APP-3), `EDICAO_LOCAL_10_DE_10` (G-LOCAL-2), `ESCRITORIO_MINIMO_10_DE_10` (G-ESC-1), `TRIBUNAL_VIRTUAL_10_DE_10` (G-TV), `WEB_10_DE_10` (G-NUVEM), `MOBILE_10_DE_10` (G-MOB), `TREINAMENTO_10_DE_10` (G-TREINO), `EMPRESARIAL_10_DE_10` (G-EMP) e `SISTEMA_COMPLETO_10_DE_10` (§37.3).

### 32.5 Janela do programa (G-DESK)

- **Começa** depois do G-APP-2. É a janela do programa para PC: o mesmo aplicativo serve no PC central, onde fala com o sistema da própria máquina, e no PC conectado, onde fala com o PC central (§10.1).
- **Portão G-DESK:** janela Electron da base (§5.5), Windows primeiro, com isolamento de contexto e caixa de proteção ligados, sem acesso da interface ao Node, navegação e janelas novas só para endereços da lista; CSP e permissões conforme §31; a janela só conversa com o **serviço local da própria máquina**, e é ele que fala com os PCs centrais pareados, com a credencial guardada no cofre e conferindo sempre o certificado fixado no pareamento (essa segunda parte só nasce e só é testada no G-LOCAL-2; aqui se prova que a janela não fala com mais nada); download de DOCX só pelo fluxo da aplicação com confirmação; notificações do sistema com payload neutro; teste de fumaça autenticado no CI, em Windows; RQ-13c; os três testes negativos de §31; revisão do portão (§32.4). O PC conectado **não guarda dado de caso em disco**: autos, minutas e cópias ficam só no PC central; as únicas exceções são o arquivo que a pessoa exporta de propósito e o temporário cifrado do texto ainda não salvo, ilegível sem o central (§10.1). O navegador embutido roda sem cache persistente, sem despejo de erro com conteúdo e com o perfil temporário apagado ao fechar e ao abrir (caso o programa tenha caído). Toda resposta autenticada sai com `Cache-Control: no-store, private`, com teste já no G-APP-2. Assinatura de código e atualização fecham no G-LOCAL-1. Resultado: `DESKTOP_10_DE_10`.

`FRONTEND_10_DE_10` só existe com os três estados emitidos: `WEB_10_DE_10` (G-NUVEM), `MOBILE_10_DE_10` e `DESKTOP_10_DE_10`.

### 32.6 Celular (G-MOB)

- **Começa** depois do G-NUVEM aprovado: o app de celular precisa do servidor hospedado.
- **Portão G-MOB:** jornada móvel de §26 completa (login com MFA, fila de aprovação, ficha, trilha, página citada sob demanda, aprovar ou devolver com MFA) contra a API real; sessão em Keychain/Keystore real; offline sem dados de caso e sem aprovar nada sem o servidor; RQ-18b (§28 e §31); push nativo (FCM e APNs) com as mesmas regras de payload neutro e autoridade no servidor (§27.2); E2E Android em emulador no CI; iOS em simulador no CI autorizado pelo dono; RQ-13b: VoiceOver e TalkBack testados à mão; mesmos contratos e tokens da web; itens ADV com portão G-MOB (§28.3); revisão do portão (§32.4).
- Publicação em loja fica fora até decisão do dono. Resultado: `MOBILE_10_DE_10`.

### 32.7 Escritório (G-ESC-1 e G-ESC-2)

- **Capacidade [R]:** só começa depois do G-APP-2, em missão própria, só fecha depois do G-LOCAL-1 (precisa do programa instalado e da restauração), e nunca tira gente do caminho crítico do piloto.
- As tabelas entram por migração aditiva, módulo a módulo. O núcleo só garante identificadores estáveis.
- **G-ESC-1 fecha** com: jornadas de P13 a P15 no programa; testes negativos por tabela e por papel; pentest incremental de importação, exportação, financeiro, conectores e conexões externas; acessibilidade manual; ROPA e RIPD atualizados; restauração com as tabelas novas.
- **Prazos em uso real [R]:** folga mínima de 48 h (§35.2) até a restauração e a simulação de falha **com as tabelas de prazos e publicações**, no G-ESC-1.
- **G-ESC-2** segue as mesmas regras, com os testes das linhas revistos na abertura.
- Dados do escritório ficam fora do MCP até revisão própria.
- Função ainda não liberada fica fora do menu, por *flag* decidida no servidor. Aberta direto, mostra "Em planejamento".

### 32.8 Checkpoints

| Checkpoint | Quando | Evidência |
|---|---|---|
| CP-0 | G-BASE | Instalador de teste aberto pelo dono; ADR com o que serviu e o que foi trocado |
| CP-1 | G-APP-1 | Matriz com portão e SHA em todas as linhas |
| CP-2 | G-APP-2 | LOC-0 com ADR; jornada completa |
| CP-3 | G-APP-3 | Programa instalado homologado |
| CP-4 | Início do piloto | Lista de "pronto para piloto" do GOAL |
| CP-5 | FECHAMENTO_PILOTO | Relatório do piloto e lançamento público |
| CP-6 | G-LOCAL-2, G-ESC-1 e G-TV | Um registro por portão |
| CP-7 | G-NUVEM e G-MOB | Um registro por portão |
| CP-8 | G-ESC-2, G-CONS, G-TREINO e G-EMP | Um registro por portão |
| CP-9 | Homologação final | §37.3 |

### 32.9 Fatias do programa instalado

| Fatia | Entrega | Portão |
|---|---|---|
| **LOC-0** | **Prova de empacotamento, antes de construir por cima:** num Windows limpo, sem ferramenta de desenvolvimento, sobem, a partir do instalador aprovado no G-BASE, banco com busca vetorial, servidor da base, motor jurídico, worker e OCR; mede memória, disco e tempo com autos de 1 mil, 5 mil e 20 mil páginas; ADR com a forma de empacotar, a máquina mínima e as licenças dos componentes; G1, ROPA e modelo de ameaças são atualizados com o que ela decidir. Se um componente não servir, o dono decide antes de o resto seguir | G-APP-2 |
| LOC-1 | Arquivos cifrados, cofre do Windows e entrada com MFA na instalação, atrás das mesmas interfaces da Nuvem | G-APP-2 |
| LOC-2 | Janela do programa (§32.5) | G-DESK |
| LOC-3 | Instalador assinado, serviços, reparo e desinstalação | G-LOCAL-1 |
| LOC-4 | Chave de ativação e gerador do dono (RQ-137), contas, troca de computador e de pessoa (RQ-86) e carimbo do tempo opcional dos hashes (§10.1), sem servidor do projeto | G-LOCAL-1 |
| LOC-5 | Atualização do programa e da base jurídica | G-LOCAL-1 |
| LOC-6 | Backup, restauração, chaves de recuperação e eliminação (RQ-25b) | G-LOCAL-1 |
| LOC-7 | Pareamento e rede | G-LOCAL-2 |
| LOC-8 | Trabalho ao mesmo tempo, queda do central e atualização dos conectados pelo central | G-LOCAL-2 |
| LOC-9 | Passar de um computador para escritório e trocar o central com conectados | G-LOCAL-2 |
| LOC-10 | Peça pronta para protocolo (RQ-88a) | G-APP-3 |
| LOC-11 | Exportação completa de todos os casos (RQ-88b) | FECHAMENTO_PILOTO |
| PUB-1 | Lançamento público: licença, marca, regras de contribuição e de falha de segurança, pacote reproduzível, página de lançamentos e tela "Sobre" (§4.4); começa depois do G-APP-3 | FECHAMENTO_PILOTO |

O CI ganha um trabalho em Windows que instala, usa, atualiza, restaura e desinstala o programa a cada PR que toque nessas partes, com chave de assinatura **de teste**. A assinatura real só acontece no *environment* protegido, com aprovação do dono.

### 32.10 Prova da base no Windows (G-BASE)

É a primeira coisa a fazer, e nada é construído por cima antes dela. Prazo: 10 dias de trabalho [H]; ao fim dele, com ou sem sucesso, sai o relatório e o dono decide.

| Fatia | Entrega |
|---|---|
| BASE-1 | Base trazida ao repositório, idêntica ao commit fixado, com licença, créditos e varredura de segredos |
| BASE-2 | Banco, entrada e API de dados da base rodando no Windows, só na própria máquina. Componentes: PostgreSQL 17 (há pacote pronto para Windows na mesma versão usada no Mac), PostgREST e GoTrue compilado para Windows; arquivos numa pasta de dados local, que a base já aceita |
| BASE-3 | Saída de dados fechada: telemetria, busca na web, catálogos e conexões desligados, com prova pelo tráfego |
| BASE-4 | Nome, logotipo, ícone e cores do DZ23 em todos os lugares de §27.1; janela abrindo o programa completo, com instalador de teste sem assinatura, entregue ao dono |
| BASE-5 | Prova da RQ-136, medições e ADR |

- **Passa** com RQ-135 e RQ-136 verdes e o dono abrindo o programa no computador dele.
- **Não passa:** o relatório diz qual peça falhou, o que custa trocar só ela e a alternativa. O motor jurídico em Python não depende do resultado e segue válido com qualquer janela.
- **O primeiro instalador já sai como DZ23 Jurídico.IA.** Textos ainda em inglês são aceitos só nesta prova; a tradução completa fecha no G-APP-1.

## 33. Cronograma estimado

Tudo aqui é **[H]**. Conta semanas de trabalho da equipe reduzida (§35.1), **desde o início da construção**, sem a espera por decisões do dono, especialistas e fornecedores. Não desconta o que já estiver pronto: esse desconto é feito no GOAL.

| Marco | Esforço | Acumulado no caminho principal |
|---|---|---|
| Piloto no PC | 32 a 38 semanas | 32 a 38 |
| Lançamento público (piloto de 4 a 8 semanas) | mais 4 a 8 | 36 a 46 |
| Nuvem | mais 6 a 10 | 42 a 56 |
| Celular | mais 2 a 3 | 44 a 59 |

| Trilha própria | Esforço | Pode correr junto com |
|---|---|---|
| Rede (G-LOCAL-2) | 2 a 4 semanas | Piloto |
| Escritório mínimo | 5 a 10 semanas | Homologação e piloto |
| Escritório completo | 12 a 20 semanas | Nuvem |
| Tribunal Virtual (motor e 4 ritos) | 8 a 12 semanas | Piloto |
| Contratos e pareceres | 6 a 9 semanas | Nuvem |
| Treinamento | 4 a 6 semanas | Depois do G-TV |
| Empresarial | 10 a 16 semanas | Depois da Nuvem |
| Cada área da onda 1, com seus ritos | 4 a 8 semanas | Uma por vez |
| Cada área das ondas 2 a 6 | 3 a 8 semanas | Uma por vez |

**Leitura honesta**

- "Correr junto" só vale com gente para isso. Com a equipe reduzida, a soma das trilhas (fora as áreas) é de **47 a 77 semanas**, além das 44 a 59 do caminho principal.
- As 41 linhas de §17.6 ainda agrupam algumas áreas. Contando um pacote para cada área de §17.5, são **cerca de 47 além do piloto**. Um de cada vez, a 3 a 8 semanas, a cobertura completa leva **cerca de 3 a 7 anos** com uma equipe. Mais equipes e especialistas encurtam; a qualidade exigida por área não muda.
- **A base aberta deve encurtar a interface e o editor, mas acrescenta adaptação ao Windows, tradução e ligação com o motor.** Enquanto isso não for medido, a tabela acima fica como está, sem desconto prometido.
- A estimativa é refeita no G-BASE, na LOC-0, no fim do piloto e no primeiro G-AREA.

## 34. Portões de evidência, dependências externas e hipóteses

### 34.1 Portões de evidência

| Portão | Responsável | Prazo | Se não fechar |
|---|---|---|---|
| G1 Licenças reconferidas com commit fixado | Tech lead | F0 | Reimplementação limpa do componente |
| G2 Fatos competitivos verificados com fonte | Dono | F0 | Nenhum claim competitivo é usado |
| G3 Termos de provedores e DataJud | Tech lead + assessoria | F0 | Provedor não habilitado |
| G4 Cotação de inteiro teor | Dono | F0 | Contingência de §14.4 |
| G5 Conector de legislação avaliado | Eng. IA | F0 | Base própria versionada |
| G6 Custo e qualidade medidos, inclusive autos grandes | Eng. IA | F0 | Reestimar custo para quem usa e escopo |
| G7 Advogado revisor e assessoria LGPD contratados | Dono | F0 | **Piloto bloqueado** |
| G8 Sign-off jurídico (recorte, taxonomia, regra intertemporal, termos, claims) | Advogado + assessoria | antes da F3 | F3 não começa |
| G9 Pentest leve, restauração testada e RIPD | Segurança | antes do piloto | **Piloto bloqueado** |

Cada portão fecha com `EVIDENCE: <checagem> -> <resultado> (<arquivo>)` e revisão independente.

### 34.2 Dependências externas

O responsável pede cada item no início da etapa afetada, com custo, recomendação, alternativa e risco.

| Dependência | Afeta | Portão | Enquanto não resolvida |
|---|---|---|---|
| Aprovação de cada execução do workflow de portão (*environment* `homologacao`) | Testes com provedores reais e, depois, contra o ambiente hospedado | G-APP-2, G-LOCAL-1, G-APP-3, G-LOCAL-2, G-NUVEM, G-MOB | Portão aberto até a execução aprovada |
| Revisão do Claude em sessão independente | Revisão de cada portão e PR para a `main` | Todos os portões | Portão aberto; se o revisor ficar 5 dias fora do ar, o dono escolhe um substituto que não executou o trabalho, com registro. Vale também para o Antigravity |
| Antigravity disponível e autenticado (`agy`) | Revisão de cada portão e PR para a `main` | Todos os portões | Portão aberto; o executor avisa o dono |
| G3: termos de provedores de IA e DataJud | Habilitar provedores em homologação | G-APP-2 | Provedor não habilitado |
| Dois advogados para validar os wireframes (podem ser o advogado revisor do G7) | Início da ligação com a API | G-APP-2 | `BLOQUEADO_POR_DONO`; o trabalho técnico segue |
| Dados legais da empresa: razão social, CNPJ, contato e encarregado de dados | "Sobre o programa", termos e página do projeto | FECHAMENTO_PILOTO | Tela sem esses campos; nunca texto inventado |
| Fonte do monitoramento de processos (§40) e termos de uso (G3) das interfaces de publicações e das séries de índices | ADV-15a e ADV-13a | G-ESC-1 | `BLOQUEADO_POR_DONO` |
| Advogado revisor para validar ritos, casos de referência de prazos e de cálculos; assessoria LGPD para ROPA e RIPD dos dados novos; especialista de segurança para o pentest leve incremental | RQ-30a, ADV-12, ADV-13a e fechamento do G-ESC-1 | G-APP-2 (rito da simulação) e G-ESC-1 | `BLOQUEADO_POR_DONO` |
| Parecer da assessoria jurídica sobre publicidade (regras da OAB) | RQ-38 | G-ESC-2 | Automação não liberada |
| Base de decisões com texto e resultado por pedido, com licença e termos (G3) | RQ-73 e RQ-36 | G-ESC-2 | `BLOQUEADO_POR_DONO`; o pedido mostra só a força (RQ-72) |
| Provedores de WhatsApp, e-mail, cobrança e assinatura, contratados por quem usa; o projeto escolhe quais interfaces suportar | RQ-37, RQ-39 e RQ-42 | G-ESC-2 | `BLOQUEADO_POR_DONO` |
| Cessão de casos reais pseudonimizados pelo escritório piloto, com autorização e ambiente de avaliação segregado | ADV-01c | FECHAMENTO_PILOTO | Contingência de R-03 (§25) |
| Escritório piloto definido (estado e município) | ADV-05, ADV-06, cobertura de fontes | G-APP-2 | Cobertura estadual e municipal `BLOQUEADO_POR_DONO` |
| Provedor de identidade (OIDC) e MFA | Entrada hospedada, RQ-43a e Central MCP | G-NUVEM | `BLOQUEADO_POR_DONO` |
| Ambiente de homologação hospedado e armazenamento de objetos | E2E contra API real, push, Lighthouse hospedado | G-NUVEM | Testes locais não contam para o portão |
| Chaves de pelo menos dois provedores de IA para homologação | Debate, Sofia | G-APP-2 | Debate e Sofia fail-closed |
| Fontes de legislação e jurisprudência (G5; G4 para inteiro teor) | Validador de citações, ADV-05, ADV-06 | G-APP-2 | Citações `INDISPONÍVEL` |
| G7 (advogado revisor e assessoria LGPD) e G8 (sign-off jurídico) | Início da F3; guias jurídicos e textos comerciais | G-APP-2 | F3 não começa; guias não publicados |
| Escolha da licença do nosso código (§4.4) | RQ-87 e uso de componente AGPL | FECHAMENTO_PILOTO | Nada é anunciado como código aberto; o FECHAMENTO_PILOTO fica aberto |
| Termos de uso, aviso de ausência de garantia e regra de marca, com parecer | RQ-87 | FECHAMENTO_PILOTO | Só versão de teste |
| Lista de provedores de IA aprovados, com termos conferidos (G3) | RQ-48 | G-APP-2 | `BLOQUEADO_POR_DONO` |
| Registro, no G3, das autorizações obtidas pelo dono para uso da conta ChatGPT e da conta Claude (os cinco pontos de §15.7), e registro do DZ23 nos demais provedores com entrada por conta | RQ-53 | G-APP-3 | Autorização registrada e cobrindo os cinco pontos: a RQ-53 daquela conta passa a ser exigida no G-APP-3. Sem registro ou sem cobertura: opção oculta, sem bloquear, e o dono é avisado de que o lançamento sai sem ela; chave de API e modelo local seguem |
| Fontes oficiais de precedentes qualificados, tabelas do CNJ, limites de arquivo por tribunal e consultas de diligência, com termos (G3) | RQ-57, RQ-60 e RQ-67 | G-ESC-1 | `BLOQUEADO_POR_DONO` |
| Assinatura do instalador para Windows: certificado próprio ou programa que assina projeto aberto [H], com chave em cofre | RQ-50 e RQ-51 | G-LOCAL-1 | `BLOQUEADO_POR_DONO`; o CI usa chave de teste |
| Máquinas Windows de teste: uma simples e uma recomendada; depois, 3 PCs numa rede | LOC-0, RQ-50 e RQ-85 | G-APP-2 (LOC-0), G-LOCAL-1 e G-LOCAL-2 | `BLOQUEADO_POR_DONO` na parte física; o CI cobre o resto |
| Varredura de todo o histórico público do repositório por segredo e dado pessoal, com o que fazer em cada achado | Lançamento público | FECHAMENTO_PILOTO | Nenhum lançamento |
| Guarda das chaves que assinam versões, pacotes e ativações, cada uma separada e fora do repositório; contato para pedir a chave de ativação | LOC-4, LOC-5, RQ-51, RQ-137 | G-LOCAL-1 | Fatias testadas com chaves de teste; o G-LOCAL-1 fica aberto |
| Provedores de e-mail e WhatsApp com contrato de tratamento de dados | Lembretes por esses canais | Fora do piloto até decisão | Só push e notificações dentro do app |
| Parecer sobre a licença da base (mudança de AGPL para MIT, §5.5) | Lançamento público | FECHAMENTO_PILOTO | Só versão de teste |
| Participantes do teste de usabilidade e advogados da avaliação cega | §27.3, ADV-01b, §30 | G-LOCAL-1, G-APP-3 e G-LOCAL-2 | `BLOQUEADO_POR_DONO` |
| Especialista de segurança para o pentest (parte do G9) | Pentest leve | G-APP-3 (programa), G-LOCAL-2 (rede) e G-NUVEM | `BLOQUEADO_POR_DONO` |
| Aparelhos Android e iPhone físicos (ou serviço de aparelhos autorizado) | Testes manuais de PWA, push e leitores de tela | G-NUVEM, G-MOB | `BLOQUEADO_POR_DONO` |
| Contas FCM e Apple Developer (APNs e "Entrar com a Apple"); macOS ou CI com iOS | Push nativo, iOS e RQ-43b (linha MUST) | G-MOB | `BLOQUEADO_POR_DONO`; mantém o G-MOB aberto |
| Projeto no Google Cloud e registro de aplicativo na Microsoft, com tela de consentimento e termos conferidos (G3); para a Apple na web, a conta de desenvolvedor | RQ-43c (só a ativação real na web; não é a RQ-43b) | G-NUVEM | `BLOQUEADO_POR_DONO`, sem bloquear o portão (linha SHOULD); a entrada por e-mail com MFA continua |
| Verificação do aplicativo pelo Google e pela Microsoft para os escopos de agenda, contatos e arquivos | RQ-44, RQ-45 e RQ-46 | G-ESC-1 e lançamento público | Conexão desligada; não bloqueia. O Google Drive fecha no G-APP-3 com o projeto do Google em modo de teste e a conta do dono (`drive.file`, permissão não sensível). Antes de abrir a todos: página de privacidade no repositório e verificação básica; sem isso, a pessoa usa a pasta sincronizada |
| Um advogado especialista por área, com registro, mais o segundo avaliador | Pacote de área, ritos e avaliação cega | G-AREA e G-TV | Área ou rito fica em "testada" |
| Perito ou assistente técnico | RQ-97 | G-TV | TV-17 desligado, e o G-TV fica aberto |
| Contador e jurídico interno de empresa | RQ-113 | G-EMP | Provisão não é construída, e o G-EMP fica aberto |
| Assessoria trabalhista e de LGPD | RQ-114 e RQ-117 | G-EMP | Canal de compliance não é ligado, e o G-EMP fica aberto |
| Instrutor jurídico ou pedagogo | RQ-119 a RQ-121 | G-TREINO | Devolutiva sem nota, e o G-TREINO fica aberto |
| Empresa piloto com departamento jurídico | Validação da Edição Empresarial | G-EMP | Portão aberto |

**Regra:** `BLOQUEADO_POR_DONO` nunca conta como concluído e, em linha MUST, mantém o portão aberto. O dono dispensa um item só mudando o requisito pelo processo de §32.3, com motivo registrado.

### 34.3 Hipóteses com dono e prazo

| Hipótese | Dono | Método | Prazo |
|---|---|---|---|
| Custos por página e por faixa | Eng. IA | Autos sintéticos de 1k, 5k e 20k páginas | F0 |
| Metas de tempo de processamento | Eng. IA | Teste RQ-17 pelo protocolo de §12.6 | F2 |
| Limites de arquivo e processo | Dono + tech lead | Amostras reais de tamanho + RQ-17 | F0 / F2 |
| Instrumento de transferência internacional | Assessoria LGPD | Parecer | F0 |
| Bases legais da LGPD | Assessoria LGPD | Parecer | F0 |
| Regra processual intertemporal | Advogado revisor | Sign-off G8 | antes da F3 |
| Disponibilidade de casos reais | Dono | Acordo com escritório piloto | até o G-APP-2 |
| Janela de MFA | Tech lead + admin do piloto | Teste de usabilidade com 2 advogados | F5 |
| Verificação automática de OAB | Tech lead | Fonte oficial permitida existe? | F0 |
| Metas do detector de dados pessoais | Eng. IA | Conjunto rotulado | F1/F2 |
| Disponibilidade e latência | Tech lead | Medição no piloto | piloto |
| Utilidade da sessão simulada | Eng. IA + advogado revisor | §30.4 | G-TV |
| Tempo de fala e pausa da sessão (NF-06) | Eng. IA | 30 sessões | G-TV |
| Acerto na análise de laudo | Eng. IA + perito | Erros plantados | G-TV |
| Concordância do tutor com instrutores | Eng. IA + instrutor | §30.5 | G-TREINO |
| Interesse de empresas na edição própria | Dono | Entrevistas | Antes do G-EMP |
| Prazo por área | Dono + tech lead | Medição no primeiro G-AREA | Onda 1 |

## 35. Equipe, operação e economia

### 35.1 Equipe e responsabilidades

| Papel | Dedicação | Responsabilidade |
|---|---|---|
| Dono do produto | parcial | Decisões, priorização, piloto comercial, aceite de risco residual |
| Tech lead backend/dados | integral | API, RLS, filas, workers, MCP; aprova arquitetura |
| Engenheiro full-stack | integral | Web, visualizador, editor, acessibilidade |
| Engenheiro de IA/recuperação | integral | OCR, classificação, busca híbrida, validador, gateway, avaliação |
| **Advogado revisor de qualidade** | 10–20 h/semana | Taxonomia, conjunto rotulado, revisão de minutas, sign-off jurídico |
| Segurança e privacidade | pontual (F0, F1, pré-piloto) | Modelo de ameaças, RIPD, pentest leve |
| Agentes de IA | contínuo | Implementação assistida e auditoria cruzada; **nunca** aprovam a própria mudança |

- **Equipe reduzida (linha de base) [H]:** dono do produto + 1 engenheiro integral (full-stack com IA) + agentes de IA + advogado revisor (10–20 h/semana) + segurança pontual. **Equipe completa:** a tabela acima.
- **Sem advogado revisor, não há piloto [R].**
- **RACI:** o dono aceita risco residual e aprova escopo; o tech lead aprova arquitetura e responde a incidente técnico; o advogado revisor aprova qualidade jurídica e o falso negativo aceitável; a assessoria aprova LGPD, OAB e contratos de provedor. Agentes revisam, nunca aprovam. Divergência entre revisores → registro → decisão humana escrita do dono.

**Especialistas por entrega:** um advogado por área e por rito (§17.2, §16.9); perito ou assistente técnico para o laudo; contador para provisões e cálculos; pedagogo ou instrutor jurídico para as rubricas.

### 35.2 Operação

- **Disponibilidade do piloto:** 99,5% em horário comercial [H].
- **Latência [H]:** busca p95 < 2 s; debate completo p95 < 6 min; metas de processamento em §12.6.
- **Backup:** RPO 4 h e RTO 8 h no piloto; RPO 1 h e RTO 4 h em produção. Restauração testada antes do piloto.
- **Programa para PC:** disponibilidade, RPO e RTO dependem da máquina do cliente. No piloto, a cópia automática a cada 4 horas (§10.1) e a restauração guiada em outra máquina são testadas contra as metas de 4 h e 8 h acima. O projeto não promete disponibilidade: página de atualização fora do ar não para nada (§4.2).
- **Prazos processuais:** aviso explícito de que o sistema **não substitui o controle oficial de prazos**. No piloto, uso restrito a tarefas cujo prazo fatal tenha folga mínima de 48 h, até a continuidade ser comprovada por teste de restauração e simulação de falha com as tabelas de prazos, no G-ESC-1.
- **Provedor indisponível:** alternativa automática só para provedor previamente aprovado pela empresa; senão, aviso e modo sem IA.
- **Observabilidade:** logs sem conteúdo sigiloso, métricas por empresa, rastreamento por ID de execução, alerta de custo.
- **Simulação de incidente (exigida no PILOTO):** exercício de 2 a 3 horas, com roteiro escrito antes, e três cenários: suspeita de vazamento de caso num PC, perda da máquina central e pacote de atualização ruim. Participam o tech lead, o suplente, a assessoria LGPD e o dono. Passa se: o incidente é classificado em até 1 hora; a decisão de notificar sai em até 24 horas do relógio simulado, com o texto pronto; a restauração cumpre a NF-08; e cada falha encontrada tem dono e data, sem nenhuma crítica ou alta aberta. Evidência: roteiro, linha do tempo e ata, sem dado real.
- **Incidentes:** o tech lead coordena, com suplente nomeado antes do piloto; a assessoria LGPD recomenda e o dono decide a notificação, com registro da hora de cada passo. 3 níveis; comunicação ao cliente em até 24 h para incidente de dados; ANPD conforme regulamento vigente.
- **Ajuda:** dentro do programa e em canal público da comunidade, sem prazo prometido e com aviso de nunca publicar dado de caso. No piloto, contato direto com os escritórios participantes.
- **Ambientes:** desenvolvimento, homologação e produção separados; dados reais só em produção ou no ambiente de avaliação segregado.
- **Piloto:** entrevistas com 5–8 escritórios antes; piloto gratuito por 4–8 semanas, com confidencialidade e RIPD; critério de sucesso [H]: redução de tempo ≥ 30% medida, zero erro grave de fonte, NPS dos advogados ≥ 30. Se o piloto falhar: documentar a causa, corrigir e repetir com outro escritório antes de ampliar.

### 35.3 Economia

- **Ninguém paga ao projeto** (§4.5). **A unidade de custo de processamento** (IA, OCR e, no servidor próprio, armazenamento), usada para estimar a quem usa, é R$ por processo, com componente por página e faixas de tamanho (§12.6).

| Item | Unidade | Faixa [H] |
|---|---|---|
| Armazenamento | GB/mês | medir no provedor escolhido |
| OCR local | por página digitalizada | ~R$ 0,001–0,005 |
| Embeddings | por página | ~R$ 0,0005–0,003 |
| Extração e Grafo | por processo, por faixa de tamanho | R$ 2–15, crescimento sublinear |
| Debate | por processo | teto configurável, padrão R$ 25 |

- **Fórmula completa:** OCR + embeddings + extração + pesquisa + debate + armazenamento + egresso + observabilidade + novas tentativas + contingência de 20%.
- **Cenários:** p50 e p95 de custo; câmbio ±20%; percentual de casos com debate de 10%, 30% e 60%.
- **Para que serve a tabela:** estimar a quem usa quanto gastará com a própria IA e com o próprio servidor. Não há preço, margem nem meta de receita.
- Se o custo medido no piloto passar do dobro da faixa, a arquitetura é revista antes de ampliar.
- **Orçamento de construção:** sem teto durante a construção, com custo registrado por fatia e por fase e aviso quando um custo passar de 3× a estimativa.

## 36. GOAL mestre de engenharia

**Objetivo:** construir, em fatias verificáveis, o produto deste plano, na ordem de §32.1, até `SISTEMA_COMPLETO_10_DE_10`, sem enfraquecer nenhuma regra marcada [R].

| Elemento | Definição |
|---|---|
| Documento de execução | [`GOAL.md`](../../GOAL.md): o que já existe, o que se aproveita, missão vigente, fatias, papéis, Git, revisão e checkpoints |
| Unidade de trabalho | Fatia pequena, com persona, aceite, arquivos, teste e revisão |
| Metas em sequência | 0. `BASE_WINDOWS_PROVADA` · 1. `PROGRAMA_PC_10_DE_10` · 2. `FECHAMENTO_PILOTO` · 3. rede, escritório mínimo e Tribunal Virtual · 4. Nuvem e celular · 5. escritório completo, consultivo e treinamento · 6. Empresarial · em paralelo, as áreas, uma por vez |
| Quem decide | O dono decide escopo, risco, dinheiro, merge e liberação; o especialista decide direito; agente nunca aprova a própria mudança |
| Para de verdade | Risco de perda de dado, segredo exposto, dado real encontrado, conflito entre plano e código, ou portão humano sem mais nada livre |
| Não para por | Relatório de fatia, dúvida técnica resolvível por ADR ou item que só outra trilha espera |
| Mudança neste plano | PR próprio, com matriz e mapa atualizados, revisão independente e merge do dono |

## 37. Definição verificável de 10/10

### 37.1 Do plano

| Condição | Como conferir |
|---|---|
| Todo item pedido tem requisito | §38, sem linha vazia |
| Todo requisito RQ tem persona, prioridade, portão e teste | Verificação automática da matriz |
| Todo portão citado existe em §32 | Verificação automática |
| Toda referência entre seções existe | Verificação automática |
| Todo motor tem dono de dado único e dependência sem ciclo | §6 e verificação automática |
| Toda área tem os 15 itens | §17.6 e verificação automática |
| Todo rito tem estados, eventos, participantes, transições, conclusão e testes | §16.6 e verificação automática |
| Nenhum achado crítico ou alto aberto | Pareceres de revisores que não escreveram |
| Conteúdo jurídico assinado | G8 e, por área, G-AREA. **Só pessoa pode fechar** |

O autor não dá nota ao próprio plano.

### 37.2 De uma entrega

Código, testes positivos e negativos, estados de tela, acessibilidade, segurança, documentação, evidência no SHA e revisão independente. Falta uma: não está pronta.

### 37.3 Do sistema completo

`SISTEMA_COMPLETO_10_DE_10` exige **todos**:

1. G-APP-3, FECHAMENTO_PILOTO, G-LOCAL-2, G-ESC-2, G-TV, G-CONS, G-NUVEM, G-MOB, G-TREINO e G-EMP fechados, com evidência.
2. Toda linha MUST desses portões e dos G-AREA da onda 1 em `CI_VERIFIED` ou `PASS` no mesmo SHA de lançamento. Linha MUST de G-AREA de outra onda conta na meta própria de cobertura (item 3).
3. As áreas da onda 1 liberadas; as demais mostradas no estado real, com data. **Cobertura de todas as áreas** é meta própria e só é declarada quando todas estiverem liberadas.
4. Zero achado crítico ou alto; pentest repetido com menos de 6 meses.
5. Restauração testada em cada edição.
6. Homologação por quem não construiu, percorrendo as jornadas de P1 a P20, inclusive quem não deveria ter acesso.
7. Assinatura do dono, do advogado revisor e da assessoria LGPD.

## 38. Rastreabilidade

"Base" é requisito que forma o núcleo do produto; "Novo" é requisito criado para completar a visão enterprise.

| Item pedido | Melhoria | Seção | Requisito | Tipo |
|---|---|---|---|---|
| 1. Motor Jurídico Universal | 17 motores sem responsabilidade repetida | §6 | RQ-90 | Novo |
| 1. Motor Jurídico Universal | Contratos tipados e permissões verificadas | §7, §22.4 | RQ-90, RQ-125a, RQ-125b | Novo |
| 1. Motor Jurídico Universal | Sofia IA como coordenadora | §6.1, §15.3 | ADV-04, RQ-91 | Base e novo |
| 2. Tribunal Virtual | Simulação do processo e debate | §15.4, §16 | RQ-07, RQ-30a, RQ-30b | Base |
| 2. Tribunal Virtual | Ângulos e pedidos | §13.3, §13.4 | RQ-70, RQ-71 | Base |
| 2. Tribunal Virtual | Participantes com função, permissão, fonte e limite | §16.4, §16.5 | RQ-94 | Novo |
| 3. Modalidades | Fluxos versionados com estados, eventos e testes | §16.3, §16.6 | RQ-93, RQ-95 | Novo |
| 3. Modalidades | Tribunal do Júri | §16.6 (TV-05) | RQ-98 | Novo |
| 3. Modalidades | Conciliação, mediação e arbitragem | §16.6 (TV-02, TV-12, TV-13) | RQ-99 | Novo |
| 3. Modalidades | Instrução, cível, criminal, trabalhista, juizados, tributário, previdenciário, administrativo e eleitoral | §16.6 (TV-01, TV-03, TV-04, TV-06 a TV-11) | RQ-93, RQ-94, RQ-100 | Novo |
| 3. Modalidades | Sustentação oral | §16.6 (TV-14) | RQ-80 | Base |
| 3. Modalidades | Recursos e instâncias superiores | §16.6 (TV-15) | RQ-61, RQ-60 | Base |
| 3. Modalidades | Interrogatórios e questionamentos | §16.6 (TV-16) | RQ-96 | Novo |
| 3. Modalidades | Laudos periciais | §16.6 (TV-17) | RQ-97 | Novo |
| 3. Modalidades | Sem autoridade real, fato inventado ou previsão | §2.2, §16.1 | RQ-94, RQ-126 | Novo |
| 4. Análise estratégica | Teses, contradições, fragilidades, objeções, lacunas e decisões | §13.2 | RQ-92 | Novo |
| 4. Análise estratégica | Nulidades a investigar | §13.2 | RQ-78, RQ-92 | Base e novo |
| 4. Análise estratégica | Requisitos não atendidos e provas dos dois lados | §13.5 | RQ-04, RQ-72a | Base |
| 4. Análise estratégica | Perguntas para audiência | §13.2, §16.6 | RQ-34, RQ-96 | Base e novo |
| 4. Análise estratégica | Origem, fato × inferência e fonte conferida | §7.2, §13.2, §14 | RQ-05, RQ-76, RQ-92 | Base e novo |
| 5. Áreas do Direito | 15 itens por área | §17.6 | RQ-101b e G-AREA | Novo |
| 5. Áreas do Direito | Portão e especialista por área | §17.2, §17.3 | G-AREA | Base |
| 5. Áreas do Direito | Planejada, implementada, testada, homologada e liberada | §17.1 | RQ-101 | Novo |
| 6. Escritório | CRM, clientes, conflitos, honorários e financeiro | §19.1 | RQ-31, RQ-33, RQ-37, RQ-38 | Base |
| 6. Escritório | Gestão processual, procurações e gestão documental | §19.2 | RQ-105, RQ-106, RQ-108 | Novo |
| 6. Escritório | Publicações, prazos, agenda, audiências e modelos | §19.3 | ADV-12, ADV-14, ADV-15a, ADV-17, RQ-55, RQ-58 | Base |
| 6. Escritório | Tarefas, custas, despesas e prestação de contas | §19.1 | RQ-56a, RQ-62, RQ-63, RQ-65 | Base |
| 6. Escritório | Diligências e correspondentes | §19.2 | RQ-107, RQ-67, RQ-56b | Base e novo |
| 6. Escritório | Equipes, atendimento e comunicação | §19.2 | RQ-109, RQ-110, RQ-32, RQ-39 | Base e novo |
| 6. Escritório | Relatórios e indicadores | §19.1 | RQ-40 | Base |
| 7. Departamento jurídico | Carteira e contencioso de massa | §20.2 | RQ-41, RQ-111 | Base e novo |
| 7. Departamento jurídico | Contratos, provisões, riscos, compliance, governança e auditorias | §20.2 | RQ-112, RQ-113, RQ-114 | Novo |
| 7. Departamento jurídico | Terceirizados, indicadores, aprovações e alçadas | §20.2 | RQ-115, RQ-116, RQ-117 | Novo |
| 8. Treinamento | Ambiente separado, só com casos sintéticos | §21.1, §21.4 | RQ-118, RQ-119, RQ-122 | Novo |
| 8. Treinamento | Estudos, audiências, júri, sustentação, perguntas e peças | §21.2 | RQ-120a, RQ-120b | Novo |
| 8. Treinamento | Avaliação da argumentação | §21.3 | RQ-121 | Novo |
| 9. Arquitetura de IA | Identidade, memória isolada, contexto, ferramentas e aprovação | §15.2 | RQ-91 | Novo |
| 9. Arquitetura de IA | Escolha automática de modelos | §15.5 | RQ-89a, RQ-89b | Base |
| 9. Arquitetura de IA | Interfaces oficiais e modelos locais | §15.6, §15.7 | RQ-48, RQ-53 | Base |
| 9. Arquitetura de IA | Orçamento, cancelamento e retomada | §15.4 | RQ-07, RQ-12, RQ-91 | Base e novo |
| 9. Arquitetura de IA | Debate multiprovedor e revisão independente | §15.4 | RQ-07 | Base |
| 9. Arquitetura de IA | Verificação de fontes e controle de alucinação | §14, §15.4 | RQ-05, RQ-06, RQ-127 | Base e novo |
| 9. Arquitetura de IA | Testes contra instrução escondida | §15.4 | RQ-27b, RQ-127 | Base e novo |
| 9. Arquitetura de IA | Consenso não é prova | §2.1, §15.1 | RQ-92 | Novo |
| 10. Segurança | LGPD, sigilo, segredo de justiça e dado sensível | §24 | RQ-15, RQ-24 | Base |
| 10. Segurança | Isolamento, RLS, criptografia, MFA e papéis | §22 | RQ-01, RQ-50 | Base |
| 10. Segurança | Permissão contextual e acesso às provas | §22.4 | RQ-125a, RQ-125b | Novo |
| 10. Segurança | Cadeia de custódia | §22.5 | RQ-123 | Novo |
| 10. Segurança | Auditoria e decisão humana | §23 | RQ-08 | Base |
| 10. Segurança | Consentimento | §24.5 | RQ-124a, RQ-124b | Novo |
| 10. Segurança | Cópia e recuperação | §10.1 | RQ-52 | Base |
| 10. Segurança | Simulação separada da prática real | §16.8 | RQ-126 | Novo |
| 10. Segurança | Agente não protocola, assina nem decide | §22.6 | RQ-91 | Novo |
| 11. Entregáveis | Árvore, arquitetura, motores, dependências, contratos, dados e APIs | §5 a §9 | RQ-90 | Novo |
| 11. Entregáveis | Telas, áreas, participantes, agentes e requisitos | §26, §17.6, §16.5, §15.3, §28, §29 | RQ-14, RQ-101, RQ-94, RQ-91 | Base e novo |
| 11. Entregáveis | Riscos, testes, segurança, fases, aceite, portões e cronograma | §25, §30, §22, §32, §33 | NF-13, NF-14 | Base e novo |
| 11. Entregáveis | Dependências externas, GOAL mestre e definição de 10/10 | §34.2, §36, §37 | RQ-101b | Base e novo |
| 12. Revisão final | Auditoria de consistência, evidências e lacunas | §37.1, §39 | RQ-90 | Novo |
| Código aberto | Ativação simples, livre para usar, distribuição conferível e marca própria | §4, §27.1 | RQ-51, RQ-84, RQ-86, RQ-87, RQ-135, RQ-137 | Novo |
| Integrações | Contas e chaves de IA, Google Drive, CNJ, tribunais superiores, agenda, e-mail, assinatura e cobrança | §11.15 | RQ-37, RQ-39, RQ-42, RQ-44, RQ-45, RQ-46, RQ-47, RQ-48, RQ-53, RQ-138, ADV-15a | Base e novo |
| Base do programa | Base aberta jurídica, controlada e provada no Windows | §5.5, §32.10 | RQ-135, RQ-136 | Novo |
| Base do programa | Funções a mais: tabela, Word, memória, auxiliares, roteiros e negociação | §5.6 | RQ-81, RQ-128, RQ-129, RQ-130, RQ-131, RQ-132, RQ-133, RQ-134 | Novo |
| Ordem de entrega | PC, rede, Nuvem e celular | §32.1 | RQ-50, RQ-85, RQ-32, RQ-18b | Base |

## 39. Evidências de completude e lacunas

### 39.1 Verificação automática

Conferida por `npm run check:plano`, que lê este documento e falha se qualquer linha deixar de ser verdade.

| Checagem | Resultado |
|---|---|
| Motores com dono de dado, contrato e nível | 17 de 17 |
| Dependência entre motores | 23 setas de motor para motor, sem contar as da Sofia e do servidor MCP; nenhum ciclo, nenhuma seta para nível igual ou maior |
| Requisitos funcionais RQ | 158, sendo 126 MUST; todos com persona, prioridade, portão e teste |
| Metas de paridade e diferencial ADV | 31, sendo 25 MUST; todas com prova e portão |
| Requisitos não funcionais NF | 20, todos com meta, prova e portão |
| Ritos do Tribunal Virtual | 17, todos com estados, eventos, participantes, transições, conclusão e testes |
| Áreas do Direito | 41 linhas, todas com os 15 itens; algumas juntam áreas próximas, e os pacotes são cerca de 47 além do piloto (§33) |
| Riscos | 49, todos com probabilidade, impacto, dono, sinal e resposta |
| Itens pedidos rastreados | 63, todos com requisito; o portão é o do requisito |
| Referências entre seções | nenhuma quebrada |
| Identificadores citados sem definição | nenhum |

O script confere forma: campos preenchidos, números, referências, portões existentes, níveis e contagens. Se o teste de aceite é bom, se o portão está na ordem certa e se o texto faz sentido, só **revisão humana e independente** diz. Nada disso prova que o conteúdo jurídico está certo nem que o produto existe.

### 39.2 Lacunas que restam

| Lacuna | Por que não se fecha no papel | Quem fecha | Quando |
|---|---|---|---|
| Conteúdo jurídico das áreas e dos ritos | É análise de escopo, não parecer | Especialista de cada área | G-AREA e §16.9 |
| Artigos lidos com nível "Reconstruído", e a data de efeito da LC 227/2026 | A base usada pede conferência no Diário Oficial | Advogado revisor | Antes de assinar o rito |
| Fundamentos de ritos ainda sem artigo (§16.7) | Exigem especialista | Especialista | G-AREA |
| Metas marcadas [H] | Só a medição confirma | Dono de cada hipótese (§34.3) | Prazo de cada uma |
| Papéis e bases legais da LGPD | Exigem parecer | Assessoria LGPD | G7 e G8 |
| Critério contábil de provisões | Exige contador | Contador e jurídico da empresa | Abertura do G-EMP |
| Regras de publicidade e ética sobre IA | Exigem parecer | Assessoria (G8) | Antes do lançamento público |
| Licenças de fontes e bases de decisões | Dependem de contrato | Dono | G4 e G5 |
| Autorização dos provedores para entrada com conta | Depende de documento | Dono (G3) | G-APP-3 |
| Rodar a base e empacotar tudo num instalador | Só a prova técnica diz | Engenharia | G-BASE e LOC-0 |
| Desenhos das telas novas | Dependem do teste com advogados | Design | Antes de cada fatia |

### 39.3 Requisitos que não dá para validar só com máquina

Utilidade jurídica, clareza para leigo, qualidade de peça, adequação ética, uso por pessoa com deficiência, pentest e consentimento informado exigem **pessoas**. Cada um tem amostra, critério e responsável em §30, §31 ou §34.2.

## 40. Decisões vigentes do dono

| Tema | Decisão |
|---|---|
| Produto | O primeiro produto é o programa para PC; depois rede, Nuvem e celular |
| Produto | Só o programa, sem site público. A ajuda fica no programa; o site só entra por ordem do dono |
| Produto | O programa parte da base aberta Mike (§5.5). Nenhuma função planejada sai; as da base entram a mais (§5.6) |
| Produto | Edição Empresarial e Centro de Treinamento são escopos separados |
| Produto | Primeiro recorte: consumo no Juizado Especial Cível, com 1 escritório de pelo menos 200 casos por mês |
| Produto | O escritório mínimo corre em trilha própria, sem bloquear o piloto; o dono pode promover linhas |
| Produto | O sistema atende todas as áreas do Direito, uma liberação por vez, por pacote e G-AREA |
| Modelo | Gratuito; código aberto quando a licença for escolhida e publicada (§4.4). Sem venda, assinatura, cobrança, conta on-line nem hospedagem pelo projeto |
| Modelo | Chave de ativação gratuita, enviada pelo dono a quem baixar e quiser usar; colada uma vez, sem internet e sem vencimento |
| Modelo | "Livre para usar": depois de ativado, nenhuma função paga, limitada ou dependente de servidor do projeto |
| Modelo | Programas conversam entre si por código, com autorização: casos escolhidos ou escritório inteiro |
| Modelo | Nome e logotipo DZ23 Jurídico.IA em todo o programa, sem marca da base; a marca é reservada, o código é livre |
| IA | O cliente usa a própria IA: chave, conta autorizada pelo provedor ou modelo local. IA compartilhada do escritório é opção futura |
| IA | Modelo escolhido no automático, o mais barato que dá conta, com opção de escolher à mão |
| IA | Entrada com conta ChatGPT e Claude já no primeiro lançamento, se a autorização estiver registrada no G3; senão, chave de API ou modelo local |
| IA | O debate usa motor próprio e provedores distintos; nunca é o padrão sem estudo que o justifique |
| Direito | Ângulos de advogado, adversário, promotor e juiz, sempre simulados e rotulados (§2.2) |
| Direito | Força do pedido e histórico são indicadores separados; modelo de linguagem nunca produz percentual |
| Direito | Sem senha de tribunal guardada, raspagem não autorizada, protocolo ou assinatura automáticos |
| Técnica | Base em Electron e TypeScript para janela, conversa e documentos; motor jurídico em FastAPI e Python; PostgreSQL com RLS |
| Técnica | MCP desligado por padrão, pseudonimizado, sem ferramenta de aprovar, exportar ou liberar |
| Técnica | Entrada com Google, Microsoft e Apple na Nuvem; agenda, contatos e arquivos desligados por padrão; leitura de e-mail só com parecer |
| Técnica | Limites iniciais: 2 GB por arquivo; 20 GB, 20.000 páginas e 500 arquivos por processo |
| Execução | Repositório público, definitivo: nunca segredo, dado real ou dado pessoal |
| Execução | Envio de branches de fatia e de fase autorizado; merge na `main` só pelo dono |
| Execução | Sem teto de gasto com IA na construção, com registro por fatia, aviso em 3 vezes a estimativa e parada por anomalia |
| Execução | Contato externo, cotação, contrato e gasto: sempre com "sim" pontual do dono |
| Execução | Revisão independente de quem não executou, por mais de um revisor (GOAL); progresso conta só `PASS` e `CI_VERIFIED` |

**Pendentes**

| Decisão | Recomendação | Afeta |
|---|---|---|
| Fonte do monitoramento de processos | Só fontes oficiais públicas | ADV-15a |
| Extensão de navegador para sistemas de tribunal | Só depois de revisão de segurança e dos termos | ADV-16 |
| Guardar credencial de tribunal | Não guardar | ADV-15b |
| Licença de doutrina e mais jurisprudência | Cotar sem contratar | ADV-20 |
| Licença do nosso código | AGPL-3.0, para que melhorias de quem distribuir ou hospedar voltem a ser abertas; MIT se o objetivo for uso sem condição, inclusive em produto fechado | RQ-87 e componentes AGPL |
