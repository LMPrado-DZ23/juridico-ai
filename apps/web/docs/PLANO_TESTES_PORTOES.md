# Bloco 12 — Plano de testes e portões

> Estado deste documento: **planejamento**. Nenhum item foi executado.
> Nenhum resultado deste arquivo deve ser lido como PASS. Onde não há
> execução registrada, o estado é `não executado` ou `pendente de backend`.

## 0. O que não foi executado nesta fatia

- Build, lint e TypeScript do projeto: **não executados** (sem acesso ao terminal).
- Testes existentes do repositório: **não executados**.
- Testes de isolamento real no backend (RLS, objetos, busca/FTS, cache, filas,
  workers, vetores, exportações, backups, telemetria, deduplicação): **não executados**.
- RQ-16 (upload de 2 GB interrompido e retomado): **não executado**.
- RQ-17 (corpus sintético de 20.000 páginas): **planejado, não executado**.
- RQ-19 (citações em 10.000 páginas): **não executado**.
- RQ-20 (falhas parciais): **não executado**.
- CI com SAST/SCA, segredos, licenças e SBOM: **não configurado nesta fatia**.

Regra: só declarar PASS com evidência do ambiente autorizado. Ausência de
teste é `não executado`, nunca `aprovado`.

## 1. Testes a acrescentar (ainda não escritos)

Cada item abaixo tem o comportamento esperado; a escrita do teste depende do
código de backend correspondente existir.

| Área | Teste | Resultado esperado | Dependência |
| --- | --- | --- | --- |
| Navegação | Rotas do piloto acessíveis por teclado e anunciadas ao leitor de tela | Controles identificáveis, estados anunciados | — |
| Autorização | Rota e ação sem permissão | Estado `sem permissão`, nenhuma ação sensível | Serviço de autorização |
| Visualizador | Página citada sob demanda | Carrega a página exata citada, com versão | Serviço de documentos/páginas |
| Inventário | Inventário de peças do processo | Inventário completo ou marcado como falho | Serviço de inventário |
| MFA | Aprovação e exportação com MFA fora da janela | Bloqueado pelo servidor | Serviço de MFA/sessão |
| Citações | Citação com página errada | Condição bloqueante; sem aprovação até corrigir | Validador RQ-05 |
| Edição após aprovação | Minuta editada depois de aprovada | Aprovação anterior perde validade | Serviço de minuta |
| MCP | Solicitação de aprovação e processo de outra empresa | Só solicitação permitida; nunca aprovação; sem acesso a outra empresa | Servidor MCP |
| Falhas de API | Endpoint ausente, 4xx, 5xx, timeout | Indisponibilidade honesta, sem sucesso simulado | — |

## 2. RQ-16 — upload de 2 GB interrompido e retomado

Planejado, não executado. O teste precisa:

1. iniciar upload de arquivo de 2 GB;
2. interromper a conexão no meio;
3. retomar;
4. conferir integridade do arquivo final e ausência de duplicata.

Dependência: serviço de upload com retomada por parte, checksum e
idempotência. Sem esse serviço, o item fica `pendente de backend`.

## 3. RQ-17 — corpus sintético versionado

Planejado, não executado. Execução somente em ambiente autorizado.

Parâmetros do plano:

- 20.000 páginas, 500 arquivos, 20 GB;
- 60% das páginas digitalizadas por padrão;
- 3 repetições;
- hardware e número de workers declarados no resultado;
- métricas: p95, memória, custo e falha por página.

Metas [H] (não são resultados):

- primeiras páginas em menos de 2 min;
- 1.000 páginas digitalizadas com p95 abaixo de 20 min;
- 20.000 páginas com p95 abaixo de 6 h.

Regra: o limite anunciado ao usuário é o efetivamente validado. Enquanto não
houver medição, nenhum limite de volume ou tempo pode ser prometido na tela.

## 4. RQ-19 e RQ-20

- RQ-19: validação de citações em 10.000 páginas. Planejado, não executado.
- RQ-20: cobertura de falhas parciais, OCR ruim, provedor divergente do
  solicitado, edição concorrente e exportação falha. Planejado, não executado.

## 5. RQ-24 — pseudonimização

Metas a medir (não medidas): recall ≥ 99% para CPF/CNPJ, e-mail, telefone e
contas; ≥ 95% para nomes e endereços; falso negativo máximo de 1% por payload
em identificadores diretos. Testar nomes raros, variantes, OCR e risco de
inferência. O bloqueio de payload acima do limiar de risco é exibido sem
revelar dados.

## 6. Portões G1–G9

| Portão | Condição | Estado |
| --- | --- | --- |
| G1–G6 | Portões do plano completo | Não verificados nesta fatia |
| G7 | Sem advogado revisor, sem piloto | Não há revisor cadastrado: piloto não autorizado |
| G8 | Sign-off jurídico antes da F3 | Pendente |
| G9 | Pentest, restauração e RIPD antes do piloto | Pendente |

## 7. Portões do agente

- G-A1: push/PR somente em `fatia/*` e `fase/*`. Merge na main pelo agente é
  proibido. Verificar CI antes de promover. **Nenhum push ou PR foi feito.**
- G-A2: repositório público sem segredos nem dados pessoais. Nenhum dado real,
  segredo ou mapa de reidentificação deve entrar em código, log ou teste.
- G-A3: Ralph Loop no fluxo de execução quando disponível e autorizado.
- G-A5: registrar custo por fatia e fase; alertar acima de 3× a estimativa.
  Custo desta fatia: não medido.
- Não publicar produção.
- CI: SAST/SCA, varredura de segredos, licenças e SBOM. Nenhuma aprovação
  automática por agente.

## 8. Plano de avaliação §13

- 60 casos sintéticos e 30 reais pseudonimizados, somente quando autorizados.
- Separação 50/20/30.
- Avaliação cega por dois advogados.
- Comparação com outro produto só quando autorizada e equivalente.
- Não alegar superioridade sem estudo.

Estado: não iniciado. Nenhum dado real foi usado.

## 9. Pendências de backend que bloqueiam os testes acima

- Serviço de minuta: decisão humana, aprovação, invalidação por edição,
  exportação DOCX, manifesto.
- Validador de citações (RQ-05) e revisão de pertinência (RQ-05b).
- Serviço de MFA e sessão, com janela configurável de 30 min a 4 h.
- Serviço de inventário de peças.
- Serviço de upload com retomada e idempotência.
- Servidor MCP com OAuth, derivação de empresa pela identidade e logs com
  hashes de entrada e saída.
- Gateway de inferência com pseudonimização e mapa cifrado separado.
- Trilha de auditoria append-only com evidência de integridade.
- Jobs com ID, estados, lease, retry limitado, cancelamento e reconciliação de
  chamadas cobradas.

## 10. Registro de problemas

Formato obrigatório para cada problema encontrado:
reprodução, causa raiz, arquivo, correção, impacto e resultado.

Nenhum problema registrado nesta fatia, porque nenhum teste foi executado.

## 11. Escopo do piloto

Site responsivo funcional **não** equivale a aplicativo nativo (EXE/APK/iOS)
nem a motor completo homologado. Navegação integral de autos grandes e
aplicativos nativos ficam para fase 2/F6.
