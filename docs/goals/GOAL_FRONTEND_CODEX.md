# GOAL FRONTEND — Codex (documento único desta missão)

**Executor:** Codex (vários agentes) · **Repositório:** https://github.com/LMPrado-DZ23/juridico-ai
**Escopo:** só frontend. Site público, aplicação web, aplicativo de celular e aplicativo de computador.
**Fonte do produto:** `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md` (só leitura; §18 telas do piloto, §27 expansão por áreas, §28 MCP, **§29 ordem de entrega, PWA, notificações e 10/10 por plataforma**, §30 superar a AdvogaIA, §31 produto completo, simulação do processo e Bloco Escritório, §32 modelo comercial: programa para PC, licença por cadastro e IA do cliente).
**Não alterar:** `GOAL.md` (GOAL master), o Plano Mestre, `docs/plano/**`, `.claude/**`, `.githooks/**`, `scripts/revisao/**`.

> **Desde 27/12/2026, a sequência das fatias do programa para PC está em [`GOAL_PROGRAMA_PC.md`](GOAL_PROGRAMA_PC.md), que inclui o backend.** Até o G-WEB-3, ela substitui a ordem das fatias da §10 deste documento, que continua valendo como padrão de interface, qualidade e aceite.
>
> Em conflito com o `GOAL.md` master, vale o master para regras de segurança, Git e revisão; este documento vale para o escopo e o padrão do frontend.

---

## 1. Objetivo e promessa

Deixar **todos os frontends** do DZ23 Jurídico AI com qualidade de produto profissional (10/10), fiéis ao Plano Mestre:

1. **Site público** (`apps/web`, rotas públicas): apresentação do produto, planos, privacidade, termos, acessibilidade e SEO.
2. **Aplicação** (`apps/web`, área autenticada), entregue primeiro **dentro do programa para PC**: as 9 telas do piloto (plano §18) completas; as demais telas existentes ficam ocultas atrás de *flag* desligada, com a tela única "Em planejamento" e sem simulações, e só são revisadas no portão do seu módulo (plano §31.5, decisão PC7).
3. **Aplicativo de celular** (`apps/mobile`, Expo / React Native): jornada móvel de §18, só depois do G-NUVEM; não faz parte do piloto.
4. **Aplicativo de computador** (`apps/desktop`, Tauri): a janela do programa para PC, primeiro produto a ser vendido (plano §29.5 e §32.4). A numeração desta lista não é a ordem de entrega.

**Promessa de conclusão:** `FRONTEND_10_DE_10`, emitida só quando todos os itens da §12 estiverem ✅ com evidência de comando executado.

**Estados independentes por app** (registrados em `docs/frontend/PROGRESSO.md`): `SITE_VERIFICADO`, `WEB_PILOTO_VERIFICADO`, `MOBILE_FRONTEND_VERIFICADO`, `DESKTOP_FRONTEND_VERIFICADO`. Item que depende de backend ainda inexistente fica `BLOQUEADO_POR_BACKEND`; item que não pôde ser executado no ambiente fica `NAO_VERIFICADO`. Nenhum desses estados significa "pronto para piloto": isso só existe após os portões do GOAL master (G1 a G9, homologação).

**Instrução do dono (18/12/2026, histórico; a ordem de execução foi substituída por OR1 a OR3 logo abaixo):** "use o que for preciso para deixar esse site profissional, e todos os front end, app e aplicativo também". Isso antecipa o desktop e o celular, que o Plano Mestre (decisão E3) deixa para depois do piloto. Ordem de prioridade para resolver esse conflito: **web do piloto primeiro**, depois celular, depois computador.

**Ordem vigente (dono, 27/12/2026; plano §29.1, decisão OR4; substitui a de 21/12/2026):**
1. **Programa para PC:** W-1 interface completa (G-WEB-1) → W-2 ponta a ponta com o backend real rodando no Windows (G-WEB-2) → janela do programa em `apps/desktop` (G-DESK) → telas de instalação, licença, atualização e backup (G-LOCAL-1) → W-3 homologação do programa instalado (G-WEB-3).
2. **PCs conectados** (G-LOCAL-2): telas de conectar por código, escolher casos ou escritório inteiro, lista de quem tem acesso, central fora do ar e conflito de edição.
3. **Nuvem** (G-NUVEM), só depois do FECHAMENTO_PILOTO: PWA e push, contas externas, Central MCP e portal. O que já existe fica no código, com testes verdes e **desligado no programa para PC**; nada novo antes da vez.
4. **Celular** (`apps/mobile`): só depois do G-NUVEM.

Nenhum agente escreve código novo da Nuvem ou do Celular antes da vez, salvo correção de CI quebrado; dentro do programa para PC, linhas podem ser adiantadas, e o portão fecha na ordem. As linhas que mudaram de portão estão no plano §29.1.1; onde este documento ainda citar o portão antigo, vale aquela tabela.

**Telas novas do programa para PC** (parte do Painel do admin e do primeiro uso, sem criar módulo novo; plano §32.4):

| Tela | Persona | Conteúdo | Estados |
|---|---|---|---|
| Primeiro uso | P5, P13 | Entrar com o cadastro; o que fica na máquina, IA paga à parte e backup por conta do cliente; conferência da máquina; conta do administrador com MFA; as duas chaves de recuperação (acesso e cópia), com confirmação de que foram guardadas; destino da cópia; guia para criar e testar as chaves de IA, com o que uma ou duas origens liberam e se a máquina aguenta modelo local | máquina abaixo do mínimo, sem internet, cadastro sem licença |
| Licença | P5, P13 | Cadastros e até quando cada um está pago, renovar pela internet, por arquivo ou pelo código do recibo (digitado em grupos ou lido por QR), trocar de computador, passar cadastro a outra pessoa. Nunca conta computadores | código válido, com erro de digitação, de outro cadastro, já usado; perto do fim, em tolerância, pagamento em processamento, só leitura e exportação, sem internet; o texto nunca culpa o cliente e diz sempre como seguir |
| Programas conectados | P1, P5, P13 | Conectar por código, com número de conferência; liberar casos escolhidos ou o escritório inteiro, para ver ou trabalhar, com prazo; ver quem tem acesso e retirar | código vencido ou disputado, central não encontrado, número diferente, autorização retirada ou vencida |
| Cópia e restauração | P5, P13 | Última cópia, destino, copiar agora, teste guiado de restauração | cópia velha, falhou, mesmo disco, chave errada |
| Atualização | P5 | Versão, novidades, escolher a hora | baixando, falhou e voltou à anterior |
| Aviso de ligação | todos | "PC central fora do ar" e "sem internet", sem confundir com licença; texto aberto preservado | reconectando, texto não salvo, conflito de edição |

**Site (SITE-1, antes da primeira venda; RQ-87):** comprar, renovar, acrescentar ou retirar cadastros, transferir, baixar o programa e o arquivo de licença, cancelar e pedir reembolso. Antes da compra, a página diz que a IA é paga à parte, o que fica na máquina, que o backup é do cliente e quais áreas e funções estão liberadas.

### 1.1 Frontend pronto para receber o backend (pedido do dono, 24/12/2026)

A etapa W-1 termina com o frontend web **construído e finalizado**. Ligar o backend, em W-2, tem de ser trocar a origem dos dados, sem refazer tela. Para isso, cada tela do piloto entrega em W-1 (o site público fica fora do escopo e do aceite de W-1; volta depois do G-WEB-3, OR5):

1. **Tela completa:** leiaute, componentes, navegação, validação de formulário, acessibilidade e todos os estados de RQ-14, no celular e no computador. Não sobra pendência de frontend; só de backend.
2. **Contrato escrito:** cada operação que a tela usa tem contrato tipado em `packages/contracts` (rota, método, entrada, saída, erros, paginação, idempotência e permissão exigida), validado em tempo de execução. O contrato é **proposta** até a API confirmá-lo; divergência entre proposta e API é resolvida pelo orquestrador, nunca adaptada em silêncio na tela.
3. **Um só caminho para os dados:** toda chamada de dados passa pelo cliente único de API. Nenhuma tela busca nem grava dados no Supabase legado, nem guarda dado de caso no navegador. Única exceção até o G-WEB-2: a sessão de entrada legada, só em memória (plano §31.7); a troca para a sessão da API é a fatia de autenticação de W-2 e não refaz tela.
4. **Honestidade em produção:** sem backend, a tela mostra "Indisponível até a homologação da integração"; nunca dado de exemplo (§5). Nos testes, a tela é exercitada com transporte de teste que segue o contrato.
5. **Testes que sobrevivem à ligação:** os testes de tela e os E2E usam o contrato; em W-2 rodam contra a API real trocando só o transporte.
6. **Registro por operação:** o registro de contratos diz, para cada operação, se já foi conferida contra a API. A linha da matriz fica `BLOQUEADO_POR_BACKEND`, nunca concluída, até a rota existir e o teste passar contra a pilha com a FastAPI (plano §29.2).

**Evidência no G-WEB-1:** lista das telas com as operações de cada uma e o estado do contrato; nenhuma linha de frontend do G-WEB-1 em aberto; as pendências que restam são só de backend, cada uma com o contrato que a fatia de backend deve cumprir.

## 2. Estado de partida (verificado em 18/12/2026)

- `apps/web` veio de um projeto Lovable: React 19 + TypeScript + TanStack Start/Router/Query + Tailwind 4 + shadcn/ui + Supabase. 455 arquivos, 115 migrações SQL em `apps/web/supabase/migrations`, Edge Functions em `apps/web/supabase/functions`.
- Documentos herdados em `apps/web/docs/`: `FRONTEND_MAPA.md`, `FRONTEND_ACEITE.csv` (18 itens, todos `NAO_EXECUTADO`/`PENDENTE`), `BACKEND_PENDENCIAS.md`, `LOVABLE_PROGRESSO.md`, `SESSAO_2026-12-18_CONTINUIDADE.md`.
- **Nunca rodaram** build, lint, typecheck nem testes. Não há testes automatizados nem script `typecheck`/`test`.
- Há fluxos simulados (Google Workspace com `setTimeout`, planos estáticos, conexões fictícias) e módulos fora do piloto (CRM, financeiro, marketplace, WhatsApp, imobiliária, BI, workflow).
- O backend do plano (FastAPI, decisão E1) ainda não existe. Os contratos esperados estão em `apps/web/src/contracts/index.ts` (`BACKEND_OPERATIONS`, `verifiedAgainstApi: false`).
- `apps/mobile` e `apps/desktop` não existem.
- O `.env` do Lovable **não** foi versionado; `apps/web/.env.example` lista só os nomes.

**Estado em 21/12/2026** (fonte: `docs/frontend/ACEITE.csv`; números **provisórios** até a reclassificação da primeira fatia de W-1, plano §29.2): total **50/112 MUST (44,6%)**; web do piloto **37/59 MUST (62,7%)**; 55 MUST em `LOCAL_VERIFIED` e 7 em `PARTIAL`. A maior parte do que falta depende de contrato de backend real (login OIDC/MFA, minutas, aprovação, debate, OCR e armazenamento, validador de citações, Sofia, admin). Celular e computador têm só estrutura e teste de fumaça. Os itens acima desta linha descrevem o ponto de partida de 18/12/2026 e são históricos. Em 24/12/2026 a matriz registrava 70/112 MUST, número também provisório e inflado por linhas sem backend, sem portão e sem SHA (§16.1 e §16.2). Nenhum dos dois números vale para portão: o indicador oficial é o recalculado pela primeira fatia de W-1.

## 3. Como executar com vários agentes

Ativar o modo de vários agentes do Codex (recurso `multi_agent_v2`, estável no Codex 0.172):

```
codex --enable multi_agent_v2
```

(ou `codex features enable multi_agent_v2` para deixar ligado no `config.toml`). Se o recurso não estiver disponível, usar uma sessão `codex exec` por fatia, cada uma no seu `git worktree`.

Até o G-WEB-3, o texto para iniciar é o da §10 do [`GOAL_PROGRAMA_PC.md`](GOAL_PROGRAMA_PC.md). O texto abaixo fica como registro da missão só de frontend.

Prompt inicial para o Codex:

```
Você é o orquestrador da missão de frontend do repositório juridico-ai. Leia inteiros o GOAL.md, este docs/goals/GOAL_FRONTEND_CODEX.md e o plano §29, §30, §31 e §32. Não trabalhe no site público antes do G-WEB-3 (OR5). Execute na ordem obrigatória da OR4 (plano §29.1): programa para PC em um computador (W-1 → G-WEB-1, W-2 → G-WEB-2, janela do programa → G-DESK, instalação e licença → G-LOCAL-1, W-3 → G-WEB-3), em fase/web; depois PCs conectados (G-LOCAL-2), em fase/local; depois do piloto, Nuvem (G-NUVEM) e Celular (G-MOB), em fase/nuvem e fase/mobile (plano §29.7.1). Não construa nada novo da Nuvem antes disso. O Bloco Escritório mínimo (plano §31.5) corre em trilha própria, em fase/escritorio, só depois do G-WEB-2, até G-ESC-1 (ESCRITORIO_MINIMO_10_DE_10), sem bloquear o piloto nem tirar capacidade de W-3. A F0A-07 (matriz do produto) fecha em W-1 e F0A-01 a F0A-06 na abertura de W-2; essas fatias e as de backend de W-2 são do GOAL master e entram em fase/web pelo orquestrador dele (você pode exercer esse papel em fatias separadas, com a revisão do GOAL master §8 para quando você é o executor); a fatia de frontend correspondente vem em seguida. Use vários agentes em paralelo conforme a §3.1, cada um na sua branch e worktree, sem arquivos em comum. Comece pela W-1 (tabela "Fatias a partir de 21/12/2026" da §10). Emita DESKTOP_10_DE_10, PROGRAMA_PC_10_DE_10, EDICAO_LOCAL_10_DE_10, WEB_10_DE_10 e MOBILE_10_DE_10 só com o portão correspondente aprovado. Ao fim de cada bloco, informe o progresso pelo indicador oficial do plano §29.2. Pare e me chame nas condições da §11.
```

### 3.1 Papéis

| Agente | Faz | Não faz |
|---|---|---|
| **Orquestrador** | Planeja fatias, escreve o aceite, distribui, confere arquivos alterados, integra na branch da fase, mantém `docs/frontend/PROGRESSO.md` | Aprovar o próprio trabalho; tocar arquivos proibidos |
| **design-system** | Tokens, tipografia, cores, espaçamento, componentes base compartilhados, modo escuro, guia visual | Telas de negócio |
| **web-piloto** (até 2 em paralelo) | As 9 telas do piloto (§6) | Mudar contratos sem o orquestrador |
| **web-site** | Site público, SEO, desempenho, páginas legais | Área autenticada |
| **web-legado** | Telas fora do piloto: tirar da navegação, esconder atrás de flag desligada com a tela única "Em planejamento" e remover simulações (plano §31.5, decisão PC7); a revisão completa fica para o portão do módulo | Ampliar funcionalidades fora do plano |
| **mobile** | `apps/mobile` (Expo) | Duplicar regra de negócio que deve vir da API |
| **desktop** | `apps/desktop` (Tauri) | Liberar acesso a arquivos ou shell sem lista restrita |
| **qa-e2e** | Testes unitários, de componente, E2E, visuais, de carga do visualizador | Corrigir código de produção |
| **acessibilidade** | Auditoria WCAG 2.2 AA com axe, teclado e leitor de tela | Corrigir sem passar pela fatia |
| **revisor-interno** | Revisão de cada fatia sem o contexto de quem implementou | Editar arquivos |

Até **4 agentes de implementação ao mesmo tempo**, só em fatias sem arquivos em comum. Componentes compartilhados (`packages/ui`, `packages/contracts`, tokens) mudam só pelo agente design-system ou pelo orquestrador, em sequência.

### 3.2 Liberdade de ferramentas

O Codex pode usar o que for preciso para chegar ao padrão profissional: bibliotecas maduras e mantidas (com licença compatível, plano §19), Storybook, Vitest, Testing Library, Playwright, axe-core, Lighthouse CI, MSW para simular a API **só em desenvolvimento e testes**, react-virtual ou equivalente para listas e páginas grandes, pdf.js para o visualizador, i18n em pt-BR, Expo Router, Tauri 2. Toda dependência nova entra com motivo de uma linha no PR. Proibido: dependência abandonada, sem licença ou com licença incompatível; serviço externo pago ou conta nova sem o dono.

### 3.3 Design e layout com skills e MCPs (plano §29.3.2)

**Desenhos de referência (dono, 27/12/2026):** `docs/plano/telas/README.md` traz todas as telas do programa e do site, o que se aproveita do código atual e os achados que mudam a ordem do trabalho. Leia antes de cada fatia de interface e siga a estrutura, os textos e os estados; os estilos embutidos nos desenhos não são copiados. Diferença em relação ao desenho vai justificada no PR. Os desenhos não antecipam nenhum portão.

O padrão visual é parte do aceite. Processo por tela: direção de design em `docs/frontend/DESIGN.md` → tokens e componentes em `packages/ui` → implementação → **crítica de design** (hierarquia, espaçamento, tipografia, estados vazios, erros, microtextos) → **auditoria de acessibilidade** → **revisão de acabamento** → regressão visual em desktop e perfil móvel. Só então a linha pode virar `CI_VERIFIED`.

Ferramentas (lista completa no plano §29.3.2). A disponibilidade de cada uma é `NAO_TESTADA` até o executor confirmar na sessão e registrar no PR. Em cada fatia de interface, verificar e usar ao menos uma skill e um MCP de design disponíveis e autorizados, registrando no PR quais foram usados ou por que estavam indisponíveis. Caminho mínimo, sem serviço externo: Playwright local + axe + checklist de crítica do `DESIGN.md` (a skill `impeccable` existe na pasta local do executor, fora do versionamento; usar se presente).
- **Skills:** `impeccable`, `modern-web-guidance`, `web-design-guidelines`; quando disponíveis, `frontend-design`, `ui-ux-pro-max`, `design-critique`, `accessibility-audit` e as de UX da Vectorlab.
- **Servidores MCP, quando disponíveis:** Playwright (axe, capturas, E2E móvel), Penpot, Magic Patterns, Paper, Context7 (documentação atual das bibliotecas), 21st.dev (componentes de referência), Figma (só com conta do dono).

Regras: para essas ferramentas só sai código e documento já públicos no repositório e capturas com dados sintéticos; nunca dado real, segredo, autos, configuração de ambiente ou captura de ambiente com dados de cliente; nenhuma conta nova ou serviço pago sem o dono; nenhum logotipo, ilustração ou layout de terceiros copiado; componente de catálogo entra com licença compatível e adaptado aos tokens do DZ23. Evidência por tela no PR: antes e depois (desktop e celular), parecer de crítica sem achado alto, axe sem violação e regressão visual verde.

## 4. Estrutura alvo

```
apps/web/          site público + aplicação web (React + Vite/TanStack)
apps/mobile/       Expo (iOS e Android)
apps/desktop/      Tauri 2 (Windows primeiro), carregando o build do apps/web
packages/ui/       tokens e componentes compartilhados (web) + tokens para o mobile
packages/contracts/ esquemas zod e tipos dos contratos da API (fonte: plano §11)
docs/frontend/     PROGRESSO.md, ACEITE.csv, decisões (ADRs) e guia visual
```

O gerenciador de pacotes é escolhido na FE-01 (pnpm ou bun com workspaces) e registrado em ADR. Os scripts da raiz passam a incluir `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e` para todos os apps, sem quebrar o `npm test` do revisor externo existente.

## 5. Regras que nenhuma fatia pode quebrar

- **Português do Brasil** com acentos em toda a interface, mensagens, commits e documentos.
- **A empresa vem sempre da identidade autenticada.** O frontend nunca envia, escolhe ou confia em identificador de empresa vindo de formulário, URL ou resposta de modelo para autorizar algo.
- **Autorização real é do servidor.** `PermissionGate` e menus só escondem; toda ação sensível trata `403` com estado "sem permissão".
- **Nada de dado fictício em produção.** Operação sem backend verificado mostra estado "indisponível" honesto (como o `InventoryTab` já faz). MSW e dados de exemplo só em `dev`/testes, nunca no build de produção (teste automatizado que garante isso). **Exceções:** as prévias e capturas estáticas do site público marcadas como "Exemplo" e a rota pública isolada `/demo` (plano §29.3.3), com aviso fixo "Caso sintético de demonstração", dados estáticos versionados, sem MSW e sem ligação com a área autenticada; o teste automatizado verifica essa fronteira.
- **Sem segredo no frontend.** Nenhuma chave de serviço, `service_role` ou chave de provedor de IA em código cliente, bundle, app de celular ou desktop. Só chaves públicas por variável de ambiente.
- **Conteúdo de autos é dado não confiável:** nunca renderizar HTML vindo de documento sem sanitização; nada de `dangerouslySetInnerHTML` com conteúdo externo.
- **Completude de autos (plano §3 e §5.3):** enquanto houver arquivo não enumerado, página pendente ou em processamento, ou falha sem aceite formal, a interface mantém **bloqueadas** as ações de fechar o Grafo, iniciar debate, gerar minuta final, aprovar e exportar. Mostra os dois contadores separados (arquivos A/B e páginas X/Y). A liberação só reflete resposta autorizada do servidor; o aceite de inventário com falhas exige justificativa escrita e MFA novo e aparece no manifesto. Recarregar a página, abrir a rota direto ou repetir a chamada não contorna o bloqueio.
- **Estado de citação só vem do validador** (plano §8): a interface mostra o estado recebido, nunca calcula nem "confirma" localmente.
- **Aprovação (plano §7):** a interface nunca aprova sozinha e respeita sempre a decisão do servidor. Mostra: a versão com hash que está sendo aprovada; quando a janela de reforço de MFA está ativa, quanto falta e quando caiu (troca de IP ou dispositivo, 15 min de inatividade, revogação de sessão); quando é exigido MFA novo sem janela (liberação de citação NÃO CONFIRMADA ou INDISPONÍVEL, aceite de inventário com falhas, exportação com liberação, valor acima do limite do admin); aprovação invalidada por edição ou por mudança de estado de citação; recusa por hash desatualizado, aprovação repetida ou concorrente. O painel do admin permite configurar a janela entre 30 min e 4 h e registrar a conferência de OAB do aprovador.
- **Dados sintéticos** em testes, histórias e capturas de tela. Repositório público: nenhum dado real, nome de cliente, CPF, CNPJ, OAB ou número de processo real.
- **Sem vazamento pelo cliente:** nada de token, conteúdo de autos ou dado pessoal em `console`, logs, mensagens de erro, URL ou ferramenta de telemetria. Nenhum SDK de analytics ou telemetria de terceiros em web, celular ou computador sem aprovação do dono.
- **Não enfraquecer** testes, validação ou autorização para ficar verde.
- **Progresso honesto (plano §29.2):** só `PASS` e `CI_VERIFIED` no SHA entregue contam como concluído; `LOCAL_VERIFIED`, `STATIC_VERIFIED` e `PARTIAL` não contam.

## 6. Telas do piloto (aplicação web) — plano §18

Cada tela tem todos os estados de RQ-14 (carregando, vazio, erro, sem permissão, offline, autos incompletos) mais os da tabela, e é acessível (RQ-13 na web e no PWA, RQ-13b no celular, RQ-13c no computador).

| Tela | Persona | Essencial | Estados específicos | Requisitos do plano |
|---|---|---|---|---|
| Lista de casos | P1, P3 | Filtros, prazo, status, responsável, progresso de processamento | vazio, carregando, erro, sem permissão | RQ-14 |
| Caso (visão dividida) | P1 | Autos à esquerda com destaque; ficha, provas e fontes à direita; aviso de autos incompletos | OCR de baixa confiança, autos incompletos | RQ-03, RQ-18, RQ-19, RQ-21 |
| Upload e inventário | P3 | Upload multipart retomável com progresso real, pausa e retomada, estimativa de tempo e custo, inventário por arquivo e por página com contadores separados | upload interrompido, arquivo falho, cota atingida | RQ-02, RQ-16, RQ-21, RQ-23 |
| Matriz de provas | P1, P3 | Alegação × prova × estado (documentado, alegado, inferido, contraditório, ausente) × justificativa, com link para a página | sem provas, contraditório | RQ-04 |
| Sala de debate | P1 | Papéis, provedores, rodadas, custo em tempo real, objeções, intervenção, pausa e retomada | teto atingido, provedor fora, cancelado | RQ-07 |
| Editor de minuta | P1 | Texto com referências clicáveis, alertas por estado de citação (8 estados de §8.1), regra de exportação de §8.3 | citação bloqueada, liberação pendente | RQ-05, RQ-09, RQ-10 |
| Fila de aprovação | P2, P10 | Versão com hash, trilha de deliberação, aprovar ou devolver com MFA, janela de reforço | aprovação invalidada por edição | RQ-08, §7 |
| Painel do admin | P5 | Usuários, papéis, convites, provedores, chaves próprias de IA (cadastrar, trocar e apagar com MFA novo; a API nunca devolve a chave, só os quatro últimos caracteres; aviso de LGPD e de modelo não homologado), escolha entre a IA do cliente e a IA DZ23 (esta desabilitada, com o motivo "ainda não disponível", até a RQ-49 fechar, o G6 medir o custo e o dono aprovar os valores, e recusada pelo servidor enquanto faltar qualquer um dos três; modelo local só aparece na Edição Local), entrada com conta de IA só para provedor aprovado (RQ-53, plano §32.2.1; oculta até lá), cotas, orçamento, custo por caso e usuário; escolha do modelo em Automático, Economia, Máxima qualidade ou à mão, com gasto e teto (RQ-89a, plano §9.1) | limite atingido, chave recusada ou sem saldo, debate indisponível com um só provedor | RQ-12, RQ-48 (plano §32.2) |
| Auditoria | P6 | Trilha filtrável e exportável, somente leitura | — | T-09 |

A simulação do processo (RQ-30a, plano §31.3) é um modo da Sala de debate, não uma décima tela: papéis e etapas do rito vindos do servidor, saída com página dos autos e estado da citação, custo em tempo real, pausa, retomada, cancelamento, intervenção e rótulo fixo de "simulação". A interface entra em W-2.

Requisitos de desempenho do visualizador (RQ-18): navegar 10.000 páginas no computador sem travar (virtualização, carregamento sob demanda); no celular intermediário, abrir aprovação e página citada em menos de 3 s (medido com Lighthouse e Playwright em perfil móvel).

## 7. Site público e telas fora do piloto

- **Identidade e lista de trabalho (plano §31.7):** cores, logotipo, tipografia e nova estrutura do site na §14; problemas a corrigir na §15 e na §16 (cada achado alto fecha no portão indicado no plano §31.7: parte no G-WEB-1, parte no G-WEB-2).
- **Site público:** identidade visual própria e sóbria de produto jurídico B2B (nada de layout genérico de template); proposta de valor sem promessa não verificada (plano §14 e §24: sem "melhor que" nem números inventados); planos vindos de configuração, não de texto fixo; páginas de privacidade, termos e canal do titular LGPD (P7, RQ-15); SEO técnico (metadados, sitemap, Open Graph), Lighthouse ≥ 95 em desempenho, acessibilidade e boas práticas e SEO = 100 (plano §29.3.4).
- **Telas fora do piloto** (CRM, financeiro, marketplace, WhatsApp, imobiliária, BI, workflow, integrações): saem da navegação e ficam atrás de feature flag desligada, com a tela única "Em planejamento" no acesso direto (plano §31.5, decisão PC7); a revisão visual e funcional de cada uma fica para o portão do módulo. **Remover toda simulação** (ex.: conexão Google com `setTimeout`, selo "OAuth 2.0 Ativo" fixo). Não ampliar funcionalidade fora do plano.
- Remover código morto, rotas duplicadas (`src/pages/auth/*` versus `src/routes/auth/*`), `VITE_FOO` e afins, com prova de que nada usa.

### 7.1 Áreas do Direito (plano §27)

O piloto é só consumo/JEC, mas o produto vai crescer por áreas. A interface tem de estar pronta para isso sem retrabalho:
- **Nada de consumo fixo no código:** área do caso, tipos de peça, ritos, rótulos de estados e modelos de minuta vêm da API ou de configuração versionada, nunca escritos direto nos componentes.
- **Estados de área vindos do servidor (plano §27.4):** *não aprovada* = a área não aparece para clientes. *Avaliação controlada* = só aparece quando o servidor autoriza aquele escritório específico (autorizado por escrito pelo dono, com chave separada, escopo limitado e aprovação no RIPD); mostra a faixa "Área em avaliação", bloqueia exportação e avisa que o resultado não é validado. *Liberada* = só depois do portão G-AREA global concluído **e** da chave da empresa ligada no servidor. O frontend nunca escolhe, amplia ou promove o estado de uma área: não existe flag local, parâmetro de URL ou estado em memória que libere uma área; resposta fora do contrato é tratada como *não aprovada*. Casos já existentes de área que **perdeu a liberação** ficam em **modo manual** (plano §27.4): sem nenhuma ação de IA, com faixa explicando o motivo, e com edição manual de peças, prazos, tarefas, registro de protocolo, aprovação e exportação funcionando.
- **Avisos por sensibilidade:** áreas de sensibilidade alta (saúde, família, infância, penal etc.) mostram os avisos e restrições definidos no pacote da área (segredo de justiça, acesso restrito, bloqueio de envio externo).
- **Site público:** fala só do que está liberado. Nenhuma promessa de cobertura de "todas as áreas"; áreas futuras, se citadas, aparecem como "em breve", sem data nem métricas.

### 7.2 Central MCP e consentimento (plano §28) — Nuvem, G-NUVEM

> Desde a OR4, esta seção é da Nuvem. No programa para PC o MCP fica desligado; o que já existe continua no código, desligado e com os testes verdes.

O MCP deixa uma IA escolhida pelo usuário consultar o caso e trabalhar em rascunho. O frontend entrega:
- **Tela de consentimento OAuth** (parte do login do produto): todos os dados vêm do servidor de autorização, nunca dos parâmetros da URL. Mostra o cliente (nome, dono verificado, `client_id` e a **URI de retorno exata registrada**) e se ele está na lista permitida da empresa; se qualquer metadado ou URI divergir do registro, a tela mostra erro e **não** oferece "Permitir". Mostra a **empresa** a que o acesso ficará preso (usuário com várias empresas escolhe uma; um consentimento por empresa); **só os escopos que o servidor efetivamente vai conceder** (resultado de escopo ∩ papel ∩ política ∩ acesso ao caso), com os pedidos e negados listados à parte; a política de dados em vigor (pseudonimizado por padrão, versão da política; dados sensíveis e de crianças e adolescentes sempre bloqueados) com aviso de que os dados irão para um serviço externo; e o que **nunca** poderá ser feito (aprovar, exportar, liberar citação, aceitar inventário). Botões "Permitir" e "Recusar" com o mesmo destaque; nada pré-marcado. Estados: carregando, falha, retorno inválido, sessão expirada, cliente bloqueado; a confirmação só aparece depois da resposta autorizada do servidor.
- **Central MCP do admin** (`/configuracoes/mcp`): ligar ou desligar o MCP da empresa (desligado por padrão), aprovar clientes por `client_id` e URIs de retorno exatas (nunca pelo nome), escopos máximos, política de dados (pseudonimizado por padrão; dado identificado não sensível só com aceite registrado e versão da política; a opção de liberar dado sensível **não existe**), conexões ativas com último uso e volume, revogar tokens e consentimentos com estado "revogação pendente" até a confirmação do servidor, estado do interruptor de emergência.
- **Minhas conexões** (perfil do usuário): clientes conectados, escopos, empresa, último uso, revogar.
- **Trilha:** chamadas do MCP aparecem na Auditoria com cliente, ferramenta, resultado e custo, filtráveis.
- **Áreas:** casos de área não liberada (plano §27.4 e §28.5) nunca aparecem nas telas de MCP nem em respostas exibidas.
- **Marcação de origem:** rascunhos, notas e propostas criados via MCP aparecem marcados como "gerado por IA via MCP (cliente X)".
- Todos os estados de RQ-14, mais: MCP desligado, cliente não permitido, escopo negado, limite atingido, interruptor ativo, revogação concluída. Tudo vem do servidor; a interface nunca concede escopo além do que o servidor informar.

### 7.3 PWA e notificações (plano §29.3.1) — Nuvem, G-NUVEM

> Desde a OR4, esta seção é da Nuvem. No programa para PC, os avisos são notificações do Windows com o mesmo conteúdo neutro, sem push e sem service worker na área autenticada. O que já está pronto e verificado não é apagado.

A web no celular tem de parecer e funcionar **exatamente como um app moderno**. O texto normativo é o plano §29.3.1; em resumo:
- **PWA instalável:** manifesto completo (nome, ícones maskable, cores, `display: standalone`), tela de abertura, áreas seguras, convite de instalação discreto só depois de uso real e instruções para iPhone.
- **Experiência de app:** barra inferior com as ações do papel (no piloto: casos, aprovações, notificações, perfil; agenda quando ADV-14 fechar no G-ESC-1, plano §31.4), transições com respeito a `prefers-reduced-motion`, gesto de voltar, puxar para atualizar onde fizer sentido, alvos de toque de 44 × 44 px, teclado que não cobre campos, modo escuro do sistema, sem rolagem horizontal.
- **Cache restrito:** service worker só com a casca estática versionada e a página offline; **proibido** guardar em Cache Storage, IndexedDB, `localStorage` ou `sessionStorage` respostas autenticadas, autos, minutas, dados de caso ou dado pessoal; respostas autenticadas e URLs assinadas com `Cache-Control: no-store, private`; logout, troca de empresa e sessão revogada limpam cache em memória (TanStack Query), armazenamento local e inscrição de push (offline: limpeza local imediata e telas autenticadas bloqueadas até sincronizar); retorno por bfcache revalida a sessão; nenhuma ação sensível enfileirada offline.
- **Atualização:** com edição aberta, recarrega só depois de salvar o rascunho no servidor ou de confirmação explícita; nunca guardar minuta no aparelho.
- **Push:** permissão só depois de ação do usuário; central de notificações e preferências por tipo; **payload neutro** ("Há uma atualização no DZ23", sem tipo, contagem, `badge`, `topic` ou URL com identificador; o toque abre `/notificacoes`); inscrição criada pelo servidor presa a usuário, sessão e associação ativa com a empresa, conferida a cada envio, revogada pelo servidor em logout, revogação, remoção e troca de empresa, descartada em 404/410; e-mail e WhatsApp só com aprovação do dono, mesma regra de conteúdo; no iPhone, explicar que o push exige o PWA instalado.

### 7.4 SEO técnico, UX e conversão (plano §29.3.3)

Atuar como especialista sênior em SEO técnico, UX/UI e CRO. O detalhe completo e os limiares estão no plano §29.3.3 e §29.3.4; em resumo:
- **SEO técnico:** páginas públicas com conteúdo no HTML inicial (pré-renderização estática, SSG; SSR só por ADR); `title`, `description`, `h1`, canônica e Open Graph por página; `sitemap.xml` só com páginas públicas; `noindex` por meta e `X-Robots-Tag` em login, app, convites, consentimento OAuth e erros, sem `Disallow` no `robots.txt`; homologação com autenticação e `noindex`; páginas públicas pré-renderizadas (SSG); schema.org validado (`Organization`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`, `Article`) sem avaliações inventadas; imagens AVIF/WebP com dimensões; fontes otimizadas; 301 para rotas antigas; 404 útil; páginas por persona e intenção de busca; **central de ajuda pública com busca** cobrindo as 9 telas, onboarding, objeções e segurança/LGPD; guias jurídicos só depois do G8.
- **UX:** onboarding do primeiro caso até o inventário completo; estados vazios que ensinam; busca global e paleta de comandos (Ctrl/Cmd + K); atalhos documentados; feedback imediato, desfazer e confirmação em ação destrutiva; formulários curtos com validação no campo; microtextos claros; avaliação por heurísticas registrada por tela; teste de usabilidade no G-WEB-3 com pelo menos 5 participantes cobrindo P1, P2 e P3 e aprovação com 80% das tarefas sem ajuda (participantes reais dependem do dono).
- **CRO:** funil visita → recurso/preços → demonstração ou cadastro → onboarding → ativação; proposta de valor e um CTA principal acima da dobra; prova só real e autorizada, sem métrica inventada; **preços transparentes**: página e estimativa prontas em W-1 lendo configuração, com "preços em definição" até o dono aprovar valores (nenhum número inventado); FAQ de objeções (sigilo, LGPD, dados, citações, aprovação, custo); demonstração na rota isolada `/demo` (§5); formulário curto com consentimento (envio real em W-2); nenhum rastreador antes do consentimento; ferramenta de análise só com aprovação do dono.

## 8. Aplicativo de celular (`apps/mobile`, Expo)

Jornada do plano §18 "Móvel no piloto" (P2, P10): login com MFA, fila de aprovação, ficha e resumo do caso, trilha de deliberação, página citada sob demanda e aprovação ou devolução com MFA. Navegação completa de autos grandes fica fora (plano).

- Mesmos contratos de `packages/contracts` e mesmos tokens visuais.
- Token guardado em armazenamento seguro do sistema (Keychain/Keystore real), nunca em armazenamento comum.
- Push nativo (FCM e APNs) com payload neutro e autoridade no servidor (§7.3); RQ-18b conforme plano §12 e §29.3.4; RQ-13b.
- Funciona com conexão ruim: estados offline claros, nada aprovado sem confirmação do servidor.
- Acessível (VoiceOver e TalkBack testados à mão, tamanhos de fonte do sistema).
- Testes de componente e E2E (Maestro ou Detox) com dados sintéticos; build de desenvolvimento local. Publicação em loja **não** faz parte desta missão.

## 9. Aplicativo de computador (`apps/desktop`, Tauri 2)

- Carrega o build do `apps/web`; Windows primeiro.
- CSP rígida; permissões do Tauri em lista mínima (sem shell, sem leitura livre de disco); download de DOCX só pelo fluxo da web com confirmação.
- É a janela do programa para PC: fala só com o serviço local da própria máquina; é ele que conversa com os programas pareados e confere a identidade deles. No conectado, nenhum autos, minuta ou chave fica em disco (cache, armazenamento local e arquivos temporários conferidos por teste).
- Instalador, serviços, licença e atualização são fatias LOC do GOAL master (plano §32.4.4); esta missão entrega as telas delas (§1). A assinatura real usa o certificado do dono, só no *environment* protegido; o CI usa chave de teste.
- Build verificado, teste de fumaça autenticado no CI, notificações do sistema com payload neutro, `docs/frontend/SEGURANCA_DESKTOP.md` com CSP e permissões e os três testes negativos do plano §29.3.4.

## 10. Ciclo de cada fatia

1. **Planejar** (orquestrador): ID `FE-<nn>`, persona, aceite "Dado que sou P_, quando _, então _", arquivos, checagem. Registrar 🌗 em `docs/frontend/PROGRESSO.md`.
2. **Implementar** em `fatia/fe-<nn>-<nome>`, a partir da branch de fase do bloco (`fase/web`, `fase/local`, `fase/nuvem` ou `fase/mobile`, plano §29.7.1), teste primeiro. Nos passos abaixo, "branch de fase" é essa branch.
3. **Verificar localmente:** `lint`, `typecheck`, `test`, `test:e2e` e `build` verdes, sem aviso ignorado.
4. **Conferir escopo:** só os arquivos da fatia; diff sem debug, código comentado, mock fora de teste ou dependência sem uso.
5. **Revisar:** agente revisor-interno + agente acessibilidade (quando houver interface). Achado crítico ou alto bloqueia; até 3 ciclos, no 4º para e chama o dono. Mais o Qwen em cada fatia. Fatia que tocar autenticação, consentimento OAuth, MFA, sessão, cliente de API, cache, permissões ou *feature flags*, chaves de IA, HTML vindo de fora do código, service worker, push, CSP ou permissões do Tauri, ou LGPD é sensível (na dúvida, é sensível): além dos revisores interno e de acessibilidade, Qwen com `--adversarial` e Antigravity em modo adversarial antes de integrar; fica marcada no CHECKPOINT, com o commit, como "aguarda revisão do Claude" até o portão (GOAL master §8); a bateria externa completa (GOAL master §8, inclusive Antigravity e revisão do Claude em sessão independente) roda em cada portão e em cada PR para a `main`. O Codex nunca revisa o próprio trabalho.
6. **Publicar:** commit em português, push da branch da fatia e PR para a branch de fase do bloco. Com CI verde e revisões limpas, integrar por `git merge --ff-only` na branch de fase e push. Se o fast-forward falhar porque outra fatia entrou antes, atualizar a branch da fatia com um merge da branch de fase **dentro** da branch da fatia (sem rebase, porque o push precisa ser fast-forward e push forçado é proibido), empurrar de novo a fatia para o CI rodar no novo SHA, rodar de novo todas as checagens do passo 3 e tentar outra vez. Depois desse merge, a ponta da branch de fase é ancestral da fatia, então o `git merge --ff-only` é aceito, mesmo com o commit de merge (verificado em repositório de teste em 24/12/2026); se a fase andar de novo antes da integração, repita a atualização; conflito em arquivo de outra fatia volta ao orquestrador. **Nunca** push nem merge na `main`; nunca push forçado, tag, release, mudança de configuração do repositório ou de `core.hooksPath`.
7. **Relatório de progresso ao dono (regra obrigatória, pedido do dono em 18/12/2026):** ao fim de **cada bloco** (fatia, lote de revisão ou qualquer parada), a última mensagem do orquestrador informa a **% concluída** de cada app e da missão inteira pelo indicador oficial de aceite do plano §29.2 (só `PASS` e `CI_VERIFIED` no SHA, com numerador, denominador, SHA, data e mudanças no denominador), o estado dos portões, a **estimativa de término** (data provável ou número de fatias e sessões restantes, marcada como hipótese quando incerta), o que mudou desde o último relatório e o principal risco ao prazo. Os mesmos números vão para o topo de `docs/frontend/PROGRESSO.md`. Nunca omitir nem inflar a % sem evidência.
8. **Registrar** em `docs/frontend/PROGRESSO.md`: estado (⬜ 🌗 ✅ ⚠️ ❌ ➡️ 🟣), evidência em uma linha (`EVIDENCE: <comando> -> <resultado> (<arquivo>:<linha>)`), revisões e próxima fatia.

Ao fim de cada bloco: PR da branch de fase (`fase/web`, depois `fase/local`, `fase/nuvem` e `fase/mobile`; na trilha do escritório, `fase/escritorio`) para a `main`, com o relatório da §13. **O merge na `main` é do dono**, depois da revisão do portão (plano §29.3 e GOAL master §8: Qwen, Antigravity e Claude em sessão independente; o Codex não revisa o próprio trabalho).

### Fatias iniciais (o orquestrador detalha as demais)

| Fatia | Conteúdo |
|---|---|
| FE-01 | Rodar `install`, `build`, `lint`, `tsc --noEmit` reais em `apps/web` e registrar a saída; workspaces; scripts `typecheck`, `test`, `test:e2e`; Vitest, Playwright e axe configurados; CI de frontend em `.github/workflows/frontend.yml` (ações fixadas por hash, `permissions: contents: read`, sem secrets) |
| FE-02 | Design system: tokens, tipografia, cores com contraste AA, componentes base, modo escuro, guia em `docs/frontend/` |
| FE-03 | Camada de API única (`packages/contracts` + cliente) com estados de erro padronizados (401, 403, 404, 409, 422, 429, 5xx, offline) e estado "indisponível" |
| FE-04 a FE-12 | As 9 telas do piloto, uma por fatia |
| FE-13 | Site público |
| FE-14 | Telas fora do piloto e remoção de simulações |
| FE-15 a FE-17 | Celular |
| FE-18 a FE-19 | Computador |
| FE-20 | Auditoria final de acessibilidade, desempenho e regressão visual |

### Fatias a partir de 21/12/2026 (substituem a ordem acima onde houver conflito)

| Bloco | Fatias | Saída |
|---|---|---|
| **W-1** | (0) reclassificar as linhas `PASS` de verificações automatizadas (`CI_VERIFIED` com run e SHA, ou `LOCAL_VERIFIED`), acrescentar as colunas `portao`, `sha` e `nivel_ci` (atribuição revisada por quem não executou) e publicar o número recalculado; (1) levar ao CI cada MUST da web em `LOCAL_VERIFIED` que não dependa de backend novo; (2) resolver ou levar ao dono cada `PARTIAL` com portão G-WEB-1 (ex.: FE-04-02 precisa de decisão sobre o campo de prazo); (3) passada de design por tela com skills e MCPs (§3.3) e regressão visual no CI; (4) o PWA já construído fica com os testes verdes, sem trabalho novo (§7.3 é do G-NUVEM); telas em perfil móvel e de computador nos três motores; (4b) usabilidade da área interna; **nada de site público agora** (OR5, plano §29.1): SEO, conversão e ajuda pública (§7.4), a §14 no que for do site e a §15.1 começam depois do G-WEB-3 e fecham no FECHAMENTO_PILOTO; (4c) registrar em `docs/frontend/ACEITE.csv` as linhas de frontend dos itens ADV do plano §30.2, citando o ID do produto; a matriz do produto (F0A-07) é fechada nesta etapa pelo orquestrador do GOAL master; (5) central de notificações e tela de preferências, com estados honestos enquanto o backend de push não existir; (6) marcar o restante como `BLOQUEADO_POR_BACKEND` com a fatia de backend que o destrava | G-WEB-1 |
| **W-2** | Na abertura: F0A-01 a F0A-06, o restante da F1 e a **LOC-0** (GOAL master). Depois, para cada tela do piloto, na ordem F2 → F3 → F4 → F5 do GOAL master: fatia de backend (contrato OpenAPI, autorização, testes A/B) e depois fatia de frontend (ligação real, teste de contrato, E2E autenticado contra a API real); entrada com MFA da própria instalação (LOC-1); itens da AdvogaIA com portão G-WEB-2 na tabela do plano §30.2 (ADV-01a, ADV-02 a ADV-06, ADV-07a e ADV-08a, mais a RQ-30a, a análise por ângulos com o Avaliador como "Visão do juiz (simulada)", o construtor de pedidos e a força do pedido, como modos da Sala de debate e do editor, sem tela nova (RQ-70, RQ-71 e RQ-72a, plano §31.3.1) e a chave própria de IA (RQ-48, plano §32.2)) | G-WEB-2 |
| **Programa** | Janela em `apps/desktop` (G-DESK); telas de primeiro uso, licença, cópia e restauração, atualização e aviso de ligação (§1), ligadas às fatias LOC-3 a LOC-6; o site público, com conta e compra (SITE-1), começa depois do G-WEB-3 e fecha no FECHAMENTO_PILOTO (OR5) | G-DESK → `DESKTOP_10_DE_10`; G-LOCAL-1 |
| **W-3** | Homologação do **programa instalado**: teste de usabilidade e heurísticas (§7.4), avaliação cega (ADV-01b), avaliação cega da força do pedido (RQ-72b, plano §31.3.1), avaliação da simulação do processo (RQ-30b, plano §13 e §31.3), relatório de economia e qualidade do modelo automático (RQ-89b), leitor de tela manual (NVDA), desempenho e RQ-18 nas máquinas mínima e recomendada, pentest leve do programa, revisores do GOAL master §8 mais Antigravity, homologação por quem não construiu, assinatura do dono | G-WEB-3 → `PROGRAMA_PC_10_DE_10` |
| **PCs conectados** (paralelo ao piloto) | Telas de conectar, computadores, central fora do ar e conflito de edição (RQ-85 e RQ-86) | G-LOCAL-2 → `EDICAO_LOCAL_10_DE_10` |
| **Nuvem** (depois do FECHAMENTO_PILOTO) | PWA e push em aparelhos, contas externas, Central MCP, portal do cliente, medições hospedadas (plano §29.1.1) | G-NUVEM → `WEB_10_DE_10` |
| **Escritório mínimo** (trilha própria, depois de G-WEB-2; não bloqueia o piloto) | No programa para PC, entregues por atualização; o portal do cliente (RQ-32) ficou para o G-NUVEM. Telas de publicações e prazos (ADV-15a, ADV-12), agenda (ADV-14), clientes e conflito de interesses (RQ-31), financeiro básico (RQ-33), cálculos (ADV-13a), modelos do escritório (ADV-17), preparação de audiência (RQ-34, SHOULD, não bloqueia), conexões com agenda, contatos e arquivos do Google e da Microsoft (RQ-44 a RQ-46, SHOULD, não bloqueiam; plano §31.12) e importação e exportação (RQ-35), em `fase/escritorio`, cada uma só depois do contrato de backend; telas herdadas ficam ocultas até lá (plano §31.5) | G-ESC-1 → `ESCRITORIO_MINIMO_10_DE_10` |
| **Celular** | Jornada móvel de §8 contra a API real, Keychain/Keystore, push nativo, E2E Android no CI, iOS no CI autorizado, leitores de tela | G-MOB → `MOBILE_10_DE_10` |

## 11. Quando parar e chamar o dono

- precisa de conta, chave, pagamento, publicação em loja, certificado ou qualquer ação externa;
- precisa mudar o backend, as migrações ou as Edge Functions **dentro de uma fatia de frontend** (backend só em fatia de backend própria, pelo GOAL master);
- plano e código entram em conflito, ou o escopo cresce;
- 3 ciclos de revisão sem fechar crítico ou alto;
- segredo exposto, dado real encontrado ou risco de perda de dados;
- teste instável que não se resolve.

### 11.1 Achados de segurança já conhecidos (fora do escopo do frontend, para o dono)

Encontrados na importação; **não** corrigir nesta missão, só não depender deles e registrar:
1. Uma migração criava o usuário auditor com senha fixa no código. A senha foi removida da cópia pública; **o dono deve trocar ou desativar essa conta no projeto Supabase em uso.**
2. `public.handle_new_user` (migração `20260605205222_*`) dá papel de Super Admin a quem se cadastrar com um e-mail de teste específico e coloca qualquer outro novo usuário na primeira empresa da tabela: risco de escalada de privilégio e de vazamento entre empresas (RQ-01). Exige correção no backend.
3. A autorização real depende de RLS e Edge Functions que nunca foram auditadas (ver `apps/web/docs/FRONTEND_MAPA.md` §7).

## 12. Definição de 10/10 (critério de aceite da missão)

**Estados por plataforma (plano §29):** `DESKTOP_10_DE_10` (G-DESK), `PROGRAMA_PC_10_DE_10` (G-DESK, G-LOCAL-1 e G-WEB-3), `EDICAO_LOCAL_10_DE_10` (G-LOCAL-2), `WEB_10_DE_10` (G-NUVEM) e `MOBILE_10_DE_10` (G-MOB) são emitidos separadamente. O primeiro produto fica pronto com `PROGRAMA_PC_10_DE_10`. `FRONTEND_10_DE_10` = `DESKTOP`, `WEB` e `MOBILE`. Os itens da lista abaixo que falam de PWA, push, conta externa, Central MCP e celular são do G-NUVEM ou do G-MOB. `ESCRITORIO_MINIMO_10_DE_10` (G-ESC-1, plano §31.5) é emitido à parte, na trilha do escritório, e não entra em `FRONTEND_10_DE_10` nem o bloqueia.

**Bloqueio:** `FRONTEND_10_DE_10` **não pode** ser emitido enquanto houver vulnerabilidade conhecida de autenticação, autorização, RLS, Edge Functions ou isolamento entre empresas aberta (inclusive as da §11.1), nem enquanto os testes de autorização e isolamento não tiverem rodado contra uma API real. Sem backend verificado, o máximo é cada app em `*_VERIFICADO` com os itens dependentes em `BLOQUEADO_POR_BACKEND`, nunca 10/10.

**Matriz de aceite:** cada item abaixo vira uma linha em `docs/frontend/ACEITE.csv` com `id`, `prioridade`, `portao`, requisito, persona, comando ou teste, ambiente (navegador, sistema, dispositivo, rede), resultado esperado, evidência (link do run de CI quando `CI_VERIFIED`), `sha`, nível de CI exigido (branch ou portão, plano §29.2), estado e bloqueio. A FE-01 também gera o inventário de rotas (públicas, autenticadas, celular, computador), que define "todas as rotas".

**Termos:** *sem aviso ignorado* = zero aviso de lint, TypeScript e build, sem regra desligada para passar; *simulação* = qualquer resposta, contagem, status ou conexão inventada no build de produção; *botão morto* = controle visível que não executa ação real nem mostra estado "indisponível" explicado; *jornada móvel completa* = os passos da §8 de ponta a ponta; *teste de fumaça* = abrir, autenticar com dado sintético, navegar a fila e fechar sem erro; *permissões mínimas* = lista de capacidades do Tauri revisada, sem shell nem leitura livre de disco.

**Matriz de plataformas:** web em Chromium, Firefox e WebKit (Playwright), desktop e perfil móvel; Android: build de desenvolvimento local, emulador e E2E; iOS: build e simulador só em macOS ou CI autorizado pelo dono; se não houver como executar, o item fica `NAO_VERIFICADO`, nunca ✅, e o orquestrador para e pede ao dono macOS ou CI autorizado (§11), porque sem isso o 10/10 não fecha. Versões de Expo, React Native, SDKs e Tauri fixadas no README e em ADR.

- [ ] `lint`, `typecheck`, `test`, `test:e2e` e `build` verdes em `apps/web`, `apps/mobile` e `apps/desktop`, no CI e localmente, sem aviso ignorado.
- [ ] Frontend pronto para receber o backend (§1.1): cada tela com contrato escrito, cliente único de API e pendências só de backend, cada uma com o contrato a cumprir.
- [ ] As 9 telas do piloto completas com todos os estados, aceite por persona escrito e teste E2E de cada jornada (P1, P2, P3, P5, P6, P10 e P11, esta percorrendo todas as jornadas só com teclado e leitor de tela) e da página do canal do titular (P7). Personas definidas no plano §2.
- [ ] Achados altos da revisão independente de 24/12/2026 fechados no portão indicado no plano §31.7; os adiados para o G-WEB-2 seguem a regra de adiamento do plano §29.3.
- [ ] Chave própria de IA (RQ-48, plano §32.2) no painel do admin no G-WEB-2, com o teste de que a chave nunca volta à tela depois de salva; página de preços lendo a tabela de configuração e mostrando "preços em definição" até a aprovação do dono; a configuração de produção não contém número não aprovado (plano §32.6).
- [ ] Simulação do processo (plano §31.3): modo da Sala de debate e E2E da RQ-30a no G-WEB-2, inclusive o teste negativo de previsão de resultado; avaliação RQ-30b e relatório da avaliação cega (RQ-72b) no G-WEB-3.
- [ ] Análise por ângulos, construtor de pedidos e força do pedido (RQ-70, RQ-71 e RQ-72a, plano §31.3.1) no G-WEB-2, para o rito do piloto: matriz ponto × ângulo navegável por teclado, fatores da força do pedido visíveis em texto (não só cor), nível oculto até o servidor liberar (RQ-72b), nenhum percentual de êxito na tela e E2E dos testes negativos.
- [ ] Entrada com conta externa (plano §31.12): federação pronta e testada com provedor sintético no G-NUVEM (RQ-43a), Apple no app no G-MOB (RQ-43b) e ativação com contas reais quando o dono fornecer os registros (RQ-43c, não bloqueia), sem token do provedor no navegador e com os testes negativos de vínculo, de MFA e de convite.
- [ ] Testes E2E de completude: arquivo não enumerado, página pendente, página em processamento, falha sem aceite, falha com aceite válido e tentativa de contornar o bloqueio por rota, recarga ou chamada repetida, na web e na jornada do celular.
- [ ] Testes E2E de aprovação: janela de MFA ativa e expirada, MFA novo obrigatório, edição e mudança de estado de citação invalidando a aprovação, hash desatualizado, aprovação repetida e concorrente.
- [ ] Teste negativo de interface para quem **não** deve acessar (outra empresa, papel sem permissão, sessão expirada) em cada tela.
- [ ] WCAG 2.2 AA: axe sem violação em todas as rotas; navegação completa por teclado; foco visível; teste manual com leitor de tela registrado.
- [ ] Limiares do plano §29.3.4: site público (FECHAMENTO_PILOTO, OR5) ≥ 95 em desempenho, acessibilidade e boas práticas e SEO = 100 em todas as rotas públicas; telas autenticadas com desempenho ≥ 90 e acessibilidade ≥ 95, em perfil de computador no serviço empacotado (G-WEB-2) e no programa instalado (G-WEB-3) e em perfil móvel na Nuvem (G-NUVEM); Core Web Vitals de laboratório; proxy de INP; RQ-18 computador e celular.
- [ ] Nenhuma simulação, dado fictício ou botão morto no build de produção, exceto as prévias estáticas marcadas como "Exemplo" no site público e a rota isolada `/demo` (§5) (teste automatizado).
- [ ] Central MCP, no G-NUVEM (§7.2): testes E2E de consentimento (aceitar, recusar, empresa presa ao token, só escopos efetivos exibidos, escopos proibidos ausentes), ligar e desligar o MCP, revogar conexão e ver a revogação refletida, marcação de origem nos rascunhos. **Negativos:** URI de retorno, `client_id` ou metadados adulterados recusados sem botão "Permitir"; parâmetros de URL não alteram cliente, empresa nem escopos exibidos; usuário com papéis e empresas diferentes vê só a interseção correta; usuário sem papel de admin não acessa a Central; não existe caminho na interface para liberar dado sensível; estados de erro e sessão expirada. Testes que provam autorização rodam contra a API real; simulação (MSW) não vale como evidência de autorização.
- [ ] Áreas do Direito (§7.1): testes automatizados mostrando que área *não aprovada* não aparece; *avaliação controlada* só aparece para o escritório autorizado pelo servidor, mostra a faixa e bloqueia exportação; *liberada* só aparece quando o servidor informa G-AREA concluído e chave da empresa ligada; rota direta, recarga, alteração de estado local, flag local ou resposta manipulada não promovem nenhuma área; nenhum texto de consumo está fixo nos componentes do núcleo.
- [ ] Design (§3.3): `docs/frontend/DESIGN.md` com direção, tokens e decisões; cada tela do piloto com antes e depois em desktop e celular, crítica de design sem achado alto aberto e regressão visual verde no CI.
- [ ] SEO, UX e CRO (§7.4): Lighthouse SEO 100 e limiares do plano §29.3.4 no CI; dados estruturados validados; teste de que rotas autenticadas têm `noindex` e não estão no sitemap; teste de que nenhum rastreador carrega antes do consentimento; relatório de heurísticas e de usabilidade no G-WEB-3.
- [ ] PWA e notificações, no G-NUVEM (§7.3): instalabilidade verificada no Chromium pelo protocolo de depuração, manifesto e service worker validados por teste no CI (a auditoria de PWA saiu do Lighthouse 12); E2E de instalação, offline sem dados de caso, atualização, logout e troca de empresa limpando cache em perfil móvel; E2E de inscrição, recebimento, clique e cancelamento de push contra o backend real; teste de que o payload é neutro (sem dado nem tipo de evento) e de que outra empresa, usuário removido ou sessão revogada não recebe; teste manual registrado em Android (Chrome) e iPhone (Safari, PWA instalado).
- [ ] Nenhum segredo no código ou nos bundles (varredura no CI).
- [ ] Celular (G-MOB): jornada móvel completa contra a API real em Android (emulador, CI) e iOS (simulador, CI autorizado); Keychain/Keystore real; push nativo com payload neutro; RQ-18b; RQ-13b (VoiceOver e TalkBack à mão).
- [ ] Programa para PC: telas novas de §1 com todos os estados, testadas por pessoa sem conhecimento técnico; o aviso de licença, o de internet e o de central fora do ar nunca se confundem; texto aberto não se perde quando a ligação cai; no PC conectado, busca em disco não encontra dado de caso.
- [ ] Computador (G-DESK): teste de fumaça autenticado no CI, `SEGURANCA_DESKTOP.md` e os três testes negativos, notificações com payload neutro.
- [ ] README de cada app, `.env.example` sem valores, ADRs das decisões, guia visual e `docs/frontend/PROGRESSO.md` atualizados.
- [ ] Zero achado crítico ou alto aberto nas revisões internas e nas externas do GOAL master §8 (mais Antigravity); pentest leve, homologação independente e assinatura do dono no G-WEB-3.
- [ ] Relatório (§13) no PR de cada branch de fase (`fase/web`, `fase/local`, `fase/nuvem`, `fase/mobile` e, na trilha do escritório, `fase/escritorio`) para a `main`.

## 13. Relatório final

No PR para a `main`: o que mudou por app; comandos executados e resultados reais; métricas (Lighthouse, axe, RQ-18); revisões feitas e achados corrigidos; o que cada persona ganhou e o que ainda falta para ela; riscos e pendências (incluindo os da §11.1); confirmação de que nenhum arquivo proibido foi alterado.

## 14. Identidade visual e estrutura do site público

> **OR5 (27/12/2026):** a identidade vale já para o programa; a estrutura do site só é trabalhada depois do G-WEB-3.

Incorporado em 24/12/2026 (antes num arquivo separado). Decisão PC5 do plano §31.7. Prevalece sobre a §15 em tudo o que for do site público.

Análise de 24/12/2026 sobre http://127.0.0.1:3217/, que é a branch `fatia/site-composicao-visual` do Codex. As capturas foram feitas em 1440 e 390 px com Playwright. O sistema de design foi gerado pela skill ui-ux-pro-max (padrão "Trust & Authority + Conversion", estilo "Accessible & Ethical", densidade padrão e movimento sutil).

### 14.1 Diagnóstico

O que melhorou desde 22/12:
- a imagem do hero está nítida (1536 px);
- entrou uma demonstração em abas da plataforma;
- a seção do debate está mais legível.

| # | Onde | Problema | Prioridade |
|---|---|---|---|
| D1 | Paleta | Azul-marinho, roxo, amarelo, verde e azul-claro competem entre si. A skill aponta "gradientes e roxo de IA" como padrão a evitar em produto jurídico. O botão final é roxo e os outros são azul-marinho, o que deixa a ação principal sem uma cor única. | Alta |
| D2 | Tipografia | Só a Inter. Falta personalidade editorial jurídica. O H1 ocupa 4 linhas no computador e o título mistura duas cores. | Alta |
| D3 | Aviso de cookies | Fica no centro, sempre por cima, e cobre a faixa de confiança, os botões do carrossel e o rodapé. No celular, cobre cerca de 20% da tela. | Alta |
| D4 | Carrossel "Da organização à revisão" | Abas, mais "Anterior/Próxima/Pausar", mais "1 de 5": duas navegações para a mesma coisa. Carrossel esconde conteúdo e converte pouco. As caixas com linhas tracejadas parecem um diagrama técnico, não um benefício para o advogado. | Alta |
| D5 | Bloco com foto "Dos autos à revisão do advogado" | Foto genérica, com cara de gerada por IA e orquídeas roxas. Metade do bloco fica em branco, com um texto curto e pequeno. Não acrescenta informação. | Média |
| D6 | "Inteligência com limites claros" | Jargão para o advogado ("tenant", "MCP Universal", que aparece duas vezes). Os selos "Claude PLANEJADO" e "Codex PLANEJADO" mostram nomes de fornecedores e confundem quem não é técnico. | Alta |
| D7 | Áreas jurídicas | Seis cartões iguais, cinco "PLANEJADA" e o mesmo ícone em todos. Cada cartão repete ícone, selo, sobretítulo roxo em caixa alta e lista: ruído visual e sensação de produto vazio. | Alta |
| D8 | Chamada final | "Sob consulta · sem preços ou resultados inventados" soa defensivo. Botão roxo diferente do resto. | Média |
| D9 | Rodapé | Só o logo e dois links. Faltam os sinais de confiança que o setor jurídico exige: razão social, CNPJ, contato, encarregado de dados (LGPD), endereço ou cidade. São dados do dono: nunca inventar. | Alta |
| D10 | Alvos de toque | Links do menu com 20 px de altura; botões com 36 a 40 px; "Ver catálogo", "Solicitar acesso", "Privacidade" e "Termos" com 20 px. O mínimo é 44 × 44 px. | Alta |
| D11 | Texto pequeno | 19 textos com menos de 12 px (selos, rótulos da demonstração, "Prévia visual"). | Média |
| D12 | Logo | Arquivo WebP de 2086 px para exibir cerca de 30 px de altura. Deve virar SVG. | Média |
| D13 | Seções que faltam | Como funciona (passos), Para quem é (só o que o piloto atende), Segurança e LGPD em linguagem simples, Perguntas frequentes, O que já funciona e o que está planejado. | Alta |
| D14 | Celular | Página longa, com a demonstração empurrando o conteúdo para baixo. A faixa de confiança aparece depois da demonstração e o carrossel tem botões pequenos. | Alta |
| D15 | Ritmo | Grandes áreas vazias entre seções (de 100 a 150 px sem conteúdo) e fundos quase iguais (bege, cinza-claro e branco), sem separação clara. | Média |

### 14.2 Sistema de design (o DESIGN.md do projeto deve registrar)

**Cores** (tokens semânticos, nunca hexadecimal solto nos componentes):
- Primária azul-marinho (autoridade): botões principais, links e foco.
- Acento azul-real (o do ".IA" do logo): só para identificar o que é IA (Sofia, sugestões, debate). Nunca em botão principal nem em gradiente. O roxo sai do produto.
- Estados com uma cor por significado, sempre com ícone e texto: confirmado (verde), pendente (âmbar), a validar (azul), bloqueado (vermelho). Contraste AA em todos.
- No máximo três tons de fundo alternados: claro, branco e azul-marinho escuro para as seções de destaque.
- **Cor de ação (decisão de 24/12/2026, delegada pelo dono):** **azul-marinho** em todos os botões principais. É a cor de autoridade e confiança do setor jurídico. O âmbar sugerido pela skill fica descartado, porque se confundiria com o amarelo de "pendente".
- **Logo (autorizado pelo dono a mudar as cores):** sai o roxo. Mantêm-se o desenho do escudo e o nome "DZ23 Jurídico". O escudo e o nome ficam em azul-marinho e o ".IA" num azul-real mais vivo, que vira o único acento da marca. Esse mesmo azul-real identifica tudo o que é IA na interface (Sofia, sugestões, debate), sempre com contraste AA. O resultado é uma identidade monocromática azul, sóbria e jurídica.
- **Entregas do logo:** SVG (com versões para fundo claro e escuro), favicon, ícones do PWA (192, 512 e maskable) e imagem de compartilhamento (Open Graph), substituindo o WebP de 2086 px. O arquivo antigo fica guardado no histórico do Git.

**Tipografia**:
- Títulos: uma serifada editorial. A skill sugere EB Garamond; Source Serif 4 e Newsreader são alternativas mais legíveis em tela. Usar só a partir de 24 px.
- Corpo: manter a Inter (já carregada) ou trocar pela Lato, que a skill sugere. Recomendação: manter a Inter para não aumentar o peso da página.
- Escala fluida com clamp(): H1 de 40 a 64 px, no máximo 3 linhas no computador e uma cor só; corpo de 16 a 18 px; rótulos com no mínimo 12 px.
- Fontes auto-hospedadas, com font-display: swap e subconjunto latino.

**Espaço e forma**: escala de 4 px (4, 8, 12, 16, 24, 32, 48, 64, 96); seções com 64 a 96 px no computador e 48 a 64 px no celular; raio de 8 px nos cartões e 6 px nos botões; sombra só em elementos flutuantes.

**Movimento**: sutil, de 150 a 300 ms, revelação com deslocamento de no máximo 12 px, sem carrossel automático e respeitando prefers-reduced-motion.

**Ícones**: Lucide em SVG, um ícone próprio por área jurídica (balança, maleta, escudo e outros), com aria-hidden quando for decorativo.

### 14.3 Nova estrutura da página inicial

1. **Cabeçalho**: logo em SVG; Plataforma, Como funciona, Segurança, Áreas, Preços (página "em definição") e Ajuda; "Entrar" e um botão principal. No celular, menu em tela cheia com alvos de 48 px.
2. **Hero**: título em até 3 linhas, sem a palavra colorida; subtítulo em uma frase do ponto de vista do advogado; botão principal (Solicitar acesso ao piloto) e secundário (Ver demonstração, em /demo); demonstração estática do caso, maior e com texto de no mínimo 12 px. A faixa de confiança (revisão humana, fontes verificadas, LGPD) fica logo abaixo, visível sem rolar no computador.
3. **O problema**: três dores reais em cartões curtos (autos enormes, citação errada e prazo apertado).
4. **Como funciona**: quatro passos numerados, sem carrossel (enviar autos → inventário e evidências → debate entre IAs → revisão e aprovação do advogado), cada um com uma captura da demonstração.
5. **Plataforma**: o conteúdo das cinco abas atuais (autos, evidências, debate, minutas e governança) como grade ou lista com âncoras. Sem "Anterior/Próxima/Pausar".
6. **Sala de Debate**: mantém a seção escura, com rótulos legíveis e explicação em linguagem simples.
7. **Para quem é**: escritórios de contencioso de consumo e juizado, que é o que o piloto atende. Gestão completa para advogado autônomo e departamento jurídico aparecem só como "módulos planejados", sem prometer data nem benefício (plano §31).
8. **Segurança e LGPD**: em linguagem simples. Cada afirmação (por exemplo, sobre treino de IA com dados do cliente, separação entre escritórios e registro de quem aprovou) só é publicada depois de verificada tecnicamente e aprovada no sign-off jurídico de textos comerciais (G8, plano §10.4); até lá, o item é omitido ou aparece como "planejado". O nome "MCP" só aparece em detalhe técnico. Sem nomes de fornecedores com selo "planejado".
9. **Áreas jurídicas**: um cartão grande do piloto (Cível, consumo e JEC) e uma linha compacta de "Próximas áreas", com ícones próprios e um único selo discreto.
10. **O que já funciona e o que está planejado**: tabela honesta.
11. **Perguntas frequentes**: acordeão acessível.
12. **Chamada final**: formulário curto do piloto (ou link para ele), com o mesmo botão principal azul-marinho e sem o texto defensivo.
13. **Rodapé completo**: dados legais do dono, links de Privacidade, Termos e canal do titular (LGPD), Ajuda e redes sociais, se houver. Alvos com no mínimo 44 px.
14. **Aviso de cookies**: barra compacta encostada embaixo, com altura máxima de 72 px no computador. "Rejeitar" com o mesmo peso de "Aceitar" e link para preferências. Some depois da escolha e não cobre botões. No celular, o botão principal fixo só aparece depois que o aviso for respondido.

### 14.4 Critérios de aceite

- Lighthouse do build de produção, em perfil móvel: desempenho, acessibilidade e boas práticas ≥ 95 e SEO 100 (limiares do plano §29.3.4), com axe sem violações.
- No G-WEB-1: axe sem violações, foco visível e navegação completa por teclado. No G-WEB-3: teste manual com leitor de tela no hero, nas abas e no acordeão (plano §29.3).
- Capturas do Playwright em 360, 390, 768, 1280 e 1440 px, com regressão visual: sem rolagem horizontal, alvos ≥ 44 px e nenhum texto abaixo de 12 px.
- No máximo 2 famílias de fonte, 1 cor de ação (azul-marinho) e 1 acento (azul-real de IA); nenhum roxo nem gradiente.
- Nenhum dado legal, número, cliente ou depoimento inventado. O que depende do dono fica como pendência visível no relatório, nunca como texto falso na página.
- Checklist pré-entrega registrado em `docs/frontend/DESIGN.md` e conferido no relatório (sem emoji como ícone, estados de foco e de passar o cursor, contraste, `prefers-reduced-motion`, larguras de 360 a 1440 px). A skill ui-ux-pro-max ajuda quando estiver disponível na sessão, mas não é condição do aceite.

## 15. Lista de trabalho de W-1: site público e área interna

Incorporada em 24/12/2026. Análise do site de 22/12/2026, no formato de instrução ao executor. Em conflito, valem o plano, as seções 1 a 13 deste GOAL e a §14.

Análise de 22/12/2026. Texto no formato de instrução ao executor.

**TAREFA: Frontend web completo do DZ23 Jurídico.IA — site público e área interna após o login, com nível profissional**

**ANTES DE ALTERAR QUALQUER ARQUIVO**
1. Leia GOAL.md, AGENTS.md, docs/goals/GOAL_FRONTEND_CODEX.md, o plano mestre §29, §30, §31 e §32, as §14 e §16 deste GOAL e docs/checkpoints/CHECKPOINT.md. Em conflito, valem o plano e o GOAL; no site público, a §14 prevalece sobre esta lista em estrutura, comportamento, cores, logotipo e tipografia.
2. Verifique o git status, a branch e o diff atual. Preserve todas as alterações existentes.
3. Meça o estado atual antes de mudar: Lighthouse, axe e capturas em 1440, 1280, 768, 390 e 360 px.
4. Não altere backend, banco, migrações, autenticação real, RLS ou integrações reais. Se uma tela depender delas, registre BLOQUEADO_POR_BACKEND com o contrato esperado e mostre "Indisponível até a homologação da integração."
5. Não crie botões, links, números, depoimentos, preços ou integrações falsas.
6. Não declare conclusão sem testes executados e evidências registradas.

### 15.1 Parte 1: site público

> **OR5 (27/12/2026):** esta parte espera o G-WEB-3. Comece pela parte da área interna.

Você é o executor de frontend do DZ23 Jurídico AI. Siga docs/goals/GOAL_FRONTEND_CODEX.md (§3, §3.3, §5, §7, §7.3, §7.4) e o plano mestre §29 e §30. Trabalhe em fatias pequenas na branch de fase (fase/web), uma fatia por vez, sem tocar no backend. Não revise o próprio trabalho: cada fatia passa pelo revisor interno, pelo de acessibilidade e pelo Qwen.

**OBJETIVO**
Deixar o site público e o frontend web com cara de produto jurídico premium, com identidade própria, rápido, acessível, e com o celular funcionando como um app moderno. Sem inventar nada: o produto está em implantação, então nada de depoimentos, logos de clientes, números, preços ou integrações que não existam. Dado de exemplo continua marcado como sintético.

PROBLEMAS ENCONTRADOS NA ANÁLISE DE 22/12/2026 (corrigir todos)
1. /auth/login e /auth/register devolvem erro 500 ("Algo deu errado"). O botão "Entrar" do menu leva a uma página quebrada. Prioridade máxima.
2. A página 404 tem um título diferente da marca ("Inteligência Artificial para Advogados"). Crie uma 404 com a identidade do site, uma busca e links úteis.
3. As rotas exigidas pelo plano não existem: /precos ("preços em definição" até o dono aprovar), /ajuda (central de ajuda pública) e /demo (rota isolada com dados sintéticos).
4. O robots.txt bloqueia /auth e as rotas internas com Disallow e lista módulos que o produto não tem (crm, whatsapp, imobiliaria, marketplace, financeiro etc.). Pelo plano, rota privada usa noindex por meta e pelo cabeçalho X-Robots-Tag, sem Disallow. Tire do robots.txt e do sitemap tudo o que não for rota pública real.
5. A imagem do hero tem só 512 px de largura e fica borrada em tela grande. Use AVIF/WebP com srcset (768, 1280 e 1920), dimensões explícitas, preload e fetchpriority alto.
6. A tipografia é só Inter, sem hierarquia própria. Defina uma fonte de títulos com personalidade editorial jurídica e mantenha uma sem serifa legível no texto, com escala tipográfica fluida (clamp) e no máximo duas famílias, auto-hospedadas.
7. As seções são parecidas e longas: são 4.686 px no computador e 8.364 px no celular. Reorganize o ritmo, alterne os fundos, reduza o texto e elimine repetições ("MCP Universal" aparece duas vezes).
8. Há jargão técnico para o advogado: "tenant", "MCP", "multi-IA". Troque por linguagem do usuário ("seu escritório", "conexão segura com assistentes de IA", "várias IAs que se revisam") e deixe o termo técnico só em detalhe ou na ajuda.
9. As chamadas para ação competem entre si: "Solicitar demonstração", "Conhecer a plataforma", "Solicitar acesso" (repetido em cada card) e "Solicitar acesso ao piloto". Defina uma ação principal (solicitar acesso ao piloto) e uma secundária (ver a demonstração em /demo). Tire os "Solicitar acesso" soltos dos cards.
10. Não existe formulário de contato ou de piloto. Crie um formulário curto (nome, escritório, e-mail profissional, área e tamanho), com validação, estados de envio, erro e sucesso, consentimento LGPD explícito e sem rastreamento antes do consentimento. Sem backend pronto, a fatia fica BLOQUEADO_POR_BACKEND com contrato documentado, sem envio falso.
11. Faltam seções que convertem sem mentir: "Como funciona" em 3 ou 4 passos (enviar autos → inventário e evidências → debate entre IAs → revisão e aprovação do advogado), uma comparação honesta "o que já existe x o que está planejado", perguntas frequentes (segurança, LGPD, onde ficam os dados, quem revisa, áreas, preço) e uma faixa de confiança (revisão humana, rastreabilidade, LGPD) com links para as páginas de política.
12. Das seis áreas jurídicas, cinco aparecem como "PLANEJADA". Isso passa a impressão de produto vazio. Destaque o piloto (Cível, consumo e JEC) como card principal e agrupe as outras em "Próximas áreas", mais compactas.
13. No celular, os alvos de toque são pequenos: "Solicitar acesso", "Ver catálogo completo", "Privacidade" e "Termos" têm 20 px; o menu e os botões têm 36 a 40 px. Todo alvo deve ter pelo menos 44 × 44 px. Há 27 textos com menos de 12 px; o mínimo é 14 px no corpo e 12 px em rótulos.
14. O celular não parece um app. Faça o shell do PWA do plano §29.3.1: barra de navegação inferior na área autenticada (casos, aprovações, notificações, perfil), cabeçalho compacto, gestos e transições suaves, safe-area, tela de instalação, tela offline sem dados de caso, splash e ícones maskable.  No site público, o menu vira painel de tela cheia acessível e há um botão principal fixo no rodapé, que só aparece depois que o aviso de cookies for respondido.
15. No momento do teste, o service worker não controlava a página. Confirme o registro, o escopo e o ciclo de atualização, com cache só do shell estático.
16. A página levou 20 s para carregar no servidor local, provavelmente o de desenvolvimento. Meça com o build de produção e cumpra os limiares do plano §29.3.4: Lighthouse público ≥ 95 e SEO 100, LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 200 ms.
17. O banner de cookies cobre conteúdo e botões no celular. Faça uma versão compacta, mantendo "Rejeitar" com o mesmo peso visual de "Aceitar".

**DIREÇÃO DE DESIGN**
- Identidade: sóbria e confiável, de escritório de alto padrão, não de startup genérica. Paleta escura (azul-marinho) com um acento único; o roxo sai do produto e do logotipo (decisão de 24/12/2026, §14 deste GOAL, que prevalece sobre esta lista em cores, logotipo e tipografia). Use tokens de cor, espaçamento, raio, sombra e movimento num só lugar.
- Antes de codar, escreva ou atualize o DESIGN.md com tokens, tipografia, grade, componentes, estados e exemplos do que fazer e do que não fazer.
- Use skills e MCPs (pelo menos uma skill e um MCP por fatia, com registro no relatório): impeccable, frontend-design, ui-ux-pro-max, web-design-guidelines, vectorlab (spacing, typography, colour-palette, anti-slop, forms, empty-states, motion, reduced-motion), 21st.dev para estrutura de seções (copie estrutura e comportamento, nunca o estilo de outra marca), Playwright para capturas e Context7 para a documentação das bibliotecas.
- Movimento discreto (150–250 ms), respeitando prefers-reduced-motion. Nada de animação que atrase a leitura.
- O mock do hero segue a §14: demonstração estática, legível, com dados sintéticos e o selo "Exemplo"; a demonstração interativa fica em /demo.
- Modo escuro do sistema na aplicação e no PWA, com contraste AA (plano §29.3.1); no site público é opcional.

ESCOPO (nesta ordem, cada item é uma fatia)
F-A. Corrigir /auth/login e /auth/register e criar a 404 (itens 1 e 2).
F-B. DESIGN.md, tokens, tipografia e imagens (itens 5, 6 e 17).
F-C. Reestruturar a home: hero, como funciona, plataforma, debate, confiança, áreas, perguntas frequentes e chamada final (itens 7, 8, 9, 11 e 12).
F-D. Páginas /precos, /ajuda, /demo e formulário de piloto (itens 3 e 10).
F-E. SEO técnico: robots, sitemap, noindex, schema.org, Open Graph por página e URLs canônicas (item 4).
F-F. Celular: alvos de toque, tamanhos de fonte, menu, botão fixo e shell do PWA (itens 13, 14 e 15).
F-G. Desempenho e acessibilidade finais (item 16), mais a regressão visual.
Depois, aplique o mesmo sistema de design às telas autenticadas do piloto (login, casos, autos, evidências, debate, minutas, aprovações, notificações e perfil), com todos os estados: carregando, vazio, erro, sem permissão, offline e sucesso.

CRITÉRIOS DE ACEITE (cada um com evidência no relatório)
- Zero erro 500 nas rotas públicas e de autenticação. Um teste E2E percorre todos os links do menu e do rodapé sem erro.
- Lighthouse do build de produção, em perfil móvel, em /, /areas-juridicas, /precos, /ajuda e /demo: desempenho, acessibilidade e boas práticas ≥ 95 e SEO 100 (plano §29.3.4).
- No G-WEB-1: axe sem violações em todas as páginas, navegação completa por teclado e foco visível. O teste manual com leitor de tela é do G-WEB-3.
- Capturas do Playwright em 360, 390, 768, 1280 e 1440 px, comparadas na regressão visual, sem rolagem horizontal e com alvos de toque ≥ 44 px.
- Contraste AA em texto e componentes, inclusive nos selos "PLANEJADA" e "SINTÉTICO".
- Nenhuma promessa falsa: todo número, integração ou área não disponível aparece como "planejado" ou "exemplo".
- PWA instalável no Chromium, com tela offline sem dados de caso.
- Linhas correspondentes em docs/frontend/ACEITE.csv com portão, SHA e estado verificável.

**AO FIM DE CADA FATIA**
Mostre as capturas antes e depois, os números do Lighthouse e do axe, a skill e o MCP usados e os achados dos revisores e como foram tratados. Informe o progresso pelo indicador oficial do plano §29.2 e a estimativa de término. Não faça merge na main: isso é do dono.


### 15.2 Parte 2: área interna após o login

**PROBLEMAS ENCONTRADOS**
18. Sem sessão, /dashboard fica parado em "Carregando permissões…" para sempre. Não redireciona ao login nem mostra erro. Toda rota interna deve levar a /auth/login (guardando a rota de volta, que só pode ser um caminho interno validado: nunca endereço absoluto, outro domínio, nem dado pessoal ou token na URL) quando não houver sessão, e mostrar estado de erro com "Tentar novamente" quando a checagem de permissão falhar ou demorar mais de 10 s.
19. As rotas internas usam o título genérico "Inteligência Artificial para Advogados". Cada tela precisa de um título próprio ("Casos — DZ23 Jurídico.IA").
20. Módulos fora do piloto abrem normalmente: /crm, /whatsapp, /imobiliaria, /financeiro, /agenda e outros. O plano limita o piloto a Cível, consumo e JEC. Esses módulos saem da navegação. Quem abrir a rota direto vê uma tela honesta de "Em planejamento", sem dados nem botões falsos, as telas ficam atrás de feature flag desligada até o portão do módulo (plano §31.5, decisão PC7). Não apague código sem a aprovação do dono.
21. /notificacoes devolve 404. A tela é exigida pelo PWA e pela navegação inferior do plano §29.3.1.

TELAS DO PILOTO (prioridade, nesta ordem)
Login e MFA → lista de casos → caso (autos e inventário, evidências, pesquisa e citações, Sala de Debate, minutas) → aprovações → painel do admin → auditoria → notificações → perfil e troca de escritório → configurações essenciais → central de ajuda interna.

**O QUE CADA TELA PRECISA TER**
- O mesmo sistema de design do site público: tokens, tipografia, espaçamento e componentes.
- Layout em três níveis: barra lateral recolhível no computador; no tablet, barra lateral compacta em ícones; no celular, navegação inferior (casos, aprovações, notificações e perfil) mais um menu completo em painel.
- Cabeçalho com o escritório atual, a busca global (Ctrl+K), as notificações e o perfil.
- Todos os estados: carregando (esqueleto, não spinner solto), vazio com orientação de próximo passo, erro com "Tentar novamente", offline, sem permissão, sessão expirada (o rascunho é salvo automaticamente no servidor enquanto a sessão vale, com aviso antes de expirar; expirada ou revogada, a tela limpa a memória, não grava nada no navegador e volta ao login informando que ficou a última versão salva no servidor), sucesso, falha parcial e prevenção de duplo envio.
- Tabelas: no celular viram lista de cartões ou têm rolagem horizontal controlada, com o cabeçalho fixo.
- Formulários com rótulos visíveis, erro junto ao campo, máscara onde fizer sentido e teclado certo no celular (inputmode).
- Modais e menus suspensos sempre dentro da tela. No celular, o modal vira painel inferior.
- O visualizador de autos fica rápido com documentos grandes: virtualização e limiares do RQ-18 no plano §29.3.4.
- A área de uma especialidade que perdeu a liberação fica só em leitura (plano §27.4).
- Linguagem do advogado, sem jargão técnico. Todo resultado de IA traz a fonte e o estado da revisão humana.
- Nenhum dado de caso guardado no navegador (Cache Storage, IndexedDB, localStorage ou sessionStorage). Sair, trocar de escritório ou ter o acesso revogado limpa tudo.

ESCOPO DA PARTE 2 (cada item é uma fatia, depois da Parte 1)
I-A. Guarda de rotas, redirecionamento, títulos e estados globais (itens 18 e 19).
I-B. Shell interno: barra lateral, cabeçalho, navegação inferior, Ctrl+K e notificações (item 21).
I-C. Módulos fora do piloto: tela honesta e lista para o dono (item 20).
I-D a I-J. Cada tela do piloto, na ordem acima, com todos os estados e testes.

**CRITÉRIOS DE ACEITE DA PARTE 2**
- Em W-1: E2E de cada tela em 1440 e 390 px, com o transporte de teste que segue o contrato (§1.1); a linha que depende da API fica `BLOQUEADO_POR_BACKEND`. No G-WEB-2: o mesmo E2E, do login à aprovação, contra a pilha com a API real.
- No G-WEB-2 (e, hospedado, no G-WEB-3): Lighthouse autenticado, perfil móvel, com desempenho ≥ 90 e acessibilidade ≥ 95 (plano §29.3.4). Não é critério de W-1.
- axe sem violações e navegação completa por teclado em todas as telas do piloto.
- Nenhuma rota interna fica presa em carregamento infinito.
- Nenhum módulo fora do piloto aparece na navegação.

RESTRIÇÕES (valem para as duas partes)
- Não alterar GOAL.md nem docs/plano/** dentro de fatias de frontend.
- Não desabilitar testes nem esconder erros.
- Não substituir integração real por mock em produção. MSW e mocks só em desenvolvimento e em testes; /demo usa só dados estáticos versionados, sem MSW (plano §29.3.3).
- Não fazer merge, release nem deploy. Push só de branch fatia/* ou fase/*, conforme o GOAL.
- Não modificar arquivos fora do escopo sem justificar.

**ENTREGA OBRIGATÓRIA AO FIM DE CADA FATIA**
PROBLEMA, CAUSA RAIZ, ARQUIVOS ALTERADOS, MELHORIAS DE PERFORMANCE, MELHORIAS RESPONSIVAS, MELHORIAS VISUAIS, ACESSIBILIDADE, TESTES EXECUTADOS, EVIDÊNCIAS (capturas antes e depois, Lighthouse, axe), RESULTADOS ANTES/DEPOIS, SKILL E MCP USADOS, ACHADOS DOS REVISORES, NÃO VERIFICADO, RISCOS, BLOQUEIOS, PRÓXIMO PASSO, PROGRESSO EM % E ESTIMATIVA DE TÉRMINO.
Estados permitidos: só os do plano §29.2 (`CI_VERIFIED`, `PASS` só para verificação manual, `LOCAL_VERIFIED`, `STATIC_VERIFIED`, `PARTIAL`, `NAO_VERIFICADO`, `BLOQUEADO_POR_BACKEND` e `BLOQUEADO_POR_DONO`).
Não declare o frontend como 10/10 sem homologação visual, funcional, responsiva, acessível e de desempenho, feita por quem não construiu.

## 16. Revisão independente do frontend de 24/12/2026

Incorporada em 24/12/2026. Cada achado alto fecha no portão indicado no plano §31.7.

- **Revisor:** Claude (sessão independente, somente leitura). Nenhum arquivo da pasta do Codex foi alterado; sem push, merge ou deploy.
- **Pasta:** `a worktree do executor`
- **Branch:** `fatia/site-composicao-visual`, HEAD `342c3ec` (igual ao `origin`, árvore limpa no fim da revisão). CI verde no SHA `b7ee1f7`; os commits `9c74f36`, `39967cb` e `342c3ec` não tiveram o CI conferido aqui.
- **Método:** leitura de GOAL.md, CHECKPOINT.md, PROGRESSO.md e ACEITE.csv; leitura de código por três revisores em paralelo (PWA e cache, contratos do backend, acessibilidade e UI), com os achados altos reconferidos por mim no código; capturas do site em 1440 e 390 px feitas antes.
- **Não verificado:** teste ao vivo com axe e Lighthouse (o servidor da porta 3217 parou de responder durante a revisão), leitor de tela, RLS do Supabase, CI dos três últimos commits.

**Veredito: REPROVADO para o portão G-WEB-1 no estado atual.** Há 8 achados altos. A base é boa (validação de resposta por schema, service worker restrito, sem mocks em produção), mas a identidade ainda depende do Supabase legado e a matriz de aceite conta como concluído o que não tem backend.

### 16.1 Achados altos

| # | Arquivo:linha | Problema | Reprodução | Impacto | Recomendação |
|---|---|---|---|---|---|
| A1 | `apps/web/src/components/layout/SidebarLayout.tsx:361-365` | "Sair" chama `supabase.auth.signOut()` e ignora o erro. Com falha de rede, a sessão continua no navegador e a tela vai para `/` como se tivesse saído. | Logado, ficar offline, clicar em Sair, voltar a ficar online e abrir `/dashboard`. | Em computador compartilhado, outra pessoa acessa dados sigilosos. | `signOut({ scope: "local" })`, tratar o erro, limpar o cache, remover a inscrição de push e bloquear as telas autenticadas até a revogação ser sincronizada com o servidor (plano §29.3.1). Teste negativo. |
| A2 | `apps/web/src/integrations/supabase/client.ts:25-26,33` | Tokens de sessão em `localStorage`, e o cliente exposto em `window.__supabase`. | Abrir o armazenamento do navegador depois do login. | Viola a regra do plano §29.3.1 (nada de sessão em armazenamento do navegador); qualquer XSS lê os tokens. | Antes do G-WEB-1: sessão legada só em memória e `window.__supabase` removido. No G-WEB-2: sessão em cookie HttpOnly pelo backend (OIDC do plano). |
| A3 | `apps/web/src/routes/auth/login.tsx:18-25`, `register.tsx:27-34`, `integrations/supabase/client.ts:11-23` | O `beforeLoad` roda no servidor e chama o Supabase. Sem as variáveis de ambiente, a criação do cliente lança erro e a página devolve 500. | Subir o app sem `VITE_SUPABASE_URL` e abrir `/auth/login` (visto em 22/12 na porta 8082). | "Entrar" e o cadastro quebrados. | Guarda de configuração, estado "autenticação indisponível" e checagem de sessão só no cliente. |
| A4 | `apps/api/src/dz23_api/main.py:95-99` × `legalDraftService.ts:31-58`, `EvidenceMatrixTab.tsx:137,176,208`, `AuditPage.tsx:204-275`, `google-api-client.ts:21-28` | O frontend chama minutas, matriz de provas, citações, pesquisa, auditoria, privacidade e Google. A API só registra mcp, casos, inventário, portal e uploads. | Abrir essas telas contra a API real: 404. | Telas sem backend contadas como prontas (ver A5). | Marcar como bloqueadas por backend até a rota existir. |
| A5 | `docs/frontend/ACEITE.csv` linhas 35-36, 38, 47-50, 53-55 | FE-07, FE-09 e FE-10 estão `CI_VERIFIED`, mas o CI usa transporte sintético e a rota não existe na API. O caminho também diverge: `EvidenceMatrixTab.tsx:137` usa `/processos/{id}/matriz-provas` e `contracts/index.ts:610` declara `/casos/{casoId}/matriz-provas`. | Comparar as linhas com as rotas de `main.py`. | O indicador oficial (70/112 MUST) está inflado. | Reclassificar e unificar os caminhos. Para linhas que dependem de backend, o plano §29.2 só aceita `CI_VERIFIED` contra a pilha com a FastAPI; linhas só de frontend, site público, SEO e PWA fecham no CI de branch. |
| A6 | `apps/web/src/hooks/use-auth.ts:122-126,154-157` × `apps/api/src/dz23_api/tenant_context.py:54-98` | Duas fontes de identidade: o frontend lê empresa e permissões do Supabase; a API decide a empresa por outra tabela e com outros papéis. | Usuário com vínculo diferente nas duas bases. | Menus, permissões e limpeza de cache podem seguir uma empresa diferente da efetiva na API. | Um `GET /api/v1/auth/session` com empresa, papel e escopos, e derivar tudo dele. |
| A7 | `apps/web/src/services/production-logger.ts:26,69-76` | O navegador grava direto em `core_audit_logs` com `company_id` lido de `user_metadata`, que o próprio usuário pode editar. | Alterar o metadado e gerar um log. Hipótese: depende da RLS, que não foi verificada. | Trilha de auditoria adulterável ou gravada em outra empresa. | Remover a escrita direta e registrar pela API. |
| A8 | `apps/web/src/routes/auth/register.tsx:169-175,189-199`, `login.tsx:127-167` | Botões de mostrar senha sem nome acessível e com alvo de 16 px; campos sem `autoComplete`; "Senhas não coincidem" só em toast, sem ligação com o campo. | Navegar por leitor de tela ou teclado. | WCAG 4.1.2, 1.3.5 e 3.3.1. | `aria-label`, `aria-pressed`, alvo de 44 px, `autoComplete`, erro com `aria-describedby`. |

### 16.2 Achados médios

1. **Matriz sem portão:** 111 de 112 linhas MUST estão com a coluna `portao` vazia; na linha 69 (FE-12-03) a URL do CI está na coluna `portao`; 44 das 70 linhas concluídas não têm `sha`. Sem isso, nenhum portão pode ser fechado (plano §29.2).
2. **Branch sem a revisão do plano:** `fatia/site-composicao-visual` não contém `fatia/f0a-05-plano-goal-10`, e não há PR aberto para ela.
3. **Guarda de rotas** (`SidebarLayout.tsx:328,379-398,437-445,734`): sem sessão, mostra um cartão com link, sem redirecionar nem guardar a rota de volta; o erro de perfil é ignorado e o conteúdo renderiza durante carregamento e erro; 15 rotas não usam `PermissionGate`.
4. **Retentativa** (`services/query-client.ts:15-25`): testa `error.type`, mas o erro da API usa `kind`. Erros 401, 403, 404 e 422 são repetidos duas vezes.
5. **Mapeamento de erros** (`services/api-client.ts:143-153,214-221`): validação 400 com campos vira "indisponível"; timeout vira "offline"; 401 não encerra a sessão nem limpa os dados em memória; nenhuma consulta repassa o sinal de cancelamento.
6. **Chaves de cache sem empresa:** `["processes", filters]`, `["process", id]`, `["inventario", id]`, `["matriz-provas", id]`, `["feature-flags"]`. Mitigado pela limpeza na troca de empresa, que depende da fonte do item A6.
7. **Sem revalidação ao voltar pelo histórico:** não há tratamento de `pageshow` nem `Cache-Control: no-store` nas rotas privadas.
8. **Manifesto sem ícone `maskable`** (`public/manifest.json:14,20`); `theme_color` roxo `#4f46e5` diferente da marca.
9. **Supabase legado ativo:** `services/external/external-api-service.ts:44-67,97` e `hooks/use-feature-flags.ts:9`; o token enviado à API é o do Supabase.
10. **Aviso de cookies** (`components/legal/CookieBanner.tsx:30-34`): fixo, cobre o rodapé e o foco (WCAG 2.4.11), fica no fim da ordem de tabulação e usa `role="dialog"` sem gestão de foco.
11. **Alvos de toque abaixo de 44 px:** menu (`routes/index.tsx:106`), botões (`button-variants.ts:17-20`), campos (`ui/input.tsx:11`), carrossel (`PlatformShowcase.tsx:239,322-337`), banner (`CookieBanner.tsx:48,54`).
12. **Foco de 1 px** em botões e campos (`button-variants.ts:4`, `input.tsx:11`) e borda de campo com contraste de cerca de 1,8:1 (`styles.css:29`).
13. **Carrossel** com `aria-live="off"` fixo (`PlatformShowcase.tsx:342`): "Anterior" e "Próxima" não anunciam a troca.
14. **Drawer móvel sem título acessível** e botão "Close" em inglês (`SidebarLayout.tsx:629`, `ui/sheet.tsx:66`); sem navegação inferior; busca some no celular.
15. **Menu móvel da página inicial sem "Entrar"** (`routes/index.tsx:143-158`).
16. **81 textos abaixo de 12 px em 40 arquivos**, inclusive 9 px (`routes/index.tsx:184,190`).
17. **Sem idempotência** em criar, editar, arquivar e reativar caso (`process-service.ts:140-189`; a API também não aceita).
18. **Visual:** 65 cores fixas em hexadecimal (41 em `routes/index.tsx`), fora dos tokens; fonte Inter declarada sem ser carregada (`styles.css:59`); logo de 2086 px exibido a 48 px.
19. **robots.txt** com `Disallow` das rotas privadas e de módulos fora do piloto; rotas de `crm`, `whatsapp`, `imobiliaria`, `financeiro` e `e2e` existem em `src/routes`.

### 16.3 O que está correto

- Toda resposta da API passa por validação de schema; casos e upload batem com a API.
- Service worker: cache só de três arquivos públicos, sem `/api/` nem navegação; registro só em produção; sem recarga forçada.
- Tela offline estática, sem dados de caso.
- Sem mocks, MSW ou dados fictícios em produção; sem segredos versionados.
- Carrossel com abas, teclado, pausa e `prefers-reduced-motion`; link de pular conteúdo; headings e textos alternativos.

### 16.4 Ordem sugerida de correção

Distribuição por portão conforme o plano §31.7.

1. Antes do G-WEB-1: A1, A3 e A8 (pequenos, isolados); de A2, sessão legada só em memória e `window.__supabase` removido; de A7, fim da escrita direta do navegador no registro de auditoria; médios 6 e 7 (chaves de cache com usuário e empresa e revalidação ao voltar pelo histórico), com E2E de troca de empresa.
2. Antes do G-WEB-1: A5 e o médio 1 (matriz honesta, com portão e SHA); A4 tratado por reclassificação das linhas sem backend.
3. No G-WEB-2 (regra de adiamento do plano §29.3), na fatia de autenticação da F1: sessão definitiva por cookie HttpOnly da API (conclusão de A2), A6, registro de auditoria pela API (conclusão de A7) e as rotas de backend de A4. Até lá, o navegador não guarda token nem grava auditoria, e a área autenticada não é aberta a usuário real nem a dado real.
4. Antes do G-WEB-1: médios 3 a 5 (guarda de rotas e erros).
5. Médios 10 a 16 e 18 (acessibilidade e visual), seguindo o plano de design de 24/12.
