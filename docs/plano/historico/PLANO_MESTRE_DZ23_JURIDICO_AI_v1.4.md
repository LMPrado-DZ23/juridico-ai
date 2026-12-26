# DZ23 Jurídico AI — Plano Mestre v1.4 (emendas da rodada 1 do debate)

**Data:** 17/12/2026 · **Base:** v1.2 + v1.3 (mesma pasta). A v1.4 **prevalece** sobre elas onde houver conflito.
**Rodada 1:** Codex 7,2 (não aprova, 8 altas) · DeepSeek 7,0 (não aprova, 8 altas) · Gemini 7,8 (não aprova, 4 altas). Claude (autor) aceita as objeções abaixo, com as ressalvas indicadas.
**Requisito novo do dono:** autos grandes (§A).

Convenção: [H] hipótese · [D] decisão do dono · [R] regra fixa. Cada emenda cita os IDs das objeções que resolve.

---

## A. Autos grandes e arquivos pesados — requisito do dono [R]

**Premissa corrigida:** o caso típico **não** é 150 páginas. O sistema deve suportar autos de **milhares de páginas**, com vários arquivos por processo e digitalizações pesadas.

**Metas de capacidade do piloto [H, validar na F0 com amostras reais de tamanho]:**
| Item | Meta mínima | Configurável por empresa |
|---|---|---|
| Arquivo único | até 2 GB | sim |
| Total por processo | até 20 GB | sim |
| Páginas por processo | até 20.000 | sim |
| Arquivos por processo | até 500 | sim |
| Formatos no piloto | PDF (digital e digitalizado), PDF/A, TIFF/JPEG/PNG, ZIP de autos | áudio/vídeo de audiência: fase 2 |

**Upload:**
- Envio **direto ao armazenamento de objetos** por URL assinada e temporária, em **partes (multipart) retomáveis**: queda de conexão não perde o que já subiu.
- Verificação de integridade por parte e SHA-256 do arquivo inteiro calculado em streaming.
- Barra de progresso real, pausa/retomada, envio em segundo plano e aviso ao terminar.
- Deduplicação por hash: o mesmo arquivo enviado duas vezes não é reprocessado nem cobrado de novo.
- ZIP: extração em ambiente isolado com limites de taxa de compressão, número de entradas e profundidade (contra zip bomb, T-02).

**Processamento:**
- **Streaming página a página.** Nenhum worker carrega o processo inteiro em memória.
- Divisão em **lotes de páginas** processados em paralelo por jobs idempotentes; falha numa página não derruba o processo.
- **Disponibilidade parcial:** o advogado já navega e pesquisa as páginas prontas enquanto o resto processa. A ficha do caso indica o percentual concluído.
- OCR só nas páginas sem camada de texto confiável. Páginas com texto nativo pulam o OCR.
- Fila com prioridade: o processo com prazo mais próximo passa à frente.
- Visualizador com **carregamento sob demanda** (miniaturas, páginas renderizadas por faixa), para abrir um processo de 10.000 páginas sem travar o navegador nem o celular.

**IA sobre autos grandes (complementa GEM-04):**
- Nenhuma chamada de modelo recebe os autos inteiros. O fluxo é: indexação por página → recuperação dos trechos relevantes → **Grafo do Caso** (ficha, linha do tempo, matriz Alegação × Prova).
- Debate e minuta trabalham **só** sobre o Grafo do Caso e os trechos citados, com teto de contexto por chamada.
- Ficha e linha do tempo de processos longos são feitas de forma hierárquica (por peça → por fase → por processo), sempre com referência à página de origem.

**Custo e tempo passam a ser medidos por página (substitui a tabela da v1.3 §3):**
| Item | Unidade | Faixa [H] |
|---|---|---|
| Armazenamento | GB/mês | medir no provedor escolhido |
| OCR local | por página digitalizada | ~R$ 0,001–0,005 (CPU) |
| Embeddings | por página | ~R$ 0,0005–0,003 |
| Extração/Grafo | por processo | R$ 2–15, cresce de forma sublinear com páginas |
| Debate | por processo | teto configurável, padrão R$ 25 |

**Metas de tempo [H]:** 1.000 páginas digitalizadas com ficha pronta em p95 < 20 min; primeiras páginas navegáveis em < 2 min após o upload.

**Testes de aceite (RQ-16 a RQ-19, P0):**
- RQ-16: upload de 2 GB com queda de rede no meio retoma sem reenviar o que já subiu.
- RQ-17: processo de 10.000 páginas processado sem estouro de memória, com custo e tempo registrados.
- RQ-18: visualizador abre e navega um processo de 10.000 páginas em computador comum e em celular intermediário.
- RQ-19: busca e citação apontam a página correta num processo de 10.000 páginas (amostra rotulada).

## B. F0 dividida em duas autorizações (REV-01, GEM-07)

- **Semana 0:** o dono decide E1–E8 com matriz de custo e prazo e fixa **uma** linha de base de cronograma.
- **F0-A (local, somente leitura):** reconferir licenças, rodar modelos em casos **sintéticos**, medir custo e desempenho com PDFs grandes sintéticos, escrever wireframes, ROPA preliminar e modelo de ameaças. Sem dados reais e sem contato externo. Autorização: **E6-A**.
- **F0-B (ações externas):** entrevistas com escritórios, contratação de advogado revisor e assessoria, cotações de APIs, contratos de provedores, acordo de casos reais. Cada ação com limite de gasto e responsável. Autorização: **E6-B**, separada.
- Cronograma oficial: **14 semanas** com a equipe completa da v1.3 §4, ou **24 semanas** como linha de base com equipe reduzida. A escolha (E8) é feita na Semana 0.

## C. Portões com responsável, prazo e consequência (REV-06, GOV-01)

| Portão | Responsável | Prazo | Se não fechar |
|---|---|---|---|
| G1 Licenças reconferidas | Tech lead | F0-A sem. 1 | Reimplementação limpa do componente |
| G2 Fatos competitivos verificados | Dono | F0-B sem. 2 | Nenhum claim competitivo é usado |
| G3 Termos de provedores e DataJud | Tech lead + assessoria | F0-B sem. 2 | Provedor não habilitado |
| G4 Cotação de inteiro teor (E7) | Dono | F0-B sem. 2 | Plano de contingência da §H |
| G5 Conector de legislação avaliado | Eng. IA | F0-A sem. 2 | Base própria versionada (juridico-open) |
| G6 Custo e qualidade medidos (inclui autos grandes) | Eng. IA | F0-A sem. 2 | Reestimar preço e escopo |
| G7 Advogado revisor e assessoria LGPD contratados | Dono | F0-B sem. 2 | **Piloto bloqueado** |
| G8 Sign-off jurídico (recorte, taxonomia, termos, claims) | Advogado + assessoria | antes da F3 | F3 não começa |
| G9 Pentest leve, restauração testada e RIPD | Segurança | antes do piloto | **Piloto bloqueado** |

**RACI:** dono aceita risco residual e aprova escopo; tech lead aprova arquitetura e responde incidente técnico; advogado revisor aprova qualidade jurídica e falso negativo aceitável; assessoria aprova LGPD/OAB e contratos de provedor. Agentes de IA revisam mas **nunca** aprovam. Divergência entre revisores → registro da divergência → decisão humana escrita do dono.

## D. LGPD operacional e transferência internacional (LGPD-01, REV-02, GEM-02, REV-10)

- **Matriz de tratamentos** (substitui a classificação fixa da v1.3 §7): para cada tratamento (dados do processo, usuários, logs, telemetria, auditoria, cobrança, suporte) registrar finalidade, dados, quem decide os meios, papel (controlador/operador), base legal, retenção, transferência internacional e suboperadores. Papéis confirmados por parecer jurídico **antes do piloto**.
- **Transferência internacional:** uso de provedor fora do Brasil exige mecanismo válido conforme a regulamentação da ANPD vigente (ex.: cláusulas-padrão), verificado na F0 [H quanto ao instrumento aplicável]. "Preferência por Brasil" deixa de ser tratada como mecanismo jurídico.
- **Pseudonimização obrigatória no gateway** antes de enviar trechos a provedor externo: nomes, CPF/CNPJ, endereços e contatos trocados por marcadores; reidentificação só dentro da plataforma, na minuta.
- **Segredo de justiça e dados sensíveis:** campo `segredo_de_justica` no caso. Quando ligado, só modelo local ou provedor com contrato e região aprovados pelo admin; sem isso, a IA fica desligada para aquele caso.
- **Documentos obrigatórios da F0:** ROPA, mapa de fluxo de dados, lista de suboperadores, DPA com cláusulas de incidente, subcontratação, auditoria, eliminação e proibição de treino, designação de encarregado (DPO).
- **Titular (P7):** o escritório controlador recebe e responde; a DZ23 apoia por contrato com prazo interno de 5 dias úteis, deixando folga para o prazo legal aplicável [H quanto ao prazo legal].
- **Casos reais na avaliação (REV-10):** ambiente de avaliação segregado com o mesmo nível de segurança da produção; pseudonimização (não "anonimização") declarada como tal; acesso nominal, prazo de descarte e proibição de reidentificação. Corrige a regra "dados reais só em produção" para "dados reais só em produção **ou** no ambiente de avaliação segregado".

## E. Sigilo em todas as camadas e segurança mínima verificável (SIG-01, REV-07, TECH-01, GEM-05)

- Criptografia em trânsito (TLS) e em repouso, inclusive backups, com chaves em KMS, rotação e **chave por empresa** para objetos e backups.
- Logs com redação de conteúdo; prompts e respostas de modelos guardados cifrados, com retenção curta e acesso auditado.
- Acesso de suporte só com consentimento do cliente, por tempo limitado, via **break-glass** auditado.
- **Egresso controlado:** workers sem internet aberta; só os endpoints dos provedores aprovados (allowlist). Proteção contra SSRF.
- **Isolamento por camada, com teste para cada uma:** banco (RLS), armazenamento (prefixo e chave por empresa), URLs assinadas, filas e workers (tenant vindo do contexto confiável do job, nunca do conteúdo), cache, índices vetoriais e FTS, exportações, backups, telemetria.
- **pgvector:** índice e consulta com filtro por empresa; particionamento por empresa se os testes de carga com RLS mostrarem perda de desempenho (GEM-05). Teste de carga multiempresa no RQ-01.
- **Jobs:** chaves de idempotência, estados, leases com expiração, retry limitado, fila de falhas, cancelamento e reconciliação de chamadas externas cobradas.
- **CI:** análise estática (SAST), dependências (SCA), segredos, licenças, SBOM; DAST antes do piloto. Achado crítico ou alto bloqueia o piloto; exceção só com aceite escrito do dono.
- Simulação de incidente antes do piloto.

## F. Prova da decisão humana (AUTH-01, REV-03, GEM-08)

- Aprovação ligada a: usuário autenticado, vínculo com a empresa, papel e **política de alçada versionada**, método de autenticação, ID da sessão.
- **MFA de reforço (step-up)** obrigatório para aprovar e para exportar peça aprovada.
- **Verificação de OAB** do aprovador no cadastro (conferência pelo admin com documento; consulta automática só se houver fonte oficial permitida [H]).
- Hash de aprovação calculado sobre a **representação canônica** da minuta (texto + vínculos de citação em JSON canônico), não sobre o binário DOCX, que muda a cada salvamento.
- **Manifesto da versão aprovada:** documento canônico, estado de cada citação, modelos e versões usados, versão dos prompts, horário, IP, política de alçada.
- **Trilha append-only assinada** pelo servidor com chave em KMS, gravada também em armazenamento com bloqueio contra exclusão (WORM/object lock) e com âncora periódica de hash fora do banco. Administrador não apaga nem reescreve.
- Delegação de aprovação só formal e registrada. Testes: replay, aprovação concorrente, sessão roubada, aprovação após revogação, IDOR, adulteração e restauração de backup.
- Linguagem corrigida: o sistema **registra evidências** de que um advogado identificado decidiu; não "prova" juridicamente nada por si só.

## G. Direito intertemporal (GEM-01)

O validador temporal passa a ter três regras:
1. **Direito material:** norma vigente na data dos fatos.
2. **Direito processual:** norma vigente na data da prática do ato (aplicação imediata, CPC art. 14) [regra a confirmar pelo advogado revisor no G8].
3. **Precedentes qualificados:** metadados de modulação de efeitos, cancelamento e superação.

Na dúvida sobre qual regra se aplica, o estado é **NÃO CONFIRMADA** com motivo, nunca um palpite.

## H. Fontes de citação e regra de exportação (REV-08, GEM-03, EVAL-01 parcial)

- **Registro de fontes:** licença, cobertura, frequência de atualização, versão, nível de confiança e data da última sincronização.
- **Regra de exportação por estado** (substitui o bloqueio absoluto da v1.2):
| Estado | Exportação aprovada |
|---|---|
| CONFIRMADA | permitida |
| SUBSTITUÍVEL | permitida com alerta e sugestão |
| INEXISTENTE / REVOGADA / FORÇADA / CONTRADITÓRIA | **bloqueada** até remover ou substituir |
| NÃO CONFIRMADA / INDISPONÍVEL | bloqueada por padrão; **liberação humana** com justificativa escrita, MFA de reforço e registro no manifesto |
- Validador determinístico cuida de existência, vigência, página e trecho. "Fora de contexto" é **análise semântica** com revisão humana, não determinística (REV-05).
- **Contingência se E7 não for aprovado:** precedentes de bases abertas (advocacia-aberta) e STF/STJ oficiais; cobertura declarada na tela; métrica de cobertura no piloto.
- **Validador apto ao piloto:** detecção ≥ 95% dos erros plantados com intervalo de confiança registrado e zero falso "CONFIRMADA" para citação inexistente no conjunto de teste.

## I. Economia corrigida (COST-01, REV-04)

- Unidade única: **R$ por processo** com componente por página (§A). Teto de debate padrão R$ 25, coerente com a tabela.
- Fórmula completa: OCR + embeddings + extração + pesquisa + debate + armazenamento + egresso + observabilidade + retries + suporte + impostos + revisão humana interna + contingência de 20%.
- Cenários: p50 e p95 de custo, câmbio ±20%, percentual de casos com debate (10%, 30%, 60%).
- **Preço por cenário, não por faixa fixa:** assento + cota de processos + excedente por processo, com margem bruta alvo ≥ 60% [H] e limite de perda por conta. Validado nas entrevistas da F0-B. Se a margem não fechar, o escopo ou o preço muda **antes** do piloto.
- Conciliação de custo com o provedor: tolerância de ±10% no fechamento mensal, com fonte e data de cada preço.

## J. Avaliação estatística (EVAL-01, REV-05)

- **Desfecho primário:** taxa de erros graves por peça (fonte inexistente, página errada, prova contraditória ignorada). Secundários: tempo de revisão, aproveitamento da minuta, custo.
- **Unidade de análise:** a peça (com análise por citação como secundária), com modelo que considera a dependência entre avaliações do mesmo caso.
- O piloto é declarado **exploratório**. Intervalos de confiança em todas as métricas. Correção para comparações múltiplas. Kappa mínimo de 0,6 entre avaliadores; abaixo disso, adjudicação por terceiro advogado.
- Promover o debate a padrão exige estudo confirmatório posterior, com cálculo de tamanho de amostra para o efeito mínimo relevante.
- Conclusões valem só para o recorte avaliado (consumo/JEC).

## K. Comparação com a Enter (COMP-01, REV-09, GEM-06)

- **Scorecard pré-registrado:** qualidade jurídica, rastreabilidade, segurança, custo total, latência, acessibilidade, com pesos definidos antes.
- Caminhos legítimos: (1) acesso autorizado; (2) escritório que **já usa** a Enter e, com autorização do cliente e revisão jurídica de contratos e termos, compara resultados em casos equivalentes sob avaliação cega de 3 advogados.
- Sem um desses caminhos: a comparação é declarada **não verificada** e é **proibido** usar linguagem de superioridade em qualquer material.

## L. OAB, claims e responsabilidade (LEGAL-01, REV-11)

- Análise jurídica formal na F0-B: publicidade, captação, exercício irregular, dever de supervisão, responsabilidade pela minuta, sigilo, cadeia de subcontratação.
- **Lista de linguagem proibida** em produto e marketing: promessa de resultado, "substitui o advogado", "IA que decide", superioridade não verificada.
- Todos os claims comerciais passam pelo sign-off G8.

## M. Operação do piloto e prazos processuais (REV-12, PROD-01, DATA-01)

- Aviso explícito: **o sistema não substitui o controle oficial de prazos.**
- No piloto, uso restrito a tarefas cujo prazo fatal tenha folga mínima de 48 h, até a continuidade ser comprovada por teste de restauração e simulação de falha.
- RPO 4 h e RTO 8 h no piloto (antes 24 h/8 h).
- Suporte: horário comercial, canal único, escalonamento em 2 níveis, página de status, janela de manutenção fora do expediente.
- Indisponibilidade de provedor: alternativa automática **somente** para provedor previamente aprovado pela empresa; senão, aviso e modo sem IA.
- **Cenários de falha na matriz de aceite (RQ-20+):** processamento parcial, OCR ruim, citação indisponível, debate interrompido, provedores divergentes, queda de conexão durante aprovação, conflito de edição, processo duplicado, exportação falha, upload interrompido.
- **Retenção por categoria** com legal hold, retenção mínima da trilha de auditoria (que sobrevive à eliminação do conteúdo, guardando só hashes e metadados) e eliminação por destruição criptográfica da chave da empresa, testada com dados sintéticos e backups.
- Acessibilidade WCAG 2.2 AA em **todas** as jornadas e no DOCX exportado.

## N. Objeções do Claude (autor) nesta rodada

- CLA-01 (alta): o tamanho real dos autos invalidava custos, tempos e o visualizador → resolvido na §A.
- CLA-02 (média): aprovação pelo celular precisa estar no piloto, mesmo sem app (web responsiva com MFA de reforço) → incluída em RQ-18 e §F.

## O. Itens rejeitados ou ajustados

- **DS-01/DS-02 (rodada falsa):** descartados. A primeira resposta rotulada "DeepSeek" veio de outro modelo por substituição automática e não conta como voto.
- **GEM-03:** aceito com ajuste. A liberação humana vale **só** para NÃO CONFIRMADA/INDISPONÍVEL; INEXISTENTE e REVOGADA continuam bloqueadas.
- **GEM-06:** aceito com ajuste. A comparação usando peças da Enter de um escritório exige revisão jurídica de contratos e termos antes.

## P. Decisões do dono (atualizado)

E1 backend · E2 AuditorProcessual · E3 dois trilhos · E4 orçamento e alvo do piloto · E5 nome do repositório · **E6-A** F0 local · **E6-B** F0 externa · E7 APIs de inteiro teor · E8 formato da equipe e linha de base (14 ou 24 semanas) · **E9 limites iniciais de tamanho de arquivo e processo (§A)**.
