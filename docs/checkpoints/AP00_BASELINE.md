# AP-00 — baseline da missão Windows

Data: 2026-12-28. Base inspecionada: `f74129f96e0264fc51f2a4e3b0239c5731251132`.

A pasta principal começou limpa em `fase/app`, igual a `origin/fase/app` após fetch. Trabalho corrente em `fatia/ap-00-baseline`. Nenhum portão homologado.

| Verificação executada | Resultado |
|---|---|
| `npm.cmd run check:plano` | PASS, 8 testes, exit 0 |
| `uv run --offline --no-sync --project apps/api pytest -c pytest.ini apps/api/tests --ignore=apps/api/tests/integration --strict-config --strict-markers -ra --basetemp <temporário exclusivo>` | PASS, 42 testes, exit 0; Windows/Python 3.12.10 |
| `uv run --offline --no-sync --project apps/api ruff check apps/api/src apps/api/tests` | PASS, exit 0 |
| `uv run --offline --no-sync --project apps/api ruff format --check apps/api/src apps/api/tests` | PASS, 39 arquivos, exit 0 |
| `git diff --check` | PASS, exit 0 |
| CI da base, run [52411703446](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52411703446) | PASS no SHA da base; inclui PostgreSQL real no Linux; não comprova Windows |

Ferramentas verificadas: Node 26.13.1, Python 3.12.10, uv 0.13.9, Git 2.56.0.windows.4 e Gitleaks 8.30.0.

## Origem da base

ZIP ignorado pelo Git, SHA-256 `12b398035432791a0a399d3ae54b57268775199b8b71c429bf1dbad04201f647`.
Comparação com a árvore recursiva oficial do repositório `open-legal-products/mike`, commit `46cb7cf6ff566a25e2e711cf7f91385fa170c845`, obtida pela API GitHub. Para cada arquivo, comparados o identificador Git do conteúdo e o modo executável. Resultado: 2.997 arquivos esperados, 2.997 encontrados, zero ausentes, extras ou divergentes. A cópia em `programa/` e sua verificação no índice são da AP-01.

## Correção e limites

O CI selecionava somente dois módulos unitários. A alteração passa a coletar todos os testes fora de `integration`, também excluindo explicitamente o marcador `integration`. A etapa PostgreSQL permanece separada e inalterada. `pytest.ini` existe na raiz e declara esse marcador. Os sete módulos antes omitidos estão incluídos nos 42 casos locais.

Dois agentes independentes inspecionaram origem/portabilidade e API/CI, sem editar. A inspeção detectou que o empacotamento completo da base ainda é específico de macOS ARM64; a viabilidade Windows será demonstrada nas AP-02 a AP-05.

O aviso de depreciação `anyio.abc.BlockingPortal` permanece. Uma primeira execução apresentou erro de limpeza de temporário no encerramento; a repetição com diretório exclusivo terminou com exit 0 sem esse erro. Não foi atribuída causa definitiva ao temporário anterior.

Qwen aprovou duas rodadas sem alto/crítico. Recomendações incorporadas: exclusão explícita do marcador e registro dos comandos. Revalidação Qwen final aprovada; Antigravity sem parecer válido após duas tentativas, exit 3; integração em fase/app pendente. CI do novo commit pendente. Percentual indisponível até a AP-10. Prazo da Etapa 0: 10 dias de trabalho [H], sujeito à viabilidade Windows; sem previsão validada para toda a missão.

## Verificações complementares após revisão

O comando exato da etapa unitária final foi executado: `uv run --locked --project apps/api pytest -c pytest.ini apps/api/tests --ignore=apps/api/tests/integration -m "not integration" --strict-config --strict-markers -ra`. Resultado: 42 aprovados, exit 0. O encerramento voltou a apresentar `PermissionError` na limpeza do diretório compartilhado antigo do pytest. Portanto, esse comando não tem encerramento livre de avisos neste ambiente Windows; a execução com temporário exclusivo passou sem o erro. Nenhum diretório alheio foi removido para mascarar o aviso.

O mesmo comando de seleção, com `--offline --no-sync` e `--basetemp` exclusivo, também passou 42/42, exit 0. A diferença de preparação de ambiente está explicitada, sem tratá-la como CI remoto.

Conferência dos achados Qwen: todos os sete módulos atualmente em `tests/integration` declaram `pytestmark = pytest.mark.integration`; a hipótese de um teste atual omitido por ausência desse marcador não se confirmou. O arquivo `pytest.ini` existe na raiz e o comando foi exercitado a partir dela. A etapa PostgreSQL não mudou nesta correção. Nenhum achado crítico ou alto reportado; a inspeção não garante a classificação de futuros testes.

Gitleaks 8.30.0 executado sobre a árvore extraída completa da base, com redação de valores no relatório: exit 0, zero achados. Isso não é garantia de ausência absoluta de segredos. Não há `.env` real na árvore: somente quatro arquivos de exemplo. Nenhum script da base foi executado.
