# GOAL FRONTEND — Codex (documento único desta missão)

**Executor:** Codex (vários agentes) · **Repositório:** https://github.com/LMPrado-DZ23/juridico-ai
**Escopo:** só frontend. Site público, aplicação web, aplicativo de celular e aplicativo de computador.
**Fonte do produto:** `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md` (só leitura; §18 telas do piloto, §27 expansão por áreas, §28 MCP, **§29 ordem de entrega, PWA, notificações e 10/10 por plataforma**, §30 superar a AdvogaIA, §31 produto completo, simulação do processo e Bloco Escritório).
**Não alterar:** `GOAL.md` (GOAL master), o Plano Mestre, `docs/plano/**`, `.claude/**`, `.githooks/**`, `scripts/revisao/**`.

> Este documento basta para executar a missão. Em conflito com o `GOAL.md` master, vale o master para regras de segurança, Git e revisão; este documento vale para o escopo e o padrão do frontend.

---

## 1. Objetivo e promessa

Deixar **todos os frontends** do DZ23 Jurídico AI com qualidade de produto profissional (10/10), fiéis ao Plano Mestre:

1. **Site público** (`apps/web`, rotas públicas): apresentação do produto, planos, privacidade, termos, acessibilidade e SEO.
2. **Aplicação web** (`apps/web`, área autenticada): as 9 telas do piloto (plano §18) completas; as demais telas existentes ficam ocultas atrás de *flag* desligada, com a tela única "Em planejamento" e sem simulações, e só são revisadas no portão do seu módulo (plano §31.5, decisão PC7).
3. **Aplicativo de celular** (`apps/mobile`, Expo / React Native): jornada móvel do piloto (plano §18 "Móvel no piloto").
4. **Aplicativo de computador** (`apps/desktop`, Tauri): casca da aplicação web com recursos de desktop seguros.

**Promessa de conclusão:** `FRONTEND_10_DE_10`, emitida só quando todos os itens da §12 estiverem ✅ com evidência de comando executado.

**Estados independentes por app** (registrados em `docs/frontend/PROGRESSO.md`): `SITE_VERIFICADO`, `WEB_PILOTO_VERIFICADO`, `MOBILE_FRONTEND_VERIFICADO`, `DESKTOP_FRONTEND_VERIFICADO`. Item que depende de backend ainda inexistente fica `BLOQUEADO_POR_BACKEND`; item que não pôde ser executado no ambiente fica `NAO_VERIFICADO`. Nenhum desses estados significa "pronto para piloto": isso só existe após os portões do GOAL master (G1 a G9, homologação).

**Instrução do dono (18/12/2026, histórico; a ordem de execução foi substituída por OR1 a OR3 logo abaixo):** "use o que for preciso para deixar esse site profissional, e todos os front end, app e aplicativo também". Isso antecipa o desktop e o celular, que o Plano Mestre (decisão E3) deixa para depois do piloto. Ordem de prioridade para resolver esse conflito: **web do piloto primeiro**, depois celular, depois computador.

**Ordem vigente (dono, 21/12/2026; plano §29, decisões OR1 a OR3):**
1. **Bloco Web:** W-1 interface completa (G-WEB-1) → W-2 ponta a ponta com backend real (G-WEB-2) → W-3 homologação (G-WEB-3). Inclui o **PWA instalável com experiência de app moderno no celular e as notificações push** (§7.3). As fatias de backend que destravam telas (F2 a F5) seguem o GOAL master como fatias de backend próprias, dentro do Bloco Web.
2. **Bloco Celular** (`apps/mobile`): só depois de G-WEB-3 (web concluída primeiro).
3. **Bloco Computador** (`apps/desktop`): só depois de G-MOB.

Nenhum agente trabalha em celular ou computador antes do portão correspondente, salvo correção de CI quebrado.

## 2. Estado de partida (verificado em 18/12/2026)

- `apps/web` veio de um projeto Lovable: React 19 + TypeScript + TanStack Start/Router/Query + Tailwind 4 + shadcn/ui + Supabase. 455 arquivos, 115 migrações SQL em `apps/web/supabase/migrations`, Edge Functions em `apps/web/supabase/functions`.
- Documentos herdados em `apps/web/docs/`: `FRONTEND_MAPA.md`, `FRONTEND_ACEITE.csv` (18 itens, todos `NAO_EXECUTADO`/`PENDENTE`), `BACKEND_PENDENCIAS.md`, `LOVABLE_PROGRESSO.md`, `SESSAO_2026-12-18_CONTINUIDADE.md`.
- **Nunca rodaram** build, lint, typecheck nem testes. Não há testes automatizados nem script `typecheck`/`test`.
- Há fluxos simulados (Google Workspace com `setTimeout`, planos estáticos, conexões fictícias) e módulos fora do piloto (CRM, financeiro, marketplace, WhatsApp, imobiliária, BI, workflow).
- O backend do plano (FastAPI, decisão E1) ainda não existe. Os contratos esperados estão em `apps/web/src/contracts/index.ts` (`BACKEND_OPERATIONS`, `verifiedAgainstApi: false`).
- `apps/mobile` e `apps/desktop` não existem.
- O `.env` do Lovable **não** foi versionado; `apps/web/.env.example` lista só os nomes.

**Estado em 21/12/2026** (fonte: `docs/frontend/ACEITE.csv`; números **provisórios** até a reclassificação da primeira fatia de W-1, plano §29.2): total **50/112 MUST (44,6%)**; web do piloto **37/59 MUST (62,7%)**; 55 MUST em `LOCAL_VERIFIED` e 7 em `PARTIAL`. A maior parte do que falta depende de contrato de backend real (login OIDC/MFA, minutas, aprovação, debate, OCR e armazenamento, validador de citações, Sofia, admin). Celular e computador têm só estrutura e teste de fumaça. Os itens acima desta linha descrevem o ponto de partida de 18/12/2026 e são históricos.

## 3. Como executar com vários agentes

Ativar o modo de vários agentes do Codex (recurso `multi_agent_v2`, estável no Codex 0.172):

```
codex --enable multi_agent_v2
```

(ou `codex features enable multi_agent_v2` para deixar ligado no `config.toml`). Se o recurso não estiver disponível, usar uma sessão `codex exec` por fatia, cada uma no seu `git worktree`.

Prompt inicial para o Codex:

```
Você é o orquestrador da missão de frontend do repositório juridico-ai. Leia inteiros o GOAL.md, este docs/goals/GOAL_FRONTEND_CODEX.md e o plano §29, §30 e §31. Execute na ordem obrigatória: Bloco Web (W-1 → G-WEB-1, W-2 → G-WEB-2, W-3 → G-WEB-3), depois Celular (G-MOB) e por último Computador (G-DESK), integrando em fase/web, depois fase/mobile e fase/desktop (plano §29.7.1). O Bloco Escritório mínimo (plano §31.5) corre em trilha própria, em fase/escritorio, só depois do G-WEB-2, até G-ESC-1 (ESCRITORIO_MINIMO_10_DE_10), sem bloquear o piloto nem tirar capacidade de W-3. A F0A-07 (matriz do produto) fecha em W-1 e F0A-01 a F0A-06 na abertura de W-2; essas fatias e as de backend de W-2 são do GOAL master e entram em fase/web pelo orquestrador dele (você pode exercer esse papel em fatias separadas, com a revisão do GOAL master §8 para quando você é o executor); a fatia de frontend correspondente vem em seguida. Use vários agentes em paralelo conforme a §3.1, cada um na sua branch e worktree, sem arquivos em comum. Comece pela W-1 (tabela "Fatias a partir de 21/12/2026" da §10). Emita WEB_10_DE_10, MOBILE_10_DE_10 e DESKTOP_10_DE_10 só com o portão correspondente aprovado. Ao fim de cada bloco, informe o progresso pelo indicador oficial do plano §29.2. Pare e me chame nas condições da §11.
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
| Painel do admin | P5 | Usuários, papéis, convites, provedores, cotas, orçamento, custo por caso e usuário | limite atingido | RQ-12 |
| Auditoria | P6 | Trilha filtrável e exportável, somente leitura | — | T-09 |

A simulação do processo (RQ-30a, plano §31.3) é um modo da Sala de debate, não uma décima tela: papéis e etapas do rito vindos do servidor, saída com página dos autos e estado da citação, custo em tempo real, pausa, retomada, cancelamento, intervenção e rótulo fixo de "simulação". A interface entra em W-2.

Requisitos de desempenho do visualizador (RQ-18): navegar 10.000 páginas no computador sem travar (virtualização, carregamento sob demanda); no celular intermediário, abrir aprovação e página citada em menos de 3 s (medido com Lighthouse e Playwright em perfil móvel).

## 7. Site público e telas fora do piloto

- **Identidade e lista de trabalho (plano §31.7):** cores, logotipo, tipografia e nova estrutura do site em `docs/frontend/DESIGN_SITE_2026-12-24.md`; problemas a corrigir em `docs/frontend/LISTA_W1_2026-12-22.md` e `docs/frontend/REVISAO_INDEPENDENTE_2026-12-24.md` (cada achado alto fecha no portão indicado no plano §31.7: parte no G-WEB-1, parte no G-WEB-2).
- **Site público:** identidade visual própria e sóbria de produto jurídico B2B (nada de layout genérico de template); proposta de valor sem promessa não verificada (plano §14 e §24: sem "melhor que" nem números inventados); planos vindos de configuração, não de texto fixo; páginas de privacidade, termos e canal do titular LGPD (P7, RQ-15); SEO técnico (metadados, sitemap, Open Graph), Lighthouse ≥ 95 em desempenho, acessibilidade e boas práticas e SEO = 100 (plano §29.3.4).
- **Telas fora do piloto** (CRM, financeiro, marketplace, WhatsApp, imobiliária, BI, workflow, integrações): saem da navegação e ficam atrás de feature flag desligada, com a tela única "Em planejamento" no acesso direto (plano §31.5, decisão PC7); a revisão visual e funcional de cada uma fica para o portão do módulo. **Remover toda simulação** (ex.: conexão Google com `setTimeout`, selo "OAuth 2.0 Ativo" fixo). Não ampliar funcionalidade fora do plano.
- Remover código morto, rotas duplicadas (`src/pages/auth/*` versus `src/routes/auth/*`), `VITE_FOO` e afins, com prova de que nada usa.

### 7.1 Áreas do Direito (plano §27)

O piloto é só consumo/JEC, mas o produto vai crescer por áreas. A interface tem de estar pronta para isso sem retrabalho:
- **Nada de consumo fixo no código:** área do caso, tipos de peça, ritos, rótulos de estados e modelos de minuta vêm da API ou de configuração versionada, nunca escritos direto nos componentes.
- **Estados de área vindos do servidor (plano §27.4):** *não aprovada* = a área não aparece para clientes. *Avaliação controlada* = só aparece quando o servidor autoriza aquele escritório específico (autorizado por escrito pelo dono, com chave separada, escopo limitado e aprovação no RIPD); mostra a faixa "Área em avaliação", bloqueia exportação e avisa que o resultado não é validado. *Liberada* = só depois do portão G-AREA global concluído **e** da chave da empresa ligada no servidor. O frontend nunca escolhe, amplia ou promove o estado de uma área: não existe flag local, parâmetro de URL ou estado em memória que libere uma área; resposta fora do contrato é tratada como *não aprovada*. Casos já existentes de área que **perdeu a liberação** ficam em **somente leitura** (autos, prazos, minutas, trilha e exportação dos dados do próprio escritório), com faixa explicando o motivo e sem ações de IA.
- **Avisos por sensibilidade:** áreas de sensibilidade alta (saúde, família, infância, penal etc.) mostram os avisos e restrições definidos no pacote da área (segredo de justiça, acesso restrito, bloqueio de envio externo).
- **Site público:** fala só do que está liberado. Nenhuma promessa de cobertura de "todas as áreas"; áreas futuras, se citadas, aparecem como "em breve", sem data nem métricas.

### 7.2 Central MCP e consentimento (plano §28)

O MCP deixa uma IA escolhida pelo usuário consultar o caso e trabalhar em rascunho. O frontend entrega:
- **Tela de consentimento OAuth** (parte do login do produto): todos os dados vêm do servidor de autorização, nunca dos parâmetros da URL. Mostra o cliente (nome, dono verificado, `client_id` e a **URI de retorno exata registrada**) e se ele está na lista permitida da empresa; se qualquer metadado ou URI divergir do registro, a tela mostra erro e **não** oferece "Permitir". Mostra a **empresa** a que o acesso ficará preso (usuário com várias empresas escolhe uma; um consentimento por empresa); **só os escopos que o servidor efetivamente vai conceder** (resultado de escopo ∩ papel ∩ política ∩ acesso ao caso), com os pedidos e negados listados à parte; a política de dados em vigor (pseudonimizado por padrão, versão da política; dados sensíveis e de crianças e adolescentes sempre bloqueados) com aviso de que os dados irão para um serviço externo; e o que **nunca** poderá ser feito (aprovar, exportar, liberar citação, aceitar inventário). Botões "Permitir" e "Recusar" com o mesmo destaque; nada pré-marcado. Estados: carregando, falha, retorno inválido, sessão expirada, cliente bloqueado; a confirmação só aparece depois da resposta autorizada do servidor.
- **Central MCP do admin** (`/configuracoes/mcp`): ligar ou desligar o MCP da empresa (desligado por padrão), aprovar clientes por `client_id` e URIs de retorno exatas (nunca pelo nome), escopos máximos, política de dados (pseudonimizado por padrão; dado identificado não sensível só com aceite registrado e versão da política; a opção de liberar dado sensível **não existe**), conexões ativas com último uso e volume, revogar tokens e consentimentos com estado "revogação pendente" até a confirmação do servidor, estado do interruptor de emergência.
- **Minhas conexões** (perfil do usuário): clientes conectados, escopos, empresa, último uso, revogar.
- **Trilha:** chamadas do MCP aparecem na Auditoria com cliente, ferramenta, resultado e custo, filtráveis.
- **Áreas:** casos de área não liberada (plano §27.4 e §28.5) nunca aparecem nas telas de MCP nem em respostas exibidas.
- **Marcação de origem:** rascunhos, notas e propostas criados via MCP aparecem marcados como "gerado por IA via MCP (cliente X)".
- Todos os estados de RQ-14, mais: MCP desligado, cliente não permitido, escopo negado, limite atingido, interruptor ativo, revogação concluída. Tudo vem do servidor; a interface nunca concede escopo além do que o servidor informar.

### 7.3 PWA e notificações (plano §29.3.1)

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
- Atualização automática e assinatura de código **não** fazem parte desta missão (exigem conta e certificado do dono): deixar documentado.
- Build verificado, teste de fumaça autenticado no CI, notificações do sistema com payload neutro, `docs/frontend/SEGURANCA_DESKTOP.md` com CSP e permissões e os três testes negativos do plano §29.3.4.

## 10. Ciclo de cada fatia

1. **Planejar** (orquestrador): ID `FE-<nn>`, persona, aceite "Dado que sou P_, quando _, então _", arquivos, checagem. Registrar 🌗 em `docs/frontend/PROGRESSO.md`.
2. **Implementar** em `fatia/fe-<nn>-<nome>`, a partir da branch de fase do bloco (`fase/web`, `fase/mobile` ou `fase/desktop`, plano §29.7.1), teste primeiro. Nos passos abaixo, "branch de fase" é essa branch.
3. **Verificar localmente:** `lint`, `typecheck`, `test`, `test:e2e` e `build` verdes, sem aviso ignorado.
4. **Conferir escopo:** só os arquivos da fatia; diff sem debug, código comentado, mock fora de teste ou dependência sem uso.
5. **Revisar:** agente revisor-interno + agente acessibilidade (quando houver interface). Achado crítico ou alto bloqueia; até 3 ciclos, no 4º para e chama o dono. Mais o Qwen em cada fatia, com `--adversarial` quando tocar autenticação, consentimento OAuth, MFA, service worker, push, CSP ou permissões do Tauri, ou LGPD; a bateria externa completa (GOAL master §8, inclusive Antigravity e revisão do Claude em sessão independente) roda em cada portão e em cada PR para a `main`. O Codex nunca revisa o próprio trabalho.
6. **Publicar:** commit em português, push da branch da fatia e PR para a branch de fase do bloco. Com CI verde e revisões limpas, integrar por `git merge --ff-only` na branch de fase e push. Se o fast-forward falhar porque outra fatia entrou antes, atualizar a branch da fatia com um merge da branch de fase **dentro** da branch da fatia (sem rebase, porque o push precisa ser fast-forward e push forçado é proibido), empurrar de novo a fatia para o CI rodar no novo SHA, rodar de novo todas as checagens do passo 3 e tentar outra vez. Depois desse merge, a ponta da branch de fase é ancestral da fatia, então o `git merge --ff-only` é aceito, mesmo com o commit de merge (verificado em repositório de teste em 24/12/2026); se a fase andar de novo antes da integração, repita a atualização; conflito em arquivo de outra fatia volta ao orquestrador. **Nunca** push nem merge na `main`; nunca push forçado, tag, release, mudança de configuração do repositório ou de `core.hooksPath`.
7. **Relatório de progresso ao dono (regra obrigatória, pedido do dono em 18/12/2026):** ao fim de **cada bloco** (fatia, lote de revisão ou qualquer parada), a última mensagem do orquestrador informa a **% concluída** de cada app e da missão inteira pelo indicador oficial de aceite do plano §29.2 (só `PASS` e `CI_VERIFIED` no SHA, com numerador, denominador, SHA, data e mudanças no denominador), o estado dos portões, a **estimativa de término** (data provável ou número de fatias e sessões restantes, marcada como hipótese quando incerta), o que mudou desde o último relatório e o principal risco ao prazo. Os mesmos números vão para o topo de `docs/frontend/PROGRESSO.md`. Nunca omitir nem inflar a % sem evidência.
8. **Registrar** em `docs/frontend/PROGRESSO.md`: estado (⬜ 🌗 ✅ ⚠️ ❌ ➡️ 🟣), evidência em uma linha (`EVIDENCE: <comando> -> <resultado> (<arquivo>:<linha>)`), revisões e próxima fatia.

Ao fim de cada bloco: PR da branch de fase (`fase/web`, depois `fase/mobile` e `fase/desktop`; na trilha do escritório, `fase/escritorio`) para a `main`, com o relatório da §13. **O merge na `main` é do dono**, depois da revisão do portão (plano §29.3: Qwen, DeepSeek, Gemini, Antigravity e Claude em sessão independente; o Codex não revisa o próprio trabalho).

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
| **W-1** | (0) reclassificar as linhas `PASS` de verificações automatizadas (`CI_VERIFIED` com run e SHA, ou `LOCAL_VERIFIED`), acrescentar as colunas `portao`, `sha` e `nivel_ci` (atribuição revisada por quem não executou) e publicar o número recalculado; (1) levar ao CI cada MUST da web em `LOCAL_VERIFIED` que não dependa de backend novo; (2) resolver ou levar ao dono cada `PARTIAL` com portão G-WEB-1 (ex.: FE-04-02 precisa de decisão sobre o campo de prazo); (3) passada de design por tela com skills e MCPs (§3.3) e regressão visual no CI; (4) PWA instalável, experiência de app no celular, cache restrito e atualização (§7.3), com E2E em perfil móvel nos três motores; (4b) SEO técnico, UX, conversão e central de ajuda pública (§7.4) com os limiares do plano §29.3.4; (4c) registrar em `docs/frontend/ACEITE.csv` as linhas de frontend dos itens ADV do plano §30.2, citando o ID do produto; a matriz do produto (F0A-07) é fechada nesta etapa pelo orquestrador do GOAL master; (5) central de notificações e tela de preferências, com estados honestos enquanto o backend de push não existir; (6) marcar o restante como `BLOQUEADO_POR_BACKEND` com a fatia de backend que o destrava | G-WEB-1 |
| **W-2** | Na abertura: F0A-01 a F0A-06 e o restante da F1 (GOAL master). Depois, para cada tela do piloto, na ordem F2 → F3 → F4 → F5 do GOAL master: fatia de backend (contrato OpenAPI, autorização, testes A/B) e depois fatia de frontend (ligação real, teste de contrato, E2E autenticado contra a API real); login OIDC/PKCE com MFA; Web Push no servidor; itens da AdvogaIA com portão G-WEB-2 na tabela do plano §30.2 (ADV-01a, ADV-02 a ADV-06, ADV-07a, ADV-08a e ADV-09, mais a RQ-30a e a entrada com conta Google e Microsoft, RQ-43a, plano §31.12) | G-WEB-2 |
| **W-3** | Homologação: teste de usabilidade e heurísticas (§7.4), avaliação cega (ADV-01b), avaliação da simulação do processo (RQ-30b, plano §13 e §31.3), leitor de tela manual, Lighthouse e RQ-18 no ambiente hospedado, pentest leve da web, PWA e push testados à mão em aparelhos Android e iPhone, revisores do GOAL master §8 mais Antigravity, homologação por quem não construiu, assinatura do dono | G-WEB-3 → `WEB_10_DE_10` |
| **Escritório mínimo** (trilha própria, depois de G-WEB-2; não bloqueia o piloto) | Telas de publicações e prazos (ADV-15a, ADV-12), agenda (ADV-14), clientes e conflito de interesses (RQ-31), portal do cliente (RQ-32), financeiro básico (RQ-33), cálculos (ADV-13a), modelos do escritório (ADV-17), preparação de audiência (RQ-34, SHOULD, não bloqueia), conexões com agenda, contatos e arquivos do Google e da Microsoft (RQ-44 a RQ-46, SHOULD, não bloqueiam; plano §31.12) e importação e exportação (RQ-35), em `fase/escritorio`, cada uma só depois do contrato de backend; telas herdadas ficam ocultas até lá (plano §31.5) | G-ESC-1 → `ESCRITORIO_MINIMO_10_DE_10` |
| **Celular** | Jornada móvel de §8 contra a API real, Keychain/Keystore, push nativo, E2E Android no CI, iOS no CI autorizado, leitores de tela | G-MOB → `MOBILE_10_DE_10` |
| **Computador** | Tauri com permissões mínimas, notificações do sistema, teste de fumaça autenticado no CI | G-DESK → `DESKTOP_10_DE_10` |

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

**Estados por plataforma (plano §29):** `WEB_10_DE_10` (G-WEB-3), `MOBILE_10_DE_10` (G-MOB) e `DESKTOP_10_DE_10` (G-DESK) são emitidos separadamente, nessa ordem. `FRONTEND_10_DE_10` = os três. `ESCRITORIO_MINIMO_10_DE_10` (G-ESC-1, plano §31.5) é emitido à parte, na trilha do escritório, e não entra em `FRONTEND_10_DE_10` nem o bloqueia.

**Bloqueio:** `FRONTEND_10_DE_10` **não pode** ser emitido enquanto houver vulnerabilidade conhecida de autenticação, autorização, RLS, Edge Functions ou isolamento entre empresas aberta (inclusive as da §11.1), nem enquanto os testes de autorização e isolamento não tiverem rodado contra uma API real. Sem backend verificado, o máximo é cada app em `*_VERIFICADO` com os itens dependentes em `BLOQUEADO_POR_BACKEND`, nunca 10/10.

**Matriz de aceite:** cada item abaixo vira uma linha em `docs/frontend/ACEITE.csv` com `id`, `prioridade`, `portao`, requisito, persona, comando ou teste, ambiente (navegador, sistema, dispositivo, rede), resultado esperado, evidência (link do run de CI quando `CI_VERIFIED`), `sha`, nível de CI exigido (branch ou portão, plano §29.2), estado e bloqueio. A FE-01 também gera o inventário de rotas (públicas, autenticadas, celular, computador), que define "todas as rotas".

**Termos:** *sem aviso ignorado* = zero aviso de lint, TypeScript e build, sem regra desligada para passar; *simulação* = qualquer resposta, contagem, status ou conexão inventada no build de produção; *botão morto* = controle visível que não executa ação real nem mostra estado "indisponível" explicado; *jornada móvel completa* = os passos da §8 de ponta a ponta; *teste de fumaça* = abrir, autenticar com dado sintético, navegar a fila e fechar sem erro; *permissões mínimas* = lista de capacidades do Tauri revisada, sem shell nem leitura livre de disco.

**Matriz de plataformas:** web em Chromium, Firefox e WebKit (Playwright), desktop e perfil móvel; Android: build de desenvolvimento local, emulador e E2E; iOS: build e simulador só em macOS ou CI autorizado pelo dono; se não houver como executar, o item fica `NAO_VERIFICADO`, nunca ✅, e o orquestrador para e pede ao dono macOS ou CI autorizado (§11), porque sem isso o 10/10 não fecha. Versões de Expo, React Native, SDKs e Tauri fixadas no README e em ADR.

- [ ] `lint`, `typecheck`, `test`, `test:e2e` e `build` verdes em `apps/web`, `apps/mobile` e `apps/desktop`, no CI e localmente, sem aviso ignorado.
- [ ] As 9 telas do piloto completas com todos os estados, aceite por persona escrito e teste E2E de cada jornada (P1, P2, P3, P5, P6, P10 e P11, esta percorrendo todas as jornadas só com teclado e leitor de tela) e da página do canal do titular (P7). Personas definidas no plano §2.
- [ ] Achados altos da revisão independente de 24/12/2026 fechados no portão indicado no plano §31.7; os adiados para o G-WEB-2 seguem a regra de adiamento do plano §29.3.
- [ ] Simulação do processo (plano §31.3): modo da Sala de debate e E2E da RQ-30a no G-WEB-2, inclusive o teste negativo de previsão de resultado; avaliação RQ-30b no G-WEB-3.
- [ ] Entrada com conta externa (plano §31.12): Google e Microsoft na web e no PWA no G-WEB-2 (RQ-43a) e Apple no G-MOB (RQ-43b), sem token do provedor no navegador e com os testes negativos de vínculo e de convite.
- [ ] Testes E2E de completude: arquivo não enumerado, página pendente, página em processamento, falha sem aceite, falha com aceite válido e tentativa de contornar o bloqueio por rota, recarga ou chamada repetida, na web e na jornada do celular.
- [ ] Testes E2E de aprovação: janela de MFA ativa e expirada, MFA novo obrigatório, edição e mudança de estado de citação invalidando a aprovação, hash desatualizado, aprovação repetida e concorrente.
- [ ] Teste negativo de interface para quem **não** deve acessar (outra empresa, papel sem permissão, sessão expirada) em cada tela.
- [ ] WCAG 2.2 AA: axe sem violação em todas as rotas; navegação completa por teclado; foco visível; teste manual com leitor de tela registrado.
- [ ] Limiares do plano §29.3.4: site público ≥ 95 em desempenho, acessibilidade e boas práticas e SEO = 100 em todas as rotas públicas; telas autenticadas com desempenho ≥ 90 e acessibilidade ≥ 95 em perfil móvel; Core Web Vitals de laboratório; proxy de INP; RQ-18 computador e celular.
- [ ] Nenhuma simulação, dado fictício ou botão morto no build de produção, exceto as prévias estáticas marcadas como "Exemplo" no site público e a rota isolada `/demo` (§5) (teste automatizado).
- [ ] Central MCP (§7.2): testes E2E de consentimento (aceitar, recusar, empresa presa ao token, só escopos efetivos exibidos, escopos proibidos ausentes), ligar e desligar o MCP, revogar conexão e ver a revogação refletida, marcação de origem nos rascunhos. **Negativos:** URI de retorno, `client_id` ou metadados adulterados recusados sem botão "Permitir"; parâmetros de URL não alteram cliente, empresa nem escopos exibidos; usuário com papéis e empresas diferentes vê só a interseção correta; usuário sem papel de admin não acessa a Central; não existe caminho na interface para liberar dado sensível; estados de erro e sessão expirada. Testes que provam autorização rodam contra a API real; simulação (MSW) não vale como evidência de autorização.
- [ ] Áreas do Direito (§7.1): testes automatizados mostrando que área *não aprovada* não aparece; *avaliação controlada* só aparece para o escritório autorizado pelo servidor, mostra a faixa e bloqueia exportação; *liberada* só aparece quando o servidor informa G-AREA concluído e chave da empresa ligada; rota direta, recarga, alteração de estado local, flag local ou resposta manipulada não promovem nenhuma área; nenhum texto de consumo está fixo nos componentes do núcleo.
- [ ] Design (§3.3): `docs/frontend/DESIGN.md` com direção, tokens e decisões; cada tela do piloto com antes e depois em desktop e celular, crítica de design sem achado alto aberto e regressão visual verde no CI.
- [ ] SEO, UX e CRO (§7.4): Lighthouse SEO 100 e limiares do plano §29.3.4 no CI; dados estruturados validados; teste de que rotas autenticadas têm `noindex` e não estão no sitemap; teste de que nenhum rastreador carrega antes do consentimento; relatório de heurísticas e de usabilidade no G-WEB-3.
- [ ] PWA e notificações (§7.3): instalabilidade verificada no Chromium pelo protocolo de depuração, manifesto e service worker validados por teste no CI (a auditoria de PWA saiu do Lighthouse 12); E2E de instalação, offline sem dados de caso, atualização, logout e troca de empresa limpando cache em perfil móvel; E2E de inscrição, recebimento, clique e cancelamento de push contra o backend real; teste de que o payload é neutro (sem dado nem tipo de evento) e de que outra empresa, usuário removido ou sessão revogada não recebe; teste manual registrado em Android (Chrome) e iPhone (Safari, PWA instalado).
- [ ] Nenhum segredo no código ou nos bundles (varredura no CI).
- [ ] Celular (G-MOB): jornada móvel completa contra a API real em Android (emulador, CI) e iOS (simulador, CI autorizado); Keychain/Keystore real; push nativo com payload neutro; RQ-18b; RQ-13b (VoiceOver e TalkBack à mão).
- [ ] Computador (G-DESK): teste de fumaça autenticado no CI, `SEGURANCA_DESKTOP.md` e os três testes negativos, notificações com payload neutro.
- [ ] README de cada app, `.env.example` sem valores, ADRs das decisões, guia visual e `docs/frontend/PROGRESSO.md` atualizados.
- [ ] Zero achado crítico ou alto aberto nas revisões internas e nas externas do GOAL master §8 (mais Antigravity); pentest leve, homologação independente e assinatura do dono no G-WEB-3.
- [ ] Relatório (§13) no PR de cada branch de fase (`fase/web`, `fase/mobile`, `fase/desktop` e, na trilha do escritório, `fase/escritorio`) para a `main`.

## 13. Relatório final

No PR para a `main`: o que mudou por app; comandos executados e resultados reais; métricas (Lighthouse, axe, RQ-18); revisões feitas e achados corrigidos; o que cada persona ganhou e o que ainda falta para ela; riscos e pendências (incluindo os da §11.1); confirmação de que nenhum arquivo proibido foi alterado.
