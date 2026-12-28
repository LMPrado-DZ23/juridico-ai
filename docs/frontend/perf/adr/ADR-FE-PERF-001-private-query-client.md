# ADR-FE-PERF-001 — React Query apenas na área privada

**Data:** 2026-12-23  
**Estado:** Implementada localmente; ainda sem revisão independente ou CI do SHA.

## Contexto

O router criava `QueryClient` e adicionava-o ao contexto da raiz, enviando código React Query junto da inicialização do site público. As rotas públicas não usam essa consulta. No Web, o limite e a privacidade dos fluxos internos devem permanecer intactos.

## Decisão

Remover o `QueryClient` do contexto global. Carregar `PrivateArea` de forma lazy somente para rotas da aplicação interna. Dentro dela, criar o cliente, instalar `QueryClientProvider` e manter a assinatura `onAuthStateChange` com limpeza de queries não-session e invalidação do router.

## Consequências

- A superfície pública não inicia o cliente React Query nem a área de navegação interna.
- O chunk `PrivateArea` aparece separado no build (28.845 bytes brutos).
- Eventos de auth continuam sob a área privada; nenhuma API, role, RLS ou contrato foi alterado.
- A inicialização da área privada passa pelo fallback Suspense existente.
- A migração precisa ser revista com sessão real e comportamento de auth, indisponibilidade de Supabase, navegação entre público/privado, logout e troca de usuário/tenant.
- A performance Lighthouse não demonstrou melhora uniforme; esta decisão é justificada pelo isolamento estrutural, não por alegação de ganho de score.

## Verificação

`npm run typecheck`, ESLint focal e `npm run build` passaram; teste E2E novo de ausência de scripts privados na rota pública e carregamento ao entrar em `/processos` passou em Chromium, Firefox, WebKit e Chromium mobile. A suíte completa após este split e a autenticação real ainda precisam de validação. Lighthouse de 27 coletas falha performance em cinco rotas; sem CI remota e sem revisão independente.

