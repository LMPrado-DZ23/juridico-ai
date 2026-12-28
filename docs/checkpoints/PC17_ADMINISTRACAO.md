# PC-17 — Entrada e administração

## Estado

IMPLEMENTADA parcialmente e VERIFICADA_LOCALMENTE nos testes focais. Base `3f75ca1`, branch `fatia/pc17-administracao`. Sem commit ou publicação.

## Escopo e limites

- Entrada com ajuda navegável e aviso de conectividade. Avisos do escritório aguardam contrato.
- Login com preenchimento automático e bloqueio de envio offline ou durante outra tentativa. O backend de autenticação permanece inalterado.
- Perfil somente leitura da sessão. Edição, avatar e senha aguardam contrato autorizado.
- Administração mostra permissões da sessão e informa a indisponibilidade de convites e alterações de papéis. Provedores, cotas e orçamento de IA permanecem indisponíveis.
- Central de IA exige `ai.view` e auditoria exige `settings.view` na interface. A autorização efetiva continua sendo responsabilidade do servidor. A trilha permanece indisponível enquanto o contrato correspondente não estiver homologado.
- Não foram criadas rotas globais, operações de backend ou dados sintéticos na aplicação.

## Evidências locais

- EVIDENCE: `npm run typecheck` em `apps/web` | PASS | exit 0.
- EVIDENCE: ESLint nos seis arquivos de página alterados e em `tests/pc17-administracao.test.tsx` | PASS | exit 0.
- EVIDENCE: `npm run test -- tests/pc17-administracao.test.tsx` em `apps/web` | PASS, 6 testes | exit 0.
- EVIDENCE: `git diff --check` | PASS | exit 0.

## Pendências

Build, E2E autenticado, inspeção visual em 1440 × 900 e 390 × 844, axe e revisão independente não foram executados nesta fatia. As permissões foram testadas com sessão simulada em teste de componente, sem comprovação de isolamento no servidor. Nenhum portão foi aprovado. Retomar com build, E2E e revisão independente antes da homologação.
