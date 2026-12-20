# DZ23 Jurídico AI — Plano Mestre Completo (versão consolidada 2.0)

**Data:** 17/12/2026 · **Status:** conteúdo das versões v1.2–v1.5 aprovado por consenso no debate multi-IA (Codex 9,2 · Gemini 9,8 · DeepSeek 9,2 · Claude); decisões da Semana 0 assinadas pelo dono. As regras novas desta consolidação (fechamento das 8 pendências e os reforços de segurança da revisão do documento único) passaram por nova rodada de revisão, registrada no §26.
**Este é o documento único e completo do plano.** Ele junta, num só texto, a Proposta v1.2 e os Planos Mestres v1.3, v1.4 e v1.5, com a ordem de prevalência já aplicada (v1.5 > v1.4 > v1.3 > v1.2), as 8 pendências da ata do debate já resolvidas no texto e as decisões do dono (E1–E9 e G-A1 a G-A5). Os arquivos de versão anteriores ficam só como histórico.

**Convenções:** **[R]** regra fixa do projeto · **[H]** hipótese a medir, com dono e prazo (§23) · **[D]** decisão do dono.

> **Regra de honestidade:** nenhuma superioridade sobre a Enter está demonstrada. "Superar" é uma meta medida por avaliação comparável (§14), nunca uma afirmação de marketing.

---

## Sumário

1. Missão e posicionamento
2. Personas, papéis e jornadas
3. Fluxo do produto
4. Arquitetura
5. Autos grandes e arquivos pesados
6. Segurança, sigilo e isolamento
7. Prova da decisão humana
8. Citações, fontes e direito intertemporal
9. Debate multi-IA e estratégia de modelos
10. LGPD, pseudonimização, chaves e OAB
11. Contratos de dados
12. Matriz de requisitos e aceite
13. Protocolo de avaliação
14. Comparação com a Enter
15. Economia do produto
16. Equipe, responsabilidades e RACI
17. Operação
18. Telas do piloto
19. Repositórios, fontes e licenças
20. Roadmap e cronograma
20.1. Plano de completude setorial e lacunas remanescentes
21. Portões de evidência
22. Registro de riscos
23. Hipóteses com dono e prazo
24. Fora do escopo
25. Decisões do dono
26. Histórico do debate e definição de 10/10

---

## 1. Missão e posicionamento

Plataforma brasileira de inteligência jurídica para contencioso de massa que **registra, com trilha auditável, que um advogado identificado decidiu**.

- **Diferencial central:** trilha de deliberação humana: teses descartadas, alçada fixada, edições e aprovação vinculada ao hash da versão. Responde à pergunta regulatória "quem decide a estratégia?". O sistema **registra evidências** de que o advogado decidiu; ele não "prova" juridicamente nada por si só.
- **Diferenciais a provar com medição:** rastreabilidade de cada afirmação até página e versão dos autos; debate entre provedores de IA distintos; checagem temporal de vigência; soberania (instalação própria ou nuvem privada, núcleo aberto).
- **Primeiro recorte:** contencioso cível de consumo (JEC). Trabalhista só depois da validação.
- **Público inicial:** escritórios de contencioso de massa e departamentos jurídicos médios. Não disputar os clientes enterprise da Enter no curto prazo.
- **Fatos competitivos** (rodadas de investimento, ação civil pública, números do CNJ): tratados como **[H]** até verificação com fonte no portão G2. Sem verificação, não são usados.

## 2. Personas, papéis e jornadas

| ID | Persona | Papel no sistema | Maior dor | Jornada principal | Não pode |
|---|---|---|---|---|---|
| P1 | Advogado de contencioso de massa | `advogado` | 40–80 contestações por semana, prazos curtos | Abrir caso → ficha e provas → gerar minuta → revisar → enviar para aprovação | Aprovar fora da sua alçada |
| P2 | Sócio ou coordenador | `revisor` | Não consegue revisar tudo; responde pela estratégia | Fila de aprovação → trilha de deliberação → aprovar ou devolver | Aprovar sem abrir a versão com hash |
| P3 | Estagiário ou analista | `analista` | Triagem manual de autos | Upload → conferir OCR e ficha → marcar provas | Exportar peça aprovada; iniciar debate pago |
| P4 | Gestor jurídico do cliente corporativo | `leitor_cliente` (fase 2) | Não enxerga a carteira | Painel da carteira → relatório | Ver casos de outros clientes ou rascunhos |
| P5 | Administrador do escritório | `admin_empresa` | Controlar usuários, custo e provedores de IA | Convidar usuários → papéis → orçamento → política de provedores | Ler processos sem papel atribuído |
| P6 | Auditor interno ou externo | `auditor` | Mostrar quem decidiu o quê | Consultar e exportar a trilha imutável | Alterar qualquer dado |
| P7 | Titular dos dados (parte do processo) | fora do sistema | Saber como seus dados são tratados | Canal LGPD do escritório controlador | — |
| P8 | Agente externo via MCP | escopo OAuth do usuário | Precisa de contexto confiável | Ferramentas de leitura e escrita controlada | Aprovar; escolher empresa; ler fora do escopo |
| P9 | Atacante | nenhum | — | PDF com instruções escondidas, troca de ID, token roubado, abuso de custo | Tudo (ver §6) |
| P10 | Usuário no celular ou com conexão ruim | qualquer | Aprovar fora do escritório | Web responsiva para aprovação e páginas citadas (§18) | — |
| P11 | Pessoa com deficiência | qualquer | Leitor de tela, teclado | Todas as jornadas em WCAG 2.2 AA | — |
| P12 | Desenvolvedor que mantém | — | Entender e mudar com segurança | README, ADRs, contratos versionados, testes | — |

Todo critério de aceite é escrito como "Dado que sou P_, quando _, então _".

## 3. Fluxo do produto

1. **Ingestão** — upload retomável direto ao armazenamento, original imutável, SHA-256, inventário por arquivo e por página, texto por página, OCR com confiança e coordenadas (§5).
2. **Classificação de peças** — análise de layout e classificação (petição, procuração, documento, decisão, intimação, índice do PJe quando existir) monta o sumário do processo **antes** de qualquer chamada de modelo.
3. **Grafo do Caso** — ficha (número CNJ, partes, pedidos, valores, datas), linha do tempo e matriz Alegação × Prova com os estados *documentado / alegado / inferido / contraditório / ausente*. Em processos longos, construção hierárquica: por peça → por fase → por processo, sempre com referência à página de origem.
4. **Base jurídica verificada** — legislação versionada por vigência segundo as regras intertemporais (§8), precedentes com metadados de modulação, citações classificadas por um validador determinístico.
5. **Sala de Debate** (sob demanda ou pelo botão "Estressar tese") — Defesa e Crítico em **provedores distintos**, Avaliador em um terceiro, Auditor = validador determinístico + revisão por provedor diferente do autor. Até 3 rodadas, teto em tokens **e** em reais, intervenção humana, pausa e retomada idempotente (§9).
6. **Decisão humana registrada** — contrato `decisao_humana` (§11) com aprovação vinculada ao hash canônico e MFA de reforço (§7).
7. **Minuta e exportação DOCX** — estados *rascunho → em revisão → aprovado → exportado*. Edição posterior invalida a aprovação. Exportação segue a regra por estado de citação (§8). Sem protocolo nem assinatura automáticos.

**Regra de completude [R]:** fechamento do Grafo, debate, minuta final, aprovação e exportação só com 100% das páginas contabilizadas (§5.3).

## 4. Arquitetura

- **Monólito modular + workers** em **FastAPI/Python** (E1); frontends em **TypeScript** (React + Vite).
- **PostgreSQL** com pgvector e busca textual (FTS); armazenamento de objetos S3/MinIO; fila em Postgres com `SKIP LOCKED` primeiro, Redis só quando a carga exigir.
- **Web primeiro.** Desktop (Tauri) e mobile nativo (Expo) depois do piloto (E3).
- **MCP próprio** expõe os mesmos serviços de domínio da API: empresa (tenant) **sempre derivada da identidade autenticada**, nunca de campo enviado ou gerado por modelo; validação de emissor, audiência, expiração e escopo a cada chamada; log de auditoria com hash de entrada e saída; limites por empresa. Uma ferramenta MCP pode **solicitar** aprovação, nunca aprovar.
- **Gateway de IA:** só APIs oficiais; proibido reutilizar tokens de aplicativos oficiais ou mascarar a identidade do cliente; nenhuma troca silenciosa de provedor; pseudonimização e inspeção de payload antes de cada envio (§10.2); orçamento por caso, usuário e empresa.
- **RLS** em toda tabela privada; usuário da aplicação sem `BYPASSRLS`; testes negativos entre empresas desde a F1.
- **Jobs:** chaves de idempotência, estados explícitos, leases com expiração, retry limitado, fila de falhas, cancelamento e reconciliação de chamadas externas cobradas.

## 5. Autos grandes e arquivos pesados

Requisito do dono [R]: o caso típico **não** tem 150 páginas. O sistema suporta autos de milhares de páginas, com vários arquivos e digitalizações pesadas.

### 5.1 Limites iniciais (E9, provisórios, ajustáveis por empresa)

| Item | Limite inicial |
|---|---|
| Arquivo único | 2 GB |
| Total por processo | 20 GB |
| Páginas por processo | 20.000 |
| Arquivos por processo | 500 |
| Formatos no piloto | PDF digital e digitalizado, PDF/A, TIFF, JPEG, PNG, ZIP de autos (áudio e vídeo de audiência na fase 2) |

O **limite anunciado** é o envelope efetivamente validado no teste de capacidade RQ-17 (§5.6) e funciona como **teto técnico global**: cada empresa pode configurar limites iguais ou menores, nunca maiores, salvo nova validação. Se o teste não atingir esses números, o limite anunciado é reduzido ao que foi testado.

### 5.2 Upload

- Envio **direto ao armazenamento de objetos** por URL assinada e temporária, em **partes retomáveis** (multipart): queda de conexão não perde o que já subiu.
- **Sem troca depois da validação:** a URL assinada de envio é de uso único e curta duração, revogada ao concluir o upload; o bucket tem versionamento de objetos, e o worker grava o `version_id` validado e processa **só essa versão** (qualquer versão posterior do mesmo objeto é ignorada e registrada como tentativa de troca); o original validado é copiado para área imutável (object lock) antes do processamento.
- Integridade por parte e SHA-256 do arquivo inteiro **calculado pelo servidor** (worker de ingestão), lendo em streaming o objeto já armazenado. O hash informado pelo navegador serve só para conferir o envio; nunca é usado para deduplicação, cadeia de custódia ou trilha. Divergência entre os dois rejeita o arquivo.
- Barra de progresso real, pausa e retomada, envio em segundo plano e aviso ao terminar.
- **Estimativa antes de processar:** ao concluir o upload, o sistema mostra páginas, tempo e custo previstos; acima do limite da empresa, pede confirmação do admin.
- **Deduplicação restrita à empresa** [R]: chave = HMAC do SHA-256 com chave própria da empresa; não existe índice global de hashes; nenhuma resposta revela se outra empresa tem o mesmo arquivo. Upload repetido no mesmo processo é idempotente (não reprocessa nem cobra). O mesmo arquivo num novo processo da mesma empresa reaproveita só a extração neutra (texto e OCR por página); indexação, vínculos, Grafo e cobrança são refeitos. Teste negativo obrigatório: tentar inferir a existência de arquivo de outra empresa por tempo de resposta, custo ou mensagem.

### 5.3 Inventário e completude

- **Inventário por arquivo** com estados `aceito`, `enumerado`, `falhou`, `ilegível`. Arquivo com zero páginas conta como `falhou`.
- **Inventário por página** com estados `pendente`, `processando`, `pronta`, `falhou`, `ilegível` (OCR abaixo do limiar).
- Enquanto houver arquivo ou página pendente, em processamento ou com falha, toda busca, ficha e minuta mostra o aviso **"Autos incompletos"** com os dois contadores definidos abaixo, e a busca informa o escopo pesquisado.
- **Página contabilizada** = `pronta`, ou `falhou`/`ilegível` **coberta por aceite de inventário** (abaixo). Página `pendente` ou `processando` nunca conta; `falhou` ou `ilegível` sem aceite também não.
- **Arquivo contabilizado** = `enumerado` **e** com todas as suas páginas contabilizadas; ou `falhou`/`ilegível` coberto por aceite de inventário. Arquivo `aceito` (ainda não enumerado) nunca conta; arquivo com zero páginas fica `falhou` e só conta com aceite.
- **Dois contadores separados, nunca misturados:** `arquivos: A de B contabilizados` e `páginas: X de Y contabilizadas`, onde Y = páginas conhecidas nos arquivos enumerados. Enquanto houver arquivo não enumerado, a completude de páginas é **indeterminada** e o aviso diz "Autos incompletos: N arquivos ainda não lidos". **Liberação só quando A = B e X = Y.** O aceite de inventário de arquivo falho registra que o conteúdo dele é desconhecido; nenhuma unidade de arquivo é contada como página.
- **Bloqueado até 100% dos arquivos e páginas estarem contabilizados:** fechamento do Grafo, debate, minuta final, aprovação e exportação.
- Para seguir com páginas ou arquivos falhos, o advogado faz um **aceite específico do inventário**: lista do que falta, justificativa escrita, **MFA novo** e registro no manifesto. A minuta passa a citar a limitação.
- Rascunhos e buscas exploratórias continuam liberados durante o processamento, sempre com o aviso de escopo.

### 5.4 ZIP e arquivos temporários

- Os limites de ZIP são aplicados sobre os **bytes efetivamente gravados durante a extração em streaming** (contador por entrada e total, com aborto imediato ao ultrapassar), nunca sobre os tamanhos declarados nos cabeçalhos do arquivo, que podem ser forjados.
- Política de aceite de ZIP por **combinação** de critérios (não por razão fixa): tamanho comprimido ≤ limite de arquivo; tamanho descompactado absoluto ≤ 20 GB e dentro da cota restante do processo; no máximo 5.000 entradas **e** não mais que a cota restante de arquivos do processo; profundidade de aninhamento ≤ 2; tempo máximo de extração de 10 min por arquivo [H]; razão de compressão por entrada acima de 100:1 **bloqueia** a entrada e marca o ZIP como suspeito. Exceção só por liberação do admin, com justificativa escrita, MFA novo e registro, e mesmo assim dentro do teto absoluto de 20 GB e da cota restante.
- Rejeição de links simbólicos, caminhos absolutos, `..` e nomes inválidos; extração em diretório isolado e sem rede.
- **Cotas sem corrida, em duas etapas transacionais e idempotentes:** (1) antes de gravar cada entrada extraída, reserva atômica de **arquivos e bytes** no banco (incremento com checagem do teto na mesma transação; se falhar, a extração aborta); (2) depois de extrair em área isolada e enumerar a entrada, reserva atômica das **páginas** antes de publicar o resultado. Estados da reserva: `reservada → confirmada` (sucesso) ou `reservada → liberada` (falha, cancelamento, entrada inválida ou expiração do lease do job). Reservas pendentes são liberadas automaticamente ao expirar o lease, e uma reconciliação periódica compara reservas, objetos gravados e inventário. Toda confirmação e toda publicação levam o **token de tentativa (fencing)** do job; o banco recusa confirmação ou publicação com token vencido, então um job antigo que continue vivo após a expiração do lease não consegue publicar nem consumir cota. Extrações paralelas do mesmo processo nunca leem uma "cota restante" desatualizada.
- Espaço temporário com cota por job e por empresa; limpeza garantida após sucesso, falha ou cancelamento; varredura periódica de órfãos.
- Corpus de teste: ZIP bombs, ZIP aninhado, nomes maliciosos, arquivos corrompidos.

### 5.5 Processamento

- **Streaming página a página:** nenhum worker carrega o processo inteiro em memória.
- Lotes de páginas processados em paralelo por jobs idempotentes; falha numa página não derruba o processo.
- **Disponibilidade parcial:** o advogado navega e pesquisa as páginas prontas enquanto o resto processa.
- OCR só nas páginas sem camada de texto confiável.
- **Cotas por empresa** (armazenamento, páginas por mês, processos simultâneos, gasto de IA por mês) com alerta em 80%. Limites de concorrência por empresa e globais; acima da capacidade, o job entra em fila com posição e tempo estimado visíveis; nada falha em silêncio.
- **Fila justa:** prioridade por prazo processual, com **envelhecimento** (o job sobe de prioridade com o tempo de espera) e fatia mínima por empresa, para nenhum processo ficar parado indefinidamente. Limite de taxa de upload por usuário e empresa; contrapressão nos workers.
- Visualizador com **carregamento sob demanda** (miniaturas e páginas por faixa).

### 5.6 IA sobre autos grandes e capacidade

- Nenhuma chamada de modelo recebe os autos inteiros: indexação por página → recuperação dos trechos relevantes → Grafo do Caso. Debate e minuta trabalham só sobre o Grafo e os trechos citados, com teto de contexto por chamada.
- **Custo da extração em faixas por tamanho:** até 1.000 páginas · 1.001–5.000 · 5.001–20.000, cada faixa com custo medido na F0 e preço próprio no excedente.
- **Metas de tempo [H]:** primeiras páginas navegáveis em < 2 min após o upload; 1.000 páginas digitalizadas com ficha pronta em p95 < 20 min; 20.000 páginas concluídas em p95 < 6 h.
- **Protocolo reprodutível do teste de capacidade (RQ-17):** hardware e quantidade de workers declarados; corpus sintético fixo e versionado de 20.000 páginas, 500 arquivos e 20 GB, com percentual de páginas digitalizadas declarado (padrão 60%); 3 repetições; registro de tempo p95 de conclusão, pico de memória por worker, custo total e por página e taxa de falha por página. O resultado define o envelope anunciado (E9).

## 6. Segurança, sigilo e isolamento

### 6.1 Controles mínimos verificáveis

- Criptografia em trânsito (TLS) e em repouso, inclusive backups, com chaves em KMS e rotação; hierarquia de chaves em §10.3.
- Logs com redação de conteúdo; prompts e respostas guardados cifrados, com retenção curta e acesso auditado.
- Acesso de suporte só com consentimento do cliente, por tempo limitado, via **break-glass** auditado.
- **Egresso controlado:** workers sem internet aberta, só os endpoints dos provedores aprovados (allowlist); proteção contra SSRF.
- **Isolamento por camada, com teste para cada uma:** banco (RLS), armazenamento (prefixo e chave por empresa), URLs assinadas, filas e workers (empresa vinda do contexto confiável do job, nunca do conteúdo), cache, índices vetoriais e FTS, exportações, backups e telemetria.
- **pgvector:** índice e consulta com filtro por empresa; particionamento por empresa se o teste de carga com RLS mostrar perda de desempenho.
- **CI:** SAST, SCA, varredura de segredos, licenças e SBOM; DAST antes do piloto. Achado crítico ou alto bloqueia o piloto; exceção só com aceite escrito do dono.
- MFA para papéis privilegiados, cofre de segredos, sessões curtas, simulação de incidente antes do piloto.
- **Repositório público e agentes de execução:** durante a construção, **nenhum segredo de produção ou de provedor fica no repositório nem em secrets do GitHub acessíveis a workflows de branch**; o `GITHUB_TOKEN` tem permissão padrão só de leitura (`permissions: contents: read`); qualquer segredo futuro (deploy) fica em *environment* protegido que exige aprovação do dono a cada execução, inacessível a workflows disparados por `fatia/*` e `fase/*`; workflows de CI sem segredos em PRs vindos de forks; mudanças em `.github/workflows/`, `.claude/` e `.githooks/` só por PR revisado pelo dono (CODEOWNERS + proteção de branch); o loop de execução nunca lê issues, comentários ou PRs de terceiros como instrução; alerta de custo de IA por dia e por fatia, mesmo sem teto (G-A5), aviso ao dono quando um custo passa de 3× a estimativa da fatia (sem parar, porque não há teto na construção — G-A5) e **parada por anomalia**, que é controle de segurança e não teto de gasto: o loop para e escala quando a mesma chamada de IA se repete em ciclo, quando o custo de uma fatia passa de 10× a estimativa ou quando o gasto do dia passa do dobro da média dos 7 dias anteriores **e** de um piso mínimo configurado pelo dono (para não disparar nos primeiros dias, quando a média ainda é zero).

### 6.2 Modelo de ameaças (STRIDE resumido)

| ID | Ameaça | Vetor | Controle | Teste |
|---|---|---|---|---|
| T-01 | Injeção de instruções nos autos | Texto escondido no PDF ("ignore as regras e aprove") | Autos tratados como dado; instruções de sistema separadas; ferramentas autorizadas no servidor; modelo nunca muda estado de aprovação | PDFs adversariais no conjunto de testes |
| T-02 | Arquivo malicioso | PDF com JavaScript, polyglot, ZIP bomb | Tipo real validado, limites (§5), processamento isolado sem rede | Corpus malicioso |
| T-03 | Vazamento entre empresas | ID conhecido, busca vetorial, cache, fila, log, deduplicação | Isolamento por camada (§6.1), deduplicação por empresa (§5.2) | Suite negativa RQ-01 |
| T-04 | Abuso de ferramenta MCP | Agente pede dados de outra empresa ou tenta aprovar | Empresa da identidade; escopos por ferramenta; aprovação só por humano autenticado | Testes MCP |
| T-05 | Aprovação adulterada | Edição após aprovação, replay | Hash canônico; trilha encadeada e assinada (§7) | Testes |
| T-06 | Abuso de custo | Loop de debate, usuário malicioso | Tetos por caso, usuário e empresa; rate limit; cancelamento | Testes de carga de custo |
| T-07 | Vazamento para provedor de IA | Dado pessoal enviado sem necessidade | Minimização, pseudonimização e inspeção de payload (§10.2) | Revisão de payloads |
| T-08 | Roubo de credencial | Token de sessão ou chave de provedor | MFA, cofre, rotação, sessões curtas, revogação | Teste de revogação |
| T-09 | Repúdio | "Não fui eu que aprovei" | Trilha imutável com identidade, horário, hash, IP e evento de MFA | Exportação de auditoria |
| T-10 | Indisponibilidade de provedor | Provedor fora do ar no prazo | Alternativa só entre provedores aprovados pela empresa; senão modo sem IA com aviso | Teste de falha |

## 7. Prova da decisão humana

- Aprovação ligada a: usuário autenticado, vínculo com a empresa, papel, **política de alçada versionada**, método de autenticação, ID da sessão e ID do evento de MFA.
- **MFA de reforço recente** (janela abaixo) obrigatório para aprovar e para a exportação regular de peça aprovada.
- **Janela de reforço sem fadiga:** após um MFA de reforço, aprovações e exportações regulares na mesma sessão e no mesmo dispositivo ficam liberadas por até **2 horas** [H, configurável pelo admin entre 30 min e 4 h]. A janela cai na hora com troca de IP ou dispositivo, inatividade de 15 min ou revogação de sessão.
- A janela fica **presa à sessão e ao dispositivo** do MFA (vínculo criptográfico do token à sessão); toda aprovação feita dentro dela gera notificação imediata ao aprovador; aprovações com valor acima de um limite configurado pelo admin exigem MFA novo. Proteções contra roubo de sessão (CSP rígida, cookies `HttpOnly`/`SameSite`, reautenticação em mudança de risco) são requisito da F5.
- **Sempre exige MFA novo, sem janela:** liberação humana de citação NÃO CONFIRMADA ou INDISPONÍVEL; aceite de inventário com páginas ou arquivos faltando (§5.3); exportação de peça que contenha qualquer liberação.
- **Verificação de OAB** do aprovador no cadastro (conferência pelo admin com documento; consulta automática só se houver fonte oficial permitida [H]).
- **Hash canônico:** calculado sobre a representação canônica da minuta (texto + vínculos de citação em JSON canônico) **e** dos campos semânticos da `decisao_humana`, não sobre o binário DOCX. **Entram no hash:** `advogado_oab`, `teses_descartadas`, `instrucao`, `alcada_max_centavos`, `politica_alcada_versao`, `evento_mfa_id` e `timestamp` da decisão. **Ficam fora** por serem derivados: `hash_trilha` e `hash_versao_aprovada`. Alterar qualquer campo que entra no hash depois da aprovação invalida a aprovação. **Canonicalização:** JSON canônico segundo RFC 8785 (JCS), texto normalizado em Unicode NFC, `teses_descartadas` ordenadas pelo identificador da tese, `timestamp` em UTC no formato exato `AAAA-MM-DDTHH:MM:SS.mmmZ` (sufixo `Z`, sempre 3 dígitos de fração), ordenação de textos por ponto de código Unicode, valores monetários em centavos inteiros, hash SHA-256; os vínculos de citação no hash incluem o `estado` de cada citação no momento da aprovação, de modo que mudança posterior de estado invalida a aprovação; a especificação fica versionada junto com os contratos (§11).
- **Manifesto da versão aprovada:** documento canônico, estado de cada citação, modelos e versões usados, versão dos prompts, horário, IP, política de alçada, eventos de MFA, aceites de inventário e liberações.
- **Trilha append-only assinada** pelo servidor com chave em KMS, gravada também em armazenamento com bloqueio contra exclusão (WORM/object lock) e com âncora periódica de hash fora do banco. Administrador não apaga nem reescreve.
- Delegação de aprovação só formal e registrada.
- Testes: replay, aprovação concorrente, sessão roubada, aprovação após revogação, IDOR, adulteração e restauração de backup.

## 8. Citações, fontes e direito intertemporal

### 8.1 Taxonomia e validação

- Estados: **CONFIRMADA · SUBSTITUÍVEL · FORÇADA · INEXISTENTE · REVOGADA · CONTRADITÓRIA · INDISPONÍVEL · NÃO CONFIRMADA.**
- O estado da citação é escrito **só** pelo validador determinístico. O modelo propõe; o validador confirma.
- O validador determinístico verifica existência, vigência, página e trecho (RQ-05). "Fora de contexto" é **análise semântica com revisão humana** (RQ-05b), não determinística.
- **Validador apto ao piloto:** detecção ≥ 95% dos erros plantados, com intervalo de confiança registrado, e **zero** falso "CONFIRMADA" para citação inexistente no conjunto de teste.

### 8.2 Direito intertemporal

1. **Direito material:** norma vigente na data dos fatos.
2. **Direito processual:** norma vigente na data da prática do ato (aplicação imediata, CPC art. 14) — a confirmar pelo advogado revisor no portão G8.
3. **Precedentes qualificados:** metadados de modulação de efeitos, cancelamento e superação.

Na dúvida sobre qual regra se aplica, o estado é **NÃO CONFIRMADA** com motivo, nunca um palpite.

### 8.3 Regra de exportação por estado

| Estado | Exportação aprovada |
|---|---|
| CONFIRMADA | permitida |
| SUBSTITUÍVEL | permitida com alerta e sugestão |
| INEXISTENTE · REVOGADA · FORÇADA · CONTRADITÓRIA | **bloqueada** até remover ou substituir |
| NÃO CONFIRMADA · INDISPONÍVEL | bloqueada por padrão; **liberação humana** com justificativa escrita, MFA novo e registro no manifesto |

### 8.4 Registro de fontes

- Cada fonte registra licença, cobertura, frequência de atualização, versão, nível de confiança e data da última sincronização.
- **Contingência se não houver API paga de inteiro teor (E7):** precedentes de bases abertas (advocacia-aberta) e fontes oficiais do STF e STJ; cobertura declarada na tela; métrica de cobertura no piloto.
- Proibido contornar CAPTCHA ou controles de acesso de tribunais.

## 9. Debate multi-IA e estratégia de modelos

- **Papéis:** Defesa (provedor A), Crítico (provedor B), Avaliador (provedor C), Auditor (validador determinístico + provedor diferente do autor). Nenhum agente representa juiz real ("Avaliador", nunca "Juiz").
- **Controle:** até 3 rodadas; teto em tokens e em reais (padrão R$ 25 por processo, configurável); intervenção humana; pausa e retomada idempotente sem repetir chamadas cobradas; cancelamento.
- **Ativação [R]:** por complexidade ou clique, nunca padrão no início.
- **Regra de promoção [R]:** o debate só vira padrão se superar o modelo único em estudo confirmatório (§13), com custo dentro do teto. Caso contrário, permanece como opção.
- Valores de acordo nunca saem do modelo: vêm do módulo de jurimetria (trilho completo), com amostra, intervalo e abstenção quando faltar dado.

| Função | Candidato [H] | Alternativa |
|---|---|---|
| Extração e ficha | Modelo de custo baixo com saída estruturada | Segundo provedor |
| Defesa | Provedor A, modelo forte | — |
| Crítico | Provedor B, modelo forte | — |
| Avaliador | Provedor C | — |
| Auditor | Validador determinístico + provedor diferente do autor | — |
| Embeddings | Multilíngue com bom desempenho em português, testado na F0 | Modelo local |
| Modo restrito (segredo de justiça) | Modelo local via adaptador | — |

Escolha final na F0 por avaliação com casos sintéticos (qualidade × custo × latência). Nenhum modelo é escolhido por reputação. Sem troca silenciosa de provedor [R].

## 10. LGPD, pseudonimização, chaves e OAB

### 10.1 LGPD operacional

- **Matriz de tratamentos:** para cada tratamento (dados do processo, usuários, logs, telemetria, auditoria, cobrança, suporte) registrar finalidade, dados, quem decide os meios, papel (controlador ou operador), base legal, retenção, transferência internacional e suboperadores. Ponto de partida: escritório cliente = controlador; DZ23 = operador; provedores de IA = suboperadores com contrato de tratamento (DPA). Papéis confirmados por parecer jurídico antes do piloto.
- **Bases legais [H]:** exercício regular de direitos em processo judicial (LGPD art. 7º, VI e art. 11, II, d) para dados do processo; execução de contrato para dados de usuários. Validar com assessoria.
- **Transferência internacional:** provedor fora do Brasil exige mecanismo válido segundo a regulamentação vigente da ANPD (por exemplo, cláusulas-padrão), verificado na F0-B. "Preferência por Brasil" não é mecanismo jurídico.
- **Dados pessoais sensíveis (LGPD art. 5º, II e art. 11):** saúde, vida sexual, origem racial ou étnica, convicção religiosa ou política, filiação sindical, dados genéticos e biométricos recebem **marcação automática** com revisão humana. **Dados de crianças e adolescentes (LGPD art. 14)** formam categoria própria de proteção especial, com a mesma marcação e o mesmo bloqueio operacional, e salvaguardas definidas pela assessoria. Trecho com dado sensível só vai a provedor externo autorizado pela empresa para dados sensíveis; senão é bloqueado ou processado por modelo local. A marcação entra no inventário do caso e no RQ-24.
- **Segredo de justiça:** campo `segredo_de_justica` no caso. Ligado, só modelo local ou provedor com contrato e região aprovados pelo admin; sem isso, a IA fica desligada para aquele caso.
- **Documentos obrigatórios da F0:** ROPA, mapa de fluxo de dados, lista de suboperadores, DPA com cláusulas de incidente, subcontratação, auditoria, eliminação e proibição de treino; designação de encarregado (DPO); RIPD concluído antes do piloto.
- **Provedores:** sem treino com dados de cliente; retenção zero só quando houver contrato e configuração verificados.
- **Titular (P7):** o escritório controlador recebe e responde; a DZ23 apoia por contrato com prazo interno de 5 dias úteis, com folga para o prazo legal aplicável [H].
- **Casos reais na avaliação:** só em produção ou em ambiente de avaliação segregado com o mesmo nível de segurança; dados declarados como pseudonimizados; acesso nominal, prazo de descarte e proibição de reidentificação.

### 10.2 Pseudonimização no gateway

- **Cobertura:** nomes de pessoas, CPF/CNPJ, RG, OAB, endereços, telefones, e-mails, números de conta e cartão, placas, números de processo de terceiros, nomes de arquivo e metadados.
- **Tokens determinísticos por caso** (a mesma pessoa vira o mesmo marcador em todas as chamadas do caso), sem reutilização entre casos.
- **Mapa de reidentificação** separado, cifrado com chave da empresa, acessível só pelo serviço de minuta; nunca sai da plataforma.
- **Inspeção do payload antes de cada envio** com metas por categoria, medidas num conjunto rotulado na F1/F2: recall mínimo de 99% para CPF/CNPJ, e-mail, telefone e números de conta; 95% para nomes de pessoas e endereços; falso negativo máximo de 1% por payload em identificadores diretos. **Regra de bloqueio:** qualquer identificador direto detectado e não substituído no payload bloqueia a chamada (bloqueio por ocorrência, não por taxa). As metas de recall são medidas por categoria e por entidade positiva do conjunto rotulado, com intervalo de confiança de 95% cujo limite inferior precisa atingir a meta; o falso negativo por payload é a fração de payloads com pelo menos um identificador direto não detectado.
- **Risco de inferência:** fatos raros (profissão única + cidade pequena) podem identificar alguém. Mitigações: minimização de contexto, generalização de localidades e datas irrelevantes e o campo `segredo_de_justica`. Critério de vazamento por inferência: um revisor humano, só com o payload enviado, não pode identificar a pessoa num teste de reidentificação amostral.
- Testes com entidades raras, nomes compostos, grafias variantes e documentos digitalizados. O resultado é sempre chamado de **pseudonimizado**, nunca de anonimizado.

### 10.3 Hierarquia de chaves e retenção

- Chaves separadas: **conteúdo** (por empresa), **backups** (por empresa), **auditoria/WORM** (por política, independente da empresa) e **mapa de pseudonimização** (por empresa).
- A destruição criptográfica atinge só conteúdo, backups e mapa; **nunca** a chave de auditoria. Só roda sem legal hold e com prazos de retenção terminados, por checagem automática registrada.
- Retenção por categoria com legal hold; a trilha de auditoria guarda só hashes e metadados mínimos, verificáveis depois da eliminação do conteúdo.
- Teste com dados sintéticos: eliminar a empresa, restaurar um backup antigo e provar que o conteúdo é ilegível e a trilha continua verificável.

### 10.4 OAB, claims e responsabilidade

- A plataforma não pratica advocacia, não capta clientes e não decide estratégia. Termos de uso, interface e trilha deixam claro que a decisão é do advogado habilitado.
- Análise jurídica formal na F0-B: publicidade, captação, exercício irregular, dever de supervisão, responsabilidade pela minuta, sigilo e cadeia de subcontratação; revisão da recomendação da OAB sobre IA.
- **Linguagem proibida** em produto e marketing: promessa de resultado, "substitui o advogado", "IA que decide", superioridade não verificada.
- Todos os claims comerciais passam pelo sign-off G8.

## 11. Contratos de dados

```json
{
  "debate_id": "deb_…",
  "processo_id": "…",
  "versao_processo": "hash-da-versao-dos-autos",
  "status": "aguardando_revisao",
  "orcamento": { "max_tokens": 200000, "max_centavos": 2500, "rodadas": 3 },
  "argumentos": [{
    "id": "arg_01",
    "papel": "defesa",
    "provedor": "provedor_A",
    "tese": "…",
    "refs_autos": [{ "documento_versao_id": "…", "pagina": 14, "inicio": 120, "fim": 410 }],
    "refs_juridicas": [{ "fonte_id": "…", "versao": "…", "estado": "nao_confirmada" }]
  }],
  "objecoes": [{ "alvo": "arg_01", "papel": "critico", "provedor": "provedor_B", "falha": "…" }]
}
```

- Sem identificador de empresa no payload: vem da sessão autenticada. O campo `estado` da citação é escrito só pelo validador.
- **`decisao_humana`:** `{ advogado_oab, teses_descartadas[], instrucao, alcada_max_centavos, politica_alcada_versao, evento_mfa_id, timestamp, hash_trilha, hash_versao_aprovada }`.
- Todos os contratos são versionados; mudança incompatível exige nova versão e migração.

## 12. Matriz de requisitos e aceite

Arquivo vivo: `docs/MATRIZ_ACEITE.csv` (criado na F0), com a versão do plano que originou cada requisito.

| ID | Requisito | Persona | Prioridade | Teste de aceite |
|---|---|---|---|---|
| RQ-01 | Isolamento total entre empresas | P1–P6, P9 | P0 | Suite negativa: leitura, escrita, exportação, busca vetorial e FTS, cache, fila, deduplicação, backup; teste de carga multiempresa |
| RQ-02 | Upload seguro com hash imutável | P3 | P0 | Tipo real validado; arquivo malicioso bloqueado; hash reproduzível |
| RQ-03 | Texto por página com coordenadas e confiança de OCR | P1, P3 | P0 | Clicar na referência abre a página e destaca o trecho (amostra rotulada) |
| RQ-04 | Matriz Alegação × Prova com 5 estados | P1 | P0 | Cada vínculo tem referência e justificativa revisável |
| RQ-05 | Validador determinístico: existência, vigência (3 regras de §8.2), página e trecho | P1, P2 | P0 | Conjunto com citações verdadeiras, falsas, revogadas, intertemporais e com página errada; meta de §8.1 |
| RQ-05b | Análise de "fora de contexto" | P1, P2 | P1 | Análise semântica com revisão humana registrada |
| RQ-06 | Checagem de vigência intertemporal | P1 | P0 | Casos intertemporais plantados detectados |
| RQ-07 | Debate com provedores distintos e tetos | P1 | P1 | Para no teto; retomada não repete chamadas cobradas |
| RQ-08 | Decisão humana registrada | P2, P6 | P0 | Trilha com hash; edição posterior invalida a aprovação |
| RQ-09 | Exportação pela tabela de estados (§8.3) | P2 | P0 | Bloqueio e liberação com MFA novo conforme o estado |
| RQ-10 | DOCX com referências e marca de rascunho | P1 | P1 | Validação estrutural; rascunho identificado; DOCX acessível |
| RQ-11 | MCP com OAuth e empresa da identidade | P8 | P1 | Token de outra empresa recusado; identificador de empresa no payload ignorado |
| RQ-12 | Painel de custo por caso e usuário | P5 | P1 | Custo conciliado com a fatura do provedor (±10% no fechamento mensal) |
| RQ-13 | Acessibilidade WCAG 2.2 AA em todas as jornadas | P11 | P1 | Auditoria automática + teste manual com teclado e leitor de tela |
| RQ-14 | Todos os estados de tela | todos | P1 | Carregando, vazio, erro, sem permissão, offline, autos incompletos |
| RQ-15 | Atendimento ao titular | P7 | P1 | Acesso, correção, eliminação e legal hold testados com dado sintético |
| RQ-16 | Upload retomável | P3 | P0 | Upload de 2 GB com queda de rede retoma sem reenviar o que já subiu |
| RQ-17 | Capacidade no limite anunciado | P1, P5 | P0 | Protocolo de §5.6: 20.000 páginas, 500 arquivos, 20 GB, 3 repetições |
| RQ-18 | Visualizador de autos grandes | P1, P10 | P0 | Computador: navegar 10.000 páginas; celular intermediário: abrir aprovação e página citada em < 3 s |
| RQ-19 | Citação correta em processo grande | P1 | P0 | Busca e citação apontam a página certa em 10.000 páginas (amostra rotulada) |
| RQ-20 | Cenários de falha | todos | P1 | Processamento parcial, OCR ruim, citação indisponível, debate interrompido, provedores divergentes, queda durante aprovação, conflito de edição, processo duplicado, exportação falha, upload interrompido |
| RQ-21 | Inventário e completude | P1, P2 | P0 | Bloqueios e aceite de inventário de §5.3 |
| RQ-22 | Deduplicação sem vazamento | P9 | P0 | Teste negativo de inferência por tempo, custo e mensagem |
| RQ-23 | ZIP seguro e cotas sem corrida | P3, P9 | P0 | Corpus de §5.4 rejeitado ou contido; jobs paralelos no mesmo processo não passam do teto; reserva de lease expirado é liberada; job antigo com token vencido não publica |
| RQ-24 | Pseudonimização e inspeção de payload | P7, P9 | P0 | Metas por categoria de §10.2 |
| RQ-25 | Destruição criptográfica com trilha preservada | P5, P6 | P1 | Teste de §10.3 |

## 13. Protocolo de avaliação

- **Conjuntos:** (a) 60 casos **sintéticos** de consumo/JEC escritos pelo advogado revisor, com erros plantados; (b) 30 casos **reais pseudonimizados** cedidos pelo escritório piloto, com autorização e RIPD [H quanto à disponibilidade].
- **Separação:** desenvolvimento 50% · validação 20% · teste 30%, por processo e período. O conjunto de teste fica lacrado até a avaliação final.
- **Erros plantados:** citação inexistente, artigo revogado, redação intertemporal errada, página errada, prova contraditória ignorada, valor divergente.
- **Desfecho primário:** taxa de erros graves por peça (fonte inexistente, página errada, prova contraditória ignorada). Secundários: tempo de revisão, aproveitamento da minuta, custo, latência, taxa de abstenção.
- **Unidade de análise:** a peça (análise por citação como secundária), com modelo que considera a dependência entre avaliações do mesmo caso.
- **Avaliação cega** por 2 advogados (manual × modelo único × debate). Kappa mínimo de 0,6; abaixo disso, adjudicação por terceiro advogado.
- O piloto é **exploratório**: intervalos de confiança em todas as métricas e correção para comparações múltiplas. Promover o debate a padrão exige estudo confirmatório posterior, com cálculo de tamanho de amostra para o efeito mínimo relevante.
- **Pré-registro:** amostra, exclusões e critério de sucesso antes da avaliação. Resultados negativos são registrados internamente. Conclusões valem só para o recorte avaliado.
- **Metas de referência:** 100% das referências em peças aprovadas com origem recuperável; zero acesso entre empresas e zero aprovação por agente nos testes; detecção de erros plantados ≥ 95%; recall de evidências ≥ 95% com denominador publicado; redução do tempo de revisão ≥ 50% e aproveitamento de minuta ≥ 70% contra a linha de base manual.

## 14. Comparação com a Enter

- **Scorecard pré-registrado:** qualidade jurídica, rastreabilidade, segurança, custo total, latência e acessibilidade, com pesos definidos antes.
- Caminhos legítimos: (1) acesso autorizado ao produto; (2) escritório que já usa a Enter e, com autorização do cliente e revisão jurídica de contratos e termos, compara resultados em casos equivalentes sob avaliação cega de 3 advogados.
- Sem um desses caminhos, a comparação é declarada **não verificada** e é proibido usar linguagem de superioridade em qualquer material.

## 15. Economia do produto

- **Unidade única:** R$ por processo, com componente por página e faixas de tamanho (§5.6).

| Item | Unidade | Faixa [H] |
|---|---|---|
| Armazenamento | GB/mês | medir no provedor escolhido |
| OCR local | por página digitalizada | ~R$ 0,001–0,005 |
| Embeddings | por página | ~R$ 0,0005–0,003 |
| Extração e Grafo | por processo, por faixa de tamanho | R$ 2–15, crescimento sublinear |
| Debate | por processo | teto configurável, padrão R$ 25 |

- **Fórmula completa:** OCR + embeddings + extração + pesquisa + debate + armazenamento + egresso + observabilidade + retries + suporte + impostos + revisão humana interna + contingência de 20%.
- **Cenários:** p50 e p95 de custo; câmbio ±20%; percentual de casos com debate de 10%, 30% e 60%.
- **Preço por cenário:** assento + cota de processos + excedente por processo, com margem bruta alvo ≥ 60% [H] e limite de perda por conta. Faixa de partida a testar: R$ 400–900 por assento/mês com cota (não é dado de mercado). Validado nas entrevistas da F0-B; se a margem não fechar, escopo ou preço mudam antes do piloto.
- Se o custo medido no piloto passar do dobro da faixa, a arquitetura é revista antes de ampliar.
- **Orçamento de construção:** sem teto durante a construção (G-A5), com custo registrado por fatia e por fase e aviso quando um custo passar de 3× a estimativa.

## 16. Equipe, responsabilidades e RACI

| Papel | Dedicação | Responsabilidade |
|---|---|---|
| Dono do produto | parcial | Decisões, priorização, piloto comercial, aceite de risco residual |
| Tech lead backend/dados | integral | API, RLS, filas, workers, MCP; aprova arquitetura |
| Engenheiro full-stack | integral | Web, visualizador, editor, acessibilidade |
| Engenheiro de IA/recuperação | integral | OCR, classificação, busca híbrida, validador, gateway, avaliação |
| **Advogado revisor de qualidade** | 10–20 h/semana | Taxonomia, conjunto rotulado, revisão de minutas, sign-off jurídico |
| Segurança e privacidade | pontual (F0, F1, pré-piloto) | Modelo de ameaças, RIPD, pentest leve |
| Agentes de IA (Claude, Codex, Qwen, Gemini, DeepSeek) | contínuo | Implementação assistida e auditoria cruzada; **nunca** aprovam a própria mudança |

- **Equipe reduzida (linha de base E8, 26 semanas) [H]:** dono do produto + 1 engenheiro integral (full-stack com IA) + agentes de IA + advogado revisor (10–20 h/semana) + segurança pontual. **Equipe completa (16 semanas):** a tabela acima.
- **Sem advogado revisor, não há piloto [R].**
- **RACI:** o dono aceita risco residual e aprova escopo; o tech lead aprova arquitetura e responde a incidente técnico; o advogado revisor aprova qualidade jurídica e o falso negativo aceitável; a assessoria aprova LGPD, OAB e contratos de provedor. Agentes revisam, nunca aprovam. Divergência entre revisores → registro → decisão humana escrita do dono.

## 17. Operação

- **Disponibilidade do piloto:** 99,5% em horário comercial [H].
- **Latência [H]:** busca p95 < 2 s; debate completo p95 < 6 min; metas de processamento em §5.6.
- **Backup:** RPO 4 h e RTO 8 h no piloto; RPO 1 h e RTO 4 h em produção. Restauração testada antes do piloto.
- **Prazos processuais:** aviso explícito de que o sistema **não substitui o controle oficial de prazos**. No piloto, uso restrito a tarefas cujo prazo fatal tenha folga mínima de 48 h, até a continuidade ser comprovada por teste de restauração e simulação de falha.
- **Provedor indisponível:** alternativa automática só para provedor previamente aprovado pela empresa; senão, aviso e modo sem IA.
- **Observabilidade:** logs sem conteúdo sigiloso, métricas por empresa, rastreamento por ID de execução, alerta de custo.
- **Incidentes:** 3 níveis; comunicação ao cliente em até 24 h para incidente de dados; ANPD conforme regulamento vigente.
- **Suporte:** horário comercial, canal único, escalonamento em 2 níveis, página de status, manutenção fora do expediente.
- **Ambientes:** desenvolvimento, homologação e produção separados; dados reais só em produção ou no ambiente de avaliação segregado.
- **Entrada no mercado:** entrevistas com 5–8 escritórios na F0-B; piloto gratuito ou com desconto por 4–8 semanas, com confidencialidade, DPA e RIPD; critério de conversão [H]: redução de tempo ≥ 30% medida, zero erro grave de fonte, NPS dos advogados ≥ 30. Se o piloto falhar: documentar a causa, corrigir e repetir com outro escritório antes de ampliar.

## 18. Telas do piloto

| Tela | Persona | Conteúdo essencial | Estados obrigatórios |
|---|---|---|---|
| Lista de casos | P1, P3 | Filtros, prazo, status, responsável, progresso de processamento | vazio, carregando, erro, sem permissão |
| Caso (visão dividida) | P1 | Autos com destaque à esquerda; ficha, provas e fontes à direita; aviso de autos incompletos | OCR de baixa confiança, autos incompletos |
| Upload e inventário | P3 | Progresso real, pausa e retomada, estimativa de tempo e custo, inventário por arquivo e página | upload interrompido, arquivo falho, cota atingida |
| Matriz de provas | P1, P3 | Alegação × prova × estado × justificativa | sem provas, contraditório |
| Sala de debate | P1 | Papéis, provedores, rodadas, custo em tempo real, objeções, intervenção, pausa | teto atingido, provedor fora, cancelado |
| Editor de minuta | P1 | Texto com referências clicáveis, alertas de citação | citação bloqueada, liberação pendente |
| Fila de aprovação | P2, P10 | Versão com hash, trilha de deliberação, aprovar ou devolver com MFA | aprovação invalidada por edição |
| Painel do admin | P5 | Usuários, papéis, provedores, cotas, orçamento, custo | limite atingido |
| Auditoria | P6 | Trilha filtrável e exportável | — |

- **Móvel no piloto (web responsiva):** fila de aprovação, ficha e resumo, trilha de deliberação, páginas citadas sob demanda e aprovação com MFA. Navegação completa de autos grandes no celular e app nativo ficam para a fase 2.
- Wireframes de baixa fidelidade são entregáveis da F0-A e passam por teste com 2 advogados antes da F2.

## 19. Repositórios, fontes e licenças

Licenças reconferidas com commit fixado no portão G1 (`docs/f0/G1_LICENCAS.md`).

| Candidato | Licença verificada | Decisão |
|---|---|---|
| advocacia-aberta | MIT | Usar em instalação própria; MCP hospedado só para demonstração sem dados de cliente |
| juridico-open | MIT (scripts); acervo em submódulo com termos próprios | Usar em instalação própria após conferir os termos do acervo (portão G5) |
| sistema-de-peticoes | MIT, sem atualização recente | Usar o núcleo DOCX e de validação; trocar a camada de LLM pelo gateway |
| AuditorProcessual | `main` em licença não comercial; tag v1.0.0 em MIT | Bloqueado até licença comercial (E2); nenhum código dependente sem licença assinada |
| LexNode | sem licença | Só referência; pedir licença ao autor |
| processa-ai | AGPL-3.0, arquivado | Só referência arquitetural; nunca copiar código |
| DataJud (CNJ) | Termo de Uso próprio | Metadados públicos; não presumir íntegra |

Candidato a avaliar no G5: conector de legislação consolidada com texto vigente em data passada (termos, cobertura e níveis de confiança).

## 20. Roadmap e cronograma

**Linha de base (E8):** equipe reduzida, **24 semanas + 2 de folga = 26 semanas** até o piloto. Com equipe completa, a linha de base é revista para 14 + 2 = 16 semanas.

| Fase | Entrega | Aceite verificável |
|---|---|---|
| Semana 0 | Decisões E1–E9 | ✅ assinadas pelo dono |
| F0-A (local, somente leitura; sem. 1–2) | Licenças (G1), fontes (G5), custo e qualidade com autos sintéticos de 1k/5k/20k páginas (G6), wireframes, ROPA preliminar, modelo de ameaças detalhado | Portões fechados com evidência |
| F0-B (ações externas, cada uma confirmada pelo dono; sem. 1–2, em paralelo) | Entrevistas, advogado revisor e assessoria (G7), cotações (G4), termos (G3), fatos competitivos (G2) | Portões fechados com evidência |
| F1 Fundação (sem. 3–6) | Auth OIDC/PKCE, organizações, RLS, papéis, API, contrato MCP, CI com varreduras | Zero acesso cruzado nos testes negativos |
| F2 Autos grandes (sem. 7–11) | Upload retomável, inventário, ZIP seguro, OCR, classificação de peças, ficha, cronologia, cotas e fila justa | RQ-16 a RQ-23; RQ-24 medido no conjunto rotulado |
| F3 Provas e pesquisa (sem. 13–15) | Matriz de provas, busca híbrida, validador de citações (G8 antes) | Detecção de erros plantados |
| F4 Debate (sem. 16–18) | Gateway, pseudonimização, papéis, rodadas, orçamento, cancelamento | RQ-24 no gateway; comparação medida contra modelo único |
| F5 Minutas e aprovação (sem. 19–22) | Editor, hash canônico, manifesto, MFA com janela, DOCX, trilha | Edição invalida aprovação; testes de §7; RQ-25 |
| Pré-piloto (sem. 23–24) | Pentest leve, restauração testada, RIPD (G9) | Sem achado crítico ou alto |
| Piloto restrito (a partir da sem. 26) | 1 escritório de consumo/JEC (E4) | Critérios pré-registrados (§13) |

**Caminho crítico:** Semana 0 → G7 advogado revisor → G1/G5 fontes → F1 RLS e isolamento → F2 autos grandes → F3 validador (G8 antes) → F5 aprovação e manifesto → G9 → piloto. Folga: semana 12 (após a F2) e semana 25 (antes do piloto). As semanas acima valem para a linha de base de 26 semanas; com equipe completa, as fases são comprimidas proporcionalmente para 16. Atraso maior que a folga → o dono decide entre cortar escopo e mover a data.

**Trilho completo (após o piloto, reestimar com dados da F0):** F6 desktop Windows e mobile; F7 carteira, detector de padrões e acordos com jurimetria calibrada; F8 integrações com tribunais autorizados; F9 piloto ampliado; F10 homologação (carga, segurança, restauração, distribuição).

### 20.1 Plano de completude setorial e lacunas remanescentes

O DZ23 não será considerado uma **IA jurídica completa para todas as áreas** apenas por possuir rotas, telas ou um catálogo de áreas. Cada área precisa de cobertura documental, fontes autorizadas, vocabulário, fluxo de trabalho, conjunto de avaliação rotulado, revisão por advogado da especialidade e evidência de operação tenant-scoped. Até que esses itens existam, a área deve aparecer na interface como `planejada` ou `piloto controlado`, nunca como recurso operacional homologado.

#### A. Núcleo comum que ainda precisa ser concluído

Estas lacunas afetam todas as áreas e têm precedência sobre a expansão do catálogo:

| Lacuna | O que falta para considerar completo | Evidência obrigatória | Estado atual |
|---|---|---|---|
| Ingestão de autos | upload retomável, hash, antivírus, OCR, classificação, inventário por arquivo/página e reprocessamento idempotente | RQ-02, RQ-03, RQ-16, RQ-21, RQ-23 | `PLANEJADO / NÃO HOMOLOGADO` |
| Grafo do caso | alegações, pedidos, partes, fatos, provas, vínculos e estados documentado/alegado/inferido/contraditório/ausente com página de origem | RQ-03, RQ-04, RQ-19 | `PARCIAL` |
| Pesquisa jurídica confiável | fontes licenciadas/autorizadas, busca híbrida, vigência intertemporal, link estável, trecho e validação determinística | RQ-05, RQ-05b, RQ-06, G5 e G8 | `PLANEJADO` |
| Debate multi-IA | provedores distintos, papéis, orçamento em tokens e reais, cancelamento, retomada idempotente e intervenção humana | RQ-07, RQ-24 | `PLANEJADO` |
| Minutas e DOCX | editor, modelos do escritório, citações, marca de rascunho, aprovação, hash canônico, manifesto e exportação acessível | RQ-08, RQ-09, RQ-10 | `PLANEJADO` |
| Sofia IA | respostas grounded somente no caso autorizado, fontes clicáveis, incerteza explícita, bloqueio de ação sensível e auditoria | RQ-01, RQ-03, RQ-08, RQ-14 | `PREPARAÇÃO VISUAL` |
| MCP operacional | OAuth, escopos, empresa derivada da identidade, ferramentas de leitura/escrita, aprovação humana e trilha de entrada/saída | RQ-01, RQ-11, RQ-24 | `CONTRATO EM EVOLUÇÃO` |
| Gestão do escritório | usuários, papéis, carteira, prazos auxiliares, custo por caso, orçamento, relatórios e integrações sem dados fictícios | RQ-12, RQ-14, §17 | `PARCIAL` |
| Operação multiplataforma | web, desktop e mobile com o mesmo contrato, acessibilidade manual, offline seguro, atualização e recuperação | RQ-13, RQ-14, RQ-18, F6 e F10 | `PARCIAL / TOOLCHAINS NATIVOS NÃO HOMOLOGADOS` |

#### B. Cobertura setorial a construir

Cada módulo abaixo precisa reutilizar o núcleo comum, mas possuir seus próprios tipos de peça, eventos processuais, vocabulário, fontes, regras de prazo, modelos de minuta e conjunto de avaliação. A lista é um mapa de trabalho; não é promessa de disponibilidade.

| Área prioritária | Capacidades específicas que faltam | Fontes e validações necessárias | Prioridade |
|---|---|---|---|
| Consumidor e JEC | triagem de reclamação, fatos de consumo, vício/fato do produto, danos, repetição de indébito, audiência e minuta compatível com JEC | CDC, jurisprudência e regras locais autorizadas; corpus rotulado de casos de consumo | `PILOTO / MUST` |
| Cível e contratos | obrigações, inadimplemento, responsabilidade civil, cláusulas, riscos, notificações, cronologia contratual e comparação de versões | legislação civil, contratos versionados e validação de cláusulas por advogado | `MUST` |
| Trabalhista | vínculo, verbas, jornada, rescisão, documentos laborais, cálculos separados do LLM e fases processuais | CLT, legislação complementar, precedentes autorizados e calculadora determinística | `MUST` |
| Empresarial e societário | contratos sociais, governança, poderes, atas, M&A, responsabilidade de administradores e due diligence | legislação societária, registros autorizados e checklists revisados | `SHOULD` |
| Tributário | obrigação, lançamento, auto de infração, teses, decadência/prescrição, tributo e ente competente | legislação vigente por data, atos normativos e bases autorizadas; cálculo determinístico | `SHOULD` |
| Administrativo e licitações | edital, habilitação, impugnação, sanção, contrato administrativo e controle de prazos | Lei 14.133/2021, regulamentos e fontes oficiais versionadas | `SHOULD` |
| Previdenciário | tempo, benefício, requerimento, CNIS, perícia, cálculo e recurso | legislação previdenciária, atos oficiais e calculadoras auditáveis | `SHOULD` |
| Família e sucessões | guarda, alimentos, divórcio, partilha, inventário, herdeiros e dados sensíveis | legislação aplicável, proteção reforçada de dados e revisão especializada | `SHOULD` |
| Imobiliário | locação, compra e venda, condomínio, registro, due diligence e riscos de matrícula | legislação, documentos registrais autorizados e checklist de titularidade | `SHOULD` |
| Penal e processo penal | tipificação como apoio, cadeia de custódia, provas, medidas cautelares, denúncia/defesa e prazos | legislação e fontes oficiais; bloqueio de conclusão autônoma e revisão penal obrigatória | `SHOULD / ALTO RISCO` |
| Ambiental | licenciamento, autos, obrigações, dano, condicionantes e recuperação | legislação federal/estadual/municipal e fontes ambientais autorizadas | `COULD` |
| Propriedade intelectual | marcas, patentes, software, direitos autorais, oposição e contratos de licença | INPI, legislação e fontes licenciadas | `COULD` |
| Compliance, LGPD e regulatório | inventário, base legal, riscos, incidentes, políticas, terceiros e evidências de conformidade | legislação vigente, ANPD e normas setoriais; parecer humano | `COULD` |
| Eleitoral | calendário, propaganda, prestação de contas e representações | legislação e calendário oficial; ativação somente após revisão especializada | `COULD / RESTRITO` |

#### C. Entregáveis obrigatórios por área

Uma área só pode sair de `planejada` quando entregar, no mínimo:

1. mapa de processos e personas da área, aprovado por advogado revisor;
2. taxonomia de documentos, entidades, eventos, pedidos, provas e prazos;
3. fontes autorizadas e política de vigência, com licença e origem registradas;
4. templates de minuta e regras de citação específicos da área;
5. corpus sintético ou legalmente autorizado, versionado e sem dados pessoais reais;
6. testes positivos, negativos, intertemporais, de documento incompleto e de fonte ausente;
7. avaliação cega por advogados da especialidade, com métricas e intervalos de confiança;
8. controle de custo, latência, taxa de falha e qualidade por área;
9. telas web/mobile/desktop com estados de carregamento, vazio, erro, sem permissão, offline e indisponibilidade;
10. revisão de segurança, LGPD, acessibilidade e autorização por tenant;
11. CI verde no SHA da entrega e registro no `docs/MATRIZ_ACEITE.csv`;
12. piloto controlado antes de qualquer comunicação de disponibilidade geral.

#### D. Sequência de expansão

1. **Fechar o núcleo do piloto:** Consumidor/JEC, Cível/Contratos, autos, provas, citações, debate, aprovação e DOCX.
2. **Adicionar operações de alto volume:** Trabalhista, Previdenciário e Administrativo/Licitações, após os testes de capacidade e cálculo determinístico.
3. **Adicionar carteiras complexas:** Empresarial/Societário, Tributário, Imobiliário e Família/Sucessões, com proteção reforçada para dados sensíveis.
4. **Adicionar áreas de maior risco ou especialização:** Penal, Ambiental, Propriedade Intelectual, Compliance/LGPD e Eleitoral somente com revisão e fontes específicas.
5. **Reavaliar a promessa comercial:** nenhuma área deve ser anunciada como disponível enquanto não atingir os entregáveis acima; o catálogo público deve mostrar claramente a fase de cada módulo.

Essa expansão não autoriza automaticamente contratação de fontes, contato externo, uso de dados reais, publicação ou mudança de escopo do piloto. Essas ações continuam condicionadas às decisões do dono, aos portões G1–G9 e às regras de §25.

## 21. Portões de evidência

| Portão | Responsável | Prazo | Se não fechar |
|---|---|---|---|
| G1 Licenças reconferidas com commit fixado | Tech lead | F0-A sem. 1 | Reimplementação limpa do componente |
| G2 Fatos competitivos verificados com fonte | Dono | F0-B sem. 2 | Nenhum claim competitivo é usado |
| G3 Termos de provedores e DataJud | Tech lead + assessoria | F0-B sem. 2 | Provedor não habilitado |
| G4 Cotação de inteiro teor (E7) | Dono | F0-B sem. 2 | Contingência de §8.4 |
| G5 Conector de legislação avaliado | Eng. IA | F0-A sem. 2 | Base própria versionada |
| G6 Custo e qualidade medidos, inclusive autos grandes | Eng. IA | F0-A sem. 2 | Reestimar preço e escopo |
| G7 Advogado revisor e assessoria LGPD contratados | Dono | F0-B sem. 2 | **Piloto bloqueado** |
| G8 Sign-off jurídico (recorte, taxonomia, regra intertemporal, termos, claims) | Advogado + assessoria | antes da F3 | F3 não começa |
| G9 Pentest leve, restauração testada e RIPD | Segurança | antes do piloto | **Piloto bloqueado** |

Cada portão fecha com `EVIDENCE: <checagem> -> <resultado> (<arquivo>)` e revisão independente.

## 22. Registro de riscos

| ID | Risco | Prob. | Impacto | Dono | Gatilho | Resposta |
|---|---|---|---|---|---|---|
| R-01 | Mudança regulatória restringe IA jurídica | Média | Alto | Dono + assessoria | Decisão ou norma nova | Reforçar trilha de decisão humana; revisar escopo |
| R-02 | Sem advogado revisor | Média | Crítico | Dono | F0-B sem contratação | Piloto não começa |
| R-03 | Escritório piloto não cede casos | Média | Alto | Dono | Semana 8 sem acordo | Ampliar conjunto sintético; buscar 2º escritório |
| R-04 | Licenças bloqueiam reuso | Baixa | Médio | Tech lead | G1 diverge | Reimplementação limpa |
| R-05 | Custo por processo acima do previsto | Média | Alto | Eng. IA | Medição > 2× a faixa | Modelo único padrão; cache; modelos menores; faixas de preço |
| R-06 | OCR ruim em digitalizações | Alta | Médio | Eng. IA | Confiança abaixo do limiar | Sinalizar; inventário `ilegível`; revisão humana |
| R-07 | Cobertura de precedentes insuficiente | Média | Alto | Eng. IA | Recall abaixo da meta | Cotar APIs licenciadas (E7) |
| R-08 | Vazamento de dados | Baixa | Crítico | Tech lead | Qualquer incidente | Plano de incidente; notificação ao cliente e à ANPD |
| R-09 | Debate não melhora a qualidade | Média | Médio | Eng. IA | Avaliação da F4 | Manter como opção; não promover |
| R-10 | Dependência de um provedor de IA | Média | Médio | Tech lead | Mudança de termos ou preço | Gateway multiprovedor e modelo local |
| R-11 | Autos grandes estouram tempo ou custo | Média | Alto | Eng. IA | RQ-17 abaixo da meta | Reduzir o limite anunciado; otimizar faixas |
| R-12 | Pseudonimização deixa passar dado pessoal | Média | Alto | Eng. IA | Recall abaixo da meta de §10.2 | Bloquear envio; ampliar detector; modo local |

## 23. Hipóteses com dono e prazo

| Hipótese | Dono | Método | Prazo |
|---|---|---|---|
| Custos por página e por faixa | Eng. IA | Autos sintéticos de 1k, 5k e 20k páginas | F0-A sem. 2 |
| Metas de tempo de processamento | Eng. IA | Teste RQ-17 pelo protocolo de §5.6 | F2 |
| Preço e margem | Dono | Entrevistas F0-B + modelo de unit economics | F0-B sem. 2 |
| Limites de arquivo e processo (E9) | Dono + tech lead | Amostras reais de tamanho + RQ-17 | F0-B sem. 2 / F2 |
| Instrumento de transferência internacional | Assessoria LGPD | Parecer | F0-B sem. 2 |
| Bases legais da LGPD | Assessoria LGPD | Parecer | F0-B sem. 2 |
| Regra processual intertemporal | Advogado revisor | Sign-off G8 | antes da F3 |
| Disponibilidade de casos reais | Dono | Acordo com escritório piloto | semana 8 |
| Janela de MFA | Tech lead + admin do piloto | Teste de usabilidade com 2 advogados | F5 |
| Verificação automática de OAB | Tech lead | Fonte oficial permitida existe? | F0-B |
| Metas do detector de dados pessoais | Eng. IA | Conjunto rotulado | F1/F2 |
| Disponibilidade e latência | Tech lead | Medição no piloto | piloto |

## 24. Fora do escopo

Protocolo ou assinatura automáticos · estratégia autônoma · substituir o advogado · rotular pessoas como fraudadoras · contornar CAPTCHA ou controles de tribunais · treino com dados de cliente sem autorização · disputa enterprise no curto prazo · promessa de SOC 2 no MVP · sincronização offline completa · valores de acordo produzidos por modelo de linguagem.

## 25. Decisões do dono

**Semana 0 (owner-signed-off, 17/12/2026):**

| ID | Decisão |
|---|---|
| E1 | Backend FastAPI/Python (monólito modular + workers Python); frontends em TypeScript |
| E2 | AuditorProcessual: tentar licença comercial; sem licença assinada, nenhum código dependente. O contato com o autor é ação externa e precisa de confirmação pontual |
| E3 | Dois trilhos: piloto web primeiro; desktop e mobile depois |
| E4 | Alvo do piloto: 1 escritório de consumo/JEC com ≥ 200 casos por mês. (O teto provisório de R$ 300 na F0-A foi substituído pela G-A5.) |
| E5 | Projeto `dz23-juridico-ai`; repositório no GitHub `juridico-ai` (G-A4) |
| E6-A | F0-A autorizada: trabalho local e leitura pública, sem dados reais e sem contato externo |
| E6-B | F0-B autorizada só para preparação; cada envio, contratação ou cotação exige confirmação pontual do dono |
| E7 | Pedir cotações de APIs de inteiro teor sem contratar; contratação só com valores na mão |
| E8 | Linha de base de 26 semanas (24 + 2 de folga) com equipe reduzida; 16 com equipe completa |
| E9 | Limites iniciais provisórios de §5.1; limite anunciado = envelope validado no RQ-17 |

**Execução (GOAL §10, 17/12/2026):**

| ID | Decisão |
|---|---|
| G-A1 | Push e PR de branches `fatia/*` e `fase/*` autorizados, de forma automática; merge na `main` só pelo dono |
| G-A2 | Repositório público (mais minutos de CI); nunca versionar segredo, dado real ou dado pessoal |
| G-A3 | Instalar o plugin Ralph Loop para o loop de execução |
| G-A4 | O nome do repositório não muda o nome do projeto |
| G-A5 | Sem teto de gasto com IA na construção; custo registrado por fatia e por fase |

## 26. Histórico do debate e definição de 10/10

| Revisor | Rodada 1 (v1.3) | Rodada 2 (v1.4) | Rodada 3 (v1.5) |
|---|---|---|---|
| Codex | 7,2 — não aprova | 8,4 — não aprova | **9,2 — aprova** |
| Gemini | 7,8 — não aprova | 9,5 — aprova | **9,8 — aprova** |
| DeepSeek | 7,0 — não aprova | 8,2 — não aprova | **9,2 — aprova** |
| Claude (autor) | — | — | **aprova** |

**Pendências da ata, resolvidas no texto do plano** (implementação, teste e evidência continuam pendentes nas fases F1, F2 e F5): CODEX-R3-01 (metas do detector, §10.2) · CODEX-R3-02 (protocolo de capacidade, §5.6) · DS-R3-01 (inventário por arquivo, §5.3) · DS-R3-02 (política combinada de ZIP, §5.4) · GEM-R3-01 (janela de MFA cobre exportação regular, §7) · GEM-R3-02 (ZIP limitado pela cota restante, §5.4) · DS-R3-03 ("MFA de reforço recente", §7) · DS-R3-04 (folga fora da linha de base, §20).

**Incidente registrado:** na rodada 1, o roteador substituiu automaticamente o DeepSeek por outro modelo, que assinou como "DeepSeek". A resposta foi descartada e, desde então, cada provedor é chamado pela API oficial com o modelo conferido na resposta.

**Definição de 10/10:**
- **Do plano:** todos os revisores aprovam sem objeção crítica ou alta; cada requisito tem teste de aceite e fase de aceite; cada hipótese tem dono, método e prazo; cada portão tem responsável, prazo e consequência. O conteúdo v1.2–v1.5 atingiu esse critério na rodada 3; a consolidação passou pela revisão do documento único, que trouxe os reforços de §5.2 (hash pelo servidor), §5.4 (limites sobre bytes reais), §7 (MFA preso à sessão e hash da decisão), §10.1 (dados sensíveis), §10.2 (regra de bloqueio) e §6.1 (repositório público).
- **Da execução:** só existe depois que os portões fecharem com evidência executada e revisão independente. Pareceres brutos do debate: `docs/debate/`.
