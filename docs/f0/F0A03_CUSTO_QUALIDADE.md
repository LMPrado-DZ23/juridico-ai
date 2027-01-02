# F0-A-03 — Custo, qualidade e limites de operação

**Estado:** `STATIC/NOT_VERIFIED` — não-PASS; protocolo de medição sem preço,
promessa de desempenho ou benchmark já executado.

**Rastreabilidade:** F0-A-03/AP-21; depende da LOC-0 e impacta G-APP-2.

## Ordem da medição

O protocolo, corpus sintético e máquina de referência devem ser definidos antes
da escolha da LOC-0. Um rascunho do ADR de medição congela esses critérios antes
da baseline; o ADR final da LOC-0 apenas consolida a decisão. Mede-se cada
candidato disponível como baseline; depois que a LOC-0 fixar os componentes,
repete-se a medição no empacotamento real. Assim,
a escolha não é feita por aparência ou por custo não comprovado. Cada execução
registra máquina, versão, commit, sistema operacional, corpus, configuração,
duração, RAM máxima, disco, erros e artefatos, sem dados pessoais.

| Cenário | Corpus | Medidas | Aceite a congelar no ADR antes da execução |
|---|---:|---|---|
| ingestão pequena | 1.000 páginas | tempo total, p95/página, RAM, disco, CER/WER contra gabarito e páginas encaminhadas à conferência | limite de tempo/RAM/disco, CER/WER e percentual de conferência congelados no ADR; 3 repetições |
| ingestão média | 5.000 páginas | mesmas medidas, fila e retomada, CER/WER e páginas encaminhadas à conferência, 3 repetições | limites de tempo/RAM/disco, CER/WER e percentual de conferência; nenhum item perdido ou duplicado |
| ingestão grande | 20.000 páginas | mesmas medidas, falhas e recuperação, CER/WER e páginas encaminhadas à conferência, 3 repetições | limites de tempo/RAM/disco, CER/WER e percentual de conferência; concluir ou falhar explicitamente sem corromper estado |
| consulta | corpus sintético indexado de tamanho congelado no rascunho do ADR | p50/p95, precisão e recall contra gabarito, abstenção e RAM | limiares, versão do gabarito, 3 repetições e máquina |
| exportação | peça sintética aprovada | tempo, tamanho, perfil PDF/A, acessibilidade e hash, em 3 repetições | perfil PDF/A, ferramenta, limites de tempo/tamanho e critério de acessibilidade congelados no ADR |

Sem os limites congelados, o resultado é observação, não aprovação.

## Qualidade mínima observável

- página ilegível ou abaixo do limiar de CER/WER congelado no ADR fica para
  conferência e não conta como lida automaticamente;
- erro de OCR, ZIP, banco ou modelo produz estado recuperável e auditável;
- repetição não duplica página, documento, evento ou operação;
- nenhuma métrica é inferida de resposta de modelo sem fonte;
- cada degradação aponta componente e cenário, sem esconder falhas em média.

## Custo

Não há preço de provedor, custo de execução, nuvem ou licença confirmado aqui.
Para cada componente, registrar licença, execução local, armazenamento,
manutenção e dependência externa. Esta missão não anuncia cobrança; custo aqui
significa recurso técnico e de construção, não preço ou promessa comercial.
Serviço que exija contrato fica `BLOQUEADO_POR_DONO`, com alternativa local e
risco.

## Fechamento

Conforme a decisão registrada no `GOAL.md`, esta missão não anuncia cobrança;
essa premissa não substitui a análise de licenças ou custos técnicos. O
fechamento exige relatório reproduzível, scripts versionados, saída sem dados pessoais,
revisão independente e ADR da LOC-0 atualizado. Até lá, permanece
`STATIC/NOT_VERIFIED` e não altera a matriz nem os portões.

## Complemento de auditoria · 02/01/2027

O protocolo existente cobre os tamanhos de LOC-0. Nenhuma execução de
benchmark, medição de custo ou aprovação foi realizada nesta passada.
O [ADR proposto](../adr/ADR-023-protocolo-evidencias-f0a.md) registra a
ordem de decisão e as condições de reprodução.

Antes de medir, registrar CPU, RAM, disco livre, Windows, versões e hashes,
corpus sintético e gabarito versionados, carga concorrente e limites de
aceite assinados pelo responsável. Separar custo de aquisição/licença,
armazenamento, processamento local, manutenção e eventual provedor remoto.
Sem cotação ou medição não atribuir valor monetário. Registrar unidades,
três repetições individuais e falhas, inclusive retomada e duplicidade.
Para OCR, relatar CER/WER e encaminhamento humano com denominador.
Para consulta, registrar precisão/recall e abstenção com gabarito conhecido.
Para exportação, conferir hash, perfil e leitura acessível do arquivo.
Revisor e resultados permanecem pendentes. Estado `STATIC/NOT_VERIFIED`.
