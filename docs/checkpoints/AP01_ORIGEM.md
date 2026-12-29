# AP-01 — origem e importação da base

Data: 2026-12-28. Branch: `fatia/ap-01-base-mike`, iniciada diretamente em `fase/app` no commit `f74129f96e0264fc51f2a4e3b0239c5731251132`.

## Cópia original

- Origem pública: `open-legal-products/mike`, commit `46cb7cf6ff566a25e2e711cf7f91385fa170c845`, versão 2.3.0.
- ZIP fornecido pelo dono: SHA-256 `12b398035432791a0a399d3ae54b57268775199b8b71c429bf1dbad04201f647`.
- Commit exclusivamente de importação: `08d2995533265a28eb57bbca936ee9b32decca3b`.
- Árvore oficial, consultada em `git/commits/<commit>`: `08991aa08480f13be2e5f898dba7143ec9fb1c11`.
- `git rev-parse 08d2995:programa`: `08991aa08480f13be2e5f898dba7143ec9fb1c11`.
- Conferência individual de blobs e modos: 2.997 arquivos, 17 executáveis, nenhuma diferença. O índice foi criado sem conversão de finais de linha.
- `programa/LICENSE` (MIT) e `programa/CREDITS.md` preservados integralmente. Isso não constitui parecer sobre todas as dependências distribuídas.
- Esteiras upstream permanecem em `programa/.github/workflows/`, fora da pasta de descoberta de workflows da raiz.

Nenhum arquivo da base foi adaptado, dependência instalada ou script upstream executado nesta importação. A cópia contém funcionalidades que serão desligadas na AP-03 e a marca original que será trocada na AP-04. Ainda não é aplicativo homologado nem instalador Windows.

## Varreduras

Gitleaks 8.30.0 com a configuração da base: exit 0, zero achados. A repetição usando regras padrão e ignorando comentários de dispensa retornou exit 1, com 16 ocorrências. Os valores permanecem redigidos e fora deste documento. Triagem independente identificou 11 ocorrências em fixtures e 5 JWTs de demonstração usados em testes ou para substituir defaults. As seis ocorrências AWS estão em testes de remoção de dados sensíveis e usam identificador com sequência ascendente de teste; a procedência externa não foi validada. Nenhuma chamada foi feita para testar credenciais. Nenhum push desta branch enquanto a revisão da triagem não encerrar.

A comparação inicial usou por engano o campo `sha` da resposta da árvore recursiva como identificador da árvore raiz. Esse campo retornava o commit solicitado; a verificação foi corrigida consultando `tree.sha` no objeto do commit oficial. A comparação individual de todos os arquivos já havia passado e a árvore completa confirmou a igualdade. Não houve alteração do conteúdo para ajustar a verificação.

## Estado

Cópia importada localmente; AP-01 em andamento, sem homologação. Primeira rodada Qwen reprovada: documento ainda não rastreado, hashes públicos mascarados pelo script revisor e binários da cópia reportados como omitidos apesar do filtro de caminhos. O documento será versionado separadamente após o commit exclusivo da cópia. A revisão seguinte usará o commit de importação como base, seguindo a exceção de conferência por soma/lista do GOAL. Antigravity adversarial pendente; aguarda revisão do Claude no portão. G-BASE aberto. Percentual indisponível até AP-10; Etapa 0 estimada em 10 dias de trabalho [H]. Maior risco: serviços e empacotamento Windows ainda não demonstrados.

## Isolamento e próximos gates

A raiz mantém apenas seu workflow `backend.yml`; ele não executa nem referencia `programa/.github`. Não foi instalado executor recursivo de workflows. Não se alteram os arquivos upstream para satisfazer ferramentas futuras hipotéticas: a cópia original deve permanecer íntegra. SBOM e revisão das licenças efetivamente distribuídas continuam pendentes, antes de distribuição/homologação.

## Rastreabilidade da triagem

| Regra | Arquivo relativo a programa | Linhas | Uso confirmado por inspeção independente |
|---|---|---|---|
| jwt | backend/src/__tests__/supabaseJwtSecret.test.ts | 20 | Entrada de demonstração em casos recusados pelo guard |
| jwt | backend/src/lib/__tests__/runtimeConfig.test.ts | 34, 36 | Defaults de demonstração no teste do validador de configuração |
| generic-api-key | backend/src/lib/llm/pi/pi.providers.test.ts | 194, 203, 212, 221 | Cabeçalhos esperados, fetch substituído e servidor de teste loopback |
| aws-access-token | backend/src/lib/observability/sentry.test.ts | 828, 846, 849 | Evento fabricado e asserção de remoção dos valores |
| aws-access-token | packages/client/src/sentryEvent.test.ts | 354, 372, 375 | Mesmo teste de remoção no cliente |
| jwt | scripts/lib/local-secrets.sh | 241, 242 | Sentinelas públicas para reconhecer/substituir defaults |
| generic-api-key | word-addin/e2e/auth.spec.ts | 147 | Login interceptado por fixture Playwright |

A varredura estrita permanece exit 1 com 16 ocorrências; a triagem não muda o resultado bruto para PASS nem comprova ausência universal de segredos. Não se alterou a configuração de detecção do repositório.

Conferência independente do agente Dirac: comparação integral de `git ls-tree -r --full-tree 08d2995:programa` com o manifesto local da API oficial, sem filtro; 2.997/2.997 blobs, zero divergências de caminho, modo, tipo ou hash, exit 0. O agente não reconsultou a origem remota; essa consulta foi feita pelo orquestrador.

Adendo da triagem independente: as seis ocorrências AWS usam o mesmo identificador em fixtures determinísticas. A sequência sintética foi conferida localmente; nenhuma API externa foi consultada. A segunda rodada Qwen manteve achados altos sobre encerramento da triagem e evidência redigida, além de falhar no formato de resposta exigido pelo parser. AP-01 permanece local e não integrada; terceira rodada ainda não executada.
