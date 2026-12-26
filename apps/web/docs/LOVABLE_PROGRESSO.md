# DZ23 Jurídico AI — Progresso Lovable (GOAL V2.0)

Atualizado em: 2026-12-18 (sessão de continuidade — Bloco 13)
Base: Plano Mestre Consolidado 2.0. Decisões E1–E9 e G-A1–G-A5 não são reabertas sem decisão do dono.

## Decisões fixadas

- **E1** — Backend FastAPI/Python, monólito modular + workers Python. PostgreSQL com pgvector/FTS, S3/MinIO e fila PostgreSQL `SKIP LOCKED` primeiro; Redis só após necessidade medida. Supabase Auth preservado quando compatível com OIDC/PKCE e backend autorizado; sem segunda identidade sem decisão arquitetural.
- **E3** — Piloto web responsivo primeiro. Tauri e Expo ficam para F6.
- **E4** — Piloto em escritório de consumo/JEC com pelo menos 200 casos/mês. Sem promessa de cobertura trabalhista no piloto.
- **G-A1** — Push/PR apenas em `fatia/*` e `fase/*`; sem merge na main pelo agente.
- **G-A2** — Repositório público sem segredos nem dados pessoais.
- **G-A3** — Ralph Loop no fluxo quando disponível e autorizado.
- **G-A5** — Custo registrado por fatia e fase; alerta acima de 3x a estimativa. Sem publicação em produção.

## Regra de evidência

Nenhum resultado de teste é declarado: build, lint, checagem de TypeScript e testes **não foram executados** em nenhuma fatia até aqui. As fatias descritas abaixo estão aplicadas no código e ainda não validadas em execução. Nenhum item da matriz de aceite está marcado como PASS.

Ausência de teste é `não executado`, nunca `aprovado`.

## Estado por bloco

| Bloco | Descrição | Estado | Observação |
| --- | --- | --- | --- |
| 0 | Auditoria e continuidade | **EM ANDAMENTO** | Mapa, progresso, aceite e pendências de backend existem; build/lint/TS não executados; RLS por tabela e segredos não auditados |
| 1 | Central Jurídica (menu, personas, dashboard) | **PARCIAL** | Menu e `use-auth.ts` reescritos; faltam itens de menu e o painel com dados autorizados |
| 2 | Ficha e visualizador de autos | **PARCIAL** | Lista com filtros, ficha em tela dividida e `AutosViewer.tsx` criados; sem backend de páginas, versões e offsets |
| 3 | Upload e inventário | **PARCIAL** | `multipart-upload.ts` e `DocumentUploadDialog.tsx` com progresso, pausa e retomada; inventário, cotas e ZIP não implementados |
| 4 | Grafo, provas e pesquisa | **PARCIAL** | `EvidenceMatrixTab.tsx` criado com matriz, estados do validador e portão de exportação; sem backend de matriz, validador e pesquisa, e sem ficha/cronologia por peça e fase |
| 5 | Sala de debate multi-IA | **PARCIAL** | `DebateRoomTab.tsx` criado e aba ligada na ficha; sem backend de debate |
| 6 | Minuta e decisão humana | **PARCIAL** | `LegalDraftsPage.tsx` e tipos reescritos com estados, fila de aprovação, comparação de versões, invalidação por edição e manifesto; sem serviço de minuta |
| 7 | Configurações e custos | **PARCIAL** | Abas Provedores, Política de dados, Cotas, Auditoria e MCP em estado honesto; painel de custos separa medido de estimado; sem gateway, pseudonimização e conciliação |
| 8 | Auditoria e privacidade | **PARCIAL** | `AuditPage.tsx` e rota `/auditoria` criados, somente leitura; sem trilha append-only no backend |
| 9 | Central MCP | **PARCIAL** | `McpCentralPage.tsx` e rota `/configuracoes/mcp` criados; sem servidor MCP |
| 10 | Responsividade e acessibilidade | **PARCIAL** | Pular para o conteúdo, aviso de offline, resumo no celular, aba Debate na ficha e estados anunciados; fila de aprovação, trilha de deliberação e telas de administração ficaram de fora |
| 11 | Contratos e backend | **PARCIAL** | `src/contracts/index.ts` com contratos versionados e registro de operações sem backend; nada verificado contra a API real |
| 12 | Testes e portões | **PARCIAL** | `docs/PLANO_TESTES_PORTOES.md` e `docs/MATRIZ_ACEITE_RQ.csv` criados; nenhum teste escrito ou executado |
| 13 | Continuidade | **EM ANDAMENTO** | Esta sessão: leitura dos documentos e correção do estado registrado |

## Bloco 0 — o que foi feito

1. Mapeadas as rotas de `src/routes` (operação, análise, produção, administração, portal do cliente, públicas).
2. Mapeados os módulos de `src/modules`, os hooks, os serviços e as Edge Functions.
3. Identificadas as simulações de UI que precisam virar estado real do servidor (Google Workspace, OAuth, status de conexão, preços estáticos na landing).
4. Criados `docs/FRONTEND_MAPA.md`, `docs/LOVABLE_PROGRESSO.md`, `docs/FRONTEND_ACEITE.csv` e `docs/BACKEND_PENDENCIAS.md`.

## Bloco 0 — o que falta

- Executar build, lint e checagem de TypeScript no Editor e registrar a saída real.
- Conferir RLS por tabela, isolamento por empresa e presença de `service_role` em qualquer chamada do cliente.
- Confirmar que nenhum `.env` ou segredo está versionado e se há necessidade de rotação.
- Ler `package.json`, `src/components/auth/PermissionGate.tsx`, `src/hooks/use-feature-flags.ts` e as migrações na íntegra para fechar a auditoria de permissões.

## Bloco 1 — fatia aplicada

- `src/components/layout/SidebarLayout.tsx`: menu em Operação / Análise / Produção / Administração; módulos legados (CRM, contratos, assinaturas, financeiro, imobiliário, marketplace, WhatsApp, workflow, BI, OCR) preservados e fora do menu principal atrás da flag `modulos_legados`; portal do cliente isolado; rótulos acessíveis e foco visível.
- `src/hooks/use-auth.ts`: perfil ausente, erro ou timeout não concedem acesso; cache limpo em logout e em troca de empresa.

### Bloco 1 — o que falta

- Itens de menu sem rota e sem backend: Sala de debate, Aprovações, Integrações/MCP (a tela de Auditoria já existe em `/auditoria`, falta o item de menu).
- `/dashboard` com dados autorizados de casos, pendências, aprovações, custo e processamento, e estado vazio sem números inventados.
- Mapeamento das personas (advogado, revisor, analista, admin_empresa, auditor, leitor_cliente) para papéis concretos do banco.
- Negativa de acesso a processo sigiloso sem vínculo para administrador sem papel de advogado (depende de RLS, não só de UI).

## Bloco 2 — fatia aplicada

- `src/modules/legal-process/pages/ProcessesListPage.tsx`: filtros por prazo, responsável, tribunal, assunto e status.
- `src/modules/legal-process/pages/ProcessDetailsPage.tsx`: tela dividida com autos à esquerda e ficha/abas à direita, sincronizada por URL sem conteúdo sigiloso; resumo para celular e aba Debate.
- `src/modules/legal-process/components/AutosViewer.tsx`: miniaturas, página sob demanda, zoom, destaque por offsets, aviso de baixa confiança de OCR e referências com versão, página e offsets.

### Bloco 2 — o que falta

- Backend de páginas, versões, offsets e confiança de OCR: hoje o visualizador abre em estado vazio.
- Abas Provas, Pesquisa e Minutas com conteúdo real; busca textual nos autos.
- Medição do RQ-18 (10.000 páginas no computador; fila de aprovação e página citada no celular) em dispositivo e rede declarados.

## Bloco 3 — fatia aplicada

- `src/modules/documents/services/multipart-upload.ts`: envio por partes com progresso real, pausa, retomada a partir da última parte confirmada, cancelamento e nova tentativa após queda de rede.
- `src/modules/documents/components/DocumentUploadDialog.tsx`: usa esse envio, valida os formatos do piloto e marca o limite de 2 GB como provisório e não validado.

### Bloco 3 — o que falta

- Validação de ZIP pelo servidor (tamanho descompactado, cota restante, entradas, profundidade, suspeita de compressão, caminhos inválidos e links simbólicos).
- Cotas de armazenamento, páginas/mês, concorrência e IA/mês com alerta de 80%, e confirmação do admin acima da cota.
- Inventário por arquivo e por página, e o aviso "Autos incompletos: X de Y páginas processadas" em ficha, busca e minuta.
- Bloqueio de fechamento do Grafo, debate, minuta final, aprovação e exportação enquanto houver pendentes.
- Aceite de inventário com falhas pelo advogado, com lista, justificativa, MFA novo, manifesto e ressalva na minuta.
- Deduplicação por empresa com HMAC, reenvio idempotente sem nova cobrança e envio em segundo plano.

## Bloco 4 — fatia aplicada

- `src/modules/legal-process/components/EvidenceMatrixTab.tsx`: matriz alegação × prova com estados documentado, alegado, inferido, contraditório e ausente; justificativa, fonte, página e versão; estados do validador com efeito de exportação; validação RQ-05; pesquisa com filtros de tribunal, data, vigência e fonte; indisponibilidade honesta sem dados simulados.

### Bloco 4 — o que falta

- Backend de matriz, validador e pesquisa.
- Ficha e cronologia construídas por peça, fase e processo.
- Revisão humana de pertinência semântica (RQ-05b) e sign-off jurídico G8.

## Bloco 5 — fatia aplicada

- `src/modules/legal-process/components/DebateRoomTab.tsx`: papéis Defesa, Crítico, Avaliador e Auditor (sem papel Juiz); provedores distintos obrigatórios; tetos de rodadas, tokens e R$; modelo solicitado × retornado com sinalização de divergência; intervenção humana com identidade e versão; pausa, retomar e cancelar com chave de idempotência; nenhuma execução simulada.

### Bloco 5 — o que falta

- Backend de debate: jobs, gateway de IA, reconciliação de chamadas cobradas e custo real medido.
- Estudo confirmatório e custo dentro do teto para promover o debate a padrão.

## Bloco 6 — fatia aplicada

- `src/modules/legal-documents/pages/LegalDraftsPage.tsx` e `src/modules/legal-documents/types/index.ts`: estados rascunho, em revisão, devolvido, aprovado e exportado; fila de aprovação do revisor; comparação de versões; edição que invalida a aprovação anterior; portão de exportação; manifesto da versão. Nenhuma aprovação, exportação ou liberação é concedida pela interface: as ações dependem do serviço de minuta, que não existe.

### Bloco 6 — o que falta

- Editor dedicado de minuta.
- Referências clicáveis com versão, página e offsets; alertas de fontes e inventário.
- Conferência de OAB pelo admin, delegação formal e MFA com janela configurável.
- Serviço de minuta: decisão humana, hash canônico, alçada, trilha e exportação DOCX pelo serviço autorizado.

## Bloco 7 — fatia aplicada

- Configurações: abas Provedores, Política de dados, Cotas, Auditoria e MCP, sem guardar nem exibir segredos.
- Painel de custos: separa custo medido de estimado, remove números fixos apresentados como medidos e mostra os recortes por caso, usuário e empresa, faixas de páginas e conciliação RQ-12 como não medidos.

### Bloco 7 — o que falta

- Gateway por APIs oficiais com teste real e status vindo do servidor.
- Pseudonimização no gateway, mapa cifrado separado e política de caso sigiloso.
- Medição do RQ-24 e conciliação mensal real.

## Bloco 8 — fatia aplicada

- `src/modules/audit/pages/AuditPage.tsx` e rota `/auditoria`: trilha filtrável somente leitura, evidência de integridade, exportação autorizada, solicitações de titulares com eliminação bloqueada sob retenção ou legal hold, registro de privacidade e painel de separação de chaves e isolamento. Sem controle de edição de evento.

### Bloco 8 — o que falta

- Item de menu apontando para a tela.
- Abertura de solicitação pelo próprio titular e suporte temporário com consentimento.
- Backend: trilha append-only assinada, cópia WORM, âncora externa e testes de integridade e retenção.

## Bloco 9 — fatia aplicada

- `src/modules/mcp/pages/McpCentralPage.tsx` e rota `/configuracoes/mcp`: estado do servidor, conexões com cliente, escopos, expiração e revogação, catálogo de ferramentas de leitura e de escrita controlada, instruções para Claude Code/Desktop e Codex e histórico. Sem URL, conexão ou status "conectado" sem resposta real; sem tokens em texto aberto; sem ferramenta de aprovação.

### Bloco 9 — o que falta

- Servidor MCP (Python ou adaptador FastAPI, stdio e Streamable HTTP).
- OAuth com validação de emissor, audiência, validade e escopos; empresa derivada da identidade com rejeição de tenant por payload.
- Schemas, limites, idempotência e logs com hashes de entrada e saída.
- Revogação real de conexões e acompanhamento de debate iniciado por MCP pelo ID.

## Bloco 10 — fatia aplicada

- `src/routes/index.tsx`: link de pular para o conteúdo principal.
- `src/hooks/use-online-status.ts` e `src/components/feedback/OfflineBanner.tsx`: aviso de offline que bloqueia aprovação.
- Ficha do processo com resumo no celular, aba Debate e estados de carregando, vazio e erro anunciados ao leitor de tela.
- Marcações de acessibilidade na sala de debate e na lista de processos.

### Bloco 10 — o que falta

- Fila de aprovação, trilha de deliberação e telas de Configurações, MCP e Auditoria com os mesmos estados e marcações.
- Teste automático e manual com teclado e leitor de tela (RQ-13).
- Estados RQ-14 completos: sem permissão e autos incompletos em todas as telas do piloto.

## Bloco 11 — fatia aplicada

- `src/contracts/index.ts`: contratos TypeScript/Zod versionados de caso, inventário, trecho, prova, citação, debate, decisão_humana, manifesto, custos e MCP; contrato de job com ID, estados, lease, retry, cancelamento e reconciliação; registro de operações sem backend com contrato esperado, política, erro, dependência e teste; política de ambiente E6-A/E6-B.

### Bloco 11 — o que falta

- Mapear a API FastAPI e os serviços reais disponíveis; hoje nenhuma operação está marcada como existente.
- Documentar as migrações necessárias para manter autenticação e RLS compatíveis com E1.

## Bloco 12 — fatia aplicada

- `docs/PLANO_TESTES_PORTOES.md`: plano de testes, RQ-16/17/19/20/24, metas [H], portões G1–G9 e G-A1/A2/A3/A5, avaliação §13 e pendências de backend — tudo marcado como não executado.
- `docs/MATRIZ_ACEITE_RQ.csv`: matriz com ID RQ, persona, origem v2.0, teste, evidência, estado e bloqueio.

### Bloco 12 — o que falta

- Escrever e executar os testes de navegação, autorização, visualizador, inventário, MFA, citações, edição após aprovação, MCP e falhas de API.
- Testes de isolamento real no backend (RLS, objetos, busca, cache, filas, deduplicação).
- RQ-16, RQ-17, RQ-19, RQ-20 e RQ-24 em ambiente autorizado, com hardware e workers declarados.
- CI com SAST/SCA, segredos, licenças e SBOM.
- Pentest, restauração e RIPD (G9); sign-off jurídico (G8); advogado revisor (G7).

## Divergências registradas

- O frontend atual depende de Supabase + Edge Functions Deno, enquanto E1 define FastAPI/Python como motor. A transição precisa ser decidida por operação; o GOAL proíbe criar backend paralelo em Edge Functions para substituir o motor Python.
- O menu ainda expõe módulos fora do escopo do piloto quando a flag `modulos_legados` está ligada; eles permanecem preservados e fora do menu principal por padrão.
- Os preços da landing são valores estáticos em `src/routes/index.tsx`, não vindos do servidor.

## Bloco 13 — sessão de continuidade (2026-12-18)

### Lido nesta sessão

- `docs/LOVABLE_PROGRESSO.md`, `docs/FRONTEND_MAPA.md`, `docs/BACKEND_PENDENCIAS.md` e `docs/MATRIZ_ACEITE_RQ.csv`.

### Não lido nesta sessão

- `docs/FRONTEND_ACEITE.csv` — não veio no contexto; não foi lido nem atualizado. Precisa ser conferido na próxima fatia para alinhar com `docs/MATRIZ_ACEITE_RQ.csv`.
- Plano Mestre Consolidado 2.0 — não está no repositório; as decisões E1–E9 e G-A1–G-A5 usadas aqui vêm do registro anterior deste arquivo.

### Último bloco com fatia aplicada

Bloco 12 (planejamento de testes e portões). Nenhum bloco foi **validado**: não há execução de build, lint, TypeScript ou teste em nenhuma fatia.

### Primeiro pendente

Bloco 1 — painel com dados autorizados e estado vazio honesto, e itens de menu faltantes. Não foi trabalhado nesta sessão porque os arquivos dessas telas não foram lidos.

### Testes reexecutados

Nenhum. Não há acesso ao terminal nesta sessão, então nenhum teste afetado foi reexecutado e nenhuma evidência nova foi registrada.

### Decisões que cabem ao dono

- Escopo do piloto e ordem dos blocos seguintes.
- Transição Supabase/Edge Functions → FastAPI por operação.
- Riscos residuais: ausência de validação em execução, G7/G8/G9 não atendidos e limites de volume ainda não medidos.

## Próxima fatia sugerida

1. Executar build, lint e TypeScript e registrar a saída real (fecha o Bloco 0).
2. Ler `docs/FRONTEND_ACEITE.csv` e alinhar com `docs/MATRIZ_ACEITE_RQ.csv`.
3. Bloco 1: `/dashboard` com dados autorizados, estado vazio honesto e itens de menu para Debate, Aprovações, Auditoria e MCP.
4. Bloco 3: inventário por arquivo e por página e o aviso de autos incompletos.
