# PC16 — Peças, citações e aprovações

## Escopo

Interface web de minutas e fila de revisão, busca de referências, edição por versão e ações humanas vinculadas ao hash. Referências do programa consultadas por `git show c43f20a:docs/goals/GOAL_PROGRAMA_PC.md` e `git show HEAD:docs/goals/GOAL_FRONTEND_CODEX.md`.

## Critérios e limites

| ID | Critério | Verificação | Estado |
| --- | --- | --- | --- |
| PC16-01 | Busca de citações e exibição de fonte, página e estado | teste pc16 | Local |
| PC16-02 | Bloqueio por fonte, permissão, conexão e versão | teste pc16 | Local |
| PC16-03 | Confirmação humana e repetição idempotente | teste pc16 | Local |
| PC16-04 | Exportação vinculada à versão aprovada e manifesto | teste de bloqueio local | Parcial |
| PC16-05 | Força sem percentual e nível oculto até RQ-72b | inspeção da interface | Local |
| PC16-06 | Autorização, MFA, isolamento, arquivo exportado e validação visual reais | API e homologação | Não verificado |

A lista utiliza o contrato existente de minutas. A fila é filtrada pelo estado retornado. A interface exige versão, hash e referências para as ações. Os nomes de permissões de edição, aprovação e exportação seguem a convenção `draft.*` e precisam ser confirmados na integração. O servidor deve validar identidade, alçada, MFA novo, idempotência e hash. O contrato de exportação registrado descreve manifesto, sem contrato de entrega de arquivo confirmado. O recebimento do manifesto não comprova geração ou download de DOCX/PDF.

## Evidências

- Vitest focal inicial, 4 testes aprovados, exit 0.
- TypeScript `tsc --noEmit` passou após correção da inferência da lista e do teste, exit 0. Lint focal dos três arquivos passou, exit 0. Vitest focal repetido, 4 testes passaram, exit 0.
- Lint inicial falhou por formatação. Prettier aplicado aos três arquivos de interface e teste. A nova execução de ESLint passou.

## Pendências

Executar E2E autenticado com API real, conferir resposta e entrega dos arquivos, revisar permissões e fluxos MFA, validar visualmente em desktop e celular. Revisão independente e G-WEB-3 permanecem pendentes. Nenhuma publicação ou integração de branch realizada.


## Correções PC16 — revisão R01/R02/R03/R05 e A01

- A seleção usa botões com estado pressionado acessível. Alterações locais exigem confirmação antes da troca e permanecem no editor enquanto o espaço de trabalho estiver montado.
- Os painéis visitados permanecem montados durante a navegação. A repetição de decisão ou exportação incerta usa a chave e o corpo originais, inclusive após troca de seleção. A identidade autenticada delimita o espaço de trabalho.
- A interface identifica as citações bloqueantes e informa ausência de versão, hash ou fontes. A confirmação humana continua explícita.
- O esquema de resposta compartilhado admite devolvido. O catálogo web descreve somente a rota esperada de aprovação e marca a verificação contra a API como falsa. A documentação de pendências descreve decisão humana como contrato esperado. Não foi encontrado comando tipado verificado de devolução no escopo pesquisado. A interface informa a indisponibilidade e não fabrica endpoint ou evento MFA.
- Evidência local — Vitest focal dos dois arquivos PC16, 7/7 testes, exit 0. TypeScript do workspace web, exit 0. ESLint focal dos cinco arquivos de código e teste, exit 0.
- Limites — testes com API simulada para comportamento da interface. MFA, autorização, isolamento real, exportação de arquivos, E2E autenticado e revisão independente seguem sem homologação. A chave é mantida em memória durante a navegação entre seleções, sem persistência após recarga, saída ou desmontagem do espaço de trabalho. O servidor precisa garantir idempotência e validar hash, alçada e sessão.
- Sem commit, push, PR, merge ou publicação.