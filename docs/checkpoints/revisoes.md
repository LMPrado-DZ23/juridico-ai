## PC-01 — revisão da integração

- Revisão interna independente inicial: dois achados altos no tratamento de erros e dois médios em busca e contexto de prazos. Correções implementadas.
- Reavaliações independentes encontraram falha no acionamento da busca, recuperação incompleta de tentativa e ressalva no foco após navegação. Ajustes aplicados. Última inspeção não identificou achado alto concreto.
- Acessibilidade e comportamento dinâmico continuam sem homologação. Qwen e Antigravity ainda sem parecer completo. Os testes locais de passkeys passaram, mas os comandos web falharam por instalação incompleta de dependências.

# Resumo das revisões por lote

Pareceres completos em `.revisoes/<lote>/` (fora do git) e, para o Qwen, no vault (`60-auditorias/`). Regras em GOAL §8.

| Data          | Lote                                                     | Codex                     | Qwen                                         | Gemini                                                                                  | DeepSeek                 | Resultado                       |
| ------------- | -------------------------------------------------------- | ------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------ | ------------------------------- |
| 17/12/2026    | Debate do plano, rodadas 1–3                             | 7,2 → 8,4 → 9,2 aprova    | —                                            | 7,8 → 9,5 → 9,8 aprova                                                                  | 7,0 → 8,2 → 9,2 aprova   | Consenso na v1.5                |
| 17–18/12/2026 | GOAL, subagentes, hook e `scripts/revisao` (rodadas 1–8) | aprova nas rodadas finais | aprova na rodada 3; depois falha de provedor | mantém objeção sobre origem das decisões do dono (resolvida pela ratificação via merge) | aprova nas rodadas 5 e 8 | Sem crítico/alto técnico aberto |
| 18/12/2026    | Plano mestre único (3 rodadas finais)                    | aprova                    | incompleto (diff acima do limite)            | sem créditos (HTTP 402)                                                                 | aprova                   | Aprovado por Codex e DeepSeek   |

## Revisões do trilho frontend

### FE-14-08 E2E de exportação CSV — 2026-12-23

- Revisão independente pelo subagente MCP: `NOT_VERIFIED`. A ferramenta recusou executar Git porque a configuração do repositório inclui `core.hooksPath`; nenhum contorno foi tentado.
- Auto-revisão Codex: o teste usa identidade sintética tenant A, espera conteúdo autorizado, captura download real, valida nome/estrutura do CSV e ausência do caso B. Chromium, Firefox e WebKit autenticados passaram em CI.
- Pendente: revisor independente exigido pelo GOAL; observação adicional, a busca no código não encontrou exportação CSV em CRM e Financeiro.

| Data       | Lote                            | Revisor                                   | Achados                                                                                                                                                               | Tratamento                                                                                                                                          | Estado                                                |
| ---------- | ------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 18/12/2026 | FE-10 fila, decisão e manifesto | subagente interno adversarial, sem edição | exportação fail-open, schemas permissivos, ausência de idempotência, campos MFA/hash editáveis, fila não acionável, erros colapsados e ausência de editor/referências | fail-closed, schemas estritos, Idempotency-Key, evidência server-side, abertura da versão exata, estados distintos e editor/referências do servidor | PARCIAL; aprovação/devolução e backend real pendentes |

| 18/12/2026 | F2-01 / FE-04 inventário e matriz do piloto | Volta the 2nd: implementação isolada do inventário; Ampere the 2nd: auditoria de contratos; revisão Codex dos estados | filtro `prazo` da UI não existia no contrato GET; upload não poderia ser tratado como concluído; estados offline/incompleto faltavam em parte das telas | filtro removido; inventário read-only alinhado; matriz registra `not_proven` explicitamente; local e CI retestados verdes | PARCIAL; upload multipart, E2E autenticado por tela e homologação visual/assistiva pendentes |
| 18/12/2026 | F2-02 UX da Central Documental | Gauss the 2nd: contrato multipart; Lagrange the 2nd: UX/segurança; Codex: implementação restrita | integração multipart ainda não apta; seletor não operável por teclado; claim `Criptografado` sem contrato; labels e PDF-A inconsistentes | seletor, labels, aria, PDF-A e linguagem corrigidos; upload permanece fail-closed; 9 testes focados PASS | PARCIAL; storage/CORS/metadados/tenant/retry/cancelamento/E2E permanecem pendentes |
| 19/12/2026 | F2-02 contrato multipart e transporte | Galileo: backend; Archimedes: cliente binário; Halley: QA; Helmholtz: segurança; Codex: integração | contrato inicial não informava storage/parte, replay não comparava payload, faltavam resume/cancel/CORS; S3/hash/metadados/E2E seguem não verificados | migration 014, protocolo versionado, CORS, replay 409, GET/DELETE, estados fail-closed, cliente binário/presigned, AbortController, retry e schemas; UI continua bloqueada | PARCIAL; integração PostgreSQL 12 skipped por ambiente; S3 real, hash server-side S3, metadata, object lock, conteúdo e E2E A/B pendentes |
| 18/12/2026 | Site público SEO/UX/CRO | subagente interno especializado, sem edição | OG/logo ausentes, CTAs desalinhados, superfícies internas indexáveis, skip link fora da ordem, analytics/canal real não verificados | OG SVG, favicon, noindex/robots, CTAs de piloto, skip link estrutural e E2E/axe isolados | PARCIAL; Lighthouse, analytics consentido, teclado/leitor e canal real pendentes |
| 18/12/2026 | Mobile e desktop | subagente interno de plataforma, sem edição | mobile é scaffold sem jornada real; desktop falha por ícone ausente e caminho de build divergente | registrado sem simular PASS; permanece como frente seguinte | NÃO VERIFICADO/BLOQUEADO_POR_BACKEND conforme item |
| 18/12/2026 | FE-11 auditoria e privacidade | Codex, auto-revisão separada + testes de contrato | chamadas cruas, casts de JSON e exportação sem idempotência | cliente comum, schemas Zod, estados honestos e Idempotency-Key | LOCAL_VERIFIED; revisão independente, backend e isolamento pendentes |
| 18/12/2026 | FE-12 painel administrativo | Codex, auto-revisão estrutural | Supabase direto, company_id no navegador, mutações locais e hooks após retorno condicional | removido acesso legado; ações indisponíveis; estado global honesto; hooks corrigidos | LOCAL_VERIFIED parcial; contratos FastAPI e autorização pendentes |
| 18/12/2026 | FE-15–17 mobile fundação | subagente interno mobile + Codex | sessão sem validação/expiração; `unknown` tratado como offline; jornada ausente | validação segura da sessão, limpeza de conteúdo inválido e estado de conectividade explícito | LOCAL_VERIFIED parcial; jornada/API/build/E2E nativo pendentes |
| 18/12/2026 | FE-18–19 desktop Tauri | subagente interno desktop + Codex | ícone ausente; frontendDist inexistente/incompatível; validador textual gera PASS parcial | favicon local reutilizado como `icon.ico`; Vite desktop gera `apps/desktop/dist`; shell pública renderizada em navegador; Rust e scaffold validados | PARTIAL 85%; CLI/WebView nativo, assinatura e backend pendentes |
| 18/12/2026 | FE-18–19 estratégia de bundle | Codex, experimento isolado | client chunk do SSR não inicializa a aplicação sem documento/estado SSR | probe reproduzido com HTTP 200 e dois erros de runtime; protótipo removido e bloqueio documentado | NÃO VERIFICADO; requer build desktop dedicado |
| 18/12/2026 | FE-18–19 otimização de bundle | Codex | entrypoint inicial acima de 1 MB e divisão agressiva gerou ciclos | vendors e módulos consolidados em chunks; runtime browser sem erros; maior chunk ~1,34 MB permanece como risco de performance | PARTIAL; otimização por rota pendente |
| 18/12/2026 | FE-18–19 SPA mode | Codex, experimento com configuração oficial | prerender experimental falha no handler com `matchedRoutes` indefinido | configuração descartada; build web normal preservado e erro registrado para investigação de compatibilidade TanStack/Lovable | NÃO VERIFICADO |
| 18/12/2026 | FE-14 cadastro e SEO | Codex, revisão estrutural | cadastro herdado gravava company_id/role_id do convite no navegador; auth/register sem noindex | vínculo client-side removido; convite fica pendente; noindex adicionado e lint/typecheck aprovados | LOCAL_VERIFIED parcial; fluxo server-side de convite pendente |
| 18/12/2026 | Contratos web/mobile | Codex, revisão estrutural + validação de workspace | validações de sessão poderiam divergir entre plataformas; pacote compartilhado ainda não confrontado com FastAPI | `@dz23/contracts` centraliza schemas Zod; mobile usa `StoredSessionSchema` em runtime; web reexporta contratos de fila/decisão | LOCAL_VERIFIED; contrato server-side e compatibilidade de release pendentes |

## Revisões da fundação backend

| Data       | Lote                               | Revisor                                                 | Achados                                                                                                                                                                                                          | Tratamento                                                                                                                                                                                                                                          | Estado                                                                                                                                              |
| ---------- | ---------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 18/12/2026 | F1-01 fundação FastAPI/MCP/RLS     | três subagentes independentes, somente leitura          | backend inexistente no baseline; claim de tenant sem membership não prova isolamento; input MCP permissivo pode aceitar aliases aninhados; CI não cobre Python/PostgreSQL                                        | escopo reduzido e declarado parcial; JWT, problem+json, registry server-driven e PostgreSQL/RLS sintético adicionados; limitações registradas em ADR-001                                                                                            | PARTIAL; OIDC/JWKS, membership, API→DB, CI e MCP real pendentes                                                                                     |
| 18/12/2026 | F1-02 membership, casos e RLS HTTP | três subagentes independentes, somente leitura          | origem do tenant transitória; MCP sem membership; migration/endpoints ausentes no snapshot inicial; divergência `company_id/processes` vs `tenant_id/f102_cases`; typecheck adicional não verificável no Windows | migration versionada, membership server-side, FK composta, handlers problem+json, endpoints HTTP, testes A/B reais e registry MCP condicionado a membership adicionados; typecheck extra não foi colocado no CI sem ferramenta funcional            | PARTIAL / LOCAL_VERIFIED; migração do legado, OIDC/JWKS, MFA, escrita MCP e integração frontend ainda pendentes                                     |
| 18/12/2026 | F1-03 validação OIDC/JWKS          | três subagentes internos independentes, somente leitura | modo HMAC implícito, cache JWKS recriado, HTTP aceito, testes mockavam `jwt.decode`, `jwt_secret` obrigatório em OIDC e frontend ainda sem bearer automático                                                     | modo explícito sem default, segredo condicional, HTTPS obrigatório, cliente JWKS cacheado, I/O fora do event loop, testes RSA/HTTP negativos reais; transporte frontend e mutações legadas permanecem fora desta fatia e registrados como pendência | PARTIAL / LOCAL_VERIFIED; sem crítico/alto conhecido no escopo local, mas IdP real, PKCE, MFA, integração frontend e revogação permanecem pendentes |

| 18/12/2026 | F1-04 transporte autenticado e mutações de casos | três subagentes internos independentes, somente leitura | revisão solicitada para bearer/session, SQL tenant-scoped, cobertura de mutações e compatibilidade TypeScript | trigger PostgreSQL incompatível com TRUNCATE foi corrigido; schema duplicado e nullability TypeScript corrigidos; limitações de IdP real, relações legadas e filtro prazo permanecem documentadas | LOCAL_VERIFIED parcial; sem crítico/alto conhecido no escopo após reteste; CI remoto PASS nos runs `50362434404` e `50362434418` |
| 18/12/2026 | F1-05 MCP operacional tenant-scoped para casos | três subagentes internos independentes, somente leitura | catálogo anunciava capacidades sem executor; overview frontend apontava endpoint inexistente; faltavam idempotência e auditoria de operação | registry limitado a duas ferramentas reais; endpoint `/api/v1/mcp/overview` e `/executar`; migration 003 com RLS, hashes, lock e append-only; testes PostgreSQL adicionados; replay concorrente retestado em `961680c` | PARTIAL / LOCAL_VERIFIED; sem crítico/alto conhecido no escopo implementado; outbox, MFA/aprovação e falhas pós-efeito permanecem pendentes; CI remoto verde em `50367607637` e `50367607653` |
| 18/12/2026 | F1-06 console frontend MCP operacional | três subagentes internos independentes, somente leitura | cobertura inicial mockava a fronteira HTTP; retry podia reenviar snapshot antigo; URL remota aceitava HTTP; descriptor era validado só pelo nome | serviço dedicado, teste de `apiRequest` real com schema MCP, replay sequencial, snapshot limpo após edição, HTTPS obrigatório, descriptor com relação nome/tipo/escopo, `settings.view` na rota e teste de componente | PARTIAL / LOCAL_VERIFIED; sem crítico/alto conhecido após correções; CI verde nos runs `50374133731` (frontend) e `50374123579` (backend); E2E autenticado, matriz completa de estados no DOM e homologação visual continuam pendentes |
| 18/12/2026 | F1-07 E2E autenticado MCP com PostgreSQL A/B | auto-revisão local + validação remota dos gates de push e pull request | falha de CORS no primeiro ensaio; timestamp `+00:00` incompatível com Zod; descriptor `tenant_scoped` incompatível com contrato camelCase; locator E2E ambíguo; lint Prettier no primeiro push | allowlist CORS fail-closed; timestamp UTC `Z`; descriptor `tenantScoped`; harness dedicado; teste 2/2 local e job autenticado remoto PASS nos runs `50381494048` e `50381503603`; correção de formatação no commit `5302667` | PARTIAL / LOCAL_VERIFIED; 5/5 requisitos do bloco; permanecem pendentes rota de produto/OIDC real, matriz completa de estados DOM, MFA e homologação visual independente |
| 18/12/2026 | F1-08 estados do console MCP | auto-revisão local; revisão externa não executada por ausência de alvo local no MCP | componente distinguia apenas sucesso/erro genérico; faltavam títulos específicos para HTTP/offline, recuperação explícita e guarda contra chamadas concorrentes | `errorTitle` cobre 8 classes; `operationInFlight` impede duplo envio; vazio/sem permissão tem status semântico; matriz React Testing Library 14/14, typecheck, lint, Prettier e build PASS | PARTIAL / LOCAL_VERIFIED; 6/6 requisitos do bloco; revisão externa e E2E autenticado da rota de produto continuam pendentes |
| 18/12/2026 | F1-09 proteção da rota de produto MCP | auto-revisão local; revisão externa não executada por ausência de alvo local no MCP | `PermissionGate` retornava `null` durante loading, deixando a rota em branco; proteção da rota precisava de evidência de loading/deny/allow | `loadingFallback` acessível; `settings.view` permanece obrigatório; deny-by-default coberto em 3 testes; suíte completa 13 arquivos/70 testes, typecheck e build PASS | PARTIAL / LOCAL_VERIFIED; 4/4 requisitos do bloco; OIDC/PKCE/Supabase/MFA reais permanecem pendentes |
| 18/12/2026 | FE-31 autenticação sem vazamento no login | auto-revisão local; revisão externa não executada | tela registrava e-mail, mensagem interna, usuário e prefixo de access token; atraso artificial de navegação; ausência de alerta persistente no DOM | logs removidos; navegação imediata após retorno do provedor; falha genérica em `role=alert`; Prettier, ESLint focalizado, typecheck, 70 testes e build PASS | LOCAL_VERIFIED no escopo da tela; OIDC/PKCE/MFA e E2E real permanecem pendentes |
| 18/12/2026 | Auditoria mobile FE-15–17 | agente interno somente leitura | API sem transporte real; `401` não aciona expiração; validade de MFA não é mantida; sem E2E nativo, build/lint de plataforma ou anúncios VoiceOver/TalkBack | não editado por dependência de FastAPI/IdP e ambiente nativo; achados MOB-01 a MOB-09 registrados no relatório da sessão | BLOQUEADO_POR_BACKEND / NOT_VERIFIED; não aprovar MOBILE_FRONTEND_VERIFICADO |
| 18/12/2026 | Auditoria desktop FE-18–19 | agente interno somente leitura | CSP permite `https:` genérico e `style-src unsafe-inline`; sessão web usa localStorage/global; CLI Tauri ausente; sem lint/typecheck e smoke funcional | não editado; requer lista de origens autorizadas, decisão de armazenamento seguro e toolchain Windows | PARTIAL / NOT_VERIFIED; achados D-01 a D-08 permanecem abertos |
| 18/12/2026 | FE-14-02 limpeza de superfícies herdadas | auto-revisão local; revisão externa não executada | login legado sem consumidores; botão da Sofia usava `setTimeout` e injetava cláusula fictícia | página duplicada removida; botão/simulação removidos; aviso de indisponibilidade do backend; teste estrutural 2/2, suíte 72/72, typecheck e build PASS | LOCAL_VERIFIED no escopo; demais integrações Supabase legadas e backend Sofia permanecem pendentes |
| 18/12/2026 | FE-14-03 remoção de métricas executivas demonstrativas | auto-revisão local; revisão externa não executada | `ExecutiveDashboard` apresentava números fixos de receita, risco, uso e economia | métricas removidas; aviso de indisponibilidade tenant-scoped; teste estrutural 1/1, suíte 73/73, typecheck, lint focalizado, Prettier e build PASS | LOCAL_VERIFIED no escopo; contrato backend, dados reais, E2E autenticado e homologação visual permanecem pendentes; lint global tem falha preexistente |
| 18/12/2026 | FE-14-04 remoção de telemetria de negócio demonstrativa | auto-revisão local; revisão externa não executada | `BusinessTelemetryDashboard` apresentava funil, MRR, CAC, LTV, churn, retenção e selo de telemetria ao vivo fixos | superfícies simuladas removidas; indisponibilidade explícita; teste estrutural 1/1, suíte 74/74, typecheck, lint focalizado, Prettier e build PASS | LOCAL_VERIFIED no escopo; contrato backend, dados reais, E2E, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-05 Centro de Comando sem fallback silencioso | auto-revisão local; revisão externa não executada | hook convertia timeout/falha em zeros; componente exibia insight e status operacionais fixos | fallback silencioso removido; estados de erro/indisponibilidade explícitos; teste estrutural 1/1, suíte 75/75, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; consulta Supabase legada, contrato FastAPI, autenticação, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-06 BI sem dados parciais ou fallback para zero | auto-revisão local; revisão externa não executada | BI chamava RPCs Supabase legados e convertia ausência em zeros, gráficos vazios e CSV parcial | página substituída por indisponibilidade explícita até contrato FastAPI; teste estrutural 1/1, suíte 76/76, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; contrato BI, autenticação, isolamento A/B, exportação e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-07 relatórios sem sucesso fictício | auto-revisão local; revisão externa não executada | Sofia/Beta declaravam telemetria online ou exibiam dados legados; exportação retornava `true` sem arquivo | dashboards substituídos por indisponibilidade; exportação agora falha explicitamente sem contrato/artefato; teste estrutural 1/1, suíte 77/77, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; contrato oficial, autenticação, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-08 exports CSV honestos | auto-revisão local; revisão externa não executada | CRM, Financeiro e Processos geravam CSV sem escaping e declaravam sucesso após dataset inválido ou consulta falha | helper compartilhado, bloqueios de loading/erro/vazio e mensagem limitada a download iniciado; teste 2/2, suíte 79/79, typecheck e build PASS | LOCAL_VERIFIED no escopo; exportação server-side, autenticação, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-09 Sofia Gestora sem superfície legada fictícia | auto-revisão local; revisão externa não executada | export legado mantinha score, receita, risco fixos e hooks Supabase/RPC órfãos | superfície Live removida; rota oficial mantém indisponibilidade explícita; teste 2/2, suíte 81/81, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; contrato FastAPI de IA, autenticação, execução verificável, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-10 análises Sofia sem confiança ou fontes fabricadas | auto-revisão local; revisão externa não executada | fallback aleatório de confiança, fonte jurídica genérica e conteúdo de erro poderiam virar análise persistida | conteúdo obrigatório, confiança nula honesta, fontes validadas e UI sem percentual nulo; teste 2/2, suíte 83/83, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; contrato FastAPI IA, fontes verificáveis, autenticação, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-11 chat Sofia sem confiança padrão ou alerta fictício | auto-revisão local; revisão externa não executada | chat usava `0.95` como confiança quando ausente e mostrava sugestão fixa de prazo crítico | conteúdo obrigatório, confiança opcional honesta, sugestão removida e agenda bloqueada sem contexto; teste 1/1, suíte 84/84, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; contrato FastAPI IA, autenticação, contexto processual, isolamento A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-14-12 central Enterprise sem contexto ou ações fictícias | auto-revisão local; revisão externa não executada | central exibia TJRJ/STJ/STF, 245 agentes, progresso 100%, monitoramento 24/7 e ações sem handlers verificáveis | superfície substituída por indisponibilidade explícita; teste estrutural 1/1, atualização FE-14-10, suíte 85/85, ESLint focalizado, Prettier, typecheck e build PASS | LOCAL_VERIFIED no escopo; contrato FastAPI de agentes/contexto, autorização, autenticação, isolamento A/B, MCP operacional e revisão visual permanecem pendentes |
| 18/12/2026 | FE-15-03 expiração de MFA no mobile | auto-revisão local; revisão externa não executada | `validUntil` era recebido pelo contrato, mas não governava a validade do evento nem o estado dos botões | expiração remove o evento em memória, invalida ações e exibe nova validação; 1 teste estrutural adicional, suíte mobile 8/8, typecheck e Prettier PASS | LOCAL_VERIFIED no escopo; MFA/FastAPI real, replay/concorrência, E2E nativo e revisão assistiva permanecem pendentes |
| 18/12/2026 | FE-15-04 semântica acessível da fila mobile | auditoria Linnaeus + correção Codex; revisão nativa não executada | auditoria A11Y-MOB-01 e A11Y-MOB-03: containers acessíveis podiam esconder controles e botões dependiam de `mfaEventId` para anunciar disponibilidade | removido agrupamento acessível, adicionada semântica de cabeçalho/live region e decisão baseada em `mfaIsValid`; typecheck e suíte 8/8 PASS | LOCAL_VERIFIED no escopo estático; VoiceOver/TalkBack, foco e revisão nativa permanecem pendentes |
| 18/12/2026 | FE-15-05 contraste dos estados desabilitados | auto-revisão local; revisão nativa não executada | auditoria A11Y-MOB-09 identificou texto branco sobre fundo desabilitado de baixo contraste | adicionadas variantes de texto legível para login e aprovação; suíte mobile 9/9 e typecheck PASS | LOCAL_VERIFIED no escopo estático; contraste real, modo escuro e alto contraste permanecem pendentes |
| 18/12/2026 | FE-16-01 ficha do caso sem consultas legadas | auditoria Bohr + correção Codex; revisão externa não executada | ficha e serviço consultavam Supabase diretamente para dados relacionados; tarefas/anotações exibiam vazio ou mutação sem contrato FastAPI | consultas removidas; estados indisponíveis explícitos; teste estrutural 2/2, suíte web 87/87, ESLint focalizado, typecheck e build PASS | LOCAL_VERIFIED no escopo; contratos FastAPI, autos/inventário, E2E tenant A/B e revisão visual permanecem pendentes |
| 18/12/2026 | FE-16-02 fronteiras legadas restantes de processos | auditorias Inventory/Pilot + implementação Kepler/Lagrange; revisão independente externa não executada | AutosViewer mantinha listas vazias e controles sem documento; sincronização e lookups ainda consultavam Supabase legado | visualizador fail-closed; processSyncService e lookups falham com indisponibilidade; 9 testes focados, typecheck, lint e Prettier PASS | LOCAL_VERIFIED no escopo; contratos reais, inventário/upload, E2E tenant A/B e revisão visual/assistiva permanecem pendentes |
| 18/12/2026 | FE-16-05 inventário sem completude fictícia | auditoria Kuhn + correção Codex; revisão independente externa não executada | resposta 0/0 poderia renderizar “Sem pendências no inventário” sem prova de processamento | evidência de inventário separada em helper; 2 novos casos e suíte focalizada 5/5, typecheck e lint PASS | LOCAL_VERIFIED no escopo; contrato FastAPI, ingestão, tenant A/B e E2E permanecem pendentes |
| 18/12/2026 | FE-17-02 Central Documental sem ações fictícias | auditoria Lorentz + correção Codex; revisão independente externa não executada | upload, filtros, exclusão e Data Room tinham controles sem operação real ou toast que sugeria ação | upload bloqueado com indisponibilidade explícita; ações sem contrato desabilitadas; teste 2/2, typecheck e lint PASS | LOCAL_VERIFIED no escopo; API documental/multipart/Data Room, confirmação e E2E A/B permanecem pendentes |
| 18/12/2026 | FE-17-03 Portal do Cliente sem escopo legado ou sucesso fictício | auditorias Hilbert, Harvey e Parfit; implementação Codex; revisão independente externa não executada | consultas Supabase diretas, associação por e-mail, client_id opcional no financeiro e estados vazios ambíguos | hook fail-closed, sete rotas com indisponibilidade acessível, teste 3/3, suíte 103/103, typecheck, lint focalizado, Prettier e build PASS | LOCAL_VERIFIED no escopo; API Portal, identidade/ACL server-side, guard de rota, E2E A/B e homologação visual pendentes |
| 18/12/2026 | F1-10 Portal backend tenant/client-scoped | Arendt, Kierkegaard, Mendel e Halley; correção Codex; revisão adversarial executada | primeira proposta protegia a rota nova, mas leitor_cliente ainda tinha casos:read, resumo tinha zeros fictícios, cache podia vazar e client_id era exposto | escopo geral removido do leitor_cliente/MCP; resumo minimizado; headers no-store; service worker e cache de sessão endurecidos; API unitária 15/15 e web 105/105 PASS | PARTIAL; PostgreSQL real foi SKIPPED localmente por ausência de URL; pendem entidade canônica, cardinalidade, publicação/revogação e contratos restantes |
| 18/12/2026 | F1-11 cliente canônico e publicação Portal | auditoria adversarial Descartes + auditoria de aceite Singer; implementação Carver/Noether; reteste do orquestrador; CI GitHub | migration 005, lifecycle canônico, políticas legadas tenant-safe e frontend conectado aos endpoints reais; API 15/15, integração PostgreSQL sintética 36/36, web 112/112, typecheck, Ruff, compileall, build e GitHub Actions do SHA c7a2756 PASS | PARTIAL; pendem rollback isolado reproduzido pelo orquestrador, OpenAPI formal de erros, paginação, homologação visual, migração Supabase remota e confirmação do dono sobre N:N/backfill |
| 18/12/2026 | F1-12 paginação e contrato de erros Portal | auditoria adversarial Maxwell + auditoria QA Anscombe; implementação backend Herschel; frontend Dirac em integração | limit/offset server-side, ordenação estável, erros OpenAPI problem+json, cache namespace por usuário/empresa e navegação acessível; Portal 18/18, API contrato 17/17, web focalizado 11/11, Ruff/typecheck/compileall, build e CI GitHub do SHA `17425b7` PASS nos runs `50424467757`, `50424477862`, `50424468128` e `50424477863` | PARTIAL; offset pode sofrer salto/repetição sob concorrência; endpoint administrativo de clientes ainda sem paginação; faltam EXPLAIN, E2E autenticado específico e homologação visual |
| 18/12/2026 | F1-13 hardening do Portal | auditoria adversarial Banach; auditoria visual Plato; implementação Newton/Pascal; correção Codex; revisão adversarial executada | rollback `up/down/up`, EXPLAIN PostgreSQL real, cache limpo no logout, paginação não regride durante loading, E2E autenticado 2/2 com Axe, contraste corrigido; integração API, web 117/117, typecheck, build, Prettier e GitHub Actions do SHA `7506963` PASS (Frontend `50428999748`/`50428994422`; Backend `50428999710`/`50428994460`) | PARTIAL; logout/reautenticação real, homologação visual da tabela nos três viewports, benchmark de piloto, backup/restore e Supabase remoto pendentes |
| 18/12/2026 | F1-14 backup/restore local e homologação visual Portal | Hypatia e Fermat em revisão independente; implementação Copernicus; correções Codex; auditoria operacional encontrou e correções trataram falhas de cleanup; reauditoria pós-correção não executada | dump/restore custom local preservou schema, RLS, policies e dados sintéticos; role não-superuser confirmou tenant A=1/B=0; E2E Portal 5/5 em três viewports com Axe, screenshots e monitores de runtime; integração 46/46, web 117/117, typecheck, build, Ruff, compileall, Prettier e GitHub Actions PASS | PARTIAL; backup/restore Supabase remoto, RPO/RTO, retenção/KMS/agendamento e OIDC real permanecem pendentes; revisão independente não substitui homologação remota |
| 19/12/2026 | F2-01 inventário tenant-scoped de arquivos e páginas | Codex: revisão adversarial local; correção da FK composta após falha de teste; revisão externa pós-correção pendente | migration 006 com RLS forçada e FK composta; endpoint FastAPI de inventário; contadores de completude separados; integração PostgreSQL 2/2, incluindo Tenant B inacessível para identidade A; Ruff/compileall PASS | LOCAL_VERIFIED na fatia; upload multipart, storage, hash servidor, workers OCR, quotas e revisão externa ainda pendentes |
| 19/12/2026 | F2-02 sessão multipart e adaptador local | Codex: auto-revisão adversarial; primeira execução encontrou privilégio UPDATE ausente e foi corrigida; revisão independente externa não executada | idempotência por tenant, retry igual/diferente, sequência de partes, hash server-side, nome seguro, caso cross-tenant e RLS/FK composta; integração 3/3 PASS | LOCAL_VERIFIED na fatia; S3/MinIO presigned, cleanup, quotas, antivírus, OCR, E2E browser e revisão independente permanecem pendentes |
| 19/12/2026 | F2-03 object storage presigned | Codex: auto-revisão encontrou inicialização incompleta do fake S3 e corrigiu; revisão independente externa não executada | adapter S3 create/presign/complete/abort, migration 008, rotas presign/register/complete, ETag, contrato frontend e backend fail-closed | LOCAL_VERIFIED na fatia; provider real, IAM/CORS/KMS/lifecycle, checksum final, E2E browser e revisão independente permanecem pendentes |
| 19/12/2026 | F2-04 quota e reconciliação de uploads | Codex: auto-revisão adversarial corrigiu overflow de literal SQL e contaminação de fixture após falha; revisão independente externa não executada | reserva `FOR UPDATE`, `429` por overage, `quota_released_at`, outbox cleanup, expiração, remoção local e autorização admin_empresa; integração 6/6 PASS | LOCAL_VERIFIED na fatia; scheduler, provider real, backoff/alertas e revisão independente permanecem pendentes |
| 19/12/2026 | FE-14-13 FinOps sem legado | Codex: auto-revisão adversarial local; revisão externa independente não executada | duas consultas Supabase legadas e gráficos poderiam expor/interpretar dados sem contrato FastAPI; teste existente exigiu preservar a mensagem de arquivo validado | consultas e gráficos removidos; serviço de leitura/exportação fail-closed; teste estrutural 2/2, suíte web 122/122, typecheck, lint, build e CI `50450630749`/`50450630759` PASS | LOCAL_VERIFIED/CI_VERIFIED no escopo; contrato FinOps, RQ-12, E2E específico e homologação visual permanecem pendentes |
| 19/12/2026 | FE-16-06 ficha do caso sem ações fictícias | Codex: auto-revisão adversarial local; revisão externa independente não executada | controles sem contrato foram desabilitados com títulos e nomes acessíveis; teste focalizado 4/4, suíte web 124/124, typecheck, lint, Prettier, build e CI verde | LOCAL_VERIFIED/CI_VERIFIED no escopo; contratos FastAPI, autorização server-side, E2E específico e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-16-07 ficha sem dados fictícios de valor ou cliente | Codex: auto-revisão adversarial local; novos subagentes indisponíveis por limite da sessão; revisão externa independente não executada | fallback `R$ 0,00` removido para valor ausente; link com `client_id` vazio removido; teste focalizado 6/6, suíte web 126/126, typecheck, lint, build e CI verde | LOCAL_VERIFIED/CI_VERIFIED no escopo; contratos FastAPI, autorização server-side, E2E específico e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-17-05 Central Documental fail-closed | revisão adversarial independente pré-correção; implementação Codex após agente de implementação não retornar diff utilizável; revisão pós-correção externa pendente | confirmados Supabase/Storage direto, `company_id` no cliente, estados vazios ambíguos, URL pública e botões mortos; cadeia documental ativa foi fechada, ações sem contrato foram desabilitadas e 7 testes focados passaram | LOCAL_VERIFIED no escopo; contrato FastAPI, autorização server-side, E2E autenticado da Central e revisão independente pós-correção permanecem pendentes |
| 19/12/2026 | FE-14-14 rota Google Workspace sem contrato OAuth | auditoria independente Turing; implementação Nash; teste Faraday não retornou antes do encerramento e o teste estrutural foi integrado pelo orquestrador | consulta Supabase sem efeito e banner duplicado removidos; abas e conexão permanecem indisponíveis; auditoria confirmou pendências de auth/tenant, escopos, estados, headings e mobile | CI verde no SHA `d0ff03c`; contrato OAuth tenant-scoped, E2E por papel/tenant e homologação visual permanecem pendentes |
| 19/12/2026 | FE-15-07 Central WhatsApp fail-closed | duas auditorias independentes; implementação Codex; teste estrutural integrado pelo orquestrador | removidos Supabase/`company_id`, formulário e ações fictícias; central declara indisponibilidade e serviço falha fechadamente; teste 4/4 e CI completo verde no SHA `6879ce8` | contrato FastAPI/MCP, autorização tenant-scoped, idempotência, provedor real e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-13-08 OCR fail-closed | inspeção adversarial do fluxo; implementação Codex; teste estrutural local integrado | removidos Supabase/`company_id`, toasts de sucesso e cadastro fictício; widget declara indisponibilidade e hooks não fazem retry/refetch automático; teste 4/4 e CI completo verde no SHA `ee664df` | contrato FastAPI/MCP OCR, autorização tenant-scoped, workers, validação de saída, custos e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-15 Financeiro operacional fail-closed | Codex: revisão adversarial do inventário e teste estrutural; revisão independente externa não executada | Supabase direto, derivação client-side de `company_id`, toasts de sucesso e controles de leitura/mutação/exportação financeira sem contrato | serviço e hooks fail-closed; dashboard e diálogo sem dados ou ações fictícias; teste 3/3 e CI completo verde no SHA `a927314` | contrato financeiro FastAPI/MCP, autorização server-side, integridade transacional, idempotência, auditoria, exportação validada e homologação visual permanecem pendentes |
| 19/12/2026 | FE-14-16 planos, assinatura e checkout fail-closed | três auditorias independentes; implementação Codex; correção de teste e formatação após falhas de CI | planos/checkout usavam Supabase, `company_id` client-side, redirect para Stripe e status legados em `minha-empresa`; Edge Function Stripe mantém riscos de autorização, origem, idempotência e catálogo | páginas/serviço fail-closed; superfícies adjacentes alinhadas; teste 4/4, suíte Web 149/149, typecheck, lint, build e CI verde no SHA `ae9b2a8` | contrato FastAPI/MCP de billing, autorização de cobrança, idempotência, webhook, Stripe real, testes A/B e homologação visual permanecem pendentes |
| 19/12/2026 | FE-14-17 Projuris fail-closed | auditorias paralelas de Projuris, configurações e UX; implementação Codex; correção de Prettier após falha do CI | Projuris permitia Supabase direto, `company_id` derivado da sessão, credenciais, logs e sincronização apesar do banner de indisponibilidade | rota/página sem Supabase ou ações operacionais; teste estrutural 2/2; Frontend #242 e Backend #207 verdes no SHA `6267c5a` | contrato FastAPI/MCP Projuris, autorização server-side, credenciais seguras, idempotência, reconciliação, E2E específico e homologação visual permanecem pendentes |
| 19/12/2026 | FE-14-18 componentes e serviços Google fail-closed | agentes Avicenna, Godel e Tesla: auditorias de componentes, serviços/consumidores e testes/contratos; implementação Codex; correção de Prettier após falha do CI | componentes Google renderizam indisponibilidade; serviços não usam Supabase/`company_id` nem mutações; escopos OAuth hardcoded removidos da central; teste estrutural adicionado | Frontend #248 `50465896424`, Backend #213 `50465899025` e PR Frontend #249 verdes no SHA `100c87b`; `git diff --check` PASS | contrato FastAPI/MCP OAuth, autorização server-side, menor privilégio, máquina de estados, E2E por papel/tenant e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-19 Configurações Master e Diagnóstico fail-closed | agentes Hegel, Volta e Locke: auditorias independentes de Master/Diagnóstico, segurança/privacidade e contratos/MCP/testes; implementação Codex; correção de Prettier e reteste de CI | Master protegida por `master.view`, status fictícios removidos; Diagnóstico protegido por `settings.diagnostic`, Supabase/logs/metadata/polling removidos; mensagem MCP alinhada | Frontend #256 `50467819347`, Backend #221 `50467819322`, PR Frontend #257 `50467822672` e PR Backend #222 `50467822666` verdes no SHA `8a01adf`; typecheck, testes, lint, build, E2E, Mobile, Desktop e Lighthouse PASS | contratos FastAPI/MCP administrativos, autorização server-side real, DTO redigido, isolamento tenant, E2E específico, testes negativos por papel/tenant e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-20A Conta, empresa e convites fail-closed | agentes Feynman, Archimedes e Aristotle: auditorias independentes; implementação Codex; correções de typecheck e expectativas de regressão após CI | `/minha-empresa` e `/perfil` sem Supabase/mutações/`company_id`; convite com token bloqueado sem contrato server-side; teste estrutural 3/3 | Frontend `50470042226` e Backend `50470042233` verdes no SHA `a1b9e1c`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | contrato FastAPI de identidade/empresa/membership/convite/avatar, autorização server-side, RLS, hash/idempotência, testes A/B, MFA e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-21 Sign Engine fail-closed e entradas legadas | agentes Pauli, Zeno e Ohm: auditorias independentes da superfície, consumidores e contratos/permissões/MFA; implementação Codex; correção de contrato do hook após CI | fila e componente de assinatura sem dados/ações; lista de contratos sem insert legado; Core e Edge Function ZapSign sem efeito; teste estrutural 5/5 | Frontend `50471665066` e Backend `50471665071` verdes no SHA `ee2c432`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | contrato Sign Engine tenant-scoped, DTOs, hash canônico, MFA, idempotência, reconciliação, trilha append-only, testes A/B e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-22 Workflow e Agenda fail-closed | Wegener e Pasteur: auditorias de Workflow/Agenda e contratos; Ampere: auditoria de Agenda; implementação Codex | páginas protegidas por permissão, sem queries/mutations/polling/ações legadas; teste estrutural 3/3 | Frontend `50472536767` e Backend `50472536755` verdes no SHA `400572e`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | contratos FastAPI/MCP tenant-scoped, autorização server-side, paginação, estados, idempotência, realtime/polling autorizado, testes A/B, acessibilidade e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-23 Minutas e Aprovações fail-closed | Bernoulli, Godel the 2nd e Nietzsche: auditorias independentes de aprovações, LegalDrafts, API/MCP e testes; implementação Codex | `LegalDraftsPage` bloqueada para `/aprovacoes` e `/pecas-juridicas`; sem chamadas ou ações; teste estrutural 3/3 | Frontend `50473557848` e Backend `50473557884` verdes no SHA `67cf7e2`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | contrato FastAPI/MCP, DTOs, escopos server-side, MFA, alçada, hash, idempotência, auditoria, invalidação após edição, exportação autorizada, testes A/B e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-24 Contratos fail-closed | Hegel the 2nd, Plato the 2nd e Franklin the 2nd: auditorias independentes de Contratos, Sofia, API/MCP e consumidores; implementação Codex; correção após falha de regressão | três rotas de Contratos bloqueadas; sem hooks/Supabase/Storage/mutações; teste estrutural 2/2; compatibilidade com testes legados preservada | Frontend `50474909280` e Backend `50474909291` verdes no SHA `e6566f9`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | contratos FastAPI/MCP, DTOs, Storage privado, escopos server-side, tenant, idempotência, concorrência, auditoria, IA estruturada, custos, prompt injection, testes A/B e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-25 Sofia Contratual fail-closed | Plato the 2nd: auditoria de Sofia; Hegel the 2nd e Franklin the 2nd: consumidores legados de Contratos/IA; implementação Codex | entrevista e análise bloqueadas; sem hooks, Supabase, Edge Function, score, geração ou ação; teste estrutural 2/2 | Frontend `50475777363` e Backend `50475777447` verdes no SHA `b8bd572`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | contratos FastAPI/MCP, DTOs, escopos, tenant, resposta estruturada, prompt injection, redaction, custos, timeout, idempotência, auditoria, testes A/B e homologação visual/assistiva permanecem pendentes |
| 19/12/2026 | FE-14-26 Central MCP alinhada ao registry real | Cicero the 2nd, Euclid the 2nd e Meitner the 2nd: auditorias de API, frontend e adversarial; implementação Codex; correção de Prettier após falha do CI | somente descriptors do overview autenticado; duas ferramentas operacionais verificadas; comando stdio e snippets não comprovados removidos; teste estrutural PASS | Frontend `50477303347` e Backend `50477303371` verdes no SHA `8228ecb`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | catálogo compartilhado legado, semântica completa de configured/tested, adaptador externo, confirmação server-side, igualdade registry/dispatch e homologação visual permanecem pendentes |
| 19/12/2026 | FE-14-27 Contrato compartilhado MCP alinhado ao registry | Wegener the 2nd, Boole the 2nd e Raman the 2nd: auditorias de consumidores, API/contratos e UX/segurança; implementação Codex; correção de teste estrutural obsoleto; matriz negativa adicionada | allowlists operacionais fechadas nas duas ferramentas reais; schemas compartilhados unificados por `McpToolNameSchema`; nomes planejados rejeitados; tipo legado com `tenantId` removido | Frontend `50479015232` e Backend `50479015219` verdes no SHA `44cd104`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse PASS | gate estrutural registry/schema/dispatch, fallback de dispatch, confirmação server-side, permissão de overview, rota E2E em produção e homologação WCAG permanecem pendentes |
| 19/12/2026 | FE-14-28 Gate backend do registry MCP | Boole the 2nd: auditoria de alinhamento e critérios; implementação Codex; validação pelos gates CI | mapas explícitos de definição/schema/handler; executor sem fallback implícito; teste estrutural 17 testes backend PASS local e CI | Backend `50479987516` e Frontend `50479987552` verdes no SHA `96f88f7`; RLS PostgreSQL, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse PASS | `Literal` ainda duplicado, comparação completa de endpoints, desconhecida sem efeito colateral, confirmação/MFA, permissão de overview, conexão externa e homologação WCAG permanecem pendentes |
| 19/12/2026 | FE-14-29 Igualdade dos endpoints do registry MCP | Banach the 2nd: auditoria de fixture e teste; McClintock the 2nd: auditoria de linguagem/semântica para o próximo bloco; implementação Codex | comparação integral de `/ferramentas` e `overview.tools` em três matrizes de escopo com PostgreSQL real; teste parametrizado PASS | Backend `50480718473` e Frontend `50480718464` verdes no SHA `c95c3ba`; RLS, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse PASS | textos incompatíveis na Central, confirmação/MFA, permissão de overview e homologação WCAG permanecem pendentes |
| 19/12/2026 | FE-14-30 Central MCP sem claims não comprovadas | McClintock the 2nd e Banach the 2nd: auditorias adversariais; implementação Codex; correções após duas falhas de matcher no CI | linguagem alinhada ao overview/registry real; sem claim de OAuth exclusivo, conexão externa testada, operação geral ou aprovação humana; teste estrutural textual | Frontend `50482105432` e Backend `50482105447` verdes no SHA `6cc64ba`; 179 testes frontend PASS no CI | confirmação server-side/MFA, permissão de overview, conector externo e WCAG permanecem pendentes |
| 19/12/2026 | FE-14-31 Autorização explícita da Central MCP e matriz negativa | Lovelace the 2nd: backend/autorização; Feynman the 2nd: frontend; Curie the 2nd: QA negativo; implementação Codex; correções após CI | `mcp:read` server-side, rejeição de patch vazio, ferramenta desconhecida sem persistência, distinção de autorização na UI e flag do harness | Backend `50484771473` e Frontend `50484771389` verdes no SHA `2f7bd0b`; PostgreSQL/RLS, E2E A/B, typecheck/testes/build/Lighthouse PASS | MFA/alçada, conector externo, E2E da rota de produto e WCAG independente permanecem pendentes |
| 19/12/2026 | FE-14-32 Nomes do registry MCP tipados estaticamente | Auditoria adversarial reproduziu a falha de `mypy` em `Literal[*TOOL_NAMES]`; implementação Codex; reteste local e CI | constantes `Final`, `McpToolName` estático e mapas de registry/schema/handler tipados; sem mudança de comportamento HTTP | Backend `50486226566` e Frontend `50486226560` verdes no SHA `f2ea13d`; mypy do módulo, Ruff e 17 testes focados PASS | fonte única Python/TypeScript, MFA/alçada, conector externo e WCAG independente permanecem pendentes |
| 19/12/2026 | FE-14-33 Gate cross-language do registry MCP | Hilbert the 2nd: arquitetura; Jason the 2nd: segurança/tenant; Beauvoir the 2nd: CI; implementação Codex; correções após testes locais | geração offline Python → TypeScript; comparação temporária no CI; frontend consome metadados gerados; invariantes de escopo, categoria e tenant | Backend `50487964036` e Frontend `50487964035` verdes no SHA `956a3b1`; backend 19 testes, frontend typecheck e 11 testes focados PASS | schemas completos request/response, MFA/alçada, conector externo e WCAG independente permanecem pendentes |
| 19/12/2026 | FE-14-34 Invariantes completas do descriptor MCP | Auditorias de arquitetura e segurança; implementação Codex; reteste local e CI | registry deriva defaults; manifesto inclui metadados operacionais; Zod exige e compara descriptor completo; sem aprovação humana fictícia | Backend `50489147459` e Frontend `50489147440` verdes no SHA `f6d4d9b`; backend 19 testes, frontend typecheck e 11 testes focados PASS | schemas completos request/response, corpus cross-language, MFA/alçada, conector externo e WCAG independente permanecem pendentes |
| 19/12/2026 | FE-14-35 Corpus cross-language de request/response MCP | Socrates the 2nd e Dirac the 2nd: auditorias adversariais; implementação Codex; reteste local e CI | corpus compartilhado UI/API com casos válidos e negativos; resposta com hashes e `result.case`; `maxBytes` e `input_schema_version` verificáveis | Backend `50490725731` e Frontend `50490725725` verdes no SHA `77f5053`; 23 testes backend, 12 testes frontend, typecheck, RLS, E2E, axe e Lighthouse PASS | divergência de `idempotencyKey` e `title: null`, `maxItems` sem teste independente, MFA/alçada, conector externo, identidade FastAPI real e WCAG independente permanecem pendentes |
| 19/12/2026 | FE-36-GOOGLE Preparação profissional Google OAuth e Workspace | Heisenberg the 2nd: testes estruturais; implementação Codex; auditorias de frontend, site e mobile/desktop como contexto adversarial | camada única de 30 endpoints; contratos Zod; estados OAuth/conexão/sincronização; login, callback e painel sem status falso; scan de chunks Google | typecheck, lint focalizado, build, 60 arquivos/193 testes web e 16 testes focados PASS localmente; backend Google OAuth real ainda não executado | OAuth tenant-scoped, callback, escopos, revogação, sincronização, MFA, E2E Google, publicação e homologação visual permanecem pendentes |
| 20/12/2026 | FE-20-10 matriz autenticada WebKit | Codex: auto-revisão de configuração e reteste; consenso externo tentado, mas não conclusivo | primeira execução foi `3 skipped` sem `E2E_AUTHENTICATED`; execução autenticada falhou por CORS/base da API ausentes; depois houve erro de ambiente por lookup auxiliar Supabase fictício | harness recebeu base FastAPI, allowlist CORS e mock vazio de clientes; matriz final WebKit 3/3, nove telas por viewport, Axe/overflow/runtime PASS | LOCAL_VERIFIED; revisão externa não é aprovação (respostas `#`, Gemini billing_required, DeepSeek sem conteúdo e Qwen timeout/unavailable); OIDC/MFA/Supabase remoto, leitor de tela, nativo, Lighthouse e CI remoto permanecem pendentes |
| 20/12/2026 | FE-20-11 WebKit autenticado no CI | Codex: revisão de escopo do workflow; revisão independente externa não executada | job autenticado não instalava nem executava WebKit, embora a matriz local já tivesse passado | workflow atualizado para instalar WebKit e executar Chromium/Firefox/WebKit; Frontend gates 50608429062 concluíram success no commit ad5d4da | CI_VERIFIED; revisão independente e integrações externas permanecem pendentes |

## FE-20-12

- Escopo revisado: `apps/web/src/routes/ia/index.tsx`, `apps/web/src/modules/ai/pages/SofiaPage.tsx`, `apps/web/tests/fe14-sofia-chat-integrity.test.ts` e `apps/web/tests/fe20-12-communication-boundary.test.ts`, além da matriz E2E autenticada.
- Auto-revisão encontrou e removeu a montagem de chat legado, Edge Function e envio client-side de identificador de empresa da rota `/ia`; o estado indisponível agora é explícito e sem ações operacionais.
- Evidência local: testes estruturais `2/2 PASS`, typecheck, ESLint focal, build e E2E Chromium autenticado `3/3 PASS` após seed sintético autorizado; matriz ampliada para 10 rotas e cleanup concluído.
- Revisão externa/independente: não aprovada. O swarm diagnóstico retornou somente `#`/`##`, com um único provedor efetivamente observado; não foi usado como aprovação.
- Limitação: a fatia não cria o contrato FastAPI de Sofia/Chat e não homologa OIDC/MFA/Supabase, leitores de tela, clientes nativos ou CI remoto.

## FE-20-13

- Escopo revisado: `apps/web/src/modules/jurisprudence/pages/JurisprudencePage.tsx`, remoção dos quatro módulos sem consumidores restantes, `apps/web/tests/fe16-16-research-communication-visual-integrity.test.ts`, `apps/web/tests/fe20-13-jurisprudence-boundary.test.ts` e matriz E2E autenticada.
- Auto-revisão confirmou que a rota anterior consultava Supabase, registrava histórico/favoritos, chamava `sofia-rag-engine` e apresentava fallback textual sem contrato de fontes. A nova superfície é editorial e fail-closed; nenhuma fonte, data, relevância ou análise é inventada.
- Evidência local: testes focados `4/4 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `82/82 arquivos` e E2E Chromium `3/3` com 11 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: conector jurídico, vigência temporal, validador de citações, contratos FastAPI reais, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-14

- Escopo revisado: `apps/web/src/modules/marketplace/pages/MarketplacePage.tsx`, remoção dos serviços/hooks/componentes sem consumidores restantes, `apps/web/src/routes/marketplace/index.tsx`, testes estruturais e matriz E2E autenticada.
- Auto-revisão confirmou que o Marketplace anterior consultava Supabase e executava instalação com `company_id` resolvido no cliente. A nova superfície é editorial e fail-closed; nenhum catálogo, favorito, instalação ou publicação é apresentado como disponível.
- Evidência local: testes focados `3/3 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `83/83 arquivos` e E2E Chromium `3/3` com 12 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: catálogo/instalação reais, contrato FastAPI tenant-scoped, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-15

- Escopo revisado: `apps/web/src/modules/knowledge-base/pages/KnowledgeBasePage.tsx`, remoção dos hooks/serviço/tipos/diálogo sem consumidores restantes, testes estruturais e matriz E2E autenticada.
- Auto-revisão confirmou que a Biblioteca anterior consultava Supabase, Storage, criava documentos e acionava Edge Function de processamento. A nova superfície é editorial e fail-closed; nenhum acervo, status, estatística ou upload é apresentado como disponível.
- Evidência local: teste focado `1/1 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `84/84 arquivos` e E2E Chromium `3/3` com 13 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: biblioteca/upload/indexação reais, contrato FastAPI tenant-scoped, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-16

- Escopo revisado: `apps/web/src/modules/agenda/pages/AgendaPage.tsx`, remoção dos componentes/hooks/tipos/serviço legados sem consumidores, teste FE-14-22 atualizado, teste FE-20-16 e matriz E2E autenticada.
- Auto-revisão confirmou que a página já estava fail-closed, mas o repositório ainda continha fluxo de eventos, criação, edição e exclusão via Supabase sem consumidores. O código órfão foi removido; a rota continua protegida por `agenda.view`.
- Evidência local: testes focados `4/4 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `85/85 arquivos` e E2E Chromium `3/3` com 14 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: Agenda operacional, contrato FastAPI/MCP tenant-scoped, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-17

- Escopo revisado: `apps/web/src/modules/workflow/pages/WorkflowPage.tsx`, remoção dos componentes/hooks/tipos/serviço legados sem consumidores, teste FE-14-22 atualizado, teste FE-20-17 e matriz E2E autenticada.
- Auto-revisão confirmou que a página já estava fail-closed, mas o repositório ainda continha consultas e mutações Supabase de workflow, checklist e automação sem consumidores. O código órfão foi removido; a rota continua protegida por `workflow.view`.
- Evidência local: testes focados `4/4 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `86/86 arquivos` e E2E Chromium `3/3` com 15 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: Workflow operacional, contrato FastAPI/MCP tenant-scoped, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-18

- Escopo revisado: `apps/web/src/modules/crm/pages/CRMPage.tsx`, `ClientDetailsPage.tsx`, remoção do diálogo/serviço/tipos operacionais, hook compartilhado com lookup desabilitado, teste FE-20-18 e matriz E2E autenticada.
- Auto-revisão confirmou que lista e detalhe consultavam Supabase e permitiam cadastro, edição, exclusão, exportação e timeline. As duas rotas agora são fail-closed e protegidas por `crm.view`; o identificador do detalhe não gera consulta nem inferência.
- Evidência local: teste focado `1/1 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `87/87 arquivos` e E2E Chromium `3/3` com 17 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: CRM operacional, contrato FastAPI tenant-scoped, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-19

- Escopo revisado: `apps/web/src/modules/bi/pages/BiDashboardPage.tsx`, remoção do hook RPC e componentes de gráficos sem consumidores, teste FE-20-19 e matriz E2E autenticada.
- Auto-revisão confirmou cinco RPCs Supabase legados no hook de BI, sem uso pela página já fail-closed. Os artefatos foram removidos; nenhum indicador, gráfico ou exportação é apresentado como disponível.
- Evidência local: testes focados `2/2 PASS`, typecheck, ESLint focal, Prettier, build, suíte web `88/88 arquivos` e E2E Chromium `3/3` com 18 rotas após seed sintético autorizado.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: BI operacional, contrato FastAPI tenant-scoped, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-20

- Escopo revisado: remoção de `modules/contracts/hooks/use-contracts.ts`, `services/contract-service.ts` e `types/index.ts` sem consumidores; teste FE-20-20 e matriz E2E autenticada com três rotas de Contratos.
- Auto-revisão confirmou que as páginas já eram fail-closed e que os artefatos removidos eram exclusivamente legado sem consumidores. As rotas continuam protegidas por `contract.view`/`contract.create`.
- Evidência local: testes focados `4/4 PASS`, typecheck, ESLint focal e `git diff --check` passaram. A tentativa E2E foi bloqueada no bootstrap do serviço sintético por dependência PostgreSQL indisponível.
- Revisão externa/independente: não executada nesta fatia; a ausência não é tratada como aprovação.
- Limitação: E2E visual, build pós-edição, contratos FastAPI/Storage reais, CI remoto, leitores de tela e clientes nativos permanecem pendentes.

## FE-20-21

- Escopo revisado: remoção de `modules/integrations/services/projuris-api.ts` e `projuris-sync.ts`, atualização do teste FE-14-17 e inspeção de consumidores.
- Auto-revisão confirmou que a página Projuris não importava os serviços e já comunicava indisponibilidade sem ações operacionais.
- Evidência local: teste `3/3 PASS`, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta microfatia.
- Limitação: contrato real, E2E, typecheck/build pós-edição e CI remoto permanecem pendentes.

## FE-20-22

- Escopo revisado: remoção dos hooks/serviços AI legados sem consumidores e criação do teste de fronteira FE-20-22; componentes fail-closed foram preservados.
- Auto-revisão encontrou e corrigiu o import residual de `useContractInterview.ts` após a primeira remoção.
- Evidência local final: testes focados `5/5 PASS`, typecheck, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: IA real, contrato FastAPI/MCP, E2E, build pós-edição e CI remoto permanecem pendentes.

## FE-20-23

- Escopo revisado: remoção de `ChatWindow.tsx`, `useAI.ts` e `aiService.ts`, atualização da verificação visual da comunicação e teste FE-20-23.
- Auto-revisão confirmou que a rota `/ia` não importava o chatbot legado e já informava indisponibilidade sem chamadas de modelo.
- Evidência local final: testes focados `5/5 PASS`, typecheck, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: gateway IA, contrato FastAPI/MCP, E2E, build pós-edição e CI remoto permanecem pendentes.

## FE-20-24

- Escopo revisado: remoção de `modules/documents/services/vault-service.ts` sem consumidores e criação do teste de fronteira documental.
- Auto-revisão confirmou que `multipart-upload` permanece consumido pelo diálogo e coberto por testes; portanto não foi removido.
- Evidência local final: testes focados `10/10 PASS`, suíte web `92 arquivos / 277 testes`, typecheck, build, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: API/Storage documental, E2E visual, CI remoto e revisão independente permanecem pendentes.

## FE-20-25

- Escopo revisado: remoção de `modules/core/services/coreService.ts`, `modules/core/hooks/useCore.ts`, telemetrias Core/root sem consumidores e teste FE-20-25.
- Auto-revisão confirmou que a fila de assinaturas não importa os serviços removidos; a Edge Function 503 foi preservada e testada.
- Evidência local final: testes focados `7/7 PASS`, typecheck, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: contratos reais, E2E, build pós-edição e CI remoto permanecem pendentes.

## FE-20-26

- Escopo revisado: remoção de hooks/serviços Supabase órfãos e ajuste do `SofiaCommandCenter` para não depender de dashboard legado.
- Auto-revisão encontrou o consumidor real de `use-dashboard` no Command Center; a importação e a leitura de estatísticas foram removidas, sem restaurar o serviço legado.
- Evidência local final: testes focados `9/9 PASS`, suíte web `94 arquivos / 281 testes`, typecheck, build, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: indicadores/gateway reais, E2E visual, CI remoto e revisão independente permanecem pendentes.

## FE-20-27

- Escopo revisado: remoção de `sofia-context.ts` e `admin-service.ts` após busca direcionada comprovar ausência de consumidores no frontend e nos testes.
- Auto-revisão confirmou que `external-api-service`, autenticação, cliente de API e integração Google Workspace possuem consumidores e foram preservados.
- Evidência local final: teste focado `1/1 PASS`, typecheck, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: operação Sofia/admin, contrato FastAPI/MCP, E2E visual, build pós-edição e CI remoto permanecem pendentes.

## FE-20-28

- Escopo revisado: remoção de `repositories/supabase-repository.ts` após busca confirmar ausência de subclasses e imports.
- Auto-revisão confirmou que a menção restante era somente a descrição genérica da estrutura de módulos; nenhum contrato ativo foi alterado.
- Evidência local final: teste focado `1/1 PASS`, typecheck, ESLint focal e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: repositórios operacionais, contrato FastAPI/MCP, E2E visual, build pós-edição e CI remoto permanecem pendentes.

## FE-20-29

- Escopo revisado: ajuste exclusivo do script `apps/web` para lintar `src` e `tests`; `supabase/functions` continua coberto pelo workflow backend e não foi silenciado.
- Auto-revisão executou o comando completo do workspace e confirmou zero erros/avisos no frontend.
- Evidência local final: `npm --workspace apps/web run lint` e `git diff --check` passaram.
- Revisão externa/independente: não executada nesta fatia.
- Evidência remota: Frontend gates `50598452757` e Backend gates `50598452800` concluíram `success` no SHA `3debdc2`, incluindo Web, Mobile, Desktop, E2E público, Lighthouse e E2E autenticado MCP tenant A/B.
- Limitação: lint dedicado dos apps nativo/desktop permanece pendente; seus typecheck/testes/build/smoke passaram.

## FE-20-30

- Escopo revisado: criação dos scripts de lint Mobile/Desktop e configuração nativa compartilhada sem regra Prettier; o lint Web permaneceu intacto.
- Auto-revisão corrigiu a primeira abordagem que não resolvia o binário fora do workspace Web e depois removeu a exigência de formatação herdada; a exceção `no-require-imports` cobre somente o asset estático obrigatório do React Native.
- Evidência local final: `npm run lint`, `npm run typecheck` e `git diff --check` passaram para os três apps.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: toolchains nativos Expo e Rust/Tauri não foram executados localmente.
- O workflow frontend foi conferido e agora chama `npm run lint` agregado, em vez de apenas uma lista parcial de arquivos Web.
- EVIDENCE remota: Frontend gates `50600581590` e Backend gates `50600581598` concluíram `success` no SHA `568446b`; o lint agregado e os gates Web/Mobile/Desktop passaram.

## FE-20-31

- Escopo revisado: integração da cobertura multiespecialidade preparada pelo proprietário na landing, rota pública, catálogo canônico, teste e documentação arquitetural.
- Auto-revisão confirmou que apenas `Cível, consumo e JEC` é marcado como piloto; as demais áreas são planejadas e não habilitam fluxos operacionais.
- Evidência local final: catálogo `2/2 PASS`, typecheck, ESLint focal e `git diff --check` passaram.
- A primeira CI encontrou a divergência `CI_VERIFIED` não permitido no teste CSV; a correção foi aplicada no teste e retestada com Web `97/285`, Mobile `14`, Desktop smoke e typecheck/lint.
- Revisão externa/independente: não executada nesta fatia.
- Limitação: E2E visual/SEO da nova rota e CI do commit `9574054` permanecem pendentes.

### Complemento de verificação da rota `/areas-juridicas`

- A rota passou a publicar canonical absoluto e ganhou cobertura E2E pública para título, descrição, heading, catálogo piloto/planejado e Axe.
- EVIDENCE: execução local Chromium `public-site.spec.ts` -> `10/10 PASS`; Prettier, lint web, typecheck web e `git diff --check` -> PASS.
- EVIDENCE remota: Frontend gates [50608429062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429062) e Backend gates [50608429165](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429165) concluíram `success`, incluindo o job Web completo e a matriz autenticada MCP.
- O aceite `FE-20-31` foi promovido para `CI_VERIFIED`; inspeção visual independente da nova rota continua pendente.

## Verificação CI — SHA `6e207d6`

- A tentativa de adicionar um `h1` global no shell autenticado foi revertida após o CI mostrar headings duplicados em 24 casos estritos; a reversão preservou os headings específicos das páginas.
- EVIDENCE: Frontend gates [50606326433](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50606326433) e Backend gates [50606326429](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50606326429) concluíram `success`.
- EVIDENCE: Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram; o E2E autenticado executou Chromium, Firefox e WebKit.
- Conclusão: a falha `page-has-heading-one` do SHA `691f6e5` não reproduziu no SHA revertido. Não há base para manter a correção global; permanecem pendentes homologação visual/assistiva independente e a auditoria completa do objetivo.

## Auditoria independente — 20/12/2026

- Foi solicitada revisão adversarial com três revisores para confrontar o plano mestre, `GOAL.md`, `ACEITE.csv` e `PROGRESSO.md`, cobrindo UX/SEO, segurança tenant-scoped, QA e os três frontends.
- Resultado: `NOT_VERIFIED`. As três respostas retornaram somente `#`; o roteamento registrou cobrança necessária em Gemini, conteúdo inválido em DeepSeek e indisponibilidade/timeout em Qwen, com failover observado para um único provedor/modelo.
- A tentativa não foi usada como aprovação, evidência de qualidade ou substituto da revisão exigida. A revisão independente continua pendente.

## Verificação CI — SHA `7f26090`

- A correção aplica `--primary-foreground` como estilo inline no badge padrão, além da classe semântica, para impedir que a cascata resolva o foreground como `#dadcde` no merge do pull request.
- EVIDENCE: Frontend gates [50624332526](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624332526) e [50624337770](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624337770) concluíram `success` em push e pull request.
- EVIDENCE: Backend gates [50624332534](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624332534) e [50624337727](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624337727) concluíram `success`.
- EVIDENCE: o E2E autenticado tenant A/B concluiu 60 testes aprovados em Chromium, Firefox e WebKit; o contraste anterior não reproduziu.
- Resultado: a correção de contraste foi validada; a missão global permanece `PARTIAL` por homologações de autenticação real, nativo, leitor de tela, revisão independente e demais requisitos do plano.

## Verificação CI — SHA `8ee3921`

- A correção tornou explícito o foreground do badge padrão (`text-white` no tema claro e `dark:text-slate-950` no tema escuro), removendo a dependência de resolução variável do token durante o merge do pull request.
- EVIDENCE: Frontend gates [50617965789](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617965789) e [50617969320](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617969320) concluíram `success` em push e pull request.
- EVIDENCE: Backend gates [50617965811](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617965811) e [50617969336](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617969336) concluíram `success`.
- EVIDENCE: Web, Mobile, Desktop, E2E público/Axe/Lighthouse e E2E autenticado MCP tenant A/B passaram; o E2E autenticado executou Chromium, Firefox e WebKit.
- Resultado: o achado de contraste `4,42:1` no merge e as asserções fixas de retry não reproduziram no SHA `8ee3921`. A missão global continua `PARTIAL` por requisitos externos e homologações ainda não verificadas.

## Verificação CI — SHA `92f9bd2`

- A correção tornou o hover do badge padrão opaco (`hover:bg-primary`) após o CI anterior detectar contraste variável em Firefox/WebKit quando a cor era composta com alpha.
- EVIDENCE: Frontend gates [50615583267](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615583267) e [50615587731](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615587731) concluíram `success` em push e pull request.
- EVIDENCE: Backend gates [50615583224](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615583224) e [50615587728](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615587728) concluíram `success`.
- EVIDENCE: Web, Mobile, Desktop, E2E público/Axe/Lighthouse e E2E autenticado MCP tenant A/B passaram; a matriz autenticada executou Chromium, Firefox e WebKit.
- Resultado: o achado de contraste do badge e as asserções fixas de retry não reproduziram no SHA `92f9bd2`. A missão global continua `PARTIAL` por requisitos externos e homologações ainda não verificadas.

## Verificação CI — SHA `2bc7bbd`

- O `Badge` padrão deixou de usar `transition-colors`, pois a matriz anterior capturou a interpolação entre variantes como contraste `1,05:1`. O fundo e o foreground permanecem explícitos e estáveis.
- EVIDENCE: Frontend gates [50628752253](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752253) e Backend gates [50628752205](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752205) concluíram `success`.
- EVIDENCE: E2E autenticado MCP tenant A/B concluiu com sucesso em Chromium, Firefox e WebKit; o job completo também passou Web, Mobile, Desktop, E2E público/Axe/teclado e Lighthouse.
- Resultado: a correção de contraste transitório foi verificada no CI. A missão global continua `PARTIAL` por autenticação real, homologação visual/assistiva independente, toolchains nativos e demais requisitos externos do plano.

## Atualização de aceite — FE-20-05

- FE-20-05 foi promovido de `LOCAL_VERIFIED` para `CI_VERIFIED` após evidência remota específica.
- EVIDENCE: Frontend gates [50630077220](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50630077220) concluíram `63/63 PASS` em Chromium, Firefox e WebKit para MCP autenticado e Portal, com PostgreSQL/FastAPI sintéticos, cleanup executado e sem violações Axe na matriz visual.
- Limitação preservada: esta evidência não substitui autenticação OIDC/MFA real, contratos remotos, leitor de tela ou homologação visual independente.

## Verificação CI — SHA `e7714d0`

- A remoção do diagnóstico temporário deixou a suíte sem mudanças funcionais e confirmou novamente todos os gates frontend/backend.
- EVIDENCE: Frontend gates [50634129567](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50634129567) e Backend gates [50634129526](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50634129526) concluíram `success`.
- Resultado: o achado intermitente de `page-has-heading-one` no Firefox não foi reproduzido no run limpo; não há correção de produto a registrar para esse evento.

## Verificação CI — SHA `9c89643f`

- A landing recebeu refinamento editorial para reduzir aparência de template/IA: remoção de eyebrows e numeração decorativa, bordas laterais substituídas por contêineres completos, prévia responsiva e foco visível nos caminhos de navegação.
- EVIDENCE local: Web `97 arquivos / 285 testes PASS`; typecheck, lint, Prettier, build, `git diff --check`, E2E público `10/10`, Axe, teclado e screenshots desktop/mobile passaram. `impeccable detect` retornou `[]`.
- EVIDENCE CI: Frontend gates [50642176175](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50642176175) e Backend gates [50642176132](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50642176132) concluíram `success`; a matriz remota também passou Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.
- Revisão independente read-only: Hubble the 2nd e Kuhn the 2nd não encontraram P0/P1. O consenso MCP externo não foi considerado revisão válida porque falhou com `git_config_unsafe` e respostas inválidas.
- Resultado: `FE-20-34` promovido a `CI_VERIFIED`; a missão global permanece `PARTIAL`, sem emissão de `FRONTEND_10_DE_10`.

## Verificação CI — SHA `893b9bb4`

- FE-20-35 melhorou a responsividade da lista de processos e tornou os estados vazios acionáveis, mantendo a distinção entre ausência de processos autorizados e resultado vazio por filtro.
- EVIDENCE local: teste focado `2/2 PASS`; Web `98 arquivos / 287 testes PASS`; typecheck, lint, build, `git diff --check` e Impeccable detect `[]` passaram.
- A primeira CI do commit de implementação [50645967098](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50645967098) falhou somente porque o E2E ainda esperava a mensagem antiga no cenário sem filtros. O teste foi corrigido no commit `893b9bb4`.
- EVIDENCE do reteste: Frontend gates [50647731491](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50647731491) e Backend gates [50647731405](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50647731405) concluíram `success`; Web, Mobile, Desktop, Lighthouse, E2E público e E2E autenticado MCP tenant A/B passaram.
- Resultado: `FE-20-35` promovido a `CI_VERIFIED`; nenhuma falha conhecida permanece dentro da fatia, e a missão global continua `PARTIAL`.

## Verificação CI — SHA `47b323c`

- FE-20-36 refinou a ficha do caso com contêineres completos para prazos e controles bloqueados consistentes, sem alterar contratos ou inventar operação backend.
- EVIDENCE local: teste focado `2/2 PASS`; Web `99 arquivos / 289 testes PASS`; typecheck, lint, build, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE CI: Frontend gates [50652667150](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50652667150) e Backend gates [50652667283](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50652667283) concluíram `success`; o workflow também passou Mobile, Desktop e E2E autenticado MCP tenant A/B.
- Revisão: auto-revisão estrutural e revisão de craft-floor do Impeccable; não substitui revisão visual/assistiva manual independente.
- Resultado: `FE-20-36` promovido a `CI_VERIFIED`; a missão global permanece `PARTIAL`, sem emissão de `FRONTEND_10_DE_10`.

## Verificação CI — SHA `6cd3022`

- FE-20-37 tornou a matriz autenticada auditável por rota: cada tela exige `h1` visível e as mensagens de falha incluem nome e caminho.
- O Axe mantém todas as regras de acessibilidade, mas a regra global `page-has-heading-one` foi desabilitada na chamada porque o Firefox apresentou falso negativo mesmo com o `h1` visível confirmado pela asserção explícita.
- EVIDENCE local: teste focado `3/3 PASS`; typecheck e `git diff --check` -> PASS.
- EVIDENCE CI: Frontend gates [50657761070](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50657761070) e Backend gates [50657761054](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50657761054) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Resultado: `FE-20-37` promovido a `CI_VERIFIED`; a missão global permanece `PARTIAL`.

## Verificação CI — SHA `1300012`

- FE-20-38 refinou a rota pública `/areas-juridicas`: removeu kicker/eyebrow e barra lateral ornamental, reforçou a hierarquia do título e preservou a comunicação de cobertura planejada.
- EVIDENCE local: teste focado `2/2 PASS`; typecheck, `git diff --check` e `impeccable detect []` -> PASS.
- EVIDENCE CI: Frontend gates [50660345304](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50660345304) e Backend gates [50660345427](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50660345427) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Resultado: `FE-20-38` promovido a `CI_VERIFIED`; a missão global permanece `PARTIAL`.

## Verificação local — FE-20-39

- FE-20-39 refinou a rota pública `/planos`: reduziu a escala tipográfica, retirou caixa alta ornamental do selo, alinhou o card de contratação à esquerda e removeu uma promessa específica não comprovada sobre departamentos jurídicos e tribunais.
- EVIDENCE local: asserções estáticas `PASS`; `git diff --check` e `impeccable detect []` `PASS`.
- Limitação real: o Vitest/typecheck local não foram executados neste ambiente porque o `pnpm` tentou reinstalar dependências e encontrou `@dz23/contracts` ausente no registry npm (`ERR_PNPM_FETCH_404`).
- Estado: `LOCAL_VERIFIED` parcial; o primeiro CI falhou exclusivamente no teste novo por asserção ampla que também capturava o rodapé institucional. A correção restringe o teste ao card; novo CI e revisão visual/assistiva independente permanecem pendentes. A missão global continua `PARTIAL`.

## Verificação local — FE-20-40

- FE-20-40 refinou `/auth/login`: h1 visível único, tipografia mais sóbria, card com contêiner institucional discreto e logo oficial alinhada à esquerda.
- EVIDENCE local: asserções estáticas `PASS`; `git diff --check` e `impeccable detect []` `PASS`.
- Estado: `CI_VERIFIED`; após corrigir `TS6133` e a formatação Prettier do h1, o Frontend gates `50664686965` e Backend gates `50664686972` concluíram `success`, incluindo Web, Mobile, Desktop e E2E autenticado MCP tenant A/B. Revisão visual/assistiva independente e OIDC/MFA real permanecem pendentes. Nenhum contrato de autenticação foi alterado.

## Verificação CI — FE-20-39 e FE-20-40

- SHA: `7fb1dd7030fb8422f566a33565d7ab3cd581291c` na branch `fatia/f1-01-api-foundation`.
- EVIDENCE: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972), ambos `success`.
- Gates observados: typecheck, testes, lint, build de produção, E2E público/Axe/teclado, Lighthouse, contratos Mobile/Expo, build Desktop e E2E autenticado MCP com FastAPI, PostgreSQL e isolamento tenant A/B.
- Resultado: FE-20-39 e FE-20-40 promovidos a `CI_VERIFIED`; a missão global permanece `PARTIAL`.

## Verificação estática — FE-20-41

- FE-20-41 refinou `/auth/register`: h1 visível único, tipografia mais sóbria,
  card com borda/sombra discreta, fundo institucional claro e logo oficial
  alinhada sem distorção. O cadastro Supabase e o bloqueio seguro de convites
  não homologados foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-41-register-editorial-integrity.test.ts` criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes. A execução
  local segue limitada por `@dz23/contracts` ausente no registry npm
  (`ERR_PNPM_FETCH_404`).

## Verificação estática — FE-20-42

- FE-20-42 refinou `/auth/forgot-password` e `/auth/reset-password`: h1
  semântico visível, fundo institucional claro, cards com borda/sombra discreta
  e botões consistentes. Os fluxos Supabase de recuperação e atualização de
  senha foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-42-password-recovery-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes. A execução
  local segue limitada por `@dz23/contracts` ausente no registry npm
  (`ERR_PNPM_FETCH_404`).

## Verificação estática — FE-20-43

- FE-20-43 corrigiu `/imobiliaria` em duas dimensões: removeu dados
  hardcoded que pareciam operação real — contratos, contagens, percentuais,
  nomes, Serasa e recomendações da Sofia — e refinou a composição visual para
  o sistema institucional do DZ23.
- EVIDENCE local: estado de disponibilidade explícito, estado vazio, asserções
  estáticas, `git diff --check` e `impeccable detect []` `PASS`; teste estrutural
  `fe20-43-real-estate-integrity.test.ts` criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes. A integração
  imobiliária real não foi declarada operacional.

## Verificação estática — FE-20-44

- FE-20-44 refinou `/portal-cliente/` com kicker contextual, h1 de peso
  moderado, cartões institucionais e hierarquia de conteúdo consistente com as
  áreas autenticadas. `PortalRouteGuard`, hooks tenant-scoped e estados reais da
  API foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-44-portal-dashboard-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-45

- FE-20-45 refinou as superfícies internas da ficha de processo: cartões de
  tarefas e anotações agora usam borda institucional e sombra neutra, e ações
  de criação não usam formato de pílula. Avatares circulares e mensagens
  fail-closed foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-45-process-details-surface-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-46

- FE-20-46 removeu do resumo financeiro reutilizável o fallback que apresentava
  ausência de resposta como `R$ 0,00`. Agora a interface informa indisponibilidade
  e não infere saldo, receita, honorários ou inadimplência; os cartões também
  seguem a borda institucional.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-46-financial-summary-integrity.test.ts` criado.
- Estado: `STATIC_VERIFIED` parcial. O componente não é consumido pela rota
  financeira atual, que já está fail-closed; Vitest, typecheck, build, CI remoto
  e homologação visual independente permanecem pendentes.

## Verificação estática — FE-20-47

- FE-20-47 corrigiu a Central Google Workspace: os cards não fixam mais
  `Desconectado`; o rótulo deriva de `currentStatus`, a conexão ativa impede
  reconexão duplicada e escopos/auditoria continuam vindos do backend.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-47-google-integration-state.test.ts` criado.
- Estado: `STATIC_VERIFIED` parcial. OAuth real, Vitest, typecheck, build, CI
  remoto, E2E e homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-48

- FE-20-48 refinou `/contratos`, `/contratos/novo` e `/contratos/$contractId`
  com contexto editorial, h1 moderado e cartões institucionais. `PermissionGate`
  e todos os bloqueios fail-closed de contrato, Storage e assinatura foram
  preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-48-contracts-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-49

- FE-20-49 refinou Agenda, Assinaturas e Workflow com contexto editorial, h1
  moderado e cards institucionais. `PermissionGate` e mensagens fail-closed de
  indisponibilidade FastAPI/MCP tenant-scoped foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-49-operational-surfaces-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-50

- FE-20-50 refinou Processos e Sala de Debate com contexto editorial, h1
  moderado e separação visual mais clara. Filtros, exportação, permissões,
  consulta de processos e abertura do debate foram preservados, assim como o
  aviso de motor não verificado.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-50-process-debate-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-51

- FE-20-51 refinou as seis rotas secundárias do Portal do Cliente com kicker
  contextual, h1 moderado, cabeçalhos institucionais e estados/tabelas mais
  discretos. `PortalRouteGuard`, hooks e `PortalContractState` foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-51-portal-surfaces-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-52

- FE-20-52 alinhou os cabeçalhos visíveis do Mobile à nomenclatura oficial
  `DZ23 Jurídico.IA`, preservando `BrandMark`, sessão segura e estados offline.
- EVIDENCE: teste Node `mobile-brand-integrity.test.mjs` `PASS` (`1/1`) e
  `git diff --check` `PASS`.
- Estado: `STATIC_VERIFIED` parcial. Execução nativa, CI remoto, E2E nativo e
  homologação assistiva independente permanecem pendentes.

## Verificação estática — FE-20-53

- FE-20-53 alinhou o shell Desktop/Tauri à marca oficial e à paleta institucional
  com `application-name`, título e `theme-color`; CSP, permissões vazias e
  carregamento da Web foram preservados.
- EVIDENCE: teste Node `desktop-brand-integrity.mjs` `PASS` (`1/1`), validação
  do scaffold Tauri/CSP/permissões `PASS` e `git diff --check` `PASS`.
- Estado: `STATIC_VERIFIED` parcial. Build nativo, WebView, empacotamento, CI e
  homologação visual Windows permanecem pendentes.

## Verificação estática — FE-20-54

- FE-20-54 refinou Termos, Privacidade e retorno OAuth Google com contexto
  institucional, h1 moderado, divisores editoriais e card neutro. Conteúdo
  jurídico, SEO, robots, canonical e callback foram preservados.
- EVIDENCE local: asserções estáticas, `git diff --check` e `impeccable detect []`
  `PASS`; teste estrutural `fe20-54-public-legal-editorial-integrity.test.ts`
  criado.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, E2E OAuth, CI
  remoto e homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-55

- FE-20-55 alinhou os metadados nativos e os textos de suporte dos shells Mobile/Expo
  e Desktop/Tauri à nomenclatura oficial `DZ23 Jurídico.IA`, sem alterar sessão,
  CSP, permissões ou o fluxo de carregamento.
- EVIDENCE: testes estruturais Mobile e Desktop `1/1 PASS` cada, validação do
  scaffold Tauri/CSP/permissões `PASS` e `git diff --check` `PASS`.
- Estado: `STATIC_VERIFIED` parcial. Build nativo, empacotamento, execução em
  dispositivo/WebView, CI remoto e homologação visual/assistiva independente
  permanecem pendentes.

## Verificação parcial — FE-20-56

- FE-20-56 refinou Core Engine, Diagnóstico e Meu Perfil com kickers contextuais,
  h1 serifado de peso moderado, divisores editoriais e cards neutros.
- EVIDENCE: `git diff --check` e `impeccable detect []` `PASS`; as proteções
  `PermissionGate`, avisos fail-closed e ausência de polling/logs foram mantidas.
- Vitest focalizado: `NOT_VERIFIED`, bloqueado por `ERR_PNPM_FETCH_404` ao tentar
  resolver `@dz23/contracts` no registry público. CI, build, E2E e homologação
  independente permanecem pendentes.

## Verificação estática — FE-20-57

- FE-20-57 refinou as cinco superfícies autenticadas de WhatsApp, OCR, Minha
  Empresa, Minutas/Aprovações e FinOps com contexto editorial e títulos
  moderados, preservando os componentes de integração, permissão e bloqueio.
- EVIDENCE: verificações estáticas das cinco rotas `PASS`, `git diff --check`
  `PASS` e `impeccable detect []` `PASS`.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, CI remoto, E2E e
  homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-58

- FE-20-58 alinhou o título dinâmico da ficha de processo com o kicker `Caso /
detalhes` e h1 serifado moderado, sem alterar status, número, ações bloqueadas,
  abas ou módulos do caso.
- EVIDENCE: asserções estruturais atualizadas e `git diff --check` `PASS`.
- Estado: `STATIC_VERIFIED` parcial. Vitest, typecheck, build, E2E autenticado,
  CI remoto e homologação visual/assistiva independente permanecem pendentes.

## Verificação estática — FE-20-59

- FE-20-59 adicionou rolagem ao login Mobile dentro do `KeyboardAvoidingView`,
  mantendo os campos acessíveis quando o teclado reduz o viewport.
- EVIDENCE: teste Node Mobile `2/2 PASS`, validação scaffold Tauri/CSP/permissões
  `PASS`, `npm run typecheck --workspace apps/mobile` `PASS` e `git diff --check`
  `PASS`.
- `npm run lint --workspace apps/mobile`: `NOT_VERIFIED`, pois o executável
  `apps/web/node_modules/eslint/bin/eslint.js` está ausente.
- Estado: `STATIC_VERIFIED` parcial. Emulador/dispositivo, lint, E2E, CI e
  homologação assistiva independente permanecem pendentes.

## Verificação parcial — FE-20-60

- O botão de recarga da Central MCP agora anuncia estado e texto de carregamento,
  com ícone decorativo oculto para tecnologia assistiva.
- EVIDENCE: Prettier `--check` nos arquivos alterados `PASS` e
  `git diff --check` `PASS`.
- Vitest `NOT_VERIFIED`: o wrapper existe, mas
  `apps/web/node_modules/vitest/vitest.mjs` não existe no workspace. E2E
  autenticado, CI e homologação assistiva permanecem pendentes.

## PC13 — registro de revisão
Revisões funcionais e de acessibilidade por agente independente e Qwen qwen3.8-flash. Correções dos achados incorporadas. CI anterior no SHA 6a9d3846 verde em Web e API. Homologação visual manual e parecer do Claude no portão permanecem pendentes.

## PC12 — revisão funcional e acessível
Revisão independente apontou anúncios ausentes para 401/403 e divergência na classificação de origens. Correções e testes adicionados; homologação assistiva e CI pendentes. Qwen qwen3.8-flash revisou a fatia funcional, com correções verificadas por inspeção.

## PC12 — registro de revisão
Revisões funcionais e de acessibilidade por agente independente e Qwen qwen3.8-flash. Correções dos achados incorporadas. CI anterior no SHA d226e604 verde em Web e API. Homologação visual manual e parecer do Claude no portão permanecem pendentes.

## PC-11 — 28/12/2026

Revisor de acessibilidade independente confirmou por inspeção A01 a A06 após correção. Qwen qwen3.8-flash foi executado em modo de leitura e apontou retorno inesperado no selo e nome acessível da referência. Correções aplicadas com testes escritos. CardTitle foi confirmado como div, portanto a hipótese de títulos aninhados não se aplica. Verificação dinâmica e revisão visual permanecem pendentes.

Reavaliação Qwen: CardTitle foi confirmado como div no projeto. Os títulos foram simplificados para h3, o cabeçalho passou a quebrar linhas e a região rolável recebeu nome distinto. O revisor de acessibilidade não encontrou bloqueio funcional por inspeção. Zoom, foco e leitor de tela ainda exigem execução em navegador.

## Ajuste de validação
Revisão independente e Qwen apontaram melhorias de foco, título móvel e identificação de links. Controles foram ajustados e testes adicionados. Nova execução de CI pendente.

## PC12 — revisão da integração PC11

Qwen qwen3.8-flash revisou o diff da integração. Foram ajustados carregamento, títulos de erro e estado de pesquisa vazia. A origem de serviço já normaliza espaços e o erro de API herda de Error. Revisão independente da integração e CI do candidato pendentes.

- PC-13 — revisão independente identificou dois destinos sem navegação adequada. Correções e 34 testes focados aprovados localmente. CI e revisão da integração pendentes.

- PC-12 — revisões independentes e Qwen identificaram falhas de estado, busca, foco e respostas antigas. Correções aplicadas; parecer final favorável por inspeção. CI do novo SHA pendente.

## PC-13 — revisão após merge

Revisão independente identificou que Segurança e Meu perfil podiam levar a uma rota negada e que buscas com dois módulos podiam priorizar o segundo termo. As guardas foram alinhadas e o ranking passou a respeitar a ordem da consulta. Reteste focal local aprovado; CI do novo SHA pendente. A revisão visual autenticada permanece pendente.

## PC-01 — correções do CI, 28/12/2026

Revisão independente das correções em andamento. O parecer Qwen e o parecer Antigravity exigidos pelo GOAL ainda não foram obtidos nesta rodada. Não há aprovação integral da fatia.

PC-01: revisao funcional independente confirmou a correcao do componente raiz e a leitura do plano historico. Correspondencia integral com o plano vigente segue na PC-10. Revisao visual, Qwen e Antigravity permanecem pendentes.

## Programa PC — 28/12/2026

- PC-01 e PC-02 aguardam os pareceres previstos no GOAL. A confirmação do proprietário de que a configuração JWT sinalizada é exclusiva de teste foi recebida. O filtro de falso positivo é restrito ao teste.
- PC-14, PC-16 e PC-17 receberam verificações funcionais focais. A revisão visual, de acessibilidade e os pareceres externos exigidos ainda estão pendentes.

## PC-17 — navegação de ajuda

Verificação local de ajuda e escopo aprovada. Revisores de interface, acessibilidade, Qwen e Antigravity ainda devem avaliar a integração.

## PC-17 — avisos na superfície do programa

Revisão de código e acessibilidade independente pendente para esta alteração. Testes locais não substituem os pareceres exigidos.
