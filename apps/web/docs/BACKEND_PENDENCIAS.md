# DZ23 Jurídico AI — Pendências de Backend

Atualizado em: 2026-12-18.
Escopo: operações que o frontend precisa e que **não existem hoje no repositório**.

## Como ler

- Motor alvo (E1): FastAPI/Python, monólito modular + workers Python; PostgreSQL com pgvector/FTS; S3/MinIO; fila PostgreSQL com `SKIP LOCKED`.
- Não criar backend paralelo em Edge Functions para substituir o motor Python.
- Nenhum endpoint abaixo deve ser tratado como existente: até a implementação, a interface mostra indisponibilidade honesta e bloqueia a ação sensível.
- A API é responsável por autorização, estado, custo, MFA, upload e gravação. A interface nunca concede aprovação sozinha.

## Bloco 3 — Upload e inventário

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Iniciar upload multipart | `POST /api/v1/processos/{id}/uploads` devolve `upload_id`, tamanho de parte e URLs temporárias por parte | Limite provisório E9: 2 GB/arquivo, 20 GB/processo, 20.000 páginas, 500 arquivos; só PDF/PDF-A, TIFF, JPEG, PNG e ZIP no piloto | 403 sem vínculo com o processo; 409 acima da cota; 413 acima do limite; 422 formato fora do piloto | Armazenamento S3/MinIO, política de cota | RQ-16 (2 GB interrompido e retomado) |
| Confirmar parte, concluir e abortar | `POST /api/v1/uploads/{upload_id}/parts`, `/complete`, `/abort` | Retomada sem reenviar parte já confirmada; conclusão idempotente | 409 estado inválido; 410 URL expirada | Serviço de armazenamento | RQ-16 |
| Validar ZIP | `POST /api/v1/uploads/{upload_id}/zip/validacao` devolve tamanho descompactado, cota restante, entradas, profundidade e suspeita de compressão | Caminhos inválidos e links simbólicos rejeitados pelo backend; exceção administrativa só onde a política permitir e sempre registrada | 422 com motivo; 403 para exceção fora da política | Política de cota e de exceção | RQ-17 |
| Consultar inventário | `GET /api/v1/processos/{id}/inventario` devolve contagem por arquivo (aceito, enumerado, falhou, ilegível) e por página (pendente, processando, pronta, falhou, ilegível) | Zero páginas conta como falha; contabilizada não significa legível | 404 processo sem vínculo | Fila de jobs e OCR | RQ-17, RQ-20 |
| Aceitar inventário com falhas | `POST /api/v1/processos/{id}/inventario/aceite` com lista de falhas, justificativa e evento MFA novo | Grava manifesto e ressalva na minuta; bloqueado enquanto houver pendentes ou processamento | 403 sem MFA novo; 409 com páginas pendentes | Serviço de MFA, trilha | RQ-20 |
| Deduplicação por empresa | HMAC do hash do arquivo com chave própria da empresa | Reenvio no mesmo processo é idempotente e sem nova cobrança; novo processo reaproveita só a extração neutra; nunca revelar existência de arquivo de outra empresa | Resposta neutra para arquivo de outra empresa | Cofre de chaves | Teste de isolamento |
| Consultar cotas | `GET /api/v1/empresas/{id}/cotas` devolve armazenamento, páginas/mês, concorrência e IA/mês, com alerta em 80% | Fila e tempo estimado só quando retornados pelo servidor | 403 fora da empresa | Política de cota | RQ-12 |

## Bloco 4 — Grafo, provas e pesquisa

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Matriz alegação × prova | `GET`/`POST /api/v1/processos/{id}/matriz-provas` com estados documentado, alegado, inferido, contraditório e ausente | Justificativa revisável, fonte, página e versão; classificação de peças precede chamada de IA | 409 edição concorrente | Classificação de peças | RQ-19 |
| Validar citação | `POST /api/v1/citacoes/validar` devolve estado entre CONFIRMADA, SUBSTITUÍVEL, FORÇADA, INEXISTENTE, REVOGADA, CONTRADITÓRIA, INDISPONÍVEL e NÃO CONFIRMADA | Estado escrito pelo validador, nunca pelo modelo ou pela interface; em dúvida, NÃO CONFIRMADA com motivo; RQ-05 confere existência, vigência, página e trecho; RQ-05b trata pertinência com revisão humana | 422 citação sem página ou versão | Base de legislação e precedentes | RQ-19 |
| Busca textual e vetorial autorizada | `GET /api/v1/pesquisa` com filtros de tribunal, data, vigência e fonte | Devolve cobertura, licença, atualização, trecho e escopo efetivo da busca; DataJud público fornece metadados, sem garantia de inteiro teor | 403 fora do escopo autorizado | pgvector e FTS | RQ-19 |

## Bloco 5 — Sala de debate

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Iniciar, pausar, retomar e cancelar debate | `POST /api/v1/processos/{id}/debates` e endpoints de job com ID, estado, lease e idempotência | Até 3 rodadas, teto em tokens e R$ 25 por processo configurável; Defesa e Crítico em provedores distintos, Avaliador em terceiro, Auditor com validador determinístico; sem papel Juiz | 409 chamada cobrada duplicada; 402 acima do teto | Gateway de IA, fila | RQ-20 |
| Registrar intervenção humana | `POST /api/v1/debates/{id}/intervencoes` com identidade e versão | Intervenção fica registrada entre rodadas e pode ser revisada | 409 debate encerrado | Trilha de auditoria | RQ-20 |
| Identidade do modelo | Resposta traz modelo solicitado e modelo efetivamente retornado | Divergência sinalizada; nenhuma troca silenciosa; sem dados suficientes, debate permanece opcional | 502 provedor divergente | Gateway de IA | RQ-20 |

## Bloco 6 — Minuta e decisão humana

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Estados da minuta | `GET`/`PATCH /api/v1/minutas/{id}` com rascunho, em revisão, devolvido, aprovado e exportado | Edição invalida a aprovação anterior; referências clicáveis com versão, página e offsets | 409 versão desatualizada | Serviço de minuta | RQ-20 |
| Fila de aprovação | `GET /api/v1/aprovacoes?status=pendente` com versão exata, hash canônico, vínculos de citação, alçada, teses descartadas e instrução | Revisor só decide depois de abrir a versão | 403 fora da alçada | Política de alçada | RQ-20 |
| Registrar decisão humana | `POST /api/v1/minutas/{id}/decisao` com advogado/OAB, teses, instrução, alçada em reais, versão da política, evento MFA, horário, hash da trilha e hash aprovado | Servidor valida evento MFA, sessão, alçada e hash; janela padrão de 2h, de 30min a 4h, revogada ao trocar IP/dispositivo/sessão ou após 15min de inatividade | 403 MFA ausente ou expirado; 409 hash diferente | Serviço de MFA, trilha | RQ-20 |
| Exportar DOCX | `POST /api/v1/minutas/{id}/exportacao` | Somente pelo serviço autorizado; rascunho identificado; bloqueada por citação INEXISTENTE, REVOGADA, FORÇADA ou CONTRADITÓRIA; NÃO CONFIRMADA e INDISPONÍVEL exigem liberação humana com justificativa, MFA novo e manifesto | 409 condição bloqueante | Serviço de exportação | RQ-20 |

## Bloco 7 — Configurações e custos

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Painel de custos | `GET /api/v1/custos` por caso, usuário e empresa, com faixas de páginas | Custos estimados separados dos medidos; conciliação mensal RQ-12 ±10%; nenhum valor gerado por LLM | 403 fora da empresa | Medição de uso | RQ-12 |
| Pseudonimização no gateway | Marcadores estáveis por caso, com mapa cifrado separado e restrito ao serviço de minuta | Cobre nomes, CPF/CNPJ, RG, OAB, endereço, telefone, e-mail, contas/cartões, placas, processos de terceiros, nomes de arquivos e metadados; bloqueia payload acima do limiar de risco; pseudonimizado não significa anônimo | 422 payload bloqueado, sem revelar dados | Gateway de IA | RQ-24 |
| Caso sigiloso | Política de dados com `segredo_de_justica` | Modelo local ou contrato/região aprovados; sem aprovação, IA desligada; nunca enviar autos completos aos modelos | 403 IA desligada | Política de dados | RQ-24 |

## Bloco 8 — Auditoria e privacidade

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Consultar trilha | `GET /api/v1/auditoria` filtrável, com evidência de integridade | Append-only assinado, cópia WORM e âncora externa; administrador não reescreve eventos; chave de auditoria preservada | 403 fora do escopo | KMS, object lock | Teste de integridade |
| Solicitações de titulares | `GET`/`POST /api/v1/privacidade/solicitacoes` | Acesso, correção e eliminação sujeitos a retenção, legal hold e autorização; eliminação criptográfica só após a retenção | 409 sob retenção | Política de retenção | Teste de retenção |

## Bloco 9 — Central MCP

| Operação | Contrato esperado | Política | Erro esperado | Dependência | Teste |
| --- | --- | --- | --- | --- | --- |
| Servidor MCP | stdio local e Streamable HTTP remoto, com OAuth validando emissor, audiência, validade e escopos | Empresa derivada da identidade em cada chamada; tentativa de escolher tenant por payload é ignorada ou rejeitada | 403 escopo insuficiente | API FastAPI | Teste de isolamento |
| Ferramentas de leitura | `buscar_processos`, `consultar_processo`, `listar_documentos`, `ler_pagina`, `buscar_evidencias`, `consultar_matriz_provas`, `buscar_legislacao`, `buscar_precedentes`, `validar_citacao`, `consultar_debate` | Schemas, limites e logs com hashes de entrada e saída | 403 processo de outra empresa | API FastAPI | Teste de isolamento |
| Ferramentas de escrita controlada | `iniciar_debate`, `cancelar_debate`, `criar_rascunho`, `solicitar_aprovacao` | Nunca aprovar em nome de humano; idempotência por chamada | 403 operação não permitida | API FastAPI | Teste de isolamento |

## Bloco 12 — Testes e portões

- RQ-16, RQ-17, RQ-19 e RQ-20 exigem ambiente autorizado, hardware e workers declarados; o frontend apenas planeja.
- Corpus sintético versionado (20.000 páginas, 500 arquivos, 20 GB, 60% digitalizadas) e 60 casos sintéticos; nenhum dado real em logs, testes ou repositório público.
- O limite anunciado na interface é o efetivamente validado pelo RQ-17.
