# Revisão independente do frontend — DZ23 Jurídico.IA

- **Revisor:** Claude (sessão independente, somente leitura). Nenhum arquivo da pasta do Codex foi alterado; sem push, merge ou deploy.
- **Pasta:** `a worktree do executor`
- **Branch:** `fatia/site-composicao-visual`, HEAD `342c3ec` (igual ao `origin`, árvore limpa no fim da revisão). CI verde no SHA `b7ee1f7`; os commits `9c74f36`, `39967cb` e `342c3ec` não tiveram o CI conferido aqui.
- **Método:** leitura de GOAL.md, CHECKPOINT.md, PROGRESSO.md e ACEITE.csv; leitura de código por três revisores em paralelo (PWA e cache, contratos do backend, acessibilidade e UI), com os achados altos reconferidos por mim no código; capturas do site em 1440 e 390 px feitas antes.
- **Não verificado:** teste ao vivo com axe e Lighthouse (o servidor da porta 3217 parou de responder durante a revisão), leitor de tela, RLS do Supabase, CI dos três últimos commits.

**Veredito: REPROVADO para o portão G-WEB-1 no estado atual.** Há 8 achados altos. A base é boa (validação de resposta por schema, service worker restrito, sem mocks em produção), mas a identidade ainda depende do Supabase legado e a matriz de aceite conta como concluído o que não tem backend.

## Achados altos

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

## Achados médios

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

## O que está correto

- Toda resposta da API passa por validação de schema; casos e upload batem com a API.
- Service worker: cache só de três arquivos públicos, sem `/api/` nem navegação; registro só em produção; sem recarga forçada.
- Tela offline estática, sem dados de caso.
- Sem mocks, MSW ou dados fictícios em produção; sem segredos versionados.
- Carrossel com abas, teclado, pausa e `prefers-reduced-motion`; link de pular conteúdo; headings e textos alternativos.

## Ordem sugerida de correção

Distribuição por portão conforme o plano §31.7.

1. Antes do G-WEB-1: A1, A3 e A8 (pequenos, isolados); de A2, sessão legada só em memória e `window.__supabase` removido; de A7, fim da escrita direta do navegador no registro de auditoria; médios 6 e 7 (chaves de cache com usuário e empresa e revalidação ao voltar pelo histórico), com E2E de troca de empresa.
2. Antes do G-WEB-1: A5 e o médio 1 (matriz honesta, com portão e SHA); A4 tratado por reclassificação das linhas sem backend.
3. No G-WEB-2 (regra de adiamento do plano §29.3), na fatia de autenticação da F1: sessão definitiva por cookie HttpOnly da API (conclusão de A2), A6, registro de auditoria pela API (conclusão de A7) e as rotas de backend de A4. Até lá, o navegador não guarda token nem grava auditoria, e a área autenticada não é aberta a usuário real nem a dado real.
4. Antes do G-WEB-1: médios 3 a 5 (guarda de rotas e erros).
5. Médios 10 a 16 e 18 (acessibilidade e visual), seguindo o plano de design de 24/12.
