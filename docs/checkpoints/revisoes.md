# Resumo das revisões por lote

Pareceres completos em `.revisoes/<lote>/` (fora do git) e, para o Qwen, no vault (`60-auditorias/`). Regras em GOAL §8.

| Data | Lote | Codex | Qwen | Gemini | DeepSeek | Resultado |
|---|---|---|---|---|---|---|
| 17/12/2026 | Debate do plano, rodadas 1–3 | 7,2 → 8,4 → 9,2 aprova | — | 7,8 → 9,5 → 9,8 aprova | 7,0 → 8,2 → 9,2 aprova | Consenso na v1.5 |
| 17–18/12/2026 | GOAL, subagentes, hook e `scripts/revisao` (rodadas 1–8) | aprova nas rodadas finais | aprova na rodada 3; depois falha de provedor | mantém objeção sobre origem das decisões do dono (resolvida pela ratificação via merge) | aprova nas rodadas 5 e 8 | Sem crítico/alto técnico aberto |
| 18/12/2026 | Plano mestre único (3 rodadas finais) | aprova | incompleto (diff acima do limite) | sem créditos (HTTP 402) | aprova | Aprovado por Codex e DeepSeek |

## Revisões do trilho frontend

| Data | Lote | Revisor | Achados | Tratamento | Estado |
|---|---|---|---|---|---|
| 18/12/2026 | FE-10 fila, decisão e manifesto | subagente interno adversarial, sem edição | exportação fail-open, schemas permissivos, ausência de idempotência, campos MFA/hash editáveis, fila não acionável, erros colapsados e ausência de editor/referências | fail-closed, schemas estritos, Idempotency-Key, evidência server-side, abertura da versão exata, estados distintos e editor/referências do servidor | PARCIAL; aprovação/devolução e backend real pendentes |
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

| Data | Lote | Revisor | Achados | Tratamento | Estado |
|---|---|---|---|---|---|
| 18/12/2026 | F1-01 fundação FastAPI/MCP/RLS | três subagentes independentes, somente leitura | backend inexistente no baseline; claim de tenant sem membership não prova isolamento; input MCP permissivo pode aceitar aliases aninhados; CI não cobre Python/PostgreSQL | escopo reduzido e declarado parcial; JWT, problem+json, registry server-driven e PostgreSQL/RLS sintético adicionados; limitações registradas em ADR-001 | PARTIAL; OIDC/JWKS, membership, API→DB, CI e MCP real pendentes |
| 18/12/2026 | F1-02 membership, casos e RLS HTTP | três subagentes independentes, somente leitura | origem do tenant transitória; MCP sem membership; migration/endpoints ausentes no snapshot inicial; divergência `company_id/processes` vs `tenant_id/f102_cases`; typecheck adicional não verificável no Windows | migration versionada, membership server-side, FK composta, handlers problem+json, endpoints HTTP, testes A/B reais e registry MCP condicionado a membership adicionados; typecheck extra não foi colocado no CI sem ferramenta funcional | PARTIAL / LOCAL_VERIFIED; migração do legado, OIDC/JWKS, MFA, escrita MCP e integração frontend ainda pendentes |
