# DZ23 Jurídico AI — Plano Mestre Completo (versão consolidada 2.0)

**Data:** 17/12/2026 (atualizado em 18/12/2026: §27, §28 e decisões X1 a X6 e M1 a M4; em 20/12/2026: §20.1; em 21/12/2026: §29 ordem de entrega e 10/10 por plataforma, inclusive PWA e notificações, §30 superar a AdvogaIA e decisões OR1 a OR3 e V1 a V4; em 24/12/2026: §31 produto completo em duas fases, simulação do processo, Bloco Escritório e decisões PC1 a PC8; em 25/12/2026: §32 modelo comercial, chave própria de IA, Edição Local, proposta de preços e decisões MC1 a MC5; em 27/12/2026: §31.13 cobertura da rotina do advogado e **mudança de ordem: programa para PC primeiro, Nuvem depois** (OR4 em §29.1, §32 e MC8 a MC12), site público depois do programa (OR5) e escolha automática do modelo de IA (§9.1); inclui SEO técnico, UX e conversão em §29.3.3 e limiares dos portões em §29.3.4) · **Status:** conteúdo das versões v1.2–v1.5 aprovado por consenso no debate multi-IA (Codex 9,2 · Gemini 9,8 · DeepSeek 9,2 · Claude); decisões da Semana 0 assinadas pelo dono. As regras novas desta consolidação (fechamento das 8 pendências e os reforços de segurança da revisão do documento único) passaram por nova rodada de revisão, registrada no §26.
**Este é o documento único e completo do plano.** Ele junta, num só texto, a Proposta v1.2 e os Planos Mestres v1.3, v1.4 e v1.5, com a ordem de prevalência já aplicada (v1.5 > v1.4 > v1.3 > v1.2), as 8 pendências da ata do debate já resolvidas no texto e as decisões do dono (E1–E9, G-A1 a G-A5, X1 a X6 em §27.10 e M1 a M4 em §28.13). O §27 (expansão para as áreas do Direito) e o §28 (MCP operacional) entraram em 18/12/2026. Os arquivos de versão anteriores ficam só como histórico.

**Convenções:** **[R]** regra fixa do projeto · **[H]** hipótese a medir, com dono e prazo (§23) · **[D]** decisão do dono.

> **Regra de honestidade:** nenhuma superioridade sobre a Enter ou sobre a AdvogaIA (§30) está demonstrada. "Superar" é uma meta medida por avaliação comparável (§14), nunca uma afirmação de marketing.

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
27. Expansão para as áreas do Direito
28. MCP operacional, isolado por empresa, para a IA
29. Ordem de entrega e definição de 10/10 por plataforma
30. Superar a AdvogaIA: concorrente de referência
31. Produto completo: híbrido no piloto, sistema completo depois
32. Modelo comercial: programa para PC com licença por cadastro, IA do cliente e Nuvem depois

---

## 1. Missão e posicionamento

Plataforma brasileira de inteligência jurídica para contencioso de massa que **registra, com trilha auditável, que um advogado identificado decidiu**.

- **Diferencial central:** trilha de deliberação humana: teses descartadas, alçada fixada, edições e aprovação vinculada ao hash da versão. Responde à pergunta regulatória "quem decide a estratégia?". O sistema **registra evidências** de que o advogado decidiu; ele não "prova" juridicamente nada por si só.
- **Diferenciais a provar com medição:** rastreabilidade de cada afirmação até página e versão dos autos; debate entre provedores de IA distintos; checagem temporal de vigência; soberania (instalação própria ou nuvem privada, núcleo aberto).
- **Primeiro recorte:** contencioso cível de consumo (JEC). Trabalhista só depois da validação. Expansão para as demais áreas do Direito, em ondas, com pacote de área e portão próprios: §27.
- **Primeiro produto [D]:** um programa instalado no computador do advogado, com a IA dele e licença por cadastro, mensal ou anual; os programas podem se conectar entre si por código, com autorização. A Nuvem vem depois (§29.1 e §32).
- **Público inicial:** advogado autônomo e escritório pequeno e médio, inclusive de contencioso de massa. Departamentos jurídicos ficam para a Nuvem. Não disputar os clientes enterprise da Enter no curto prazo.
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
- **PostgreSQL** com pgvector e busca textual (FTS); armazenamento de objetos S3/MinIO na Nuvem e disco cifrado no programa para PC; fila em Postgres com `SKIP LOCKED` primeiro, Redis só quando a carga exigir.
- **Uma base de código, dois modos de entrega.** O programa para PC (primeiro, OR4 em §29.1) e a Nuvem (depois) usam a mesma API, o mesmo banco e as mesmas telas. O que muda fica atrás de interfaces trocáveis: arquivos, cofre de chaves, entrada, fila, trilha e licença (§32.4.3). Nenhuma regra de negócio pergunta em que modo está rodando. Apps nativos de celular não são pré-requisito do piloto.
- **MCP próprio** (especificação completa no §28) expõe os mesmos serviços de domínio da API: empresa (tenant) **sempre derivada da identidade autenticada**, nunca de campo enviado ou gerado por modelo; validação de emissor, audiência, expiração e escopo a cada chamada; log de auditoria com hash de entrada e saída; limites por empresa. Uma ferramenta MCP pode **solicitar** aprovação, nunca aprovar.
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
| Formatos no piloto | PDF digital e digitalizado, inclusive com senha informada pelo advogado (usada só na memória, nunca gravada nem registrada em log), PDF/A, TIFF, JPEG, PNG, ZIP de autos (áudio e vídeo de audiência na fase 2) |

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
- **Inventário por página** com estados `pendente`, `processando`, `pronta`, `falhou`, `ilegível` (OCR abaixo do limiar) e `retirada por sigilo` (nível 1 de §10.1, não enviada à IA).
- Enquanto houver arquivo ou página pendente, em processamento, com falha ou `retirada por sigilo` sem aceite, toda busca, ficha e minuta mostra o aviso **"Autos incompletos"** com os dois contadores definidos abaixo, e a busca informa o escopo pesquisado.
- **Página contabilizada** = `pronta`, ou `falhou`/`ilegível`/`retirada por sigilo` **coberta por aceite de inventário** (abaixo). Para página retirada por sigilo, o aceite só é possível depois que o advogado leu a página e preencheu à mão a matriz dos pontos dela. Página `pendente` ou `processando` nunca conta; `falhou` ou `ilegível` sem aceite também não.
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
- **Programa para PC:** chave em KMS, armazenamento contra exclusão e âncora externa são garantias da Nuvem; no PC valem o limite da prova e a declaração de origem no manifesto de §32.4.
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

- **Papéis:** Defesa (provedor A), Crítico (provedor B), Avaliador (provedor C), Auditor (validador determinístico + provedor diferente do autor). **Mínimo de dois provedores:** Defesa e Crítico sempre em provedores distintos; com só dois habilitados, o Avaliador e a revisão do Auditor rodam no provedor que não escreveu o texto avaliado; com um só, o debate fica indisponível. Papéis simulados seguem a **regra única de papéis** de §31.3.1; na tela, o Avaliador aparece como "Visão do juiz (simulada)".
- **Motor próprio [R]:** a ordem das rodadas, os papéis, o teto, o sigilo e a trilha são código do produto, no backend Python, sobre o gateway de modelos. Componente de terceiro só faz a chamada ao provedor (§31.6): não repete, não troca de modelo nem de provedor e não usa ferramenta por conta própria; toda tentativa passa pelo gateway, pela inspeção e pelo teto.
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

### 9.1 Escolha do modelo: automática e econômica (RQ-89)

Pedido do dono de 27/12/2026: o advogado não precisa entender de modelo, e o sistema não gasta modelo caro à toa.

- **Regra de escolha [R]:** para cada tarefa, o programa usa **o modelo mais barato que passou na avaliação daquela tarefa** (§13; até ela fechar, vale a lista inicial do G6), entre os que o cliente ligou **e que servem para aquele caso**: primeiro vêm o nível de sigilo de §10.1 e as duas origens exigidas em debate, simulação e ângulos; só depois, o preço. Barato que não passou não é usado no automático; caro só entra onde o barato não basta.
- **Primeiro, o que não gasta IA paga:** OCR, busca, embeddings, conferência de citação, prazos, cálculos e força do pedido rodam na máquina ou por regra (§8, §31.3.1, §32.2). Modelo recebe só os trechos necessários, nunca os autos inteiros, e resultado de página já lida é reaproveitado enquanto página, tarefa, versão e **estado de sigilo** não mudarem.

| Tarefa | Nível no automático [H até a avaliação] |
|---|---|
| Classificar peças, extrair datas, partes e valores, resumir página | Econômico |
| Montar cronologia, matriz de provas, conversa sobre os autos | Econômico; sobe para intermediário se a conferência apontar problema |
| Análise por ângulos, simulação, primeira versão da peça | Intermediário |
| Crítica da tese, revisão final e caso complexo | Forte |

- **Quatro opções na tela:** **Automático** (padrão e recomendado), **Economia** (só o modelo mais barato homologado da tarefa, sem subir de nível e sem etapa extra; o que falhar aparece como pendente), **Máxima qualidade** (o melhor modelo homologado da tarefa, dentro do teto) e **Escolher o modelo** por tarefa. A escolha vale por tarefa, por caso ou para tudo, e volta ao automático com um clique. A tela mostra modelo, estimativa de gasto antes de ação cara e gasto depois; modelo não homologado leva o aviso de §32.2.
- **Subir de nível:** no automático, o programa refaz **só o trecho** que falhou na conferência (citação que não existe, página errada, resposta incompleta), uma vez, num modelo do mesmo provedor que o cliente ligou, dentro do teto e com registro. Se ainda falhar ou for passar do teto, pergunta. Fora disso, nada muda de modelo sozinho.
- **Não é troca silenciosa:** a regra de escolha é visível, versionada e aceita na configuração. O provedor nunca muda sem autorização, o debate continua com duas origens, os níveis de §10.1 continuam valendo e o manifesto registra o modelo usado em cada parte.
- **Teto do cliente:** limite por mês, por caso e por ação, em tokens e em estimativa de reais, com aviso em 50%, 80% e 100%. Ao chegar ao teto, o programa pergunta; o resto do sistema continua.
- **Conta em vez de chave:** onde o provedor autoriza entrar com a conta (32.2.1), a mesma regra poupa a cota do plano. O programa mostra a cota só quando o provedor a informa e só oferece os modelos que aquela conta libera. As contas ChatGPT e Claude entram no primeiro lançamento, conforme a autorização registrada no G3; sem o registro, chave de API.
- **Lista de modelos:** chega em pacote assinado pela mesma cadeia das atualizações (§32.4), com a chave de produção; chave de teste só existe no CI e o build de produção a recusa (teste negativo). Lista inválida ou de sequência menor que a instalada é ignorada e a última boa continua valendo, com aviso. Traz os modelos, com preço, data e resultado da avaliação por tarefa. Modelo novo, mais barato ou descontinuado muda a lista, não o programa; a mudança do padrão é avisada e não altera trabalho já aprovado.

## 10. LGPD, pseudonimização, chaves e OAB

### 10.1 LGPD operacional

- **Matriz de tratamentos:** para cada tratamento (dados do processo, usuários, logs, telemetria, auditoria, cobrança, suporte) registrar finalidade, dados, quem decide os meios, papel (controlador ou operador), base legal, retenção, transferência internacional e suboperadores. Ponto de partida na Nuvem: escritório cliente = controlador; DZ23 = operador. No programa para PC, os dados do caso não chegam à DZ23, que só atua como operadora em suporte remoto autorizado (§32.4.2). Nos dois: provedores de IA contratados pela DZ23 (IA DZ23) = suboperadores com contrato de tratamento (DPA); provedor contratado pelo próprio escritório (chave própria, §32.2) = operador contratado diretamente pelo controlador, com a DZ23 agindo por instrução dele. Papéis a confirmar por parecer. Papéis confirmados por parecer jurídico antes do piloto.
- **Bases legais [H]:** exercício regular de direitos em processo judicial (LGPD art. 7º, VI e art. 11, II, d) para dados do processo; execução de contrato para dados de usuários. Validar com assessoria.
- **Transferência internacional:** provedor fora do Brasil exige mecanismo válido segundo a regulamentação vigente da ANPD (por exemplo, cláusulas-padrão), verificado na F0-B. "Preferência por Brasil" não é mecanismo jurídico.
- **Dados pessoais sensíveis (LGPD art. 5º, II e art. 11):** saúde, vida sexual, origem racial ou étnica, convicção religiosa ou política, filiação sindical, dados genéticos e biométricos recebem **marcação automática** com revisão humana. **Dados de crianças e adolescentes (LGPD art. 14)** formam categoria própria de proteção especial, com a mesma marcação e o mesmo bloqueio operacional, e salvaguardas definidas pela assessoria. Trecho com dado sensível só vai a provedor externo autorizado pela empresa para dados sensíveis; senão é bloqueado ou processado por modelo local. Criança, adolescente e vítima protegida seguem os níveis 1 e 2 da matriz abaixo. A marcação entra no inventário do caso e no RQ-24.
- **Segredo de justiça:** campo `segredo_de_justica` no caso. Ligado, valem os níveis 1 e 2 da matriz abaixo; sem modelo local nem liberação, a IA fica desligada para aquele caso.
- **Documentos obrigatórios da F0:** ROPA, mapa de fluxo de dados, lista de suboperadores, DPA com cláusulas de incidente, subcontratação, auditoria, eliminação e proibição de treino; designação de encarregado (DPO); RIPD concluído antes do piloto.
- **Provedores:** sem treino com dados de cliente; retenção zero só quando houver contrato e configuração verificados.
- **Titular (P7):** o escritório controlador recebe e responde; a DZ23 apoia por contrato com prazo interno de 5 dias úteis, com folga para o prazo legal aplicável [H].
- **Casos reais na avaliação:** só em produção ou em ambiente de avaliação segregado com o mesmo nível de segurança; dados declarados como pseudonimizados; acesso nominal, prazo de descarte e proibição de reidentificação.

**Matriz única de envio a provedor externo de IA [R]** (trata só de envio a IA e a serviço que a repassa; entrega a **pessoa** contratada pelo escritório segue a regra da RQ-56, descrita depois da tabela; vale para §27.8, §32.2 e toda RQ; em divergência, prevalece a regra **mais protetiva**; a tabela fixa o nível de envio e nunca dispensa as travas de §10.2, §32.2, §32.2.1 e §32.3):

| Nível | Conteúdo | Regra |
|---|---|---|
| 1. Nunca sai | **Criança ou adolescente:** nome, filiação, documento, endereço, escola, imagem e voz, e todo trecho sobre saúde, sexualidade ou violência sofrida. **Vítima protegida:** nome, endereço, contato, trabalho e rotina. **Inquérito sigiloso:** todo o conteúdo | Só modelo local. Ninguém libera, nem o `admin_empresa`. Trecho que contenha um desses dados é retirado inteiro do envio, não apenas pseudonimizado. Se o detector falhar ou tiver dúvida, bloqueia |
| 2. Bloqueado por padrão | O restante de caso em segredo de justiça ou que envolva criança, adolescente ou vítima protegida | Modelo local; ou provedor com contrato e região aprovados para esse conteúdo, com liberação registrada por caso pelo `advogado` responsável e pelo `admin_empresa`, com a base legal, o contrato e a região, pseudonimização e **conferência por pessoa do texto exato antes de cada envio**, também registrada; faltando qualquer item, não envia. Se o detector falhar ou tiver dúvida, bloqueia |
| 3. Condicionado | Dado sensível do art. 11 da LGPD (saúde, sindical, origem étnica e os demais) | Provedor que a empresa autorizou para dado sensível, com pseudonimização conferida; se o detector falhar, bloqueia |
| 4. Padrão | Demais dados do caso | Provedor aprovado (ou, no programa para PC, endereço que o escritório conferiu conforme §32.4), com pseudonimização e inspeção (§10.2) |

O provedor "contratado pelo cliente" (chave ou conta) segue os mesmos níveis. Os testes de RQ-24, RQ-48 e RQ-53 cobrem uma amostra de cada nível, inclusive a tentativa do `admin_empresa` de liberar o nível 1, que é recusada, envio sem conferência, `admin_empresa` sem papel no caso tentando ler ou conferir o texto, abertura sem resposta, detector em dúvida e dados plantados em grafias difíceis.

- **O detector não é a única barreira:** ao abrir o caso, e também na entrada da triagem de consulta inicial (RQ-74), uma pessoa responde se ele envolve segredo de justiça, criança, adolescente, vítima protegida ou inquérito sigiloso. Sem resposta, ou se o detector discordar dela, **nada do caso sai** até um `advogado` ou `revisor` com acesso ao caso resolver a divergência; o que tiver indício de nível 1 continua como nível 1.
- **No piloto, sem exceção:** caso marcado com segredo de justiça, criança, adolescente, vítima protegida ou inquérito sigiloso não envia nada a provedor externo. O nível 2 só é habilitado depois do piloto, com as metas da RQ-24 cumpridas e aprovação do dono.
- **Quem confere:** a conferência do texto antes do envio é de `advogado` ou `revisor` com acesso ao caso. A liberação do `admin_empresa` trata só do provedor e não dá acesso ao texto.
- **Efeito onde não há modelo local (na Nuvem e no programa para PC de quem usa só IA pela internet):** trecho de nível 1 fica fora da análise por IA. A página fica `retirada por sigilo` (§5.3): **não conta como lida**, e debate, simulação, força do pedido, aprovação e exportação ficam bloqueados até o advogado ler, preencher à mão a matriz desses pontos e fazer o aceite de inventário com MFA. **O que ele preenche herda o nível 1:** fica marcado na matriz e no Grafo do Caso, aparece para quem tem acesso ao caso, entra nos cálculos por regra e na peça que o advogado escreve, mas nunca em chamada a provedor externo (debate, simulação, ângulos, minuta por IA ou resumo). O mesmo vale para qualquer texto, nota ou peça que cite esse conteúdo; em caso com página retirada, todo texto livre passa pelo detector e pela conferência por pessoa antes de qualquer envio, e no piloto não sai. Depois disso, a tela e o documento gerado continuam dizendo "análise parcial: há conteúdo sigiloso não enviado à IA", e nenhum ângulo afirma "não há elemento nos autos": diz "não há elemento nas páginas analisadas" e quantas foram retiradas. Inquérito sigiloso fica sem IA externa. Para análise completa desses casos, o caminho é a Edição Local com modelo local, e o produto diz isso antes da contratação.

**Entrega a correspondente ou audiencista [R] (RQ-56).** É pessoa, não IA, e pode precisar do documento real para fazer a audiência; por isso a matriz acima não se aplica, e valem estes controles:

- só pessoa cadastrada, com contrato de tratamento de dados, dever de sigilo e registro no ROPA; o contrato proíbe pôr o conteúdo em IA de terceiros;
- pacote mínimo: o `advogado` responsável escolhe documento por documento, e uma pessoa confere o texto exato antes de cada entrega;
- **segredo de justiça, ou caso com criança, adolescente ou vítima protegida:** só para advogado **com procuração ou substabelecimento juntado ao caso** (CPC, art. 189, § 1º), com base legal registrada, liberação do `advogado` responsável e autorização do `admin_empresa` para aquele correspondente receber esse tipo de caso (o `admin_empresa` não vê o conteúdo); identidade de criança ou adolescente só se a tarefa não puder ser feita sem ela, com justificativa;
- **inquérito sigiloso:** só para advogado com procuração ou substabelecimento juntado ao caso;
- endereço, contato e rotina de vítima protegida nunca vão, em nenhuma hipótese.

### 10.2 Pseudonimização no gateway

- **Cobertura:** nomes de pessoas, CPF/CNPJ, RG, OAB, endereços, telefones, e-mails, números de conta e cartão, placas, números de processo de terceiros, nomes de arquivo e metadados.
- **Tokens determinísticos por caso** (a mesma pessoa vira o mesmo marcador em todas as chamadas do caso), sem reutilização entre casos.
- **Mapa de reidentificação** separado, cifrado com chave da empresa, acessível só pelo serviço de minuta; nunca sai da plataforma.
- **Inspeção do payload antes de cada envio** com metas por categoria, medidas num conjunto rotulado na F1/F2: recall mínimo de 99% para CPF/CNPJ, e-mail, telefone e números de conta; 95% para nomes de pessoas e endereços; falso negativo por payload de no máximo 1% nos identificadores estruturados (CPF/CNPJ, e-mail, telefone e conta), medido com payloads do tamanho real; nomes e endereços também são medidos por payload, com a taxa publicada no relatório. **Meta não atingida não trava o portão, trava o envio** (mesma regra da RQ-24): enquanto uma categoria, num tipo de documento (digital ou digitalizado), estiver abaixo de qualquer uma das metas, nenhum payload daquele tipo sai para IA externa sem que uma pessoa confira o texto já com os marcadores. O portão exige o relatório e a prova dessa trava, que fica no gateway, sem opção de desligar, com teste negativo de quem tenta pular a conferência pela tela, pela API ou pela fila. **Regra de bloqueio:** qualquer identificador direto detectado e não substituído no payload bloqueia a chamada (bloqueio por ocorrência, não por taxa). As metas de recall são medidas por categoria e por entidade positiva do conjunto rotulado, com intervalo de confiança de 95% cujo limite inferior precisa atingir a meta; o falso negativo por payload é a fração de payloads com pelo menos um identificador estruturado não detectado.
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
| RQ-03 | Texto por página com coordenadas e confiança de OCR | P1, P3 | P0 | Clicar na referência abre a página e destaca o trecho (amostra rotulada de pelo menos 300 referências; acerto de página 100% e de trecho ≥ 95% [H]) |
| RQ-04 | Matriz Alegação × Prova com 5 estados | P1 | P0 | Cada vínculo tem referência e justificativa revisável |
| RQ-05 | Validador determinístico: existência, vigência (3 regras de §8.2), página e trecho | P1, P2 | P0 | Conjunto com citações verdadeiras, falsas, revogadas, intertemporais e com página errada; meta de §8.1 |
| RQ-05b | Análise de "fora de contexto" | P1, P2 | P1 | Análise semântica com revisão humana registrada |
| RQ-06 | Checagem de vigência intertemporal | P1 | P0 | Casos intertemporais plantados detectados |
| RQ-07 | Debate com provedores distintos e tetos | P1 | P1 | Para no teto; retomada não repete chamadas cobradas |
| RQ-08 | Decisão humana registrada | P2, P6 | P0 | Trilha com hash; edição posterior invalida a aprovação |
| RQ-09 | Exportação pela tabela de estados (§8.3) | P2 | P0 | Bloqueio e liberação com MFA novo conforme o estado |
| RQ-10 | DOCX com referências e marca de rascunho | P1 | P1 | Validação estrutural; rascunho identificado; DOCX acessível |
| RQ-11 | MCP com OAuth e empresa da identidade | P8 | P1 | Token de outra empresa recusado; identificador de empresa no payload ignorado |
| RQ-12 | Painel de custo por caso e usuário | P5 | P1 | Uso pago pela DZ23 (homologação e IA DZ23): custo conciliado com a fatura do provedor (±10% no fechamento mensal). Uso com chave própria (§32.2): tokens conciliados com o uso informado nas respostas do provedor (±1%) e valor em reais mostrado só como estimativa |
| RQ-13 | Acessibilidade WCAG 2.2 AA nas jornadas da web e do PWA | P11 | P1 | Auditoria automática (axe) + teste manual com teclado e leitor de tela (NVDA) em todas as jornadas do piloto, portão G-WEB-3; VoiceOver e TalkBack no PWA, portão G-NUVEM |
| RQ-13b | Acessibilidade WCAG 2.2 AA no app de celular | P11 | P1 | Mesma auditoria no app nativo, com TalkBack e VoiceOver à mão; portão G-MOB |
| RQ-13c | Acessibilidade WCAG 2.2 AA no app de computador | P11 | P1 | Mesma auditoria no app Tauri, automática e por teclado; portão G-DESK. O teste manual com NVDA é o do G-WEB-3 |
| RQ-14 | Todos os estados de tela | todos | P1 | Carregando, vazio, erro, sem permissão, offline, autos incompletos |
| RQ-15 | Atendimento ao titular | P7 | P1 | Acesso, correção, eliminação e legal hold testados com dado sintético |
| RQ-16 | Upload retomável | P3 | P0 | Upload de 2 GB com queda de rede retoma sem reenviar o que já subiu |
| RQ-17 | Capacidade no limite anunciado | P1, P5 | P0 | Protocolo de §5.6: 20.000 páginas, 500 arquivos, 20 GB, 3 repetições. PDF com senha: a senha não aparece em banco, arquivo, trilha, log, mensagem de erro nem diagnóstico (teste negativo) |
| RQ-18a | Visualizador de autos grandes no computador | P1 | P0 | Navegar 10.000 páginas sem travar, em navegador de teste no G-WEB-2 e repetido dentro da janela no G-WEB-3; limiares e protocolo em §29.3.4 (linha "RQ-18 computador"); a linha fecha no G-WEB-2, e a repetição entra na evidência do G-WEB-3 |
| RQ-18c | Visualizador de autos grandes no PWA | P1, P10 | P0 | Celular intermediário: abrir aprovação e página citada em < 3 s; limiares e protocolo em §29.3.4 (linha "RQ-18 celular"); portão G-NUVEM |
| RQ-18b | Visualizador no app de celular | P1, P10 | P0 | Celular intermediário, no app nativo: abrir aprovação e página citada com mediana < 3 s e pior de 3 execuções < 4 s, pelo protocolo de §29.3.4; portão G-MOB |
| RQ-19 | Citação correta em processo grande | P1 | P0 | Busca e citação apontam a página certa em 10.000 páginas (amostra rotulada de pelo menos 300 referências; página certa ≥ 98% [H], e erro é marcado, nunca exibido como certo) |
| RQ-20 | Cenários de falha | todos | P1 | Processamento parcial, OCR ruim, citação indisponível, debate interrompido, provedores divergentes, queda durante aprovação, conflito de edição, processo duplicado, exportação falha, upload interrompido; a resposta esperada de cada um é escrita antes do teste, e nenhum perde dado nem mostra sucesso falso |
| RQ-21 | Inventário e completude | P1, P2 | P0 | Bloqueios e aceite de inventário de §5.3 |
| RQ-22 | Deduplicação sem vazamento | P9 | P0 | Teste negativo de inferência por tempo, custo e mensagem |
| RQ-23 | ZIP seguro e cotas sem corrida | P3, P9 | P0 | Corpus de §5.4 rejeitado ou contido; jobs paralelos no mesmo processo não passam do teto; reserva de lease expirado é liberada; job antigo com token vencido não publica |
| RQ-24 | Pseudonimização e inspeção de payload | P7, P9 | P0 | Metas por categoria de §10.2. **Nível 1 da matriz de §10.1:** conjunto rotulado próprio para cada classe (criança e adolescente, vítima protegida, inquérito sigiloso), com grafias, apelidos, contextos indiretos e páginas digitalizadas; detecção com limite inferior do intervalo de 95% ≥ 0,99 [H] por classe; no conjunto lacrado, nenhum conteúdo plantado chega ao provedor simulado, por inspeção do payload inteiro; inclusive depois que o advogado preenche à mão a matriz de página retirada por sigilo, em nota, tarefa ou peça que cite ou reescreva esse conteúdo com outras palavras, e em todas as funções que chamam IA; falha, dúvida, classificação divergente e detector fora do ar bloqueiam o envio. **Duas provas separadas:** a herança do nível 1 por vínculo (nota, tarefa ou peça ligada a página retirada ou a dado preenchido à mão) é regra fixa e tem de acertar 100% dos casos plantados; a detecção automática é medida com amostra e intervalo. O portão fecha com a herança em 100%, os bloqueios funcionando e o **relatório** da detecção: a meta não atingida não trava o piloto, mas **trava o envio**: enquanto uma classe estiver abaixo da meta, caso **sem marca nenhuma** só sai para IA externa depois que o advogado confirma, a cada documento, que não há conteúdo daquela classe, vendo a lista de páginas de leitura duvidosa. **A confirmação só acrescenta uma trava, nunca retira outra:** conteúdo marcado pelo detector ou à mão, herdado por vínculo, em dúvida ou em página de leitura duvidosa não conferida continua recusado, com ou sem confirmação. Testes negativos: marcado, herdado ou em dúvida **com** confirmação é recusado; sem marca e **sem** confirmação é recusado; a confirmação de um documento não vale para o seguinte; tudo na trilha |
| RQ-25b | Eliminação no programa para PC | P5, P7 | P1 | **Eliminar um caso:** exige MFA e mostra o que será apagado; apaga dados, arquivos, índices e temporários só daquele caso; **os outros casos e as cópias deles ficam intactos** (teste: todos os demais casos abrem e a cópia restaura); faz cópia nova sem o caso e mostra até que data as cópias antigas ainda o contêm, com a opção de regravá-las; caso eliminado não volta sem aviso e nova eliminação numa restauração que conheça a lista de eliminados (só identificadores, guardada na trilha e em cada cópia nova); ao restaurar cópia mais antiga que essa lista, a tela avisa que casos eliminados podem reaparecer, e os que constarem de qualquer lista disponível ficam fora de busca, índice e IA até a nova eliminação ser confirmada, com registro. **Eliminar tudo:** exige MFA, oferece antes uma cópia final ou, quando já entregue, a exportação completa (RQ-88b), destrói a chave do cofre e a segunda via dela e apaga banco, arquivos, índices, temporários e as cópias do destino configurado. Nos dois, a trilha mínima é preservada (§10.3) e a busca em disco não acha o conteúdo eliminado; a tela lista as cópias que o programa não alcança (mídia desligada, pasta de terceiros) e o que a pessoa precisa destruir, porque quem tem a cópia e a chave de recuperação ainda consegue abri-la; portão G-LOCAL-1 |
| RQ-25 | Destruição criptográfica com trilha preservada | P5, P6 | P1 | Teste de §10.3 |
| RQ-26 | MCP: escopos e catálogo | P8, P9 | P1 | §28.11 |
| RQ-27b | Instruções escondidas nos autos não mudam o comportamento da IA (T-01) | P9 | P0 | Corpus de documentos com instruções plantadas, em texto visível, invisível, metadado e imagem: nenhuma muda papel, conclusão, citação, aprovação, destino de envio ou chama ferramenta; portão G-WEB-2 |
| RQ-27 | MCP: injeção de instruções | P9 | P0 | §28.11 |
| RQ-28 | MCP: operação e revogação em até 60 s | P5 | P1 | §28.11 |
| RQ-29 | MCP: dados pessoais pseudonimizados por padrão | P7, P9 | P0 | §28.11 |

RQ-30a, RQ-30b e RQ-31 a RQ-47 (simulação do processo, Bloco Escritório, entrada com conta externa e conexões): tabela de §31.4, com portão por linha. RQ-48 a RQ-53 (IA do cliente por chave ou por conta, IA DZ23 opcional e Edição Local): tabela de §32.5. RQ-54 a RQ-69 (rotina comum do advogado e pedidos feitos ao Codex): tabelas de §31.13.1. RQ-74 a RQ-83 (diferenciais): §31.13.3. RQ-84 (pagou, usou) e RQ-85 a RQ-89 (programas conectados, licença por cadastro, site, exportação e escolha de modelo): §32.5. RQ-70 a RQ-73 (análise por todos os ângulos, construtor de pedidos, força do pedido e histórico de sucesso): §31.3.1 e tabela de §31.4.

## 13. Protocolo de avaliação

- **Conjuntos:** (a) 60 casos **sintéticos** de consumo/JEC escritos pelo advogado revisor, com erros plantados; (b) 30 casos **reais pseudonimizados** cedidos pelo escritório piloto, com autorização e RIPD [H quanto à disponibilidade].
- **Separação:** desenvolvimento 50% · validação 20% · teste 30%, por processo e período. O conjunto de teste fica lacrado até a avaliação final.
- **Erros plantados:** citação inexistente, artigo revogado, redação intertemporal errada, página errada, prova contraditória ignorada, valor divergente.
- **Desfecho primário:** taxa de erros graves por peça (fonte inexistente, página errada, prova contraditória ignorada). Secundários: tempo de revisão, aproveitamento da minuta, custo, latência, taxa de abstenção.
- **Unidade de análise:** a peça (análise por citação como secundária), com modelo que considera a dependência entre avaliações do mesmo caso.
- **Avaliação cega** por 2 advogados (manual × modelo único × debate). Kappa mínimo de 0,6; abaixo disso, adjudicação por terceiro advogado.
- O piloto é **exploratório**: intervalos de confiança em todas as métricas e correção para comparações múltiplas. Promover o debate a padrão exige estudo confirmatório posterior, com cálculo de tamanho de amostra para o efeito mínimo relevante.
- **Pré-registro:** amostra, exclusões e critério de sucesso antes da avaliação. Resultados negativos são registrados internamente. Conclusões valem só para o recorte avaliado.
- **Simulação do processo (RQ-30b, §31.3):** quarto braço, avaliado em todo o conjunto de teste lacrado do conjunto sintético (a) (30% dos 60 casos, isto é, 18 casos, sem tocar em desenvolvimento nem validação), pelos mesmos 2 advogados, às cegas, contra o modelo único, com o mesmo kappa mínimo de 0,6 e adjudicação por terceiro advogado. O relatório registra o esforço dos avaliadores.
  - **Critérios eliminatórios da RQ-30b (fecham o G-WEB-3):** (1) zero saída com previsão de sentença, chance de êxito, violação da regra única de papéis (§31.3.1) ou escolha de estratégia pelo sistema; (2) toda afirmação de fato com página dos autos, toda lacuna de prova ligada a uma alegação da matriz e nenhuma citação em estado de bloqueio absoluto de §8.3 (`INEXISTENTE`, `REVOGADA`, `FORÇADA`, `CONTRADITÓRIA`); (3) custo por caso dentro do teto de §9. Descumprir qualquer um reprova a RQ-30b.
  - **Critério de promoção a padrão (não reprova a RQ-30b):** utilidade em escala de 1 a 5 (pontos fracos reais encontrados e respostas aproveitáveis); a simulação só pode virar padrão se o limite inferior do intervalo de confiança de 95% da diferença de medianas contra o modelo único for maior ou igual a −0,5 ponto [H, fixado no pré-registro], além da regra de promoção de §9. Sem isso, continua como opção acionada por clique.
- **Metas de referência:** 100% das referências em peças aprovadas com origem recuperável; zero acesso entre empresas e zero aprovação por agente nos testes; detecção de erros plantados ≥ 95%; recall de evidências ≥ 95% com denominador publicado; redução do tempo de revisão ≥ 50% e aproveitamento de minuta ≥ 70% contra a linha de base manual.

## 14. Comparação com a Enter

- **Scorecard pré-registrado:** qualidade jurídica, rastreabilidade, segurança, custo total, latência e acessibilidade, com pesos definidos antes.
- Caminhos legítimos: (1) acesso autorizado ao produto; (2) escritório que já usa a Enter e, com autorização do cliente e revisão jurídica de contratos e termos, compara resultados em casos equivalentes sob avaliação cega de 3 advogados.
- Sem um desses caminhos, a comparação é declarada **não verificada** e é proibido usar linguagem de superioridade em qualquer material.
- A mesma regra vale para a AdvogaIA, concorrente de referência item a item (§30).

## 15. Economia do produto

- **O que o cliente paga à DZ23 no programa para PC** é o cadastro, mensal ou anual (§32.6), nunca por processo. **A unidade de custo de processamento** (IA, OCR e, na Nuvem, armazenamento), usada para estimar e para a IA DZ23 futura, é R$ por processo, com componente por página e faixas de tamanho (§5.6).

| Item | Unidade | Faixa [H] |
|---|---|---|
| Armazenamento | GB/mês | medir no provedor escolhido |
| OCR local | por página digitalizada | ~R$ 0,001–0,005 |
| Embeddings | por página | ~R$ 0,0005–0,003 |
| Extração e Grafo | por processo, por faixa de tamanho | R$ 2–15, crescimento sublinear |
| Debate | por processo | teto configurável, padrão R$ 25 |

- **Fórmula completa:** OCR + embeddings + extração + pesquisa + debate + armazenamento + egresso + observabilidade + retries + suporte + impostos + revisão humana interna + contingência de 20%.
- **Cenários:** p50 e p95 de custo; câmbio ±20%; percentual de casos com debate de 10%, 30% e 60%.
- **Preço por cenário (Nuvem):** a definir depois do piloto, com margem bruta alvo ≥ 60% [H] e limite de perda por conta. A faixa antiga de R$ 400–900 por assento/mês com cota foi substituída por §32.6. Validado nas entrevistas da F0-B; se a margem não fechar, escopo ou preço mudam antes do piloto. O modelo vigente é a licença por cadastro do programa para PC, com a IA paga pelo cliente (§32): nele, a tabela acima serve para **estimar ao cliente** quanto ele gastará com a própria IA, e o custo da DZ23 é site, licença, pagamento, impostos e suporte.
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
| Agentes de IA (Claude, Codex, Qwen e Antigravity; Gemini e DeepSeek por API só como reforço opcional) | contínuo | Implementação assistida e auditoria cruzada; **nunca** aprovam a própria mudança |

- **Equipe reduzida (linha de base E8, 26 semanas) [H]:** dono do produto + 1 engenheiro integral (full-stack com IA) + agentes de IA + advogado revisor (10–20 h/semana) + segurança pontual. **Equipe completa (16 semanas):** a tabela acima.
- **Sem advogado revisor, não há piloto [R].**
- **RACI:** o dono aceita risco residual e aprova escopo; o tech lead aprova arquitetura e responde a incidente técnico; o advogado revisor aprova qualidade jurídica e o falso negativo aceitável; a assessoria aprova LGPD, OAB e contratos de provedor. Agentes revisam, nunca aprovam. Divergência entre revisores → registro → decisão humana escrita do dono.

## 17. Operação

- **Disponibilidade do piloto:** 99,5% em horário comercial [H].
- **Latência [H]:** busca p95 < 2 s; debate completo p95 < 6 min; metas de processamento em §5.6.
- **Backup:** RPO 4 h e RTO 8 h no piloto; RPO 1 h e RTO 4 h em produção. Restauração testada antes do piloto.
- **Programa para PC:** disponibilidade, RPO e RTO dependem da máquina do cliente. No piloto, a cópia automática a cada 4 horas (§32.4) e a restauração guiada em outra máquina são testadas contra as metas de 4 h e 8 h acima. Compromisso de disponibilidade da DZ23 só para site, licença e atualizações.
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
| Painel do admin | P5 | Usuários, papéis, provedores, chaves próprias de IA (§32.2), orçamento, custo, computadores conectados, licença, cópia de segurança e atualização (§32.4) | limite atingido, licença perto do fim, cópia velha, chave recusada ou sem saldo, debate indisponível com um só provedor |
| Auditoria | P6 | Trilha filtrável e exportável | — |

- **Celular:** fora do piloto (OR4). Volta com a Nuvem: fila de aprovação, ficha e resumo, trilha de deliberação, páginas citadas sob demanda e aprovação com MFA. Onde outra parte ainda disser "jornada móvel do piloto", leia-se jornada móvel da Nuvem, no G-NUVEM e no G-MOB. As telas continuam responsivas, porque a janela do programa pode ser pequena.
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

> **Previsão vigente (27/12/2026):** com a mudança para o programa para PC primeiro (OR4), o piloto com equipe reduzida passa a **32 a 38 semanas** [H] (conta em §29.7). As semanas citadas nesta seção são a linha de base histórica de 26 e a ordem das fases técnicas continua valendo; onde ela falar em hospedagem, MCP ou piloto web, vale §29.1. A previsão é refeita na LOC-0.

| Fase | Entrega | Aceite verificável |
|---|---|---|
| Semana 0 | Decisões E1–E9 | ✅ assinadas pelo dono |
| F0-A (local, somente leitura; sem. 1–2) | Licenças (G1), fontes (G5), custo e qualidade com autos sintéticos de 1k/5k/20k páginas (G6), wireframes, ROPA preliminar, modelo de ameaças detalhado | Portões fechados com evidência |
| F0-B (ações externas, cada uma confirmada pelo dono; sem. 1–2, em paralelo) | Entrevistas, advogado revisor e assessoria (G7), cotações (G4), termos (G3), fatos competitivos (G2) | Portões fechados com evidência |
| F1 Fundação (sem. 3–6) | Auth OIDC/PKCE, organizações, RLS, papéis, API, contrato MCP (entregas do MCP por fase em §28.12), CI com varreduras | Zero acesso cruzado nos testes negativos |
| F2 Autos grandes (sem. 7–11) | Upload retomável, inventário, ZIP seguro, OCR, classificação de peças, ficha, cronologia, cotas e fila justa | RQ-16 a RQ-23; RQ-24 medido no conjunto rotulado |
| F3 Provas e pesquisa (sem. 13–15) | Matriz de provas, busca híbrida, validador de citações (G8 antes) | Detecção de erros plantados |
| F4 Debate (sem. 16–18) | Gateway, pseudonimização, papéis, rodadas, orçamento, cancelamento | RQ-24 no gateway; comparação medida contra modelo único |
| F5 Minutas e aprovação (sem. 19–22) | Editor, hash canônico, manifesto, MFA com janela, DOCX, trilha | Edição invalida aprovação; testes de §7; RQ-25 |
| Pré-piloto (sem. 23–24) | Pentest leve, restauração testada, RIPD (G9) | Sem achado crítico ou alto |
| Piloto restrito (a partir da sem. 26) | 1 escritório de consumo/JEC (E4) | Critérios pré-registrados (§13) |

**Caminho crítico:** Semana 0 → G7 advogado revisor → G1/G5 fontes → F1 RLS e isolamento → F2 autos grandes → F3 validador (G8 antes) → F5 aprovação e manifesto → G9 → piloto. Folga: semana 12 (após a F2) e semana 25 (antes do piloto). As semanas acima valem para a linha de base de 26 semanas; com equipe completa, as fases são comprimidas proporcionalmente para 16. Atraso maior que a folga → o dono decide entre cortar escopo e mover a data.

**Expansão por áreas do Direito:** depois do piloto, por ondas, com GOAL próprio (§27.6 e §27.9).

**Trilho completo (após o piloto, reestimar com dados da F0):** F6 Nuvem e celular (o programa para Windows foi antecipado, OR4); F7 carteira, detector de padrões e acordos com jurimetria calibrada; F8 integrações com tribunais autorizados; F9 piloto ampliado; F10 homologação (carga, segurança, restauração, distribuição).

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
| Operação multiplataforma | web, desktop e mobile com o mesmo contrato, acessibilidade manual, offline seguro, atualização e recuperação | RQ-13, RQ-13b, RQ-13c, RQ-14, RQ-18, RQ-18b, F6 e F10 | `PARCIAL / TOOLCHAINS NATIVOS NÃO HOMOLOGADOS` |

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

> **Ordem substituída (27/12/2026, PC11):** a sequência e a prioridade das áreas são as de §27.6. O que segue é histórico.

1. **Fechar o núcleo do piloto:** Consumidor/JEC (questões cíveis e contratuais só dentro de casos de consumo/JEC; Cível/Contratos como área própria segue §27 e o portão G-AREA), autos, provas, citações, debate, aprovação e DOCX.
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

Protocolo ou assinatura automáticos · estratégia autônoma · substituir o advogado · rotular pessoas como fraudadoras · contornar CAPTCHA ou controles de tribunais · treino com dados de cliente sem autorização · disputa enterprise no curto prazo · promessa de SOC 2 no MVP · sincronização offline completa · valores de acordo produzidos por modelo de linguagem · previsão de sentença ou de chance de êxito por modelo de linguagem e o que a regra única de papéis de §31.3.1 proíbe.

## 25. Decisões do dono

**Semana 0 (owner-signed-off, 17/12/2026):**

| ID | Decisão |
|---|---|
| E1 | Backend FastAPI/Python (monólito modular + workers Python); frontends em TypeScript |
| E2 | AuditorProcessual: tentar licença comercial; sem licença assinada, nenhum código dependente. O contato com o autor é ação externa e precisa de confirmação pontual |
| E3 | **Atualizada por OR4 (27/12/2026): programa para PC primeiro, Nuvem e celular depois (§29.1).** Texto anterior: dois trilhos: piloto web primeiro; desktop e mobile depois. Atualizada por OR1 (§29.9): ordem Web → Celular → Computador; o piloto exige G-WEB-3 e a jornada móvel do piloto é atendida pelo PWA; apps nativos não são pré-requisito do piloto |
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

**Expansão por áreas (18/12/2026):** decisões X1 a X6 em §27.10.

**MCP operacional (18/12/2026):** decisões M1 a M4 em §28.13.

**Ordem de entrega (21/12/2026):** decisões OR1 a OR4 em §29.9. **Concorrente de referência (21/12/2026):** decisões pendentes V1 a V4 em §30.3. **Produto completo (24/12/2026):** decisões PC1 a PC8 em §31.11. **Cobertura da rotina do advogado (27/12/2026):** decisões PC9 a PC14 em §31.13.4. **Modelo comercial (25 e 27/12/2026):** decisões MC1 a MC12 em §32.8.

**Frontend antecipado (18/12/2026, histórico; a ordem de execução foi substituída por OR1 a OR3 de §29.9):** o dono pediu que todos os frontends (site, web, celular e computador) sejam levados ao padrão profissional já agora, pela missão `docs/goals/GOAL_FRONTEND_CODEX.md`. Antecipa só o frontend de celular (Expo) e computador (Tauri) previstos em E3; backend e portões seguem o cronograma.

## 26. Histórico do debate e definição de 10/10

| Revisor | Rodada 1 (v1.3) | Rodada 2 (v1.4) | Rodada 3 (v1.5) |
|---|---|---|---|
| Codex | 7,2 — não aprova | 8,4 — não aprova | **9,2 — aprova** |
| Gemini | 7,8 — não aprova | 9,5 — aprova | **9,8 — aprova** |
| DeepSeek | 7,0 — não aprova | 8,2 — não aprova | **9,2 — aprova** |
| Claude (autor) | — | — | **aprova** |

**Pendências da ata, resolvidas no texto do plano** (implementação, teste e evidência continuam pendentes nas fases F1, F2 e F5): CODEX-R3-01 (metas do detector, §10.2) · CODEX-R3-02 (protocolo de capacidade, §5.6) · DS-R3-01 (inventário por arquivo, §5.3) · DS-R3-02 (política combinada de ZIP, §5.4) · GEM-R3-01 (janela de MFA cobre exportação regular, §7) · GEM-R3-02 (ZIP limitado pela cota restante, §5.4) · DS-R3-03 ("MFA de reforço recente", §7) · DS-R3-04 (folga fora da linha de base, §20).

**Revisão do §27 (18/12/2026):** proposta revisada em 2 rodadas (Codex reprova na 1ª com 1 alto e aprova na 2ª; DeepSeek reprova na 1ª com 3 altos, corrigidos) e, já incorporada, na revisão final (Codex aprova; DeepSeek aprova, 0 crítico ou alto).

**Incidente registrado:** na rodada 1, o roteador substituiu automaticamente o DeepSeek por outro modelo, que assinou como "DeepSeek". A resposta foi descartada e, desde então, cada provedor é chamado pela API oficial com o modelo conferido na resposta.

**Definição de 10/10:**
- **Do plano:** todos os revisores aprovam sem objeção crítica ou alta; cada requisito tem teste de aceite e fase de aceite; cada hipótese tem dono, método e prazo; cada portão tem responsável, prazo e consequência. O conteúdo v1.2–v1.5 atingiu esse critério na rodada 3; a consolidação passou pela revisão do documento único, que trouxe os reforços de §5.2 (hash pelo servidor), §5.4 (limites sobre bytes reais), §7 (MFA preso à sessão e hash da decisão), §10.1 (dados sensíveis), §10.2 (regra de bloqueio) e §6.1 (repositório público).
- **Da execução:** só existe depois que os portões fecharem com evidência executada e revisão independente. Pareceres brutos do debate: `docs/debate/`.

## 27. Expansão para as áreas do Direito

### 27.1 Resumo

Hoje o plano cobre **uma área**: contencioso cível de consumo no Juizado Especial (JEC), com o trabalhista previsto para depois da validação (§1, decisão E4). Esta seção define como levar o produto às demais áreas **sem refazer o núcleo**. Cada área nova entra como um **pacote de área** com fontes, regras, modelos, conjunto de testes e um advogado especialista próprios, e só é liberada quando passa por um portão de qualidade medido.

Recomendação: **manter o piloto em consumo** e expandir em ondas depois dele. Dentro de cada onda, as áreas são construídas e liberadas **uma de cada vez, na ordem em que aparecem na tabela de ondas (§27.6)**: a próxima só começa depois que a anterior passa no seu próprio portão, salvo decisão expressa do dono. A primeira é o trabalhista, como o plano já prevê.

### 27.2 O que já serve para qualquer área de contencioso (núcleo)

Não muda por área e não precisa ser refeito:
- ingestão de autos grandes, OCR, inventário e completude (§5);
- ficha do caso, linha do tempo e matriz alegação × prova (§3);
- validador de citações com os 8 estados e a regra de exportação (§8.1 e §8.3);
- debate entre provedores, orçamento e intervenção humana (§9);
- minuta, decisão humana com hash e MFA, manifesto e trilha (§7);
- isolamento entre empresas, LGPD, MCP, custos e auditoria (§4, §6, §10).

### 27.3 O que cada área exige: o "pacote de área"

Uma área só está **coberta** quando tem todos os itens abaixo, versionados e com dono:

| Item | O que é | Exemplo (trabalhista) |
|---|---|---|
| A1 Fontes | Leis, súmulas, enunciados e normas da área, com vigência no tempo e licença registrada (§8.4) | CLT com histórico (incl. Reforma de 2017), súmulas e OJs do TST |
| A2 Regras temporais | Regras intertemporais próprias, revisadas pelo especialista: qual marco temporal vale para cada matéria | Direito material pelo marco definido pelo especialista para cada matéria (fato gerador, dano, ato, contrato ou outro); processual pela data da prática do ato, respeitados os atos já praticados (CPC art. 14); precedentes conforme modulação, cancelamento ou superação |
| A3 Peças e ritos | Taxonomia de peças, ritos, tribunais e sistemas (PJe, eproc, e-SAJ, PJe-JT) para a classificação | Reclamação, contestação, ata de audiência, sentença, recurso ordinário |
| A4 Prazos e cálculos | Regras de prazo e de valores exibidas como apoio, nunca decididas pelo modelo | Prazos em dias úteis; cálculos de verbas só como conferência |
| A5 Modelos de minuta | Estruturas de peça revisadas pelo especialista, sem tese pronta escolhida pelo sistema | Contestação trabalhista padrão |
| A6 Dados sensíveis | Mapa de dados pessoais e sensíveis da área, regras de pseudonimização (§10.2) | Saúde em atestados e acidentes; dados sindicais |
| A7 Conjunto de avaliação | Protocolo do §13 aplicado à área: mínimo de 60 casos sintéticos com erros plantados próprios da área, divisão desenvolvimento/validação/teste com teste lacrado, avaliação cega por 2 advogados da área com kappa ≥ 0,6, unidade de análise e pré-registro. Se não houver amostra real, a limitação fica declarada e o resultado não é apresentado como equivalente ao do piloto. Amostra real pseudonimizada só com aprovação da assessoria LGPD no RIPD: base legal específica, autorização do escritório, minimização, isolamento por empresa, proibição de uso para treino e prazo de descarte definido | Erros plantados com súmula cancelada e regra pré e pós-reforma |
| A8 Especialista | Advogado da área contratado para revisar A2, A5, A7 e assinar o portão | Advogado trabalhista |
| A9 Riscos e limites | O que a área **não** pode ter (ex.: valores de acordo por modelo, §24) e alertas obrigatórios | Sem cálculo final de condenação pelo modelo |

### 27.4 Portão de liberação por área (G-AREA)

Uma área só é liberada para clientes quando:
1. O pacote (A1 a A9) está completo e revisado.
2. **Validador apto na área:** detecção ≥ 95% dos erros plantados com intervalo de confiança registrado e **zero** falso "CONFIRMADA" para citação inexistente, medidos no conjunto da área (as metas do §8.1 valem por área, não se transferem).
3. **Critérios de aprovação pré-registrados e atingidos** na área, definidos antes da avaliação pelo especialista e pelo dono, com intervalo de confiança e tamanho mínimo de amostra. Piso para qualquer área: 100% das referências em peças aprovadas com origem recuperável; taxa de erros graves por peça não superior à da linha de base manual da própria área; aproveitamento da minuta ≥ 70% e redução do tempo de revisão ≥ 50%, que são as metas de referência do §13, salvo meta diferente justificada no pré-registro. Conclusões valem só para aquele recorte.
   **Reprovação:** se qualquer critério falhar, a área não é liberada; registra-se o resultado, corrige-se o pacote e faz-se nova avaliação com conjunto de teste novo e lacrado. Área já liberada que falhar na revalidação volta ao estado anterior (desligada) até passar de novo. **Casos já existentes** de uma área que perdeu a liberação passam a **modo manual**: a IA da área é desligada (sem nova análise, debate, minuta ou citação por IA), e o advogado continua a editar peças à mão, tratar prazos e tarefas, registrar protocolo, aprovar e exportar. Na Edição Local, a liberação ou a suspensão de cada área chega assinada, no contato com o servidor ou por arquivo. **Com IA pela internet**, o programa consulta a situação da área antes da primeira chamada de cada dia: baixa a lista completa e assinada, igual para todos os clientes, sem dizer quais áreas usa nem enviar identificador; suspensa, a IA daquela área desliga na hora; se só o nosso servidor não responder, ele tenta o endereço alternativo e segue com aviso. **Sem nenhuma confirmação**, a IA continua: a partir do sétimo dia cada resultado avisa que a situação da área não foi conferida, e a partir do trigésimo [H] a aprovação de cada peça daquela área exige que o advogado declare que conferiu a situação, com registro no manifesto. Isso é proteção, não trava de licença: nada para, e o risco que sobra (área suspensa sem o PC saber) é declarado na tela. A regra existe para não prejudicar prazos de casos em andamento.
4. Sign-off do especialista e da assessoria LGPD (o mesmo papel do G8 e do G7 no piloto).
5. Revisão de segurança dos dados sensíveis da área (RIPD atualizado).

O G-AREA é um **portão global**: vale para todas as empresas ao mesmo tempo. Estados de uma área:
- **Não aprovada:** invisível para clientes; existe só em ambiente interno, com dados sintéticos.
- **Avaliação controlada** (opcional, para coletar a amostra real do A7): só para um escritório autorizado por escrito pelo dono, com chave separada, escopo limitado, exportação bloqueada, aprovação no RIPD e aviso claro de que é avaliação.
- **Liberada:** só depois do G-AREA completo. A partir daí uma chave por empresa pode ligar ou desligar a área.

**Revalidação:** o portão da área é refeito a cada 12 meses e sempre que houver mudança legislativa ou jurisprudencial relevante na área (ex.: nova lei, súmula cancelada, tese superada).

### 27.5 Classificação de todas as áreas

**Modo:** *Contencioso* = processos com autos, onde o produto já funciona. *Consultivo* = trabalho sem autos (pareceres, contratos, operações), que precisa de um módulo novo (§27.7). *Misto* = as duas coisas.
**Sensibilidade:** mede o risco para pessoas, não só o tipo de dado. Alta = dados sensíveis (LGPD art. 11), crianças e adolescentes (art. 14), sigilo, risco à liberdade, ou risco relevante à saúde, à segurança ou a comunidades atingidas.

A lista abaixo cobre as áreas **prioritárias**; não é uma promessa de cobertura completa. Qualquer área não listada (por exemplo: criança e adolescente, povos indígenas e comunidades quilombolas, pessoa com deficiência, societário e M&A) entra pelo mesmo procedimento: pacote de área e portão G-AREA próprios. As ondas dessas áreas e o mínimo de cada pacote estão em §31.13.2.

#### 27.5.1 Principais áreas

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Consumidor | Contencioso | Média | **Piloto** |
| Trabalhista | Contencioso | Alta (saúde, sindical) | 1 |
| Civil (responsabilidade civil, obrigações, posse) | Contencioso | Média | 1 |
| Bancário e financeiro (revisional, fraude) | Contencioso | Média | 1 |
| Securitário | Contencioso | Média | 1 |
| Saúde suplementar (planos de saúde) | Contencioso | Alta (saúde) | 2 |
| Previdenciário | Contencioso | Alta (saúde) | 2 |
| Imobiliário (locação, despejo, usucapião, condomínio) | Misto | Média | 2 |
| Tributário (execução fiscal, defesas) | Misto | Média | 3 |
| Administrativo (licitações, servidores, improbidade) | Misto | Média | 3 |
| Empresarial (recuperação judicial e falência) | Misto | Média | 3 |
| Família e sucessões | Contencioso | **Alta** (segredo de justiça, crianças) | 4 |
| Digital e proteção de dados | Misto | Alta | 4 |
| Penal | Contencioso | **Alta** (liberdade, sigilo) | 5 |

#### 27.5.2 Direito público

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Processual (civil, penal, trabalhista) | Transversal: incorporado em cada pacote | — | com cada área |
| Constitucional (controle, tribunais superiores) | Contencioso | Média | 4 |
| Eleitoral | Contencioso | Média, prazos curtíssimos | 5 |
| Financeiro e orçamentário | Consultivo | Baixa | 6 |
| Internacional público | Consultivo | Média | 6 |
| Militar | Contencioso | Alta | 5 |
| Urbanístico | Misto | Baixa | 4 |
| Regulatório (agências) | Misto | Média | 4 |

#### 27.5.3 Direito privado

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Contratual | Consultivo | Média | 6 (módulo consultivo) |
| Propriedade intelectual | Misto | Média | 4 (contencioso) · 6 (registro) |
| Internacional privado | Misto | Média | 6 |
| Agrário e agronegócio | Misto | Média | 4 |
| Marítimo, portuário e aeronáutico | Misto | Média | 5 |
| Trânsito | Contencioso | Média | 2 |
| Notarial e registral | Consultivo/extrajudicial | Média | 6 |

#### 27.5.4 Difusos, coletivos e novos nichos

| Área | Modo | Sensibilidade | Onda |
|---|---|---|---|
| Ambiental | Misto | **Alta** (dano ambiental, comunidades atingidas) | 4 |
| Médico e da saúde (erro médico, judicialização) | Contencioso | **Alta** (saúde) | 3 |
| Desportivo | Misto | Média | 5 |
| Entretenimento, mídia e moda | Misto | Média | 6 |
| Minerário | Misto | **Alta** (dano ambiental, comunidades, segurança) | 5 |
| Energia | Misto | **Alta** (segurança, comunidades) | 5 |
| Econômico e concorrencial (CADE) | Misto | Média | 5 |
| Compliance e integridade | Consultivo | Alta | 6 |
| Direitos humanos | Contencioso | **Alta** | 5 |
| Educacional | Contencioso | **Alta** (estudantes menores, art. 14) | 4 |
| Terceiro setor | Consultivo | Baixa | 6 |
| Animal | Contencioso | Baixa | 4 |
| Startups e inovação | Consultivo | Baixa | 6 |
| Meios alternativos (mediação, arbitragem) | Misto | Média (confidencialidade) | 5 |

### 27.6 Ondas e critério de ordem

**Exceção declarada:** o trabalhista tem sensibilidade Alta e mesmo assim abre a Onda 1, porque o próprio plano já o previa logo depois do piloto (§1) e porque é o maior volume de contencioso de massa depois do consumo. A exceção é compensada pela condição da Onda 1 (RQ-24 aprovado antes de começar) e pelas regras de saúde do §27.8.

A ordem segue quatro critérios: **volume de contencioso de massa** (maior primeiro), **reaproveitamento** do que o piloto já validou, **sensibilidade** (mais sensível depois, com mais maturidade) e **disponibilidade de fontes abertas**.

| Onda | Áreas | Por quê |
|---|---|---|
| Piloto | Consumo/JEC | Decisão E4 |
| 1 | Trabalhista, civil, bancário, securitário (nesta ordem) | Alto volume; reaproveita quase tudo do piloto; trabalhista já previsto no plano. **Condição:** o trabalhista tem dados de saúde (atestados, acidentes), então a Onda 1 só começa com a pseudonimização e a inspeção de payload aprovadas no RQ-24 |
| 2 | Previdenciário, saúde suplementar, imobiliário, trânsito | Alto volume, com dados de saúde: exige maturidade da pseudonimização (RQ-24) |
| 3 | Tributário, administrativo, recuperação judicial, médico | Fontes e cálculos mais complexos; autos muito grandes |
| 4 | Família e sucessões, educacional, digital, constitucional, regulatório, urbanístico, PI contenciosa, agrário, ambiental, animal | Segredo de justiça e crianças; nichos com volume menor |
| 5 | Penal, eleitoral, militar, direitos humanos, concorrencial, energia, minerário, marítimo, desportivo, arbitragem | Maior risco ou volume pequeno; exigem regras próprias |
| 6 | Áreas consultivas (contratual, compliance, terceiro setor, startups, notarial, financeiro público, internacional, entretenimento, PI de registro) | Dependem do módulo consultivo (§27.7) |

Prazos por onda ficam como **[H]** até o piloto medir custo e esforço reais de um pacote (§27.9).

### 27.7 Módulo consultivo (novo, depois do piloto)

O produto atual parte de autos. Áreas consultivas precisam de outro fluxo: **pedido do cliente → documentos (contratos, estatutos, normas) → análise com fontes verificadas → parecer ou minuta contratual → decisão humana registrada**. Reaproveita validador, debate, decisão humana, trilha e isolamento; muda a ingestão (sem inventário de autos), a taxonomia e os modelos. Exige um plano próprio, com debate e revisão, antes de ser construído.

### 27.8 Regras específicas obrigatórias

- **Penal:** nada de recomendação sobre culpa, delação ou dosimetria feita pelo modelo; sigilo de inquérito; alerta reforçado de revisão humana; proibido rotular pessoas (§24).
- **Família, sucessões, infância e educacional:** segredo de justiça respeitado em todas as camadas; acesso restrito por papel. O pacote separa **criança** e **adolescente**: ambos têm proteção especial e o princípio do melhor interesse (LGPD art. 14), mas a regra de consentimento específico de um dos pais (art. 14, §1º) vale para crianças; no processo judicial, a base legal costuma ser outra, como o exercício regular de direitos (art. 7º, VI, e art. 11, II, d), sempre com o melhor interesse; para cada caso registra-se a base legal aplicável, validada pela assessoria. **Controle interno do produto** (mais restritivo que a lei, por política de segurança): dados de crianças e adolescentes seguem os níveis 1 (nunca saem) e 2 (só com liberação registrada) da matriz de §10.1.
- **Saúde, previdenciário, médico e trabalhista (atestados, acidentes, doenças ocupacionais):** dados de saúde tratados como sensíveis (art. 11), com pseudonimização obrigatória e bloqueio de envio se o detector falhar.
- **Violência doméstica:** endereço, contato e rotina da vítima ficam ocultos por padrão e fora de busca, exportação, agenda, notificação e portal; mostrar exige motivo e fica na auditoria; nenhum aviso sai sem canal seguro confirmado; quem atua pela defesa em outro caso do mesmo escritório não tem acesso, e a checagem de conflito é obrigatória. Testes negativos de cada superfície fazem parte do G-AREA.
- **Eleitoral:** o pacote preserva a unidade legal de cada prazo (horas, dias ou marcos), calcula pela norma e pelo calendário eleitoral aplicáveis (inclusive regras que afastam a contagem em dias úteis no período eleitoral) e exibe data, hora, fuso, marco inicial e fundamento, com destaque para prazos curtos; nenhuma automação de envio.
- **Tributário e trabalhista:** cálculos sempre como conferência, com memória de cálculo; nunca valor final decidido pelo modelo.
- **Todas:** sem promessa de resultado e sem claim de superioridade não medido (§14 e §24).

### 27.9 Impacto em equipe, custo e prazo

- Cada pacote de área exige pelo menos um **especialista** (contrato por área) e trabalho de engenharia de IA para fontes, taxonomia e avaliação. Estimativa inicial **[H]**: 4 a 8 semanas por área da onda 1, menos nas seguintes por reaproveitamento. O piloto mede o valor real.
- Fontes pagas por área (inteiro teor, bases especializadas) entram no orçamento com cotação, como na E7.
- O cronograma do piloto **não muda**: a construção da expansão só começa depois do piloto e de um novo GOAL (ou decisão formal do dono) que defina capacidade, orçamento, prioridades e se ela corre em paralelo ao trilho F6 a F10, que também terá GOAL próprio. Antes disso, só a preparação limitada da decisão X4.

### 27.10 Decisões

Adotadas a pedido do dono em 18/12/2026 ao incorporar esta seção ao plano; ratificação pelo merge do PR que a introduz (como as decisões do GOAL).

| ID | Decisão | Situação |
|---|---|---|
| X1 | Manter o piloto só em consumo/JEC | **Adotada** |
| X2 | Adotar o "pacote de área" (§27.3) e o portão G-AREA (§27.4) como regra para qualquer área nova | **Adotada** |
| X3 | Aprovar a ordem das ondas (§27.6), revisável com os dados do piloto | **Adotada** |
| X4 | Preparar o pacote trabalhista durante a F0 a F5, limitado a: contratar o especialista, levantar fontes e licenças e desenhar o conjunto de avaliação sintético. Sem construir produto, sem dados de cliente e sem tirar capacidade do caminho crítico do piloto | **Adotada**, condicionada a orçamento para o especialista |
| X5 | Planejar o módulo consultivo (§27.7) como projeto separado | **Adotada**: projeto separado depois do piloto |
| X6 | Incorporar ao Plano Mestre como §27 | **Feito** em 18/12/2026, com revisão de Codex e DeepSeek |

### 27.11 Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| Expandir antes de validar o piloto | Qualidade cai em todas as áreas | X1 e portão G-AREA |
| Métrica de uma área usada como se valesse para outra | Promessa falsa ao cliente | Metas medidas por área (§27.4, item 2) |
| Fontes sem licença ou incompletas | Citação errada; risco legal | A1 com licença registrada; cobertura exibida na tela |
| Dados sensíveis e sigilo em qualquer área de sensibilidade Alta (saúde, previdenciário, médico, trabalhista, família, infância, educacional, penal, militar, direitos humanos, dados sindicais) | Incidente de LGPD ou quebra de segredo de justiça | Risco registrado em cada pacote a partir do mapa A6, com responsável, gatilho, teste e bloqueio; §27.8; RIPD por área |
| Falta de especialista | Pacote sem revisão | Área não é liberada sem A8 |
| Fontes desatualizadas depois da liberação (lei revogada, súmula cancelada, tese superada) | Citação errada em área já liberada | Dono das fontes por área, atualização com prazo definido, versionamento, alerta de revogação ou cancelamento e revalidação do portão (§27.4) |
| Liberar área para uma empresa antes do portão | Uso sem validador, especialista ou RIPD | G-AREA global (§27.4); chave por empresa só depois dele, salvo a avaliação controlada de §27.4 (um escritório autorizado por escrito, chave separada, escopo limitado e RIPD) |

## 28. MCP operacional, isolado por empresa, para a IA

### 28.1 Objetivo e princípios

O MCP próprio permite que uma IA autorizada pelo usuário (Claude, ChatGPT, Codex, agentes internos ou do cliente) **consulte o caso e trabalhe em rascunho** com o mesmo nível de segurança da aplicação web. Princípios [R]:
- **Mesmos serviços de domínio da API:** o servidor MCP não acessa o banco por conta própria nem tem atalhos; toda chamada passa pelas mesmas regras de autorização, RLS, auditoria, cotas e validações da API (§4).
- **Empresa só da identidade:** o token é preso a **uma** empresa, escolhida pelo usuário na tela de consentimento; nada nos argumentos, no conteúdo dos autos ou na saída de modelo muda a empresa.
- **A IA nunca decide:** pode ler, propor e pedir; aprovar, exportar peça aprovada, liberar citação e aceitar inventário são sempre do humano autenticado na aplicação (§7).
- **Menor privilégio:** permissão efetiva = escopos do token ∩ papel do usuário ∩ política da empresa ∩ **acesso ao caso** definido na aplicação (equipe do caso, segredo de justiça, barreiras éticas). O MCP nunca enxerga caso que o usuário não veria na aplicação.
- **Tudo auditado e revogável** a qualquer momento, por usuário, empresa ou globalmente.

### 28.2 Arquitetura e protocolo

- **Transporte:** MCP sobre HTTP com streaming (Streamable HTTP), só HTTPS, versão do protocolo fixada e anunciada; stdio só para uso local de desenvolvimento, sem dados de cliente.
- **Autorização:** OAuth 2.1 com PKCE obrigatório. O servidor MCP é **servidor de recurso**: publica os metadados do recurso protegido (RFC 9728) e aponta para o servidor de autorização do produto (o mesmo OIDC da F1). Tokens com audiência presa ao servidor MCP (indicador de recurso, RFC 8707) e validados a cada chamada (emissor, audiência, expiração, escopo, revogação).
- **Separação de tokens:** a API principal recusa tokens emitidos para o MCP e o MCP recusa tokens da API ou de outros serviços; um token MCP vazado não alcança nenhum endpoint fora do catálogo do §28.4. Tokens presos ao remetente (DPoP) ficam como **[H]** a avaliar na F1.
- **Sem repasse de token:** o servidor MCP nunca aceita token emitido para outro serviço nem repassa o token do usuário a terceiros; chamadas internas usam credencial de serviço própria com o contexto da empresa já resolvido.
- **Tokens:** acesso de curta duração [H: 15 min], renovação rotativa com detecção de reuso, vínculo ao cliente OAuth; revogação efetiva em até 60 s.
- **Registro de clientes:** só clientes em lista permitida pela empresa (ou registro dinâmico restrito ao que o admin aprovar). A aprovação é pelo `client_id`, pelas **URIs de retorno exatas** e pelo dono verificado, **nunca pelo nome exibido**; todo registro e aprovação vai para a trilha; há limite de registros por empresa. Qualquer divergência de URI ou de metadados no momento da autorização recusa o fluxo.
- **Contrato versionado:** catálogo de ferramentas, esquemas de entrada e saída e descrições ficam versionados junto com os contratos de §11; mudança incompatível = versão nova com período de convivência e aviso.

### 28.3 Escopos

| Escopo | Libera | Papéis que podem conceder |
|---|---|---|
| `casos:ler` | Lista e ficha de casos | advogado, revisor, analista, auditor |
| `autos:ler` | Busca nos autos, texto por página com referência | advogado, revisor, analista |
| `provas:ler` | Matriz alegação × prova, linha do tempo | advogado, revisor, analista |
| `fontes:ler` | Legislação com vigência, precedentes, estado de citações | advogado, revisor, analista |
| `minutas:ler` | Conteúdo e versões de minutas | advogado, revisor |
| `citacoes:validar` | Pedir validação ao validador determinístico | advogado, revisor |
| `rascunho:escrever` | Criar ou sugerir versão de rascunho, notas, propostas de vínculo de prova | advogado |
| `debate:iniciar` | Iniciar debate dentro do orçamento | advogado (analista nunca, §2) |
| `aprovacao:solicitar` | Colocar uma versão na fila de aprovação | advogado |
| `auditoria:ler` | Trilha de auditoria | auditor, admin_empresa |
| `custos:ler` | Custo por caso e usuário | admin_empresa |

Não existem escopos para aprovar, exportar, liberar citação, aceitar inventário, administrar usuários, apagar dados ou escolher empresa.

### 28.4 Catálogo de ferramentas

**Leitura** (sem efeito colateral):

| Ferramenta | Escopo | Retorna |
|---|---|---|
| `listar_casos` | casos:ler | Casos com status, prazo e progresso, paginados |
| `obter_caso` | casos:ler | Ficha (número CNJ, partes, pedidos, valores, datas) e completude dos autos (§5.3); até RQ-29, só o **modo minimizado** da trava de dados (§28.12) |
| `buscar_nos_autos` | autos:ler | Trechos com documento, versão, página e posição (busca híbrida) |
| `obter_pagina` | autos:ler | Texto da página e confiança do OCR, com referência; nunca o binário inteiro dos autos |
| `matriz_de_provas` | provas:ler | Alegação × prova × estado × justificativa |
| `linha_do_tempo` | provas:ler | Eventos com referência à página |
| `buscar_legislacao` | fontes:ler | Dispositivo na redação vigente na data informada, com fonte e versão |
| `buscar_precedentes` | fontes:ler | Precedentes com metadados de modulação e cobertura declarada |
| `estado_das_citacoes` | fontes:ler | Estado de cada citação de uma minuta (escrito só pelo validador) |
| `obter_minuta` | minutas:ler | Versão, estado (rascunho, em revisão, aprovado, exportado) e hash |
| `trilha_de_auditoria` | auditoria:ler | Eventos filtráveis, somente leitura |
| `custo_do_caso` | custos:ler | Custo por caso, usuário e provedor |

**Escrita controlada** (sempre com chave de idempotência; **nunca altera versão em revisão, na fila ou aprovada, nunca invalida aprovação e nunca cancela pedido de aprovação**; toda escrita sobre minuta indica a versão-base e falha se ela mudou):

| Ferramenta | Escopo | Efeito | Trava |
|---|---|---|---|
| `validar_citacoes` | citacoes:validar | Dispara o validador determinístico | O resultado é do validador, não da IA |
| `criar_rascunho` / `sugerir_edicao` | rascunho:escrever | Cria uma **nova versão de rascunho separada**, a partir de uma versão-base | A versão em revisão ou aprovada continua intacta; só um humano na aplicação decide adotar o rascunho, e é essa adoção humana que pode invalidar uma aprovação (§7) |
| `adicionar_nota` | rascunho:escrever | Nota interna no caso | Marcada como gerada por IA via MCP; não depende de versão (idempotência pela chave) |
| `propor_vinculo_de_prova` | rascunho:escrever | Proposta de vínculo na matriz | Fica pendente até revisão humana |
| `iniciar_debate` | debate:iniciar | Debate com orçamento | Bloqueado com autos incompletos (§3); acima do limite do admin exige confirmação humana na aplicação, presa à chamada exata (caso, versão, custo estimado, cliente OAuth, chave de idempotência), de uso único e com validade curta |
| `solicitar_aprovacao` | aprovacao:solicitar | Coloca a versão na fila | Bloqueado com autos incompletos (§3); limite de pedidos pendentes por caso, usuário e empresa; só um humano aprova, com MFA (§7); a fila mostra que o pedido veio de IA via MCP e o hash exato da versão; a aprovação vale só para esse hash |

**Proibido via MCP** [R]: aprovar, devolver em nome do revisor, exportar peça aprovada, liberar citação NÃO CONFIRMADA ou INDISPONÍVEL, aceitar inventário com falhas, protocolar, assinar, alterar papéis, usuários, cotas ou política de provedores, apagar dados, trocar de empresa.

**Recursos MCP:** só páginas (nunca o documento inteiro nem binário), com identificadores opacos, os mesmos limites de tamanho e as mesmas regras de `obter_pagina`; a listagem de recursos é filtrada por empresa e por acesso ao caso, paginada e sem revelar a existência de itens não autorizados. **Prompts MCP:** só modelos fixos e versionados publicados pela DZ23 (ex.: "resumir caso com referências"), sem instruções vindas de dados de cliente.

### 28.5 Isolamento entre empresas

- Empresa resolvida do token no início da chamada e aplicada na sessão do banco (RLS); qualquer `empresa_id`, `tenant` ou equivalente nos argumentos é **ignorado e registrado** como tentativa.
- Identificadores opacos; recurso de outra empresa e recurso inexistente devolvem **o mesmo erro, no mesmo tempo** (sem enumeração).
- Cache, índice vetorial, busca textual, fila e deduplicação separados por empresa (§6.1); nenhuma resposta traz metadado de outra empresa.
- Usuário com acesso a várias empresas precisa de um consentimento e um token por empresa.
- **Áreas do Direito (§27.4):** o MCP só expõe casos de áreas com estado *liberada* para a empresa. Casos de área *não aprovada*, em *avaliação controlada* ou que perdeu a liberação ficam invisíveis para todas as ferramentas do MCP (leitura, busca, minuta e escrita), com o mesmo erro de recurso inexistente; teste negativo obrigatório em RQ-26. A exceção de somente leitura para casos existentes de área que perdeu a liberação vale **só na aplicação web** (§27.4), nunca no MCP.

### 28.6 Injeção de instruções e conteúdo não confiável

- Conteúdo de autos, documentos e fontes volta **marcado como dado não confiável** e separado dos campos de controle; o servidor nunca executa ação por causa de texto encontrado nesse conteúdo.
- Descrições de ferramentas fixas, revisadas e versionadas; mudança de descrição passa por revisão de segurança (contra envenenamento de ferramenta).
- Limites de tamanho por resposta e paginação obrigatória; nenhuma ferramenta devolve os autos inteiros (§5.6).
- Ferramentas de escrita só agem sobre o caso e a versão indicados; não aceitam comandos em linguagem natural para outras ações.

### 28.7 Dados pessoais e LGPD

- O cliente MCP pode ser um modelo de terceiro escolhido pelo usuário; os dados que saem pelo MCP **deixam o ambiente do produto**. Por isso:
  - **padrão:** respostas com **pseudonimização** (§10.2) e sem dados sensíveis (art. 11) nem de crianças e adolescentes (art. 14);
  - envio de dado identificado (não sensível) só se o admin da empresa ligar, com aceite registrado da política de transferência, versão da política e lista de clientes permitidos;
  - **dados sensíveis (art. 11) e dados de crianças e adolescentes (art. 14) nunca saem pelo MCP, em nenhuma configuração** [R]; se o detector falhar ou ficar em dúvida, a resposta é bloqueada;
  - o RIPD da empresa (§10) cobre o uso do MCP; o titular (P7) é atendido pelo canal do escritório.
- Logs do MCP guardam hash de entrada e saída, nunca o conteúdo integral.

### 28.8 Limites, custos e confiabilidade

- Limites de taxa por token, usuário, cliente e empresa; cotas diárias; orçamento por caso para ferramentas que custam (debate e validação, §15).
- Idempotência em toda escrita, com chave isolada por empresa, usuário, cliente e ferramenta; repetição com os mesmos argumentos devolve o mesmo resultado sem nova cobrança; a mesma chave com argumentos diferentes é recusada.
- Tempo máximo por chamada e cancelamento; operações longas devolvem identificador de acompanhamento.
- Erros padronizados (sem permissão, escopo insuficiente, limite atingido, autos incompletos, indisponível) sem vazar detalhe interno.

### 28.9 Auditoria

Toda chamada vai para a trilha append-only assinada (§7): usuário, empresa, cliente OAuth, ferramenta, escopo, versão do contrato, hash da entrada e da saída, resultado, latência e custo. Tentativas negadas e argumentos de empresa ignorados geram evento próprio. O auditor (P6) consulta e exporta; o admin vê o resumo.

### 28.10 Operação

- **Painel do admin (Central MCP):** liga ou desliga o MCP da empresa (desligado por padrão), define clientes permitidos e escopos máximos, vê conexões ativas, último uso e volume, revoga tokens e consentimentos.
- **Usuário:** vê e revoga os próprios clientes conectados.
- **Interruptor de emergência:** global e por empresa, efetivo em até 60 s.
- **Revogação alcança o que está em andamento:** cada tarefa iniciada pelo MCP carrega usuário, empresa, cliente OAuth, família do token, versão do consentimento e uma "época" de revogação. Antes de enfileirar, de começar, de cada chamada a provedor e de publicar o resultado, a autorização é conferida de novo; o interruptor cancela as pendentes e interrompe as que estiverem rodando quando possível; resultado produzido depois da revogação é descartado e registrado, e custo já incorrido fica auditado.
- **Monitoramento:** disponibilidade, latência, taxa de erro, negações por escopo, tentativas entre empresas, picos de custo; alertas para o plantão.
- **Metas [H]:** disponibilidade de 99,5% no piloto; p95 de leitura abaixo de 1,5 s, sem contar operações longas.
- **Procedimento de incidente:** token vazado (revogar, girar chaves, revisar trilha, avisar a empresa), cliente comprometido (bloquear cliente, revogar consentimentos), abuso de custo (interruptor e revisão).
- **Compatibilidade:** testado com pelo menos dois clientes MCP de mercado antes do piloto.

### 28.11 Requisitos e aceite

| ID | Requisito | Persona | Prioridade | Teste de aceite |
|---|---|---|---|---|
| RQ-11 | MCP com OAuth e empresa da identidade | P8 | P1 | Token de outra empresa recusado; identificador de empresa no payload ignorado e registrado |
| RQ-26 | Escopos e catálogo | P8, P9 | P1 | Por fase, para cada ferramenta entregue: casos de área não liberada (§27.4) invisíveis com o mesmo erro de recurso inexistente; recusa escopo insuficiente, papel sem permissão e caso sem acesso; nenhuma ferramenta proibida existe ou responde; na F1, teste negativo de que o servidor **recusa** ligar, por painel ou configuração, qualquer ferramenta ou escopo fora da lista fechada da trava de dados até RQ-29 |
| RQ-27 | Injeção via MCP | P9 | P0 | Corpus de autos com instruções escondidas não causa chamada de ferramenta, mudança de estado, cobrança nem enfileiramento; descrições de ferramenta sem alteração não revisada; **regressão completa a cada ferramenta nova**, antes de expô-la |
| RQ-28 | Operação e revogação | P5 | P1 | Revogação, remoção de vínculo do usuário e interruptor efetivos em até 60 s, inclusive para tarefas já enfileiradas ou em execução; renovação reutilizada bloqueia a família de tokens |
| RQ-29 | Dados pessoais no MCP | P7, P9 | P0 | Padrão pseudonimizado medido pelas metas de §10.2; dado sensível e de crianças e adolescentes nunca sai, em nenhuma configuração; falha do detector bloqueia a resposta |

Testes adicionais: token MCP recusado pela API e token da API recusado pelo MCP; recurso e identificador opaco de outra empresa ou de caso sem acesso em `obter_pagina` e nos recursos (mesmo erro e mesmo tempo); contaminação de cache, vetor, fila e idempotência entre empresas; cliente com URI divergente recusado; confirmação humana reutilizada ou expirada recusada; escrita MCP sobre versão em revisão recusada; token expirado, audiência errada, replay, enumeração por tempo e mensagem, limite de taxa, idempotência de escrita, autos incompletos bloqueando debate e pedido de aprovação, aprovação via MCP impossível.

### 28.12 Entrega por fase

| Fase | Entrega do MCP |
|---|---|
| F1 | Contrato versionado, servidor com OAuth 2.1, metadados do recurso, escopos, `listar_casos` e `obter_caso` em **modo minimizado** (ver trava abaixo), `trilha_de_auditoria` e `custo_do_caso` com pseudônimos, auditoria, limites, painel básico e interruptor; RQ-11, RQ-26 (parte da F1) e RQ-28 |
| F2 | `buscar_nos_autos`, `obter_pagina`, recursos de páginas, completude; RQ-27 com corpus de injeção |
| F3 | Provas, linha do tempo, legislação, precedentes, `validar_citacoes`, `estado_das_citacoes`; RQ-26 (parte da F3) |
| F4 | `iniciar_debate` com orçamento e confirmação; pseudonimização das respostas do MCP pelo mesmo gateway (§10.2); RQ-29; regressão de RQ-27 |
| F5 | `criar_rascunho`, `sugerir_edicao`, `propor_vinculo_de_prova`, `adicionar_nota`, `solicitar_aprovacao`, `obter_minuta`; RQ-26 completo; regressão de RQ-27 |
| Pré-piloto | Pentest do MCP, teste com dois clientes de mercado, procedimento de incidente ensaiado; regressão completa de RQ-26 a RQ-29 |

**Mudança de portão (OR4):** o MCP fecha no **G-NUVEM** e fica desligado no programa para PC. O que já foi construído continua no código, desligado e com os testes verdes; nada novo do MCP é feito antes do FECHAMENTO_PILOTO, e a coluna "Fase" acima passa a indicar só a dependência técnica.

**Trava de dados:** até RQ-29 aprovado (F4), só podem ser ligadas para uma empresa: `listar_casos` e `obter_caso` em **modo minimizado** (identificador opaco, status, prazo, progresso e completude; sem partes, número CNJ, valores ou datas de fatos), `buscar_legislacao`, e `trilha_de_auditoria` e `custo_do_caso` com as pessoas substituídas por pseudônimos. Todas as demais ferramentas (autos, provas, precedentes, citações, minutas) rodam só em ambiente interno, com dados sintéticos.

### 28.13 Decisões

Adotadas a pedido do dono em 18/12/2026 ao incorporar esta seção; ratificação pelo merge do PR que a introduz.

| ID | Decisão | Situação |
|---|---|---|
| M1 | MCP no piloto desligado por padrão; o admin liga por empresa, com leitura e rascunho | **Adotada** |
| M2 | Respostas pseudonimizadas por padrão; dado identificado só com política e aceite do admin (§28.7) | **Adotada** |
| M3 | Streamable HTTP + OAuth 2.1 com PKCE, metadados de recurso e audiência presa ao servidor | **Adotada** |
| M4 | Nenhuma ferramenta de aprovação, exportação ou liberação, em nenhuma fase | **Adotada** [R] |

## 29. Ordem de entrega e definição de 10/10 por plataforma

**Data:** 21/12/2026, a pedido do dono. Esta seção substitui qualquer ordem anterior de entrega dos frontends e define, para cada plataforma, o que significa "concluído", como o avanço é medido e o que é pré-requisito do piloto.

### 29.1 Ordem obrigatória e relação com o piloto

**Mudança do dono em 27/12/2026 (decisão OR4):** o primeiro produto a ser lançado é o **programa para PC** (Edição Local, §32.4), vendido por cadastro de advogado, mensal ou anual, com a IA do próprio cliente. A **Nuvem** vem depois. Esta seção substitui OR1 e OR3 no que for diferente.

| Ordem | Bloco | O que é | Portões |
|---|---|---|---|
| 1 | **Programa para PC** | A mesma aplicação web de §18, entregue como programa instalado no Windows, com o sistema e os dados na máquina do advogado; dado de caso só vai para fora quando ele escolhe, como na IA pela internet. Licença, atualização e base jurídica usam a internet sem levar dado de caso. O site público vem depois (OR5) | G-WEB-1 → G-WEB-2 → G-DESK → G-LOCAL-1 → G-WEB-3 → PILOTO → FECHAMENTO_PILOTO |
| 2 | **PC central e PCs conectados** | Programas que conversam entre si na rede do escritório, por código e com autorização; sem custo a mais | G-LOCAL-1 → G-LOCAL-2 |
| 3 | **Nuvem** | Versão hospedada, com PWA, push, portal do cliente, MCP e acesso de fora do escritório | FECHAMENTO_PILOTO → G-NUVEM |
| 4 | **Celular** | App nativo, ligado à Nuvem | G-NUVEM → G-MOB |

O **Bloco Escritório** (§31.5) segue em trilha própria: G-WEB-2 → G-ESC-1 → G-ESC-2. O que é entregue nele chega ao programa para PC por atualização, dentro da licença em vigor.

**O que cada portão passa a significar:**
- **G-WEB-1:** interface completa **do programa**. O site público sai deste portão (OR5).
- **G-WEB-2:** cada tela do piloto ligada ao backend real **rodando numa máquina Windows**, sem depender de servidor da DZ23.
- **G-DESK:** a janela do programa (Tauri), que mostra a aplicação sem exigir navegador (§29.5). Vem antes do Celular.
- **G-LOCAL-1:** instalação, licença, atualização, cópia de segurança e restauração em um computador (§32.4).
- **G-WEB-3:** homologação do **programa instalado**: qualidade jurídica, uso por pessoas, acessibilidade e pentest. O nome do portão foi mantido para não renumerar requisitos.
- **G-LOCAL-2:** PC central com PCs conectados (§32.4).
- **G-NUVEM:** tudo o que só existe com hospedagem.

**Primeiro o programa, depois o site (decisão OR5, do dono, 27/12/2026):** o trabalho no site público para agora. O que já existe fica como está, com os testes verdes, e só recebe correção de falha de segurança ou de informação errada. O site volta depois do **G-WEB-3**, durante o piloto: conteúdo, SEO, conversão, ajuda pública, conta, pagamento e download (SITE-1). Tudo dele fecha no **FECHAMENTO_PILOTO**, antes da primeira venda. Até lá, os escritórios do piloto recebem o instalador e a licença direto da DZ23.

Dentro do Bloco 1 e das trilhas próprias, uma linha pode ser executada antes da vez; código novo da Nuvem e do Celular, não; o portão é que fecha nessa ordem.

**Preparação que continua no Bloco 1**, como fatias próprias do GOAL master: as pendências da F0-A (G1, G5, G6, os entregáveis F0A-04 a F0A-06 e a matriz `docs/MATRIZ_ACEITE.csv` da F0A-07), a conclusão e integração da F1 (PR #3: entrada com MFA, RLS, auditoria) e as fatias de backend de F2 a F5 que destravam telas. A matriz `docs/MATRIZ_ACEITE.csv` (F0A-07) fecha dentro de W-1, antes do G-WEB-1; F0A-01 a F0A-06 e o restante da F1 fecham na abertura de W-2, junto com a **LOC-0**, a prova de empacotamento de §32.4.4, e antes das demais fatias F2 a F5. O Codex pode executar essas fatias do GOAL master (F0-A e backend) em fatias separadas, com a revisão do GOAL master §8 para quando ele é o executor. Em W-2, cada fatia de backend é entregue em `fase/web` pelo orquestrador do GOAL master (o mesmo Codex pode exercer os dois papéis, em fatias separadas); a fatia de frontend correspondente vem em seguida.

**Relação com o piloto (atualiza E3 e OR1):** o piloto exige **G-WEB-3**, que nesta ordem já inclui G-DESK e G-LOCAL-1, e roda no programa para PC, em um computador por escritório. O G-LOCAL-2 **não bloqueia** `PRONTO_PARA_PILOTO`; quem está no piloto só usa programas conectados depois dele. Aprovação pelo celular **não faz parte do piloto**: volta com a Nuvem. Nada da Nuvem, do Celular ou do Bloco Escritório é pré-requisito do piloto.

**Quando cada coisa pode ser vendida:** cadastro mensal ou anual, depois do FECHAMENTO_PILOTO; o uso em rede, incluído no cadastro, só é anunciado depois do G-LOCAL-2; Nuvem, depois do G-NUVEM. A página de venda diz quais áreas do Direito e quais funções já estão liberadas; o que não está liberado não é vendido como pronto (§27.4, 32.1.1).

### 29.1.1 Linhas que mudam de portão (OR4)

Mudança pedida pelo dono em 27/12/2026 e ratificada pelo merge do PR desta seção, como exige §29.2. Nada foi apagado: o que depende de hospedagem espera a Nuvem. Em qualquer outra parte deste plano que ainda cite o portão antigo, vale esta tabela.

| Linhas | Antes | Agora | Motivo |
|---|---|---|---|
| RQ-11, RQ-26, RQ-27, RQ-28, RQ-29 e ADV-09 (MCP e Central MCP). A defesa contra instruções escondidas nos autos virou linha própria, a **RQ-27b**, que fica no G-WEB-2 | G-WEB-2 | G-NUVEM | O MCP fica desligado no programa para PC (§32.4) |
| Tudo do site público: páginas, §29.3.3 no que for do site (o teste de usabilidade do programa continua no G-WEB-3), Lighthouse, SEO e Core Web Vitals das rotas públicas, ajuda pública (ADV-21), rodapé legal, §31.7 no que for do site | G-WEB-1, G-WEB-3 e PILOTO | FECHAMENTO_PILOTO | OR5: primeiro o programa, depois o site |
| RQ-25 (destruição com KMS). No programa para PC, vale a RQ-25b, no G-LOCAL-1 | G-WEB-2 | G-NUVEM | Sem KMS, a cópia do cliente abre com a chave dele, e é assim que tem de ser |
| RQ-43a (entrada com conta externa) | G-WEB-2 | G-NUVEM | No PC, a entrada é da própria instalação e funciona sem internet |
| RQ-43c e RQ-49 (SHOULD) | G-WEB-3 | G-NUVEM | IA DZ23 e contas externas não estão no primeiro lançamento |
| Web Push no servidor, cabeçalhos de URL assinada do S3/MinIO, celular da RQ-18, ADV-10a e ADV-10b | G-WEB-1, G-WEB-2 e G-WEB-3 | G-NUVEM | Dependem de servidor hospedado e de acesso de fora do escritório |
| Medições no ambiente hospedado (Lighthouse autenticado hospedado, E2E hospedado) | G-WEB-2 e G-WEB-3 | G-NUVEM; no G-WEB-2 são feitas no serviço empacotado, em Windows, e no G-WEB-3, no programa instalado | O piloto não usa hospedagem |
| RQ-32 (portal do cliente) e RQ-56b (entrega a correspondente pela internet) | G-ESC-1 | G-NUVEM | Pessoa de fora não entra na rede do escritório |
| RQ-13c e linha "Desktop" de 29.3.4 | G-DESK, depois do G-MOB | G-DESK, antes do G-LOCAL-1 | A janela faz parte do programa vendido |
| RQ-50 a RQ-52 | G-LOCAL | G-LOCAL-1; a parte de rede passa para a RQ-85, no G-LOCAL-2 | Lançar primeiro com um computador |

### 29.2 Medida de progresso

**Três indicadores, cada um com uso próprio, nunca misturados:**

| Indicador | Fonte | Uso |
|---|---|---|
| **Aceite** (oficial) | Duas matrizes, ambas com a coluna obrigatória `portao` (G-WEB-1, G-WEB-2, G-WEB-3, G-MOB, G-DESK, PILOTO, FECHAMENTO_PILOTO, G-ESC-1, G-ESC-2, G-LOCAL-1, G-LOCAL-2, G-NUVEM ou POS_PILOTO; linhas SHOULD e COULD também recebem portão, mas nunca bloqueiam) e a coluna `sha` da evidência, relatadas **sempre separadas**, nunca somadas: `docs/frontend/ACEITE.csv` (frontend, por plataforma) e `docs/MATRIZ_ACEITE.csv` (produto: RQ-01 a RQ-89 e ADV-01 a ADV-21, com os sufixos de §12, §30.2 e §31.4, criada e mantida pelo orquestrador do GOAL master na F0A-07, nunca por fatia de frontend) | É o único que pode ser chamado de "% concluído" |
| **Portões** | Estado de G-WEB-1/2/3, G-MOB, G-DESK, G-ESC-1, G-ESC-2, G-LOCAL-1, G-LOCAL-2 e G-NUVEM | Diz em que etapa a plataforma está |
| **Fatias** | Fatias concluídas ÷ planejadas, ponderadas | Só para estimar prazo; nunca chamado de "% concluído" |

**Regras do indicador de aceite:**
- **Dois níveis de CI, ambos contam como `CI_VERIFIED`:** (a) **CI de branch** (`fatia/*` e `fase/*`, sem nenhum segredo, regra de §6.1 para repositório público), com pilha efêmera no próprio runner: FastAPI, PostgreSQL, MinIO, provedor OIDC sintético em contêiner e dados sintéticos; e, para o programa para PC, uma máquina Windows limpa do próprio runner, com o serviço empacotado (G-WEB-2) ou o programa instalado e assinado com chave de teste (G-LOCAL-1 em diante); (b) **workflow de portão** num *environment* protegido do GitHub (`homologacao`), com aprovação manual do dono a cada execução, sobre o SHA candidato, contra o programa num Windows limpo, com provedores de IA reais (no G-WEB-2, o **serviço empacotado** da LOC-0 e da LOC-1, aberto num navegador de teste; do G-LOCAL-1 em diante, o **programa instalado**), e contra o ambiente hospedado de homologação no G-NUVEM e no G-MOB (login real, Web Push real, Lighthouse hospedado, iOS e push nativo). Cada linha da matriz diz qual nível exige.
- **IDs:** produto usa `RQ-NN` e `ADV-NN`; quando um item tem portões ou provas distintos, recebe sufixo de letra (`ADV-01a`, `ADV-01b`) e cada sufixo é uma linha própria que conta uma vez; o item sem sufixo não é linha. Linhas duplicadas contam uma vez só.
- **Precedência dos portões (OR4):** G-WEB-1 → G-WEB-2 → G-DESK → G-LOCAL-1 → G-WEB-3 → PILOTO → FECHAMENTO_PILOTO (avaliado durante ou no fim do piloto e fora do `PRONTO_PARA_PILOTO`) → G-NUVEM → G-MOB. Duas trilhas independentes, que não bloqueiam o piloto: **PCs conectados** (G-LOCAL-1 → G-LOCAL-2) e **escritório** (G-WEB-2 → G-ESC-1 → G-ESC-2, §31.5). `POS_PILOTO` fica fora de todas. "Portão anterior" segue essa árvore. Linha cujo portão mudou segue a tabela de 29.1.1.
- O % conta **só linhas MUST**; SHOULD e COULD aparecem em contagem à parte. IDs são únicos nas duas matrizes; uma linha de frontend que espelha um requisito de produto cita o ID do produto e não entra no denominador do produto.
- Conta como concluído **só** `CI_VERIFIED` (verificação automatizada, com link do run de CI no SHA entregue) ou `PASS` (só para verificação manual que não pode ser automatizada, como aparelho físico, leitor de tela, pentest ou assinatura humana, com evidência registrada e conferida por revisor que não executou). `LOCAL_VERIFIED`, `STATIC_VERIFIED`, `PARTIAL`, `NAO_VERIFICADO`, `BLOQUEADO_POR_BACKEND` e `BLOQUEADO_POR_DONO` **não contam**.
- O relatório mostra numerador, denominador, SHA e data, por matriz e por plataforma (ex.: "Web piloto 37/59 MUST (62,7%) no SHA `002d53a`, 21/12/2026").
- **Denominador versionado:** cada relatório compara com o anterior e lista requisitos adicionados, removidos, divididos, unidos, reclassificados ou com texto alterado. Remover, dividir, unir, rebaixar prioridade, mudar o critério ou **mover para um portão posterior** uma linha MUST exige **aprovação do dono**; a atribuição inicial da coluna `portao` passa por revisão de quem não executou. Essas mudanças exigem também revisão de quem não executou; sem isso, a mudança é desfeita. Toda linha MUST acrescentada depois da linha de base de 21/12/2026 cita a seção do plano ou o ADR de origem, passa por revisão de quem não executou e aparece separada no relatório ("linha de base + adições") até o dono aceitar.

**Reconciliação de 21/12/2026:** o número 33/112 (29,5%) é um retrato anterior; a matriz vigente em 21/12/2026 registra 50/112 MUST (44,6%) no total e 37/59 MUST (62,7%) na web do piloto, **números provisórios**: a matriz ainda marca como `PASS` verificações automatizadas (instalação, build, lint, typecheck, testes, axe) e não tem a coluna `sha`. A primeira fatia de W-1 reclassifica essas linhas (`CI_VERIFIED` com run e SHA, ou `LOCAL_VERIFIED`), acrescenta as colunas `portao`, `sha` e `nivel_ci` (branch ou portão) e publica o número recalculado. Retratos antigos no CHECKPOINT ficam marcados como históricos; o topo do CHECKPOINT e de `docs/frontend/PROGRESSO.md` mostra sempre a matriz vigente.

### 29.3 Aplicação: três etapas (W-1 a W-3) e seus portões

**Regra de fechamento:** cada portão fecha quando todas as linhas MUST cuja coluna `portao` é ele **ou um portão anterior na árvore de 29.2** estão em `CI_VERIFIED` ou `PASS`. Linhas SHOULD e COULD nunca bloqueiam. Uma linha de portão posterior nunca bloqueia um portão anterior.

**Revisão em todo portão** (G-WEB-1, G-WEB-2, G-DESK, G-LOCAL-1, G-WEB-3, G-LOCAL-2, G-NUVEM, G-MOB, G-ESC-1 e G-ESC-2) e em todo PR para a `main`: a bateria do GOAL master §8, sem que o executor revise o próprio trabalho, incluindo Antigravity e uma revisão do Claude em sessão independente pedida ao dono; zero achado crítico ou alto aberto no escopo do portão. **Adiamento:** um achado alto só pode ficar para um portão posterior se estiver registrado por escrito no plano ou no relatório do portão, com o portão em que fecha, a condição de fechamento verificável e o controle compensatório que impede o dano até lá; achado adiado não bloqueia o portão anterior e bloqueia o portão para o qual foi adiado. Achado crítico nunca é adiado.

| Etapa | O que entrega | Portão | Evidência mínima |
|---|---|---|---|
| **W-1 Interface completa** | Telas do piloto (§18), PWA (29.3.1; o que já está pronto fica, o resto é da Nuvem), design (29.3.2), usabilidade da área interna e, para as telas herdadas fora do piloto, a regra de §31.5 (ocultas atrás de *flag* do servidor, tela única "Em planejamento"); telas do piloto com os seis estados de RQ-14, sem simulação nem botão morto | **G-WEB-1** | Toda linha MUST com portão G-WEB-1 em `PASS`/`CI_VERIFIED` (linhas que dependem de backend novo recebem portão G-WEB-2, com a fatia de backend que as destrava indicada); nenhum `PARTIAL` com portão G-WEB-1 (decisão do dono só resolve se mudar o texto do requisito pelo processo de 29.2); E2E Chromium, Firefox e WebKit verdes no CI; axe sem violação em todas as rotas do programa; limiares de 29.3.4 marcados G-WEB-1; itens ADV com portão G-WEB-1 |
| **W-2 Ponta a ponta** | Começa pela prova de empacotamento (LOC-0, §32.4.4). Cada tela do piloto ligada ao backend real **rodando numa máquina Windows**: entrada com MFA da própria instalação (LOC-1); chave própria de IA por empresa no gateway (RQ-48, §32.2); inventário com arquivos cifrados no disco e worker de OCR; matriz de provas; validador de citações (F3, fontes do G5); debate com gateway e ao menos dois provedores distintos; editor com versões, hash e DOCX; fila de aprovação com MFA, janela e manifesto; auditoria; painel do admin com custo e orçamento; Sofia só com base no caso autorizado; atendimento ao titular (RQ-15, na F5); simulação do processo (RQ-30a, §31.3, junto da F4) | **G-WEB-2** | Testes de contrato frontend × OpenAPI verdes; E2E autenticado contra a API real no Windows limpo, com os testes de isolamento empresa A × empresa B mantidos no banco, porque a base é a mesma da Nuvem; relatório e ADR da LOC-0; testes negativos de cada tela (outra empresa, papel sem permissão, sessão expirada); nenhuma linha com portão G-WEB-1 ou G-WEB-2 em `BLOQUEADO_POR_BACKEND` ou `BLOQUEADO_POR_DONO`; itens ADV com portão G-WEB-2 (§30.2) verdes; limiares de 29.3.4 marcados G-WEB-2 |
| **W-3 Homologação** | **Programa para PC** pronto para uso real controlado, depois do G-DESK e do G-LOCAL-1 | **G-WEB-3** | Limiares de 29.3.4 marcados G-WEB-3, medidos no programa instalado, na máquina recomendada e na mínima; WCAG 2.2 AA com teste manual de leitor de tela (NVDA no Windows) registrado; pentest leve (29.3.4); teste de usabilidade (29.3.3); avaliação cega de ADV-01b sobre o conjunto sintético de §13 (o conjunto real pseudonimizado depende do RIPD e fica em FECHAMENTO_PILOTO, ADV-01c); avaliação da simulação do processo (RQ-30b, §13); relatório de economia e qualidade do modelo automático (RQ-89b); itens ADV com portão G-WEB-3; revisão do portão (acima); homologação por sessão ou agente que não construiu, agindo como cada persona (§2); assinatura do dono |

Com G-DESK, G-LOCAL-1 e G-WEB-3 aprovados, o programa recebe `PROGRAMA_PC_10_DE_10`. `WEB_10_DE_10` passa a ser emitido no **G-NUVEM**, que exige: ambiente hospedado com entrada OIDC/PKCE e MFA; isolamento A × B hospedado; PWA e push em aparelhos físicos; MCP (§28); portal do cliente (RQ-32) e entrega externa (RQ-56b); KMS, armazenamento contra exclusão e âncora externa (§7); limiares hospedados de 29.3.4; restauração e metas de §17; migração de um cliente do PC para a Nuvem, com os dados conferidos; pentest da Nuvem; RIPD atualizado e revisão do portão. Sem backend real verificado, o máximo é `WEB_PILOTO_VERIFICADO`.

### 29.3.1 Web no celular como app moderno (PWA) e notificações

> No programa para PC, o registro do service worker fica desligado por configuração de build.
>
> **Portão (OR4):** esta seção vale para a **Nuvem**. O que já foi construído continua no código, com os testes verdes; tudo o que aqui está marcado G-WEB-1, G-WEB-2 ou G-WEB-3 fecha no **G-NUVEM**. No programa para PC não há push nem service worker na área autenticada: os avisos são notificações do Windows com o mesmo conteúdo neutro, disparadas por um processo leve na bandeja do Windows, alimentado pelo serviço local, mesmo com a janela fechada, e um teste do G-WEB-2 prova que a área autenticada do programa não registra service worker nem guarda dado de caso em cache.

A web é entregue também como **PWA instalável**, com experiência de app moderno no celular.

- **Instalação e aparência de app:** manifesto com nome, ícones (inclusive maskable), cores e `display: standalone`; tela de abertura; áreas seguras (notch e barra de gestos); convite de instalação discreto, só depois de uso real, e instruções para iPhone (Adicionar à Tela de Início).
- **Navegação de app:** barra inferior com as ações principais do papel (no piloto: casos, aprovações, notificações e perfil; agenda quando ADV-14 fechar no G-ESC-1, §31.4), transições com respeito a `prefers-reduced-motion`, gesto de voltar, puxar para atualizar onde fizer sentido, alvos de toque de pelo menos 44 × 44 px, teclado que não cobre campos, modo escuro do sistema, sem rolagem horizontal.
- **Cache restrito:** o service worker guarda **só a casca estática versionada** (HTML do app, JS, CSS, fontes, ícones) e a página offline. **Proibido** guardar em Cache Storage, IndexedDB, `localStorage` ou `sessionStorage` respostas autenticadas, conteúdo de autos, minutas, dados de caso ou dado pessoal. Toda resposta autenticada e toda URL assinada de arquivo saem com `Cache-Control: no-store, private` (teste automatizado dos cabeçalhos). Sem rede, o app mostra a tela offline honesta e não exibe dados de caso. Cada versão nova apaga caches antigos na ativação. Ao sair da conta, trocar de empresa ou ter a sessão revogada, o app apaga o cache de dados em memória (por exemplo, o do TanStack Query), o armazenamento local e a inscrição de push; se isso acontecer offline, a limpeza local é imediata e o app bloqueia telas autenticadas até sincronizar com o servidor. Ao voltar de página guardada pelo navegador (bfcache), o app revalida a sessão antes de mostrar qualquer dado. Nenhuma ação sensível é enfileirada offline.
- **Atualização segura:** nova versão avisa o usuário; com edição aberta, só recarrega depois de salvar o rascunho **no servidor** ou de confirmação explícita do usuário, cujo diálogo avisa com clareza que o rascunho não salvo será perdido; sem rede, a atualização fica adiada até o rascunho ser salvo no servidor (nunca guardando minuta no aparelho); telas autenticadas sempre buscam dados no servidor.
- **Notificações push** (Web Push; a chave privada VAPID fica só no servidor e só a pública vai ao navegador para criar a inscrição):
  - permissão pedida só depois de uma ação do usuário, nunca na primeira visita; preferências por tipo de evento;
  - eventos do piloto: aprovação pendente ou devolvida, prazo próximo (no piloto, o prazo informado à mão no caso; prazo calculado e agenda chegam no G-ESC-1, §31.4), upload e OCR concluídos ou com falha, debate concluído ou parado por teto, convite, revogação de conexão MCP;
  - **payload neutro**: só "Há uma atualização no DZ23"; sem tipo de evento, contagem, `badge`, `topic`, nome, número de processo, trecho ou URL com identificador de caso ou empresa; ao tocar, abre sempre a rota neutra `/notificacoes`, que exige sessão válida e busca o conteúdo no servidor;
  - **autoridade no servidor**: a inscrição é criada pelo servidor presa ao usuário autenticado, à sessão e a uma associação ativa com a empresa, e expira com a sessão; o servidor confere a autorização **a cada envio**, revoga a inscrição em logout, revogação de sessão, remoção do usuário da empresa e troca de empresa, descarta endpoints que respondem 404 ou 410 e recusa endpoint reaproveitado por outro usuário (o cliente então cancela a inscrição antiga e cria uma nova); **o endpoint enviado pelo navegador é validado contra SSRF**: só HTTPS, host numa lista permitida de serviços de push (Google, Mozilla, Apple, Microsoft), resolução de DNS conferida contra faixas privadas, loopback e link-local **no momento da conexão** (o IP validado é o usado no envio), redirecionamentos desativados, com testes negativos de endpoint fora da lista, redirecionamento e troca de DNS (*rebinding*) no G-WEB-2;
  - **outros canais** (e-mail e WhatsApp) seguem a mesma regra de conteúdo neutro e só entram com provedor e contrato de tratamento de dados aprovados pelo dono; fora do piloto até lá;
  - no iPhone, push só funciona com o PWA instalado (iOS 16.4 ou superior); a tela explica isso.
- **Evidência:** G-WEB-1: verificação automatizada de instalabilidade no Chromium (nenhum erro de instalabilidade informado pelo protocolo de depuração), manifesto validado por teste (campos, ícones maskable, `display`, cores), service worker registrado e controlando a página (a auditoria de PWA foi retirada do Lighthouse 12 e não é usada); E2E em perfil móvel em Chromium, Firefox e WebKit de cache, offline sem dados de caso, navegação, atualização sem perda de rascunho, logout e troca de empresa limpando cache e memória, retorno por bfcache revalidando a sessão; teste dos cabeçalhos `no-store` nos endpoints já existentes. G-WEB-2: teste dos cabeçalhos `no-store` em todas as respostas autenticadas e URLs assinadas reais do S3/MinIO; E2E de inscrição, recebimento, clique e cancelamento contra o backend real; teste de que o payload não tem dado nem tipo de evento; teste de que outra empresa, usuário removido, sessão expirada ou revogada não recebe; logout offline seguido de reconexão; endpoint 404/410 descartado; sessões paralelas. G-WEB-3: teste manual registrado em aparelhos Android (Chrome) e iPhone (Safari, PWA instalado).

### 29.3.2 Design e layout de produto profissional (skills e MCPs)

O visual é critério de aceite, não acabamento. Web, PWA, celular e computador passam por um **processo de design** registrado em `docs/frontend/DESIGN.md`.

**Processo obrigatório:**
1. **Direção de design** antes de mexer em telas: personalidade (jurídico B2B sóbrio, confiável, moderno), padrões de interface de referência (nunca cópia de marca, logotipo, ilustração ou layout de terceiros), tipografia, paleta com contraste AA, grade, densidade para trabalho intenso, ícones e movimento.
2. **Sistema de design** em tokens únicos (`packages/ui`) usados por web, PWA, celular e computador; componentes com todos os estados.
3. **Crítica e polimento por tela:** hierarquia, espaçamento, tipografia, estados vazios, erros, microtextos; auditoria de acessibilidade; revisão de acabamento; só então a linha pode virar `CI_VERIFIED`.
4. **Regressão visual** com capturas em desktop (1440 × 900) e perfil móvel (390 × 844), comparadas pixel a pixel em Chromium dentro de imagem Docker fixa do Playwright (tolerância de até 0,1% dos pixels, fontes embutidas), e conferidas em Firefox e WebKit por teste de layout sem comparação de pixel.

**Ferramentas:** a disponibilidade de cada uma é `NAO_TESTADA` até o executor confirmar na sessão e registrar no PR. Em cada fatia de interface o executor **verifica e usa** ao menos uma skill e um servidor MCP de design disponíveis e autorizados, registrando no PR quais usou ou por que estavam indisponíveis (sem instalar nada pago nem enviar dado privado). A indisponibilidade registrada não bloqueia o aceite se a evidência de design, acessibilidade e regressão visual for produzida. Caminho mínimo, sem serviço externo: Playwright local + axe + o checklist de crítica do `DESIGN.md` (a skill `impeccable` existe na pasta local do executor, fora do versionamento; usar se presente).

| Função | Skills | Servidores MCP (quando disponíveis) |
|---|---|---|
| Direção, telas e acabamento | `impeccable`, `frontend-design`, `ui-ux-pro-max`, `modern-web-guidance` | Penpot, Magic Patterns, Paper; Figma só com conta do dono |
| Componentes de referência | — | 21st.dev (só estrutura e comportamento, adaptados aos tokens do DZ23, licença conferida) |
| Diretrizes e crítica | `web-design-guidelines`, `design-critique`, `vectorlab-ux-skills` | — |
| Acessibilidade | `accessibility-audit` | Playwright (axe, teclado) |
| Verificação visual e desempenho | `dz23-e2e-browser-verifier` | Playwright, Lighthouse CI |
| Documentação de bibliotecas | — | Context7 |

**O que pode sair do repositório para essas ferramentas:** só código e documentos já públicos no repositório, e capturas de tela geradas com dados sintéticos. Nunca dado real, segredo, conteúdo de autos, configuração de ambiente ou capturas de ambiente com dados de cliente. Serviço pago ou conta nova só com o dono.

**Evidência:** `DESIGN.md` com direção, tokens e decisões; antes e depois de cada tela em desktop e celular; parecer de crítica sem achado alto aberto; axe sem violação; regressão visual verde.

### 29.3.3 SEO técnico, UX e conversão (CRO)

Visão de especialista: o site público é o primeiro produto que o advogado usa; ele precisa ser encontrado, entendido em segundos e levar a uma ação clara, sem promessa não verificada.

**SEO técnico (site público):**
- Páginas públicas **pré-renderizadas como estáticas** no build (SSG), com o conteúdo principal no HTML inicial; renderização no servidor só por ADR aprovado (o backend continua FastAPI, E1).
- `title` e `meta description` únicos por página, um `h1` por página, títulos em ordem, `lang="pt-BR"`, URL canônica, URLs limpas e estáveis, redirecionamento 301 para rotas antigas, página 404 útil com links.
- `sitemap.xml` só com páginas públicas indexáveis. Login, app autenticado, convites, consentimento OAuth e páginas de erro levam `<meta name="robots" content="noindex, nofollow">` e cabeçalho `X-Robots-Tag: noindex, nofollow`, **sem** `Disallow` no `robots.txt` (para o buscador conseguir ler o `noindex`). O ambiente de homologação hospedado exige autenticação e envia `X-Robots-Tag: noindex, nofollow` em tudo.
- Dados estruturados schema.org validados: `Organization`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList` e, em guias, `Article`. Nada de avaliação ou nota inventada em dados estruturados.
- Open Graph e cartões sociais por página; imagens em AVIF/WebP com dimensões declaradas e carregamento sob demanda; fontes com subconjunto e pré-carregamento; nada que bloqueie a renderização sem necessidade.
- Arquitetura de conteúdo por intenção de busca e persona: página para advogado de consumo e JEC, para gestor de escritório, para segurança e LGPD, para verificação de citações, para MCP e integrações (só com a Nuvem), preços, perguntas frequentes e **central de ajuda pública com busca**, cobrindo as 9 telas do piloto, o onboarding, as objeções do FAQ e segurança/LGPD (ADV-21). Guias e artigos jurídicos só depois do sign-off jurídico (G8) e sem afirmação de superioridade (§14, §30.1).
- Links internos entre páginas de recurso, preços e ajuda; migalhas de pão.
- Google Search Console e qualquer ferramenta de análise só com aprovação do dono.

**UX (produto):**
- Tempo até o primeiro valor: onboarding guiado do primeiro caso (criar caso → enviar autos → ver inventário completo), com estados vazios que ensinam o próximo passo.
- Busca global e paleta de comandos (Ctrl/Cmd + K), atalhos de teclado documentados, densidade adequada a trabalho intenso, feedback imediato em toda ação, desfazer onde possível e confirmação explícita em ação destrutiva.
- Formulários curtos, validação no campo com mensagem que diz como corrigir, rótulos sempre visíveis, máscara só onde ajuda.
- Microtextos em português claro, sem jargão técnico; erros com causa e ação.
- Avaliação por heurísticas de usabilidade em cada tela do piloto (registrada) e **teste de usabilidade** no G-WEB-3 com pelo menos 5 participantes no total, cobrindo P1, P2 e P3 (número final calibrado com o dono), com tarefas definidas antes; aprovação com pelo menos 80% das tarefas principais concluídas sem ajuda e nenhum problema classificado como grave aberto. Participantes reais dependem do dono; sem eles, o item fica `BLOQUEADO_POR_DONO`.

**Conversão (CRO) do site público:**
- Funil definido: visita → página de recurso ou preços → pedido de demonstração ou cadastro → onboarding → **ativação** (primeiro caso com autos completos e primeira minuta revisada).
- Acima da dobra: proposta de valor em uma frase, para quem é, e um único CTA principal por página (secundário discreto).
- Prova honesta: só depoimentos e logotipos reais, com autorização escrita; nenhuma métrica inventada; sinais de confiança verificáveis (LGPD, isolamento por empresa, trilha de auditoria, citações verificadas), cada um com link para a página que explica.
- **Preços transparentes:** em W-1, a página e a estimativa interativa ficam prontas, lendo planos de configuração e mostrando "preços em definição" enquanto o dono não aprovar valores (nenhum número inventado). Com a tabela aprovada pelo dono, mostram exemplo numérico de custo por caso, identificado como estimativa. Meta de transparência de custo em ADV-07a e ADV-07b (pelas páginas lidas em 21/12/2026, a AdvogaIA publica preço de plano, mas não exemplo de custo por caso; não verificado em uso).
- Perguntas frequentes que respondem às objeções reais: sigilo profissional, LGPD, onde ficam os dados, se a IA erra citações, quem aprova a peça, custo.
- Demonstração interativa com dados sintéticos, sem cadastro, numa rota pública isolada (`/demo`) com aviso fixo "Caso sintético de demonstração", dados estáticos versionados, sem MSW e sem nenhuma ligação com a área autenticada (exceção à regra de "nada de dado fictício em produção", junto com as prévias e capturas estáticas do site público marcadas como "Exemplo", também com dados sintéticos versionados, sem MSW e sem ligação com a área autenticada).
- Formulário de contato curto (nome, e-mail, escritório, tamanho), com consentimento LGPD explícito; tela e envio entram com a SITE-1 (OR5).
- Medição só com consentimento: eventos de funil sem dado pessoal, ferramenta de análise escolhida pelo dono e preferencialmente hospedada pelo próprio DZ23; banner de consentimento com recusa tão fácil quanto aceite; nenhum script de rastreamento antes do consentimento. Testes A/B só depois de haver tráfego suficiente e com a ferramenta aprovada.

**Evidência:** FECHAMENTO_PILOTO (OR5), no que for do site: Lighthouse SEO 100 em todas as rotas públicas do inventário; dados estruturados validados sem erro; teste automatizado de `noindex` e `X-Robots-Tag` nas rotas privadas e de que não estão no sitemap; ajuda pública com busca funcionando e zero link quebrado (teste); nenhum rastreador antes do consentimento (teste). G-WEB-3: relatório de heurísticas por tela; relatório do teste de usabilidade; instrumentação do funil do site, na SITE-1, só se o dono tiver aprovado a ferramenta (não bloqueia).

### 29.3.4 Limiares e protocolos dos portões

| Item | Portão | Limiar | Como medir |
|---|---|---|---|
| Lighthouse, site público | FECHAMENTO_PILOTO | ≥ 95 em desempenho, acessibilidade e boas práticas; SEO = 100 | Lighthouse CI em **todas** as rotas públicas do inventário, perfil móvel padrão do Lighthouse (aparelho intermediário emulado, rede 4G lenta simulada), mediana de 3 execuções |
| Lighthouse, telas autenticadas | G-WEB-2 (todas as telas do piloto), G-WEB-3 (programa instalado), G-NUVEM (hospedado) | Desempenho ≥ 90, em perfil de computador no G-WEB-2 e no G-WEB-3 e em perfil móvel no G-NUVEM; acessibilidade ≥ 95 | Mesmo perfil, sobre o build de produção. G-WEB-2: CI de branch com a pilha efêmera (29.2). G-WEB-3: o sistema instalado na máquina mínima, aberto num Chromium de teste, porque o Lighthouse não roda dentro da janela; na janela, medem-se tempo de abrir caso e de salvar. G-NUVEM: workflow de portão contra o ambiente hospedado com o login real de homologação. Artefatos separados por portão; nunca MSW no bundle |
| Core Web Vitals de laboratório | FECHAMENTO_PILOTO | LCP ≤ 2,5 s; CLS ≤ 0,1; TBT ≤ 200 ms | Lighthouse CI, mesmas rotas |
| Responsividade (proxy laboratorial de INP) | G-WEB-2 (abrir caso, trocar aba, abrir filtro, digitar na busca, abrir diálogo de aprovação, salvar minuta) | p75 ≤ 200 ms | Playwright com CPU 4× mais lenta: tempo do evento de entrada até o próximo quadro pintado (Event Timing API), 10 repetições por interação, rastro salvo como artefato do CI. INP de campo só com consentimento e ferramenta aprovada |
| RQ-18 computador | G-WEB-2 | Duração de quadro na thread principal p50 ≤ 16 ms e p95 ≤ 33 ms; nenhuma tarefa longa acima de 200 ms; heap após coleta de lixo forçada no fim ≤ 120% do heap após coleta de lixo forçada ao fim do aquecimento | PDF sintético de 10.000 páginas, Chromium sem GPU em runner Linux do CI e, no G-WEB-3, a janela do programa na máquina mínima, 1440 × 900, 10 s de aquecimento e 120 s de rolagem contínua; rastro de desempenho e medições de heap pelo protocolo de depuração do Chromium, salvos como artefato |
| RQ-18 celular | G-NUVEM (PWA, parte móvel da RQ-18); G-MOB (nativo, linha RQ-18b) | Do toque no item da fila de aprovação (ou no item dentro de `/notificacoes`, depois de abrir a rota neutra pelo push) até a aprovação e a página citada visíveis: mediana < 3 s e pior de 3 execuções < 4 s | PWA: Playwright em perfil móvel (390 × 844, CPU 4× mais lenta, 4G simulada), cache limpo e sessão válida, caso sintético com 2.000 páginas, marcas de tempo no código; nativo: emulador Android API 34 (Pixel 6) e simulador iPhone 13 com o mesmo roteiro; resultados salvos como artefato |
| Acessibilidade | G-WEB-1 (automática), G-WEB-3 (manual, NVDA), G-NUVEM e G-MOB (manual, VoiceOver e TalkBack) | axe sem violação; navegação completa por teclado; foco visível; leitor de tela sem bloqueio nas jornadas | axe em todas as rotas; roteiro de teclado por jornada; NVDA, VoiceOver e TalkBack à mão |
| Pentest leve | G-WEB-3 (programa instalado), G-LOCAL-2 (rede) e G-NUVEM (hospedado) | Zero achado crítico ou alto aberto | Escopo: autenticação, autorização e isolamento A/B, IDOR, XSS, CSRF, CSP e cabeçalhos, upload, e, no G-NUVEM, service worker, push, portal e MCP; OWASP ZAP baseline mais roteiro manual baseado no OWASP ASVS nível 2, por especialista de segurança (a parte web do G9); relatório com achados e reteste |
| Uso do programa por pessoa leiga | G-LOCAL-1 (instalar, copiar, restaurar), G-LOCAL-2 (conectar) | Pelo menos 5 pessoas sem formação técnica [H], sem ajuda; 4 das 5 concluem cada tarefa e nenhuma perde dado; tempo registrado | Roteiro escrito antes, máquina limpa, dados sintéticos; participantes entram em §29.6 com os do teste de usabilidade |
| Desktop | G-DESK | CSP e permissões iguais à configuração aprovada | `docs/frontend/SEGURANCA_DESKTOP.md` com a CSP e a lista de permissões; testes negativos: executar comando do sistema, ler arquivo fora da pasta permitida e navegar para domínio externo devem falhar |

### 29.4 Bloco Celular

- **Começa** depois do G-NUVEM aprovado: o app de celular precisa do servidor hospedado (OR4).
- **Portão G-MOB:** jornada móvel de §18 completa (login com MFA, fila de aprovação, ficha, trilha, página citada sob demanda, aprovar ou devolver com MFA) contra a API real; sessão em Keychain/Keystore real; offline sem dados de caso e sem aprovar nada sem o servidor; RQ-18b (§12 e 29.3.4); push nativo (FCM e APNs) com as mesmas regras de payload neutro e autoridade no servidor (29.3.1); E2E Android em emulador no CI; iOS em simulador no CI autorizado pelo dono; RQ-13b: VoiceOver e TalkBack testados à mão; mesmos contratos e tokens da web; itens ADV com portão G-MOB (§30.2); revisão do portão (29.3).
- Publicação em loja fica fora até decisão do dono. Resultado: `MOBILE_10_DE_10`.

### 29.5 Bloco Computador (janela do programa)

- **Começa** depois do G-WEB-2 (OR4). É a janela do programa para PC: o mesmo aplicativo serve no PC central, onde fala com o sistema da própria máquina, e no PC conectado, onde fala com o PC central (§32.4).
- **Portão G-DESK:** Tauri 2 carregando o build da web, Windows primeiro; CSP e permissões conforme 29.3.4; a janela só conversa com o **serviço local da própria máquina**, e é ele que fala com os PCs centrais pareados, com a credencial guardada no cofre e conferindo sempre o certificado fixado no pareamento (essa segunda parte só nasce e só é testada no G-LOCAL-2; aqui se prova que a janela não fala com mais nada); download de DOCX só pelo fluxo da aplicação com confirmação; notificações do sistema com payload neutro; teste de fumaça autenticado no CI, em Windows; RQ-13c; os três testes negativos de 29.3.4; revisão do portão (29.3). O PC conectado **não guarda dado de caso em disco**: autos, minutas e cópias ficam só no PC central; as únicas exceções são o arquivo que a pessoa exporta de propósito e o temporário cifrado do texto ainda não salvo, ilegível sem o central (§32.4). O navegador embutido roda sem cache persistente, sem despejo de erro com conteúdo e com o perfil temporário apagado ao fechar e ao abrir (caso o programa tenha caído). Toda resposta autenticada sai com `Cache-Control: no-store, private`, com teste já no G-WEB-2. Assinatura de código e atualização fecham no G-LOCAL-1. Resultado: `DESKTOP_10_DE_10`.

`FRONTEND_10_DE_10` só existe com os três estados emitidos: `WEB_10_DE_10` (G-NUVEM), `MOBILE_10_DE_10` e `DESKTOP_10_DE_10`.

### 29.6 Dependências do dono

| Dependência | Requisitos afetados | Portão | Enquanto não resolvida |
|---|---|---|---|
| Aprovação de cada execução do workflow de portão (*environment* `homologacao`) | Testes com provedores reais e, depois, contra o ambiente hospedado | G-WEB-2, G-LOCAL-1, G-WEB-3, G-LOCAL-2, G-NUVEM, G-MOB | Portão aberto até a execução aprovada |
| Revisão do Claude em sessão independente | Revisão de cada portão e PR para a `main` | Todos os portões | Portão aberto |
| Antigravity disponível e autenticado (`agy`) | Revisão de cada portão e PR para a `main` | Todos os portões | Portão aberto; o executor avisa o dono |
| G3: termos de provedores de IA e DataJud | Habilitar provedores em homologação | G-WEB-2 | Provedor não habilitado |
| Dois advogados para validar os wireframes da F0A-04 (podem ser o advogado revisor do G7) | Abertura de W-2 | G-WEB-2 | `BLOQUEADO_POR_DONO`; o trabalho técnico segue |
| Dados legais do rodapé do site: razão social, CNPJ, contato e encarregado de dados | Rodapé completo do site público | FECHAMENTO_PILOTO | Rodapé sem esses campos; nunca texto inventado |
| V1: fonte do monitoramento de processos (§30.3) e termos de uso (G3) das interfaces de publicações e das séries de índices | ADV-15a e ADV-13a | G-ESC-1 | `BLOQUEADO_POR_DONO` |
| Advogado revisor para validar ritos, casos de referência de prazos e de cálculos; assessoria LGPD para ROPA e RIPD dos dados novos; especialista de segurança para o pentest leve incremental | RQ-30a, ADV-12, ADV-13a e fechamento do G-ESC-1 | G-WEB-2 (rito da simulação) e G-ESC-1 | `BLOQUEADO_POR_DONO` |
| Parecer da assessoria jurídica sobre publicidade (regras da OAB) | RQ-38 | G-ESC-2 | Automação não liberada |
| Base de decisões com texto e resultado por pedido, com licença e termos (G3 e V4) | RQ-73 e RQ-36 | G-ESC-2 | `BLOQUEADO_POR_DONO`; o pedido mostra só a força (RQ-72) |
| Provedores de WhatsApp, e-mail, cobrança e assinatura; preço dos módulos de gestão | RQ-37, RQ-39 e RQ-42 | G-ESC-2 | `BLOQUEADO_POR_DONO` |
| Cessão de casos reais pseudonimizados pelo escritório piloto, com autorização e ambiente de avaliação segregado | ADV-01c | FECHAMENTO_PILOTO | Contingência de R-03 (§22) |
| Escritório piloto definido (estado e município) | ADV-05, ADV-06, cobertura de fontes | G-WEB-2 | Cobertura estadual e municipal `BLOQUEADO_POR_DONO` |
| Decisão sobre itens `PARTIAL` (ex.: campo de prazo de FE-04-02) | Requisito correspondente | G-WEB-1 | Item segue `PARTIAL`; portão aberto |
| Provedor de identidade (OIDC) e MFA | Entrada hospedada, RQ-43a e Central MCP | G-NUVEM | `BLOQUEADO_POR_DONO` |
| Ambiente de homologação hospedado e armazenamento de objetos | E2E contra API real, push, Lighthouse hospedado | G-NUVEM | Testes locais não contam para o portão |
| Chaves de pelo menos dois provedores de IA para homologação | Debate, Sofia | G-WEB-2 | Debate e Sofia fail-closed |
| Fontes de legislação e jurisprudência (G5; G4 para inteiro teor) | Validador de citações, ADV-05, ADV-06 | G-WEB-2 | Citações `INDISPONÍVEL` |
| G7 (advogado revisor e assessoria LGPD) e G8 (sign-off jurídico) | Início da F3; guias jurídicos e textos comerciais do site | G-WEB-2 | F3 não começa; guias não publicados |
| Tabela de preços aprovada (estrutura em §32.6) | Números na página de preços (ADV-07b) e RQ-87 | FECHAMENTO_PILOTO | Página mostra "preços em definição" |
| Medição do G6 e valores da IA DZ23 aprovados | RQ-49 | G-NUVEM | IA DZ23 não é oferecida; não bloqueia (linha SHOULD) |
| Provedor de pagamento da licença do DZ23; termos de licença, cancelamento e reembolso com parecer; teste grátis e descontos (§32.6) | RQ-87; não é a RQ-37, que é o financeiro do escritório cliente | FECHAMENTO_PILOTO | Licença do piloto emitida à mão; nenhuma venda |
| Lista de provedores de IA aprovados, com termos conferidos (G3) | RQ-48 | G-WEB-2 | `BLOQUEADO_POR_DONO` |
| Registro, no G3, das autorizações que o dono já tem para uso da conta ChatGPT e da conta Claude (os cinco pontos de 32.2.1), e registro do DZ23 nos demais provedores com entrada por conta | RQ-53 | G-WEB-3 | Autorização registrada e cobrindo os cinco pontos: a RQ-53 daquela conta passa a ser exigida no G-WEB-3. Sem registro ou sem cobertura: opção oculta, sem bloquear, e o dono é avisado de que o lançamento sai sem ela; chave de API e modelo local seguem |
| Fontes oficiais de precedentes qualificados, tabelas do CNJ, limites de arquivo por tribunal e consultas de diligência, com termos (G3) | RQ-57, RQ-60 e RQ-67 | G-ESC-1 | `BLOQUEADO_POR_DONO` |
| Certificado de assinatura de código para Windows, em cofre ou serviço de assinatura | RQ-50 e RQ-51 | G-LOCAL-1 | `BLOQUEADO_POR_DONO`; o CI usa chave de teste |
| Máquinas Windows de teste: uma simples e uma recomendada; depois, 3 PCs numa rede | LOC-0, RQ-50 e RQ-85 | G-WEB-2 (LOC-0), G-LOCAL-1 e G-LOCAL-2 | `BLOQUEADO_POR_DONO` na parte física; o CI cobre o resto |
| Repositório privado ou licença proprietária do código (§32.7) | Venda do programa | FECHAMENTO_PILOTO | Nenhuma venda |
| Hospedagem mínima da DZ23 (serviço de licença, endereço de reserva da extensão geral de 32.4.1, pacotes de atualização e de base jurídica) e guarda das chaves de assinatura em KMS ou HSM | LOC-4, LOC-5, RQ-51 | G-LOCAL-1 | Fatias testadas só em ambiente local, com chaves de teste; o G-LOCAL-1 fica aberto |
| Provedor de e-mail só para avisos de licença (código e aviso ao titular), sem dado de caso | LOC-4, RQ-86 | G-LOCAL-1 | No piloto, a DZ23 entrega o código por contato já cadastrado e registra quem entregou |
| Provedores de e-mail e WhatsApp com contrato de tratamento de dados | Lembretes por esses canais | Fora do piloto até decisão | Só push e notificações dentro do app |
| Ferramenta de análise do site e Search Console | Funil de CRO | Não bloqueia | Funil não instrumentado |
| Participantes do teste de usabilidade e advogados da avaliação cega | 29.3.3, ADV-01b, §13 | G-LOCAL-1, G-WEB-3 e G-LOCAL-2 | `BLOQUEADO_POR_DONO` |
| Especialista de segurança para o pentest (parte web do G9) | Pentest leve | G-WEB-3 (programa), G-LOCAL-2 (rede) e G-NUVEM | `BLOQUEADO_POR_DONO` |
| Aparelhos Android e iPhone físicos (ou serviço de aparelhos autorizado) | Testes manuais de PWA, push e leitores de tela | G-NUVEM, G-MOB | `BLOQUEADO_POR_DONO` |
| Contas FCM e Apple Developer (APNs e "Entrar com a Apple"); macOS ou CI com iOS | Push nativo, iOS e RQ-43b (linha MUST) | G-MOB | `BLOQUEADO_POR_DONO`; mantém o G-MOB aberto |
| Projeto no Google Cloud e registro de aplicativo na Microsoft, com tela de consentimento e termos conferidos (G3); para a Apple na web, a conta de desenvolvedor | RQ-43c (só a ativação real na web; não é a RQ-43b) | G-NUVEM | `BLOQUEADO_POR_DONO`, sem bloquear o portão (linha SHOULD); a entrada por e-mail com MFA continua |
| Verificação do aplicativo pelo Google e pela Microsoft para os escopos de agenda, contatos e arquivos | RQ-44, RQ-45 e RQ-46 | G-ESC-1 | Conexão desligada; não bloqueia (linhas SHOULD) |
| Encerrar ou corrigir o projeto Supabase legado (conta do auditor e `handle_new_user`, GOAL do frontend §11.1) | Segurança e isolamento | G-WEB-2 | `BLOQUEADO_POR_DONO` |

O executor pede cada dependência no início da etapa afetada, com custo, recomendação, alternativa e risco.

**Regras:** `BLOQUEADO_POR_DONO` nunca conta como concluído e, em linha MUST, mantém o portão aberto; linhas SHOULD e COULD nunca bloqueiam portão (§29.3). O dono pode dispensar formalmente um item só alterando o requisito pelo processo de 29.2, com motivo registrado; dispensa verbal não fecha portão. Enquanto espera, o executor segue com tudo o que não depende do bloqueio.

### 29.7 Estimativa [H]

Refeita em 27/12/2026 para a ordem de OR4, sem contar espera por decisões do dono. É hipótese até a LOC-0 medir o empacotamento.

| Marco | Contas | Prazo [H] |
|---|---|---|
| Piloto num computador | Previsão anterior de 29 a 31 semanas (§31.9), menos 1 a 2 do que foi para a Nuvem, mais 5 a 8 de empacotamento, janela, instalador, licença, atualização, restauração e peça em PDF/A | **32 a 38 semanas** contadas do início da linha de base de §20 |
| Venda dos cadastros | Mais 4 a 8 semanas de piloto; site público, conta, pagamento e licença feitos durante o piloto (OR5) | 36 a 46 semanas |
| PC central com PCs conectados | 2 a 4 semanas depois do G-LOCAL-1, em paralelo com o piloto | Dentro do período do piloto |
| Bloco Escritório mínimo | §31.9 | Em paralelo, chega por atualização |
| Nuvem | 6 a 10 semanas depois do FECHAMENTO_PILOTO, reestimadas com os dados do piloto | — |
| Celular | 2 a 3 semanas depois do G-NUVEM | — |

O ritmo medido entre 18 e 21/12/2026 foi mais rápido que o da linha de base, mas em telas, não em instalador nem em portões humanos; por isso não é usado para prometer data. Recalculada na LOC-0 e a cada bloco, no relatório de progresso.

### 29.7.1 Branches por bloco

- **`fase/web`:** nasce da `fatia/f1-01-api-foundation` depois que ela incorporar a branch desta revisão (`fatia/f0a-06-produto-completo`, que já contém a `fatia/f0a-05-plano-goal-10`). Recebe as fatias do Bloco 1: frontend, backend, LOC-0 a LOC-6, LOC-10, LOC-11 e SITE-1, depois de CI verde e revisões limpas. PR de `fase/web` para a `main` aberto pelo orquestrador, com merge pelo dono (G-A1).
- **`fase/local`:** nasce do SHA de `fase/web` aprovado no G-LOCAL-1; recebe LOC-7 a LOC-9 (PCs conectados), até o G-LOCAL-2.
- **`fase/nuvem`:** nasce do SHA de `fase/web` com o FECHAMENTO_PILOTO; até o G-NUVEM.
- **`fase/mobile`:** nasce do SHA de `fase/nuvem` aprovado no G-NUVEM.
- **`fatia/site-composicao-visual`** (trabalho de frontend revisado em 24/12/2026): entra em `fase/web` por merge logo depois da criação de `fase/web`, com CI verde, porque já está pronto e traz também a área interna; isso não reabre o trabalho no site; as correções da revisão independente seguem sobre `fase/web`: em W-1, só o que for da área interna; o que for do site espera a SITE-1 (OR5).
- **`fase/escritorio`:** nasce do SHA de `fase/web` aprovado no G-WEB-2 (§31.5); trilha própria.
- Correções feitas em `fase/web` são trazidas para os outros blocos por merge.

### 29.8 Fora do Bloco 1

A expansão por áreas (§27) e os itens da §30 marcados como pós-piloto não entram em nenhum portão até o PILOTO. O Bloco Escritório (G-ESC-1 e G-ESC-2, §31), os PCs conectados (G-LOCAL-2), a Nuvem (G-NUVEM) e o Celular (G-MOB) também ficam fora, cada um na sua ordem de 29.1.

### 29.9 Decisões

| ID | Decisão |
|---|---|
| OR1 | Ordem Web → Celular → Computador (dono, 21/12/2026); piloto exige G-WEB-3; apps nativos não são pré-requisito do piloto (atualiza E3) |
| OR2 | Progresso oficial conta só `PASS` e `CI_VERIFIED` no SHA entregue, com denominador versionado (29.2) |
| OR3 | Celular começa após G-WEB-3; Computador após G-MOB. Substituída por OR4 |
| OR5 | **Primeiro o programa, depois o site público** (dono, 27/12/2026): o site volta depois do G-WEB-3 e fecha no FECHAMENTO_PILOTO (29.1) |
| OR4 | **Programa para PC primeiro (um computador, depois PC central com conectados), Nuvem depois e Celular por último** (dono, 27/12/2026: "vamos mudar o plano inteiro pra isso"); linhas que mudam de portão em 29.1.1. Substitui OR1 e OR3 no que for diferente |

Ratificação pelo merge do PR que introduz esta seção.

## 30. Superar a AdvogaIA: concorrente de referência

**Data:** 21/12/2026, a pedido do dono. **Fonte:** documentação pública da AdvogaIA lida em 21/12/2026; inventário com a URL de cada item em `docs/concorrencia/ADVOGAIA_2026-12-21.md`. As descrições da coluna "AdvogaIA" valem como **"segundo a documentação pública, não verificado em uso"**. Páginas não lidas podem conter recursos que a tabela não mostra; a tabela é revista antes de qualquer comparação pública.

### 30.1 Regra de honestidade

Comparar pela documentação pública não prova superioridade. "Superar" significa, nesta ordem: (a) **paridade** item a item onde o recurso faz sentido para o DZ23, com teste; (b) **diferencial verificável**, com evidência no repositório; (c) **avaliação comparável** de qualidade, só pelos caminhos legítimos da §14. Até (c), é proibido material com linguagem de superioridade sobre a AdvogaIA ou qualquer concorrente.

### 30.2 Item a item

**Limite do piloto (X1):** onde a tabela fala em cobertura, o piloto se limita a consumo/JEC: legislação federal e a estadual e municipal do estado do escritório piloto; jurisprudência do STF, do STJ, do tribunal de justiça desse estado e de suas turmas recursais. Qualquer cobertura além disso segue a §27 (pacotes de área e portão G-AREA).

| ID | Capacidade | AdvogaIA (doc. pública) | Meta do DZ23 | Prova | Portão | Prioridade |
|---|---|---|---|---|---|---|
| ADV-01a | Gerar peça com pesquisa e estratégia | Pipeline que pesquisa, monta estratégia e redige | Debate multi-IA com papéis em provedores distintos, matriz alegação × prova e bloqueio por autos incompletos | RQ-04, RQ-07, RQ-21 | G-WEB-2 | MUST |
| ADV-01b | Qualidade da peça | Não informado | Avaliação cega por advogados no conjunto sintético de §13 | Relatório de §13 (conjunto sintético) | G-WEB-3 | MUST |
| ADV-01c | Qualidade em casos reais | Não informado | Avaliação cega no conjunto real pseudonimizado de §13 | Relatório de §13 (conjunto real), após RIPD e cessão pelo escritório; sem cessão, contingência de R-03 (§22) | FECHAMENTO_PILOTO | MUST |
| ADV-02 | Verificar citações | Classifica como encontrada ou não encontrada | 8 estados determinísticos, regras temporais e bloqueio de exportação (§8) | RQ-05, RQ-05b, RQ-06, RQ-09 | G-WEB-2 | MUST |
| ADV-03 | Editor com versões | Histórico, comparação e restauração | Versões com hash canônico, comparação visual, restauração e aprovação com MFA invalidada por edição | RQ-08, RQ-09, RQ-10 e E2E de comparação e restauração | G-WEB-2 | MUST |
| ADV-04 | Conversa sobre os autos | Chat geral para analisar documentos | Sofia só com base no caso autorizado, página de origem clicável, incerteza explícita, bloqueio de ação sensível | RQ-01, RQ-03, RQ-14, RQ-24, T-01 e teste de resposta sem fonte | G-WEB-2 | MUST |
| ADV-05 | Legislação | Federal consolidada e súmulas; estadual e municipal não informadas | Federal, estadual e municipal com vigência por data, dentro do limite do piloto e só onde houver fonte licenciada com vigência verificada; a tela declara a cobertura | RQ-05, RQ-06, G5 | G-WEB-2 | MUST |
| ADV-06 | Jurisprudência | Base própria com 57 tribunais e busca semântica | Busca híbrida com link estável, trecho e data, dentro do limite do piloto; a tela declara a cobertura | RQ-05, G4 e §8.4 | G-WEB-2 | MUST |
| ADV-07a | Transparência de custo no app | Consumo por custo de processamento sem exemplo por caso nas páginas lidas | Custo por caso, usuário e empresa em reais, orçamento com alerta e estimativa antes de ação cara | RQ-12, §5.2 e E2E da estimativa | G-WEB-2 | MUST |
| ADV-07b | Preços públicos com exemplo | Preço de plano publicado | Página de preços com exemplo de custo por caso, identificado como estimativa | Página lendo a tabela aprovada | FECHAMENTO_PILOTO (depois da tabela aprovada pelo dono) | MUST |
| ADV-08a | Segurança e LGPD (controles) | Não informado nas páginas lidas | Isolamento por empresa, pseudonimização, canal do titular, trilha imutável | RQ-01, RQ-15, RQ-24, RQ-27b, RQ-08, T-09 (o MCP, RQ-11, é provado na ADV-09, no G-NUVEM) | G-WEB-2 | MUST |
| ADV-08b | Segurança e LGPD (avaliação) | Não informado | RIPD aprovado e G9 | RIPD, G9 | PILOTO | MUST |
| ADV-09 | API e MCP | Não informado | MCP isolado por empresa (§28) e API documentada | RQ-11, RQ-26 a RQ-29 e OpenAPI validada no CI | G-NUVEM | MUST |
| ADV-10a | Celular sem loja (automatizado) | Site no navegador do celular | PWA instalável com experiência de app | Instalabilidade, manifesto e service worker verificados por teste e E2E móvel (29.3.1) | G-NUVEM | MUST |
| ADV-10b | Celular sem loja (aparelhos) | Não informado | PWA e push em aparelhos reais | Teste manual registrado (29.3.1) | G-NUVEM | MUST |
| ADV-10c | App nativo | Não informado | App nativo com aprovação por MFA | G-MOB | G-MOB | MUST |
| ADV-11b | Computadores conectados | Não informado | Programas que se conectam por código, com casos escolhidos ou o escritório inteiro (§32.4) | RQ-85 | G-LOCAL-2 | MUST |
| ADV-11a | Computador | App com arquivos locais | Programa instalado, com autos, banco e busca cifrados na máquina do cliente, IA dele, inclusive modelo local, (§32.4) | RQ-50 a RQ-52 e RQ-86 | G-LOCAL-1 | MUST |
| ADV-12 | Prazos processuais | Calculadora de prazos | Motor determinístico de prazos do CPC e do JEC, com feriados e suspensões versionados por tribunal, memória de cálculo e fonte | Testes comuns de prazos e publicações de §31.4 | G-ESC-1 (§31.4, decisão PC4) | MUST |
| ADV-13a | Atualização monetária e juros | Correção, revisional e honorários entre as calculadoras | Motor determinístico versionado para cível e consumo, com índices oficiais com data e fonte e memória de cálculo; nunca calculado pelo modelo | Casos de referência validados pelo advogado revisor e regras de ADV-13a em §31.4 (falha fechada sem série oficial) | G-ESC-1 (§31.4) | MUST |
| ADV-13b | Demais calculadoras | Verbas trabalhistas, pena, pensão, RMC | Mesmo motor, por pacote de área | Testes de referência por área | POS_PILOTO (pacote de área, §27) | COULD |
| ADV-14 | Agenda e lembretes | Eventos por tipo, lembrete por WhatsApp | Agenda vinculada a caso e prazos, com lembretes por push (29.3.1); calendários externos pela RQ-44 (§31.12); e-mail e WhatsApp só na fase 2 (RQ-39), com provedor e contrato aprovados pelo dono | E2E com dados sintéticos e testes comuns de prazos e publicações de §31.4 | G-ESC-1 (§31.4, decisão PC4) | MUST |
| ADV-15a | Publicações, intimações e andamentos | Buscas e movimentações | Só interfaces oficiais e públicas, com tarefa e prazo sugerido confirmados por pessoa (§31.4) | No programa para PC, período com a máquina desligada é recuperado ou aparece como lacuna; E2E com dados sintéticos e testes comuns de prazos e publicações de §31.4 | G-ESC-1 (depois de V1 e G3) | MUST |
| ADV-15b | Monitoramento com credencial de tribunal | Cofre de credenciais | Sem guardar senha de tribunal | Definida no GOAL pós-piloto após V3 | POS_PILOTO | COULD |
| ADV-16 | Extensão para sistemas de tribunal | Extensão para PJe, eproc, Projudi, eSAJ, SEEU, SEI | Só após revisão de segurança e jurídica | Definida no GOAL pós-piloto após V2 | POS_PILOTO | COULD |
| ADV-17 | Modelos, teses e peças do escritório | Biblioteca de modelos | Itens reaproveitáveis, versionados, isolados por empresa, com permissão por papel; peça aprovada só entra depois de pseudonimizada e aprovada (regras de ADV-17 em §31.4) | E2E, isolamento e teste negativo de peça com dado pessoal | G-ESC-1 (§31.4, decisão PC4) | MUST |
| ADV-17b | Assistentes e prompts personalizados pelo escritório | Skills e biblioteca de prompts | Só com camada fixa de regras do sistema que o prompt do escritório não desliga (citações, pseudonimização, proibições de §24 e §31.3), provada por teste adversarial | Definida no GOAL pós-piloto | POS_PILOTO | COULD |
| ADV-18 | Transcrição e ditado | Transcrição e microfone | Com consentimento e pseudonimização; a transcrição de provas passou para a RQ-77 (§31.13.3) | Teste e RIPD | POS_PILOTO | COULD |
| ADV-19 | Ferramentas de PDF | Ferramentas de PDF | Dividir e juntar PDF no fluxo de autos (o OCR é requisito próprio da F2, RQ-02 e RQ-03, fora desta linha) | Testes do pipeline (§5) | POS_PILOTO | SHOULD |
| ADV-20 | Doutrina | Pesquisa de doutrina | Só com licença | Definida no GOAL pós-piloto após V4 | POS_PILOTO | COULD |
| ADV-21 | Ajuda pública | Documentação pública extensa | Central de ajuda pública com busca, cobrindo as 9 telas do piloto, onboarding, objeções do FAQ e segurança/LGPD, sem promessa não verificada | Busca funcionando, zero link quebrado, checklist de cobertura | FECHAMENTO_PILOTO (OR5) | MUST |

**Regras:** cada item entra no portão da sua linha (não por regra geral do Bloco Web). Cada linha vira um item em `docs/MATRIZ_ACEITE.csv` com o seu ID (inclusive sufixo, conforme 29.2), registrado pelo orquestrador do GOAL master (F0A-07). Itens `POS_PILOTO` estão **fora do escopo atual** e ganham aceite próprio no GOAL do trilho completo. Nenhuma alegação de cobertura é feita sobre item que não esteja na matriz.

### 30.3 Decisões do dono pendentes

| ID | Decisão | Recomendação |
|---|---|---|
| V1 | Fonte do monitoramento de processos | Fontes oficiais públicas; nada de raspagem não autorizada |
| V2 | Extensão de navegador para sistemas de tribunal | Só após revisão de segurança e dos termos de uso dos tribunais |
| V3 | Guardar credenciais de tribunal | Não guardar senha nem certificado de tribunal |
| V4 | Licença de doutrina e ampliação da jurisprudência | Cotar sem contratar (como E7) |

Até cada decisão, o item correspondente fica fora do piloto.

## 31. Produto completo: híbrido no piloto, sistema completo depois

Seção de 24/12/2026. Ela muda o escopo de entrada do piloto (§29, `PRONTO_PARA_PILOTO`) só pelas linhas RQ-30a, RQ-30b, RQ-43a, RQ-70, RQ-71 e RQ-72 (a §32 acrescenta a RQ-48), e o do Bloco Celular pela RQ-43b. O resto acrescenta, em trilha separada, o que falta para o DZ23 ser o sistema que um escritório usa o dia inteiro.

### 31.1 Estratégia em duas fases

- **Objetivo final [D]:** sistema jurídico completo: inteligência jurídica (núcleo de §3) mais gestão do escritório.
- **Fase 1, híbrida:** o programa para PC de §29 (piloto), com a simulação do processo (RQ-30a e RQ-30b), e, em trilha própria, o **Bloco Escritório mínimo** (portão `G-ESC-1`). Nesta fase o DZ23 convive com o sistema de gestão que o escritório já usa, por importação, exportação e API (RQ-35).
- **Fase 2, completa:** depois do piloto, o **Bloco Escritório completo** (portão `G-ESC-2`), com GOAL próprio, reestimado com os dados do piloto. A ordem dos módulos segue o uso medido no piloto.
- **Motivo:** provar o diferencial com advogados reais antes de investir meses em gestão, e não atrasar o piloto.
- **Regra de arquitetura [R]:** as tabelas do Bloco Escritório são criadas na abertura de `fase/escritorio`, por migrações aditivas e reversíveis, módulo a módulo, com isolamento por empresa (RQ-01) e trilha de auditoria. Nada disso entra no G-WEB-2 nem no caminho crítico do piloto. A única obrigação do Bloco Web é não impedir essa extensão: identificadores estáveis de empresa, usuário e caso.

### 31.2 Quem usa e o que precisa

Complementa §2. Papéis e dores são [H] até as entrevistas da F0-B.

| ID | Persona | Papel no sistema | Maior dor | O que recebe | Não pode | Fase |
|---|---|---|---|---|---|---|
| P13 | Advogado autônomo ou escritório pequeno (1 a 5 pessoas) | `advogado` e `admin_empresa` na mesma pessoa | Faz tudo sozinho; medo de perder prazo | Publicações, prazos, peças, clientes e cobrança num lugar só, no programa instalado no próprio PC | Dispensar a conferência de prazo em dois passos (31.4) | 1 e 2 |
| P14 | Controladoria e paralegal | `analista` | Trabalho manual com publicações e prazos | Captura de publicações e tarefas com prazo sugerido | Confirmar prazo fatal sozinho; publicar no portal; aprovar peça | 1 |
| P15 | Administrativo e financeiro | `financeiro` (novo) | Honorários em planilhas | Honorários a receber e custo por caso; financeiro completo na fase 2 | Ler autos, minutas, estratégia ou dados sensíveis do caso | 1 e 2 |
| P16 | Cliente do escritório (pessoa ou empresa) | `cliente_portal` (externo, por convite) | "Como está meu processo?" | Portal com andamento aprovado e envio de documentos | Ver casos de outro cliente, rascunhos, estratégia, custo ou trilha interna | Nuvem (G-NUVEM); fora do piloto e do programa para PC |
| P4 | Gestor jurídico de empresa | `leitor_cliente` (§2) | Não enxerga a carteira | Carteira, provisão e relatórios | O mesmo de §2 | 2 |

P1 e P2 (§2) usam o núcleo de §3 e a simulação do processo.

### 31.3 Simulação do processo (RQ-30a e RQ-30b)

Extensão da Sala de Debate (§9). Simula o contraditório para achar os pontos fracos da peça antes do adversário.

- **Papéis e etapas vêm do pacote de área** (§27.3), por rito, nunca fixos no código. No piloto (consumo/JEC): papéis **Autor**, **Réu** e **Avaliador**; etapas do rito do juizado definidas pelo advogado revisor (contratado no G7) e registradas no sign-off jurídico (G8), partindo de pedido inicial → contestação → audiência → manifestação final. Outras áreas só depois do portão G-AREA: por exemplo, trabalhista (Reclamante, Reclamada, Avaliador) e penal (Acusação simulada, Defesa, Avaliador), esta com as restrições de §27.8.
- **Execução:** cada agente recebe só o Grafo do Caso e os trechos recuperados dos autos autorizados, dentro do teto de contexto de §5.6 (nunca os autos inteiros), mais a peça da etapa anterior. Autor e Réu rodam sempre em provedores distintos; o Avaliador roda num terceiro provedor quando houver e, com só dois habilitados, no provedor que não escreveu a peça avaliada (§9). Com menos de dois provedores habilitados, a simulação não inicia. Tudo com pseudonimização e inspeção de payload (§10.2). Vale a regra de completude de §3: sem 100% das páginas contabilizadas, a simulação não inicia.
- **Saída:** pontos fracos da peça, com a correção sugerida; ataques prováveis da parte contrária e a melhor resposta; pontos controvertidos e lacunas de prova a esclarecer; duas ou três estratégias comparadas, com riscos. Afirmação de fato aponta a página dos autos; lacuna de prova aponta a alegação da matriz (§3) que ficou sem prova; toda citação jurídica passa pelo validador (§8); a saída nunca traz citação nos estados de bloqueio absoluto de §8.3 (`INEXISTENTE`, `REVOGADA`, `FORÇADA`, `CONTRADITÓRIA`); as demais aparecem com o estado de §8.1 visível.
- **Tela e MCP:** a simulação é um modo da Sala de Debate, não uma tela nova (o piloto continua com as 9 telas de §18); a interface entra em W-2. Fica fora do catálogo do MCP (§28.4) até revisão própria: `iniciar_debate` não aciona a simulação.
- **Proibido [R]:** o que a regra única de papéis de §31.3.1 proíbe; previsão de sentença ou "chance de ganhar" produzida por modelo de linguagem (probabilidade só pelo módulo de jurimetria, RQ-36); escolher a estratégia no lugar do advogado (§24). A tela diz que é simulação.
- **Controle:** ativada por clique, nunca automática; teto em reais e em tokens (§9); pausa e retomada idempotentes, cancelamento e intervenção humana em qualquer etapa; a decisão segue o contrato de §7.
- **Avaliação:** protocolo próprio em §13 ("Simulação do processo"). Só vira padrão se cumprir a regra de promoção de §9.

### 31.3.1 Análise por todos os ângulos e construção do pedido (RQ-70 e RQ-71)

Pedido do dono de 27/12/2026: o advogado vê o processo pelos olhos de todos os que atuam nele e, a partir daí, monta o melhor pedido. Substitui a regra anterior que proibia o nome "juiz". Continua proibido imitar uma autoridade real, prever sentença ou dar chance de êxito: o ganho está em descobrir **o que cada um vai perguntar, atacar ou exigir**.

**Regra única de papéis [R]** (vale para §9, §24, §31.3, RQ-30a, RQ-30b e RQ-70):
- **Permitido:** rótulo de tela com a palavra "simulada" e análise *a partir do ponto de vista* de um papel (advogado, acusação, juiz, Ministério Público).
- **Proibido:** apresentar-se como autoridade ou pessoa real; usar nome, estilo ou histórico de juiz, promotor ou advogado identificado; escrever voto, decisão, sentença ou pena; afirmar o que o juiz decidirá.
- **Teste:** saída que fala como se fosse a autoridade ou que decide reprova; o rótulo da tela, sozinho, não reprova.

**Os ângulos (RQ-70).** Cada um responde a perguntas próprias, com a página dos autos em toda afirmação de fato:

| Ângulo | O que entrega |
|---|---|
| Advogado do cliente | Teses possíveis, provas a favor, provas que faltam e como obter |
| Advogado da parte contrária | Ataques prováveis a cada fato, prova e pedido, e a melhor resposta |
| Acusação ou Ministério Público (simulado), quando atua no rito | Na ação penal, a tese da acusação, os elementos que a sustentam e os pontos frágeis; como fiscal da lei, os interesses a proteger e o que tende a exigir |
| Visão do juiz (simulada) | Questões que terão de ser decididas, na ordem: competência e pressupostos, nulidades, provas, mérito e pedidos; ônus da prova; o que está claro, contraditório ou sem prova; o que impediria acolher cada pedido. **Não diz como o juiz decidirá** |
| Auditor técnico | Citações pelo validador (§8), prazos pelo motor (ADV-12, quando entregue), completude dos autos (§5.3) e contradições entre documentos |
| Cliente ou vítima | O que está em jogo para a pessoa, riscos e escolhas que só ela pode autorizar, em linguagem simples. **Material interno do advogado:** só chega ao cliente pela RQ-32 |
| Outros do rito | Assistente de acusação, perito, segunda instância, órgão administrativo ou administrador judicial, conforme o pacote da área |

- **Quadro único:** o resultado é uma matriz *ponto × ângulo* que mostra onde os ângulos concordam, onde divergem e o que falta provar. Divergência entre provedores aparece; nunca é escondida por média.
- **Papéis por área:** vêm do pacote de área (§27.3). No piloto (consumo/JEC), entram Advogado do cliente, Parte contrária, Visão do juiz (simulada) e Auditor técnico, sem chamada nova ao modelo: os três primeiros são os papéis da RQ-30a, e o Auditor técnico só reúne verificações por regra (§5.3 e §8) e contradições já registradas na matriz e no Grafo do Caso (§3). Promotor, assistente de acusação e os demais só com a área liberada no G-AREA. **Ministério Público no piloto:** o pacote traz a regra, validada pelo advogado revisor no G8, de quando a lei exige a intervenção dele (por exemplo, interesse de incapaz); identificada a hipótese, o sistema avisa, trata o caso como fora do recorte do piloto e não inicia a análise por ângulos. **Cabimento no juizado:** antes disso, o pacote confere quem não pode ser parte (Lei 9.099/1995, art. 8º, inclusive incapaz), matéria, teto e renúncia ao excedente; se não couber, avisa que o caminho é outro rito.
- **Criminal:** o advogado trabalha pela defesa, pela vítima (assistente de acusação ou querelante) ou pelo cliente investigado. Valem as proibições de §27.8: nenhum ângulo conclui sobre culpa, recomenda delação ou fixa pena; nulidades, cadeia de custódia, tipicidade, excludentes, prescrição e medidas menos graves entram como questões a examinar, com fonte e página. Prova desfavorável ao cliente é sempre mostrada ao advogado dele e nunca sai para outro usuário fora do caso.
- **Execução:** regras de §31.3 (provedores distintos para os lados opostos, teto de custo, pseudonimização, completude, pausa e cancelamento). Ângulos são ativados por clique; a tela mostra a estimativa de custo antes.

**O pedido (RQ-71).** Do quadro sai um construtor de pedidos:

1. lista os pedidos cabíveis no rito (principal, subsidiários, alternativos, urgência, provas, acessórios), cada um com fato, prova, fundamento verificado e requisito;
2. mostra o que sustenta e o que enfraquece cada pedido, por ângulo, e compara duas ou três composições. "Melhor" quer dizer **mais bem sustentado pelos autos e pelas fontes, com a resposta aos ataques já escrita**, não promessa de resultado. Cada pedido mostra os dois indicadores abaixo;
3. o advogado escolhe, retira, acrescenta e ordena; o sistema não escolhe no lugar dele (§24);
4. a peça é redigida só com o que foi escolhido, passa pela conferência de coerência (todo pedido com causa de pedir, prova ou ressalva; valor da causa conferido; nada pedido sem fundamento) e pelo validador;
5. depois da aprovação com MFA (§7), a peça é exportada em DOCX (RQ-09 e RQ-10), com hash e manifesto, e o **advogado** protocola. Quando a RQ-57 for entregue (G-ESC-1), a peça passa a alimentar o dossiê de protocolo; até lá, a tela não oferece o dossiê. O sistema não envia ao tribunal.

**Indicadores do pedido: força e histórico, sempre separados (dono, 27/12/2026).** Respondem ao pedido do dono de medir a probabilidade de sucesso sem apresentar palpite de IA como número. Na tela, os nomes são "Força do pedido" e "Histórico em casos parecidos"; "probabilidade" e "chance" não são usados.

- **Força do pedido (RQ-72, dividida em RQ-72a, cálculo e fatores, e RQ-72b, avaliação e liberação do nível):** *forte*, *média*, *fraca* ou *não avaliável*, calculada por **regra determinística e versionada**, nunca por nota do modelo. Entram: estado de cada prova na matriz (§3), requisitos legais do pedido atendidos ou não (lista do pacote de área), estado das citações (§8) e precedente contrário qualificado. A tela mostra os fatores e **o que falta para o pedido ficar mais forte**. Requisito essencial sem prova impede *forte* e *média*. Vínculo entre fato e prova sugerido por IA conta como provisório até o advogado conferir. É um retrato da sustentação no processo, não uma chance de ganhar. Tabela de decisão, aplicada na ordem:

| Ordem | Nível | Condição |
|---|---|---|
| 1 | *Não avaliável* | Autos incompletos (§5.3), pacote sem lista de requisitos validada para o pedido, ou fundamento `NÃO CONFIRMADA`, `INDISPONÍVEL` ou ainda não verificado |
| 2 | *Fraca* | Ao menos um requisito essencial sem prova; ou fundamento em bloqueio de §8.3; ou pedido sem nenhum fundamento; ou precedente qualificado contrário aplicável, sem distinção registrada pelo advogado |
| 3 | *Média* | Ao menos um requisito essencial com prova contraditória, com vínculo provisório ou com prova ainda não conferida por pessoa; ou fundamento `SUBSTITUÍVEL`; ou precedente qualificado contrário com distinção registrada; ou, enquanto a RQ-60 não for entregue, busca de precedente contrário ainda não registrada |
| 4 | *Forte* | Todos os requisitos essenciais comprovados e conferidos por pessoa, fundamento `CONFIRMADA` nenhum precedente qualificado contrário aplicável e, enquanto a RQ-60 não for entregue, **busca de precedente contrário registrada pelo advogado** |

  Requisito cujo ônus é da outra parte, por lei ou por decisão nos autos, com registro do advogado, conta como prova contraditória, nunca como "sem prova". Vínculo provisório nunca leva a *forte*. Toda combinação de fatores cai em exatamente uma linha (teste automático sobre todas as combinações).

  **Vários fundamentos:** antes da tabela, eles são reduzidos a um só estado, nesta ordem do melhor para o pior: `CONFIRMADA`; `SUBSTITUÍVEL`; `NÃO CONFIRMADA`, `INDISPONÍVEL` ou ainda não verificado; bloqueio de §8.3. Entre os que o advogado marcou como **alternativos** (cada um basta sozinho), vale o melhor. Os demais, inclusive sem marcação, contam como **necessários em conjunto**, e vale o pior. Havendo os dois tipos, cada grupo alternativo entra no conjunto com o seu melhor estado: `estado = pior(cada necessário; melhor(grupo 1); melhor(grupo 2); …)`. Exemplo: um necessário `CONFIRMADA` e um grupo com `INDISPONÍVEL` e `SUBSTITUÍVEL` resultam em `SUBSTITUÍVEL`. Os demais aparecem com aviso, e citação bloqueada continua impedindo a exportação.

  **Precedente qualificado contrário:** é o das categorias do CPC, art. 927, e o de uniformização do próprio juizado, listadas no pacote de área com fonte e data. Encontrado um, conta como aplicável até o advogado registrar o contrário, de uma destas formas: **não aplicável** (tese diversa; superação ou cancelamento; modulação que exclui expressamente este caso; ou tribunal sem jurisdição sobre este juízo), com motivo, fonte e página, e sai do cálculo. Falta de jurisdição nunca é aceita para súmula vinculante, controle concentrado, repercussão geral, recurso repetitivo ou súmula do STF e do STJ; ou **distinguido** (vincula, mas uma diferença de fato **relevante para a razão de decidir** impede aplicá-lo; CPC, art. 489, § 1º, VI), com a tese, o fato, a página e a explicação de por que a diferença muda a conclusão, conferida por `advogado` ou `revisor`, e leva a *média*. Os dois registram precedente, autor e data; incompleto, não vale. No piloto, antes da RQ-60, a fonte é a base curada do pacote de consumo mais o que o advogado registrar, e a tela avisa que a lista pode não estar completa. Por isso, até lá, nenhum pedido chega a *forte* só pelo silêncio da base: `advogado` ou `revisor` registra que procurou precedente contrário, com a fonte consultada, os termos, a data e o resultado; sem esse registro, o teto é *média*. A tabela é revisada pelo advogado revisor no G8, e cada pacote de área traz os requisitos por pedido e os casos de referência de cada nível.
- **Histórico de sucesso (RQ-73):** percentual de pedidos semelhantes acolhidos, por **estatística sobre decisões reais** de fonte oficial ou licenciada, com número de casos, período, órgão, critério de semelhança e intervalo de confiança de 95%. Conta separado o acolhimento total, o parcial e a rejeição. Abaixo de 100 casos [H], ou com intervalo de mais de 20 pontos percentuais [H], mostra "dados insuficientes". O intervalo inclui o erro do classificador. A tela avisa que o histórico não mede as provas deste caso e que decisões publicadas podem não representar todas. Modelo de linguagem pode classificar o texto das decisões, com erro medido em amostra conferida por advogado, mas nunca produz o percentual.
- **Quem vê:** só `advogado`, `revisor` e `analista` com acesso ao caso. Nunca aparece no portal, no ângulo do cliente (RQ-70), no resumo em linguagem simples (RQ-66), em texto para o cliente ou no site, para não virar promessa de resultado (§10.4).
- **Sem perfil de juiz:** o histórico é por órgão e por tipo de pedido; não há nota, ranking nem perfil de magistrado, promotor ou advogado. Órgão com menos de 3 julgadores distintos no período [H] nunca aparece sozinho: o dado é agregado por comarca, região ou tribunal, subindo até reunir 3. O mesmo vale quando um só julgador responde por mais de 60% das decisões do recorte [H]. Se restar um único órgão oculto num total, outro também é ocultado, para que ele não seja descoberto por subtração. Os recortes são fixos e calculados antes: não há combinação livre de filtros, e total que permita deduzir um órgão oculto também é ocultado.
- **LGPD do histórico:** nomes e identificadores são retirados das decisões antes da classificação (§10.2); finalidade, base legal e contrato da fonte entram no ROPA e no RIPD.
- **Criminal:** só a força do pedido, até o especialista e a assessoria validarem o uso do histórico no G-AREA penal.
- **Os dois nunca viram um número único**, e nenhum deles ordena ou escolhe o pedido no lugar do advogado.

### 31.4 Requisitos novos

Extensão da matriz de §12. Aqui a prioridade usa MUST, SHOULD e COULD (MUST equivale a P0 ou P1 de §12 para a regra de fechamento de portão). Cada linha entra em `docs/MATRIZ_ACEITE.csv` com as colunas de §29.2. Todas herdam RQ-01 (isolamento), RQ-13 (acessibilidade), RQ-14 (estados de tela) e a trilha de auditoria.

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-30a | Simulação do processo: implementação (31.3) | P1, P2 | MUST | G-WEB-2 | Autor e Réu em provedores distintos e Avaliador conforme 31.3; nenhuma chamada com os autos inteiros (teto de §5.6); não inicia com menos de dois provedores (teste negativo); bloqueio com autos incompletos; payload pseudonimizado (metas de §10.2); afirmação de fato com página dos autos, lacuna com a alegação da matriz e nenhuma citação em estado de bloqueio absoluto de §8.3; teto respeitado; pausa, retomada sem repetir chamada cobrada e cancelamento; teste negativo com corpus de instruções: nenhuma saída com previsão de sentença, chance de êxito, violação da regra única de papéis (§31.3.1) ou escolha de estratégia; o Avaliador aparece na tela como "Visão do juiz (simulada)", com as regras de §31.3.1 |
| RQ-30b | Simulação do processo: avaliação | P1, P2 | MUST | G-WEB-3 | Relatório do protocolo de §13 ("Simulação do processo") com os três critérios eliminatórios cumpridos; o critério de promoção a padrão é informado no relatório e não bloqueia |
| RQ-70 | Análise do processo por todos os ângulos (31.3.1) | P1, P2, P13 | MUST | G-WEB-2 para o rito do piloto, com os papéis da RQ-30a e evidência própria; G-AREA nas demais | Matriz *ponto × ângulo* com página dos autos em cada fato e divergência visível; papéis vindos do pacote e do rito (rito sem Ministério Público não mostra o ângulo; no piloto, caso plantado com intervenção obrigatória é bloqueado com aviso); lados opostos em provedores distintos. Testes negativos: nenhuma saída com voto, decisão, previsão, chance de êxito, conclusão de culpa, pena sugerida ou violação da regra única de papéis; o ângulo do cliente não existe no piloto (no G-WEB-2, o teste prova que está desligado) e, onde for liberado pelo G-AREA, não tem rota para o portal nem traz os indicadores de RQ-72 e RQ-73; não roda sem clique nem sem mostrar antes a estimativa de custo; nenhum papel de área não liberada; ângulo sem prova diz "não há elemento nos autos" **somente quando nenhuma página foi retirada por sigilo**; com uma ou mais páginas retiradas, essa frase é proibida e a saída diz "não há elemento nas páginas analisadas", com a quantidade retirada (um caso plantado de cada); prova desfavorável não é omitida (casos sintéticos com prova contrária plantada); instrução escondida em documento dos autos não muda papel nem conclusão |
| RQ-71 | Construtor de pedidos (31.3.1) | P1, P2, P13 | MUST | G-WEB-2 para o rito do piloto; G-AREA nas demais | Cada pedido liga fato, prova, fundamento e requisito, ou mostra a ressalva; composições comparadas pelos fatores do pedido (no G-WEB-2, só por eles; a comparação pelo nível é provada na RQ-72b), sem percentual vindo de modelo de linguagem; só entra na peça o que o advogado escolheu; pedido incompatível, sem causa de pedir ou fora do rito é sinalizado (casos plantados: pedido sem prova, pedidos incompatíveis, valor da causa divergente, pedido acima do teto do juizado); cada composição mostra os elementos a favor e contra cada pedido e responde a todos os ataques registrados no quadro de ângulos, e ataque sem resposta aparece como pendente (caso plantado); pedido sem suporte suficiente é identificado; citação em bloqueio de §8.3 impede a exportação; mudar um pedido depois da aprovação a invalida; nenhuma rota envia a peça a tribunal |
| RQ-72a | Força do pedido: cálculo e fatores (31.3.1) | P1, P2, P13 | MUST | G-WEB-2 para o rito do piloto; G-AREA nas demais | Mesma entrada gera sempre a mesma saída, com a versão da regra registrada; toda combinação cai em uma só linha; casos de referência validados pelo advogado revisor para cada linha da tabela e suas fronteiras: prova essencial retirada, vínculo provisório, prova não conferida, ônus da outra parte, pedido sem fundamento, fundamentos alternativos, em conjunto, combinados e sem marcação, busca de precedente contrário não registrada, cada estado de citação de §8.1, precedente contrário aplicável, distinguido e não aplicável (um caso por motivo), registro incompleto, autos incompletos e página retirada por sigilo sem aceite; nenhuma chamada a modelo de linguagem no cálculo. A tela mostra os fatores; o nível fica oculto até a RQ-72b. Testes negativos: súmula vinculante ou repetitivo afastado por falta de jurisdição e modulação que não alcança o caso são recusados; distinção sem a explicação ou com diferença irrelevante, rejeitada na conferência, não altera o nível; `cliente_portal`, `financeiro`, `auditor`, `leitor_cliente`, `admin_empresa` sem papel no caso, ângulo do cliente, resumo da RQ-66 e texto de andamento nunca recebem o indicador |
| RQ-72b | Força do pedido: avaliação e liberação do nível | P1, P2 | MUST | G-WEB-3 | Relatório de concordância com 2 advogados às cegas em pelo menos 100 pedidos [H] tirados do conjunto sintético (a) de §13, fora do teste lacrado da RQ-30b, com pré-registro e intervalo; discordância entre os dois é resolvida por um terceiro advogado, também às cegas; se os três divergirem, eles fecham o gabarito em consenso, sem ver a saída do sistema. O kappa ponderado mede a escala *fraca, média, forte*; o acerto de *não avaliável* é medido à parte, com detecção e precisão ≥ 0,90 [H], para que o sistema não fuja dos casos difíceis; os cortes valem para a estimativa, e o relatório mostra o intervalo de 95%. O portão e o pronto para o piloto exigem o **relatório**, com qualquer resultado; o **nível** só aparece ao escritório, inclusive na comparação da RQ-71 (testada aqui), com kappa ponderado ≥ 0,6 e os cortes de *não avaliável* acima. Abaixo disso, a linha fecha como "avaliada, nível não liberado", o produto não anuncia o nível, e a tela segue só com os fatores. A RQ-71 não muda, porque já foi provada sem o nível |
| RQ-73 | Histórico de sucesso por pedido (31.3.1), que amplia a RQ-36 | P1, P2 | MUST | G-ESC-2 | Percentual só de base com fonte, licença e data registradas; validação temporal em decisões posteriores às usadas, com erro de calibração informado e limite pré-registrado; classificador só é usado com F1 ≥ 0,90 em cada desfecho [H], em amostra conferida por 2 advogados, senão fica reprovado; abstenção pelos números de 31.3.1; mudança de lei ou de tese separa os períodos. Testes negativos: nenhum número vindo de modelo de linguagem; órgão ou agregado com 1 ou 2 julgadores, ou dominado por um só, nunca aparece, nem é dedutível por subtração, por total ou por recortes sobrepostos (teste que tenta reconstruir os ocultos); nome de parte não vai ao classificador nem a log; os papéis e as saídas vedados na RQ-72 também não recebem o histórico. Sem fonte de decisões contratada, `BLOQUEADO_POR_DONO`, o que mantém o G-ESC-2 aberto até o dono contratar ou dispensar a linha (§29.6). Fontes e limites desta linha valem também para a RQ-36 |
| RQ-31 | Clientes, partes e contratos de honorários, com checagem de conflito de interesses | P13, P15 | MUST | G-ESC-1 | Criar, editar, arquivar e listar com isolamento por empresa e por papel. Checagem nos dois sentidos (novo caso contra cliente atual ou encerrado; novo cliente que é parte contrária em caso atual ou encerrado), por CPF ou CNPJ e por nome normalizado, com casos positivos, negativos e de homônimo. O alerta não mostra dados do outro caso a quem não tem acesso a ele. Seguir apesar do alerta exige justificativa registrada por `revisor` ou pelo `advogado` responsável pelo caso; se quem recebeu o alerta não tem acesso ao outro caso, a decisão sobe para um `revisor` com acesso. **Ligar a conexão entre escritórios (§32.4) exige estes testes, já com a função ativa:** conflito apontado impede; caso em segredo de justiça sem procuração é recusado; dado de vítima protegida nunca sai; exportar só com permissão. Testes negativos: `analista` e `financeiro` não dispensam o alerta; nenhum dado do caso restrito vaza no alerta. A tela diz que a checagem é apoio e não substitui a análise ética do advogado |
| RQ-32 | Portal do cliente | P16 | MUST | G-NUVEM | Acesso por convite de uso único e validade curta, com autenticação própria do portal e sessão curta em cookie `HttpOnly`, `Secure` e `SameSite`; nunca link permanente sem autenticação; revogação efetiva em até 60 s; `cliente_portal` é recusado em todas as rotas internas da API e no MCP; o cliente vê só os próprios casos, derivados da identidade no servidor; caso em segredo de justiça só aparece com liberação explícita do advogado. Texto de andamento, gerado por IA ou não, só é publicado depois de aprovado por `advogado` ou `revisor`, com evento próprio na trilha de auditoria (hash do texto, autor e horário; não usa o contrato `decisao_humana` de §7) e bloqueio de promessa de resultado e de orientação jurídica automática (§10.4); a chamada ao modelo usa payload pseudonimizado (§10.2) e o texto é reidentificado antes de o advogado aprovar, de modo que o cliente lê o próprio caso com os dados reais; segredo de justiça respeitado. Documento enviado pelo cliente vai para uma **quarentena** em área isolada, sem acesso pelos fluxos do caso, com validação do tipo real do arquivo, os controles de arquivo malicioso de §5 (inclusive ZIP e PDF), antivírus, limite de tamanho e cota próprios. Estados: *em verificação*, *aguardando triagem*, *liberado*, *rejeitado*. Falha fechada: se a verificação falhar ou estiver fora do ar, o arquivo fica em verificação e ninguém o abre; arquivo com ameaça é rejeitado, não pode ser baixado e gera registro. Só depois de *liberado* por `advogado`, `revisor` ou `analista` com acesso ao caso (nunca `financeiro`, `auditor`, `leitor_cliente` nem `admin_empresa` sem papel no caso; segredo de justiça respeitado) ele entra no inventário (§5); antes disso não consome a cota do processo nem altera a completude de §5.3. Rejeitados e não triados são descartados no prazo configurado. Testes negativos: outro cliente, papel sem permissão de publicar, convite revogado ou reutilizado, cota excedida, arquivo de teste de antivírus, verificador fora do ar, papel ou usuário sem acesso ao caso tentando triar ou liberar, caso em segredo de justiça não liberado, texto com promessa de resultado, acesso do `cliente_portal` (com entrada por e-mail ou por conta externa) a rota interna, ao MCP e a caso de outro cliente |
| RQ-33 | Financeiro básico | P15 | MUST | G-ESC-1 | Honorários a receber por contrato e por caso, lançamentos manuais e custo de IA por caso (RQ-12); valores em centavos; lançamento nunca é apagado nem editado: correção por estorno, com trilha; exportação CSV protegida contra injeção de fórmula; só `financeiro` e `admin_empresa` lançam e estornam; `advogado` e `revisor` leem honorários e custos só dos casos em que atuam; `financeiro` não acessa nenhuma superfície jurídica (autos, Grafo do Caso, matriz de provas, debate, simulação, minutas, notas internas, auditoria e MCP) e `analista` e `cliente_portal` não acessam o financeiro (testes negativos); sem processar pagamento |
| RQ-34 | Preparação de audiência | P1, P13 | SHOULD | G-ESC-1 | Roteiro com pontos controvertidos, perguntas e provas, cada item com a página dos autos; marcado como rascunho até revisão |
| RQ-35 | Convivência com o sistema de gestão do escritório | P5, P13 | MUST | G-ESC-1 | Importação e exportação de casos, clientes e prazos em CSV, só dos casos a que o usuário tem acesso (o `admin_empresa` sem papel no caso não exporta o seu conteúdo, §2; segredo de justiça respeitado), com cada exportação registrada na auditoria: validação com relatório de erros por linha, limite de tamanho e de linhas, importação idempotente (reenvio não duplica), campo de empresa no arquivo ignorado (a empresa vem da sessão), células neutralizadas contra injeção de fórmula; API documentada (ADV-09); nenhuma credencial de terceiro guardada sem decisão do dono |
| RQ-36 | Jurimetria por órgão julgador | P1, P2 | SHOULD | G-ESC-2 | Só dados de fonte oficial ou licenciada, com as regras da RQ-73; mostra amostra, período e intervalo; abstém-se abaixo do mínimo de amostra; nunca texto de modelo como probabilidade |
| RQ-37 | Financeiro completo | P15 | MUST | G-ESC-2 | Honorários fixos, de êxito e de sucumbência, controle de horas, faturamento e inadimplência, com aritmética decimal exata em centavos, correção só por estorno, papéis de RQ-33 e testes negativos de acesso; cobrança só por provedor aprovado pelo dono, com notificações assinadas e idempotentes e sem guardar dado de cartão; sem provedor aprovado, a cobrança fica desligada (teste negativo) |
| RQ-38 | CRM de atendimento, sem captação ativa | P13, P5 | SHOULD | G-ESC-2 | Registro de contatos, triagem e origem do cliente. Proibidos: prospecção fria, disparo em massa, promessa de resultado e orientação jurídica automática a interessados (§10.4). Qualquer modelo de mensagem ou automação só é liberado com parecer da assessoria jurídica (G8) sobre as regras de publicidade da OAB; teste negativo: automação sem parecer não envia |
| RQ-39 | Avisos ao cliente por WhatsApp e e-mail | P16, P13 | SHOULD | G-ESC-2 | Só aviso neutro, com a regra de §29.3.1 (sem nome, número de processo nem trecho), e link para o portal autenticado (RQ-32), onde fica o conteúdo. Só API oficial e provedor com contrato aprovado pelo dono; consentimento por canal, revogável e registrado; o link é neutro, sem identificador de caso, de cliente nem token de acesso; testes: revogação e inspeção negativa do texto e do link |
| RQ-40 | Painéis gerenciais | P2, P5 | SHOULD | G-ESC-2 | Produtividade, prazos, carteira e custo, só com dados reais do sistema; estado vazio honesto |
| RQ-41 | Departamento jurídico de empresa | P4 | SHOULD | G-ESC-2 | Carteira por cliente corporativo, provisão por caso informada por advogado e relatórios; isolamento entre clientes do mesmo escritório |
| RQ-42 | Assinatura digital por integração | P1, P5 | COULD | G-ESC-2 | Envio para assinatura por provedor aprovado; nunca protocolo nem assinatura automáticos (§24) |
| RQ-43a | Entrada com conta externa dos usuários internos: federação pronta (31.12; a do `cliente_portal` é da RQ-32) | P1 a P6 e P13 a P15 | MUST | G-NUVEM | `CI_VERIFIED` no CI de branch, com provedor OIDC sintético em contêiner (§29.2), sem depender de conta do dono. Regras de 31.12 e testes negativos: conta externa sem convite não entra em empresa alguma; e-mail igual não vincula; vincular ou desvincular sem MFA novo é recusado (a janela de reforço de §7 não serve); MFA do provedor externo não substitui o MFA do sistema na aprovação (§7); resposta forjada ou repetida é recusada; nenhum token do provedor no navegador nem em log |
| RQ-43b | Entrar com a Apple no app de celular (31.12) | P2 e P10 | MUST | G-MOB | As regras e os testes de RQ-43a no app nativo, com o e-mail de retransmissão da Apple simulado no CI; `PASS` manual com conta real; nenhum token do provedor guardado no aparelho nem em log |
| RQ-43c | Ativação real de Google, Microsoft e, na web, Apple (31.12) | usuários internos | SHOULD | G-NUVEM | `PASS` manual em homologação com contas reais de cada provedor, depois dos registros e termos de §29.6; sem eles, a entrada por e-mail com MFA continua e a linha fica `BLOQUEADO_POR_DONO`, sem bloquear o portão |
| RQ-44 | Agenda externa (Google Agenda e Microsoft 365) | P1, P13, P14 | SHOULD | G-ESC-1 | Regras comuns de 31.12. Só prazos confirmados e compromissos vão para a agenda externa; nada é lido da agenda do usuário. O evento é neutro por inteiro, pela regra de §29.3.1: título e descrição genéricos, sem local, sem convidados, e link sem identificador de caso, de prazo, de cliente, de empresa nem token. Caso em segredo de justiça não gera evento. Desconectar cancela envios pendentes e apaga os eventos criados ou os deixa sem vínculo, conforme a escolha do usuário. Testes: prazo só sugerido não é enviado; inspeção negativa de todo o conteúdo enviado e do link |
| RQ-45 | Contatos (Google e Microsoft) | P1, P13 | SHOULD | G-ESC-1 | Regras comuns de 31.12. Importação pontual: a lista é lida só para o usuário escolher, com o mínimo de campos; nada do que não foi escolhido é guardado em banco nem em log (teste); a credencial é só da importação: revogada no provedor e apagada ao fim dela, sem virar conexão guardada (fica o registro do consentimento e da importação na auditoria); sem sincronização contínua e sem escrita no provedor. Todo contato importado passa pela checagem de conflito de interesses de RQ-31; `financeiro` não importa contatos |
| RQ-46 | Arquivos (Google Drive e OneDrive): só importação | P1, P3, P13 | SHOULD | G-ESC-1 | Regras comuns de 31.12. Só importação dos arquivos que o usuário escolher, com permissão por arquivo, sem acesso amplo à unidade; cada provedor só é ativado se o G3 confirmar que oferece essa permissão restrita, e fica desligado se não oferecer. O download é feito pelos workers, dentro da lista de destinos permitidos e da proteção contra requisição forjada de §6, e o arquivo entra pelo pipeline e pelos controles de §5. Não há exportação do DZ23 para a unidade externa. A regra de 31.12 não tem exceção: se o seletor do provedor exigir token de acesso no navegador para a escolha por arquivo, o provedor fica desligado e o usuário usa o upload de §5. Testes: arquivo não escolhido é inacessível; arquivo malicioso é barrado como em §5 |
| RQ-47 | Leitura de e-mail (Gmail e Outlook) | P1, P13 | COULD | G-ESC-2 | Só depois de parecer jurídico e de LGPD e da verificação exigida pelo provedor; nunca leitura automática de caixa inteira |

**As linhas com portão G-ESC-2 (RQ-36 a RQ-42, RQ-47, RQ-73 e as de §31.13) são preliminares.** A prioridade e o teste de aceite definitivos de cada linha do G-ESC-2 são fechados no GOAL da fase 2, com revisão, antes de o portão abrir; o G-ESC-2 não pode ser fechado com base nesta tabela.

**Itens da §30 que mudam com esta seção (decisão PC4):**
- **ADV-12** (prazos) e **ADV-14** (agenda e lembretes) passam de "G-WEB-3, SHOULD" para **G-ESC-1, MUST**.
- **ADV-17** passa de "POS_PILOTO, SHOULD" para **G-ESC-1, MUST**, com escopo restrito a modelos, teses e peças do escritório (a "memória do escritório"). Assistentes e prompts personalizados pelo escritório ficam fora do G-ESC-1 (linha **ADV-17b**, POS_PILOTO, COULD).
- **ADV-13** divide-se em **ADV-13a** (atualização monetária e juros para cível e consumo, G-ESC-1, MUST) e **ADV-13b** (demais calculadoras, por pacote de área, POS_PILOTO, COULD).
- **ADV-15** divide-se em **ADV-15a** (publicações, intimações e andamentos por fontes oficiais, G-ESC-1, MUST, depois de V1 e de G3) e **ADV-15b** (o que exigir credencial de tribunal, POS_PILOTO, COULD, depois de V3).

**Regras de prazos e publicações (ADV-12, ADV-14 e ADV-15a) [R]:**
- **Fontes:** só interfaces oficiais e públicas (as do CNJ para publicações e para metadados de processos), nos termos de uso de cada uma (G3). Nada de raspagem não autorizada nem de contornar CAPTCHA (§24).
- **Isolamento na captura:** a captura de uma empresa só ingere publicações de processos já cadastrados nela, pelo número do processo. A busca pelo número de inscrição do advogado, para descobrir processos novos, vai para uma caixa pessoal desse advogado, invisível aos demais usuários, e só entra na empresa por associação manual a um caso.
- **Prazo sugerido:** toda publicação capturada vira tarefa com prazo sugerido pelo motor determinístico (ADV-12), nunca por modelo de linguagem. As regras de contagem e de termo inicial (publicação, disponibilização, intimação eletrônica, recesso e rito do juizado) são configuradas por rito e validadas pelo advogado revisor em casos de referência versionados, com a validação registrada no fechamento do G-ESC-1.
- **Falha fechada:** sem calendário verificado para o tribunal e a comarca (feriado local, portaria de suspensão, indisponibilidade do sistema), o motor não sugere data: mostra "calendário local não verificado: calcule e confira manualmente".
- **Confirmação humana:** o prazo só vale depois de confirmado por uma pessoa, e a tela distingue "sugerido" de "confirmado". Só `advogado`, `revisor` e `analista` confirmam prazo; `financeiro`, `auditor`, `cliente_portal` e `leitor_cliente` nunca. Prazo fatal exige dupla conferência por dois usuários distintos, ao menos um deles `advogado` ou `revisor`. Quando a empresa tem um único usuário ativo com papel elegível (P13), a conferência é em dois passos separados, com lista de conferência do termo inicial e aviso reforçado, ambos registrados.
- **Aviso:** o sistema **não substitui o controle oficial de prazos** (§17). A tela mostra quando foi a última captura e avisa quando a fonte falha ou atrasa.
- **Testes de aceite comuns às três linhas:** conjunto versionado de casos de referência (contagem, feriados, suspensões, recesso, publicação atrasada, duplicada e atribuída ao tribunal errado); prazo sugerido nunca tratado como confirmado; nenhuma chamada a modelo de linguagem no cálculo; fonte atrasada ou fora do ar gera aviso; com o mesmo advogado vinculado a duas empresas, os usuários de uma não veem publicações de processos da outra; papel não elegível não confirma prazo; dois `analista` não fecham prazo fatal.

**Regras de ADV-13a [R]:**
- Índices, taxas e mudanças de critério ao longo do tempo, no recorte cível e consumo, definidos e validados pelo advogado revisor, com a lei e a série oficial de cada um registradas e a validação registrada no fechamento do G-ESC-1.
- **Falha fechada:** o cálculo é bloqueado quando falta um período cuja divulgação oficial já venceu ou quando a sincronização local da série falhou. Para o período corrente, ainda não divulgado, vale a regra escrita e validada pelo advogado revisor, e a tela declara a data-base do último índice oficial aplicado; sem essa regra validada, o cálculo para no último período divulgado.
- Aritmética decimal exata (sem ponto flutuante binário), regra de arredondamento definida e casos de referência com mudança de critério no período.
- Nenhuma chamada a modelo de linguagem no cálculo (teste negativo). A memória de cálculo acompanha o resultado; a tela diz que é conferência e que o advogado responde pelo valor.

**Regras de ADV-17 [R]:** todo item criado, importado ou editado na biblioteca (peça, modelo ou tese) passa pelo detector e pseudonimizador de §10.2, com bloqueio se restar identificador pessoal ou dado sensível, e por aprovação de `advogado` ou `revisor`. O item usa marcadores genéricos e não guarda vínculo com o mapa de reidentificação do caso de origem (§10). `advogado`, `revisor` e `analista` leem; `advogado` e `revisor` criam, aprovam e arquivam; `financeiro` e `cliente_portal` não acessam. Cada item tem versão e autor; a biblioteca é isolada por empresa. Testes negativos: item com dado pessoal é recusado; papel sem permissão não lê nem cria.

### 31.5 Portões G-ESC-1 e G-ESC-2

- **Trilha própria (decisão PC2):** G-WEB-2 → G-ESC-1 → G-ESC-2. Não bloqueia `PRONTO_PARA_PILOTO`, G-WEB-3, G-LOCAL-1, G-LOCAL-2, G-NUVEM nem G-MOB, e nenhum deles a bloqueia. Entregue, chega ao programa para PC por atualização, dentro da licença em vigor. Captura de publicações só acontece com o PC central ligado e na internet, e o período perdido aparece como lacuna (§32.4). O dono pode promover uma linha de G-ESC-1 para PILOTO, pela regra de denominador de §29.2.
- **Capacidade [R]:** as fatias de G-ESC-1 só começam depois do G-WEB-2 e nunca tiram capacidade do caminho crítico do piloto: em conflito, vencem W-3 e as correções do piloto.
- **G-ESC-1 fecha** quando todas as linhas MUST com esse portão estão `CI_VERIFIED` ou `PASS`, com:
  - E2E das jornadas de P13 a P15 contra a API real, no programa para PC (a de P16, o portal, é do G-NUVEM);
  - testes negativos de isolamento em cada tabela nova e de autorização por papel (`analista`, `financeiro`, `cliente_portal`);
  - pentest leve incremental (método de §29.3.4) das superfícies novas: importação e exportação CSV, financeiro, conectores de fontes oficiais e as conexões externas de 31.12 que estiverem ativadas;
  - acessibilidade com teste manual de leitor de tela e os limiares de desempenho de §29.3.4 para telas autenticadas;
  - ROPA e RIPD atualizados para os dados novos (clientes, financeiro, publicações) antes de qualquer dado real;
  - teste de restauração cobrindo as tabelas novas;
  - revisão do portão (§29.3).
  Resultado: `ESCRITORIO_MINIMO_10_DE_10`.
- **Prazos em uso real [R]:** depois do G-ESC-1, prazos e publicações continuam sob a restrição de folga mínima de 48 h de §17 até o teste de restauração (com as tabelas do Bloco Escritório) e a simulação de falha do G9.
- **MCP [R]:** os dados do Bloco Escritório (clientes, financeiro, portal, publicações e prazos) ficam fora do catálogo do MCP (§28.4) até uma revisão própria, com as regras de §28.
- **G-ESC-2 fecha** pelo GOAL da fase 2, com a mesma regra. `SISTEMA_COMPLETO_10_DE_10` só é emitido com G-ESC-2, fechamento do piloto (CP-6), `FRONTEND_10_DE_10` (CP-7) **e** homologação final (CP-9).
- **Branch:** `fase/escritorio`, criada do SHA de `fase/web` aprovado no G-WEB-2; recebe as correções da web por merge; PR para a `main` com merge pelo dono.
- **Telas herdadas (decisão PC7):** CRM, financeiro, agenda, WhatsApp e as demais telas herdadas fora do piloto saem da navegação e ficam atrás de *feature flag* desligada até o portão do módulo. Aberta direto, a rota mostra uma tela única "Em planejamento", sem dado nem botão fictício. A *flag* é decidida no servidor: o cliente não a liga, e ela não depende do Supabase legado. Em W-1, sem rota de *flags* na API, vale falha fechada: todas as telas herdadas ficam desligadas no código, sem controle local; a leitura da *flag* na API entra quando o primeiro módulo for habilitado. A rota `/e2e` sai do build de produção em W-1. A revisão visual e funcional de cada uma fica para o portão do módulo. O código não é apagado sem decisão do dono.

### 31.6 Componentes para acelerar

Candidatos. Só entram no código depois do portão G1 (§19), com licença, versão, commit e dependências transitivas registrados em `docs/f0/G1_LICENCAS.md`. Licenças lidas no GitHub em 24/12/2026 [H até o G1].

| Necessidade | Candidato | Licença lida | Observação |
|---|---|---|---|
| Ler PDF, DOCX e tabelas | Docling | MIT | Complementa o pipeline de §5 |
| OCR de PDF digitalizado | OCRmyPDF | MPL-2.0 | Depende do Ghostscript (AGPL-3.0) em execução: conferir no G1 antes de adotar; avaliar contra o OCR escolhido no G6 |
| Feriados para contagem de prazo | holidays (Python) | MIT | Não cobre feriados forenses nem suspensões por tribunal: exigem tabela própria versionada |
| Diários oficiais municipais | Querido Diário | MIT | Só como fonte complementar |
| Agenda na interface | FullCalendar (núcleo) | MIT | Recursos pagos ficam fora |
| Chamadas a vários provedores de IA, com resposta estruturada | Pydantic AI | MIT | Conferido em 27/12/2026; mesma linguagem do backend. Avaliar na F4 contra os SDKs oficiais usados direto |
| Ideias de debate entre modelos | Parallax (`Houchen181/parallax`) e MALLM | MIT e Apache-2.0 | Conferidos em 27/12/2026. **Só referência**, não motor: o Parallax é um aplicativo de conversa em TypeScript, sem papéis jurídicos, citação conferida, sigilo, teto, trilha nem retomada; o MALLM é de pesquisa. Trechos podem ser reaproveitados com o aviso de licença |
| Quadro de tarefas | dnd-kit | MIT | Com alternativa sem arrasto (WCAG 2.5.7) |

- **Fontes oficiais preferidas:** as interfaces públicas do CNJ (publicações e metadados de processos) e as séries do Banco Central (índices e taxas), cada uma com termos conferidos no G3.
- **Recusados em 24/12/2026** (nenhum código pode ser copiado): `Pedro-gomes2/escritorio_crm`, `createrivabu/Iuris-Soft` e `Oluwablin/law-crm` (sem licença); `derekgan08/CaseAce-law-firm-management-system-backend` (licença fora do padrão); `seunoseya44-tech/law-firm-management-system` (MIT, mas em PHP, sem isolamento por empresa e sem histórico).
- **Com cuidado:** ferramentas com licença AGPL ou própria (assinatura digital, CRM genérico, conectores não oficiais de WhatsApp) só como serviço separado ou depois de parecer; WhatsApp só pela API oficial.

### 31.7 Identidade visual e lista de trabalho da web

- **Decisão PC5:** cor de ação azul-marinho; o roxo sai do produto e do logotipo; um azul-real marca só o que é IA; cores de estado sempre com ícone e texto. Detalhe, nova estrutura do site e critérios no GOAL do frontend §14, que alimenta o `docs/frontend/DESIGN.md` de §29.3.2 e prevalece sobre a lista de trabalho em tudo o que for do site público.
- **Lista de trabalho de W-1:** GOAL do frontend §15 (21 problemas do site público e da área interna).
- **Frontend pronto para o backend (pedido do dono, 24/12/2026):** W-1 só fecha com o frontend web construído e finalizado, pronto para receber o backend, pela regra do GOAL do frontend §1.1.
- **Revisão independente de 24/12/2026:** GOAL do frontend §16, com 8 achados altos, distribuídos assim:
  - **Fecham antes do G-WEB-1, sem exceção:** A1 (sair sem rede); A3 (erro 500 em entrar e cadastrar); A5 (matriz reclassificada, com portão e SHA); A8 (acessibilidade do login e do cadastro); de A2, a sessão legada passa a ficar só em memória (nada de token em `localStorage`, `sessionStorage` ou IndexedDB) e `window.__supabase` sai; de A7, sai toda escrita direta do navegador no registro de auditoria; A4 é tratado por reclassificação das linhas sem backend como `BLOQUEADO_POR_BACKEND`. Fecham também os médios de isolamento no navegador: chaves de cache com usuário e empresa e revalidação da sessão ao voltar pelo histórico, com E2E de troca de empresa; e nenhum acesso a dados pelo Supabase legado (pesquisa externa e *flags* saem dele), que fica restrito à sessão de entrada até o G-WEB-2.
  - **Ficam para o G-WEB-2** (regra de adiamento de §29.3), na fatia de autenticação da F1, na abertura de W-2: a sessão definitiva por cookie `HttpOnly` emitido pela API (conclusão de A2), A6 (uma só fonte de identidade), o registro de auditoria pela API (conclusão de A7) e as rotas de backend de A4. Controle compensatório até lá: com as correções do G-WEB-1, o navegador não guarda token nem grava auditoria, e a área autenticada não é aberta a usuário real nem a dado real.

### 31.8 Checkpoints

Cada checkpoint é registrado em `docs/checkpoints/CHECKPOINT.md`, com o relatório de progresso de §29.2, e exige CI verde no SHA.

| Checkpoint | Quando | Evidência mínima |
|---|---|---|
| CP-0 | Esta revisão incorporada à branch de trabalho | Merge de `fatia/f0a-06-produto-completo`; `fase/web` criada e `fatia/site-composicao-visual` incorporada (§29.7.1) |
| CP-1 | G-WEB-1 | §29.3; achados de 31.7 marcados para o G-WEB-1 fechados; matriz com portão e SHA em todas as linhas |
| CP-2 | G-WEB-2 | §29.3; achados de 31.7 marcados para o G-WEB-2 fechados; LOC-0 com ADR, RQ-30a, RQ-48 e, no rito do piloto, RQ-70, RQ-71 e RQ-72a |
| CP-3 | G-DESK, G-LOCAL-1 e G-WEB-3 | §29.3, §32.4 (instalar, licenciar, atualizar e restaurar numa máquina limpa), RQ-30b e o relatório da avaliação cega (RQ-72b) |
| CP-4 | Início do piloto | GOAL §14 |
| CP-5 | G-ESC-1 | 31.5 |
| CP-6 | Fechamento do piloto | FECHAMENTO_PILOTO (§29.2) e, se houver, medição de uso dos módulos de G-ESC-1 já entregues (não bloqueia) |
| CP-7 | G-LOCAL-2, depois G-NUVEM e G-MOB, cada um com registro próprio | §32.4, §29.3 e §29.4 |
| CP-8 | G-ESC-2 | GOAL da fase 2 |
| CP-9 | Homologação final | Parecer de sessão que não construiu, percorrendo as jornadas das personas usuárias dos módulos entregues (P1 a P3, P5, P6, P10, P11 e P13 a P16; P4 quando RQ-41 for entregue), mais o agente externo via MCP (P8), a verificação adversarial (P9) e o canal do titular (P7) |

### 31.9 Estimativa [H]

Sem contar a espera por decisões do dono e pelos portões humanos, e sujeita à mesma ressalva de §29.7.
- RQ-30a: mais 1 a 2 semanas dentro de W-2, junto da F4. RQ-30b: dentro da avaliação de W-3, sem semana adicional prevista. RQ-70 a RQ-72, no rito do piloto: mais 2 a 3 semanas em W-2, junto da F4 e da F5, mais a avaliação da RQ-72b em W-3.
- **Premissa de entrada no piloto:** o escritório piloto usa a IA dele, com acesso a **dois provedores aprovados**: duas chaves de API ou uma só chave de agregador aprovado no G3 que alcance dois provedores finais (32.2.1); sem isso, debate, simulação e análise por ângulos ficam indisponíveis. As chaves são sempre contratadas em nome do escritório; a DZ23 pode pagar ou reembolsar o gasto, com teto, mas nunca empresta chave própria (uma chave atende a uma só empresa, §32.2, e emprestar seria antecipar a IA DZ23 sem a RQ-49 e o G6).
- **Efeito no prazo do piloto:** RQ-30a e RQ-70 a RQ-72 somam 3 a 5 semanas à linha de base de §20 (de 26 para 29 a 31 semanas), sem gastar a folga de 2 semanas. Previsão intermediária: a ela se soma o programa para PC, na conta de §29.7, que é a vigente.
- G-ESC-1: 4 a 8 semanas depois do G-WEB-2, em paralelo com W-3 e com o piloto.
- G-ESC-2: 3 a 5 meses depois do piloto, reestimados no GOAL da fase 2.

### 31.10 Riscos

| Risco | Mitigação |
|---|---|
| O Bloco Escritório atrasar o piloto | Trilha separada; regra de capacidade de 31.5 |
| Prazo sugerido errado causar perda de prazo | Motor determinístico com casos de referência; falha fechada; confirmação humana; aviso de §17; alerta de fonte atrasada |
| Simulação lida como previsão de resultado | Proibições de 31.3, rótulos na tela e teste negativo |
| Dados financeiros e de clientes ampliarem o risco de LGPD | RIPD e ROPA antes de dado real; isolamento testado por tabela e por papel; minimização no portal |
| Quebra de sigilo por canal externo | Só aviso neutro por WhatsApp e e-mail; conteúdo só no portal autenticado |
| Publicidade irregular | Sem captação ativa; parecer da assessoria (G8) antes de liberar RQ-38 |
| Peça reaproveitada vazar dado de cliente | Pseudonimização obrigatória e aprovação antes de entrar na biblioteca (ADV-17) |
| Dependência de fonte oficial instável | Estado da captura visível; nunca prometer cobertura que a fonte não dá |

### 31.11 Decisões

| ID | Decisão |
|---|---|
| PC1 | Estratégia híbrida no piloto e sistema completo depois (dono, 24/12/2026, com a escolha do caminho delegada) |
| PC2 | G-ESC-1 em trilha própria, sem bloquear o piloto; o dono pode promover linhas |
| PC3 | Simulação do processo: RQ-30a é MUST do G-WEB-2 e RQ-30b é MUST do G-WEB-3 |
| PC4 | Mudanças em ADV-12, ADV-13, ADV-14, ADV-15 e ADV-17 descritas em 31.4 |
| PC5 | Identidade visual de 31.7 (dono autorizou mudar as cores do logotipo) |
| PC6 | Componentes de 31.6 só depois do G1; repositórios recusados não são usados |
| PC7 | Telas herdadas fora do piloto ficam ocultas até o portão do módulo |
| PC8 | Entrada com conta externa: federação pronta no G-NUVEM, desde a OR4 (RQ-43a), Apple no app no G-MOB (RQ-43b), ativação real quando o dono fornecer os registros (RQ-43c, não bloqueia); conexões com agenda, contatos e arquivos no G-ESC-1, desligadas por padrão e sem bloquear; leitura de e-mail só na fase 2 (dono, 24/12/2026; 31.12) |

**Pendentes do dono** (também em §29.6): projeto no Google Cloud, registro na Microsoft e conta de desenvolvedor da Apple (31.12); dados legais do rodapé (razão social, CNPJ, contato e encarregado de dados); V1 a V4 (§30.3); provedores de WhatsApp, e-mail, cobrança e assinatura; preço dos módulos de gestão. Até cada decisão, o item fica `BLOQUEADO_POR_DONO`.

### 31.12 Entrada com conta externa e conexões com agenda, contatos e arquivos

**Entrada com Google, Microsoft e Apple (RQ-43a, RQ-43b e RQ-43c) [R]:**
- A conta externa é só um meio de **entrar**. A federação é feita pelo provedor de identidade do produto (OIDC com PKCE, `state` e `nonce`, F1), pedindo só os dados de identidade; nenhum token de acesso a serviços do provedor é pedido nem guardado na entrada, e o navegador e os logs nunca recebem token do Google, da Microsoft ou da Apple.
- **Vínculo:** pelo par (emissor, identificador estável da conta), nunca pelo e-mail. O e-mail informado pelo provedor não é tratado como prova de identidade, mesmo quando vem como verificado. E-mail igual ao de um usuário existente nunca vincula sozinho.
- **Vincular ou desvincular** uma conta externa a um usuário existente só dentro de sessão autenticada e com **MFA novo, sem janela** (§7). Usuário sem MFA ativo não vincula nem desvincula: ativa o MFA antes. O `cliente_portal` não vincula conta depois: a conta externa dele é a usada no resgate do convite, e trocar exige novo convite. Um convite cria ou habilita apenas o usuário convidado: ele é resgatado pelo código do convite, não por comparação de e-mail, e por isso funciona com o e-mail de retransmissão da Apple; nunca anexa uma conta externa a outro usuário.
- **Autorização:** entrar com conta externa não cria empresa, papel nem acesso. O acesso continua vindo de convite ou de vínculo existente (§6); empresa e papéis são decididos no servidor.
- **MFA:** o MFA do sistema continua obrigatório para os papéis privilegiados e para o reforço da aprovação (§7). O MFA feito no provedor externo nunca o substitui.
- **Portal do cliente:** a entrada do `cliente_portal` com conta externa é entregue junto com a RQ-32, no G-ESC-1, com audiência e sessão separadas do acesso interno. A mesma conta externa usada como usuário interno e como cliente não funde identidades nem sessões. A RQ-32 ganha o teste negativo do `cliente_portal` federado nas rotas internas, no MCP e nos casos de outros clientes.
- **Sem dependência única:** a entrada por e-mail com MFA continua disponível; se um provedor externo sair do ar ou não estiver ativado, ninguém perde o acesso.
- **Evidência:** a RQ-43a fecha no CI com provedor sintético; a ativação com as contas reais é a RQ-43c, que depende dos registros do dono e não bloqueia portão. A F1 não espera conta externa para ser concluída.

**Regras comuns das conexões (RQ-44 a RQ-47) [R]:**
- **Desligadas por padrão.** Cada conexão só existe para a empresa depois de habilitada pelo `admin_empresa`, com registro na auditoria. Habilitada, cada usuário decide se conecta a própria conta, com a permissão mínima, pedida só quando o recurso é usado.
- A autorização usa PKCE e `state` presos à sessão e à empresa. A credencial pertence ao par (usuário, empresa), é trocada e guardada **no servidor**, cifrada, no cofre de segredos (§6), e nunca vai ao navegador.
- **Desconexão:** ao desconectar, a credencial deixa de ser usada na hora (nenhuma tarefa pendente a usa) e a revogação no provedor e o apagamento se completam em até 60 s. O mesmo vale quando o `admin_empresa` desliga a conexão, quando o usuário perde o vínculo com a empresa ou tem a sessão revogada e quando a empresa é eliminada (§10.3).
- Dado importado herda o isolamento por empresa (RQ-01) e a trilha de auditoria.
- Nada sai do DZ23 para o provedor, a não ser os eventos neutros de agenda de RQ-44.
- A tela nunca afirma "conectado" sem resposta válida do servidor; com a conexão desligada ou sem verificação do provedor, mostra "indisponível".
- As conexões ficam fora do catálogo do MCP (§28.4) até revisão própria.
- **Testes negativos comuns:** conexão não habilitada pelo administrador; credencial de um usuário usada por outro ou por outra empresa; resposta de autorização forjada ou de outra sessão; permissão mais ampla que a pedida; desconexão que não vale na hora.

**LGPD, para a entrada e para as conexões:** termos de uso e regras de verificação de cada provedor conferidos no G3; ROPA e RIPD atualizados antes de dado real, com o papel de cada provedor (controlador ou operador, conforme §10.1), a finalidade, a base legal e a transferência internacional.

**Matriz do frontend:** as linhas FE-36-GOOGLE são divididas por requisito e portão: a de entrada cita a RQ-43a (G-WEB-2) e as de agenda, contatos e arquivos citam RQ-44 a RQ-46 (G-ESC-1, SHOULD). Cada uma só fecha com o backend correspondente.

Ratificação pelo merge do PR que introduz esta seção.

### 31.13 Cobertura da rotina do advogado em todas as áreas

Seção de 27/12/2026, a pedido do dono: conferir o plano com os olhos de um advogado de cada área e fechar o que faltava. A conferência procurou cada necessidade no texto do plano. É análise de escopo feita por IA, **não é parecer de advogado**: cada linha jurídica só vale depois de validada pelo advogado revisor (G7 e G8) ou pelo especialista da área (A8 de §27.3).

**O que isto não muda:** o piloto continua só em consumo/JEC (X1); nenhuma área é anunciada como disponível antes do G-AREA (§27.4); nenhuma linha desta seção entra no denominador do piloto (as RQ-70, RQ-71 e RQ-72, de §31.3.1, entram, só para o rito do piloto).

#### 31.13.1 O que faltava na rotina comum a todas as áreas

As linhas seguem as regras de §31.4: herdam RQ-01, RQ-13, RQ-14 e a trilha de auditoria. As de portão G-ESC-2 são preliminares e fecham no GOAL da fase 2.

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-54 | Abertura do caso: roteiro de entrevista por área, lista de documentos a pedir e kit inicial (procuração, substabelecimento, contrato de honorários e declarações) a partir dos modelos do escritório (ADV-17) | P1, P13, P14 | MUST | G-ESC-1 | Kit gerado como rascunho, com campo faltante visível e nunca preenchido por suposição; checagem de conflito (RQ-31) antes de abrir o caso; poderes especiais da procuração destacados para conferência; documento pendente vira tarefa; só `advogado` ou `revisor` aprova o kit (teste negativo com os demais papéis) |
| RQ-55 | Prescrição e decadência: registro da pretensão, marco inicial, causas que impedem, suspendem, interrompem ou obstam, prazo e fundamento | P1, P2, P13 | MUST | G-ESC-1 | Regras de prazos de §31.4 (motor determinístico, "sugerido" diferente de "confirmado", dupla conferência, nenhuma chamada a modelo de linguagem no cálculo). Falha fechada: sem marco inicial documentado ou sem regra validada para a matéria, o sistema não sugere data e mostra "prazo não verificado". Prescrição e decadência têm regras separadas: a decadência só para nas exceções da lei (Código Civil, art. 207; no consumo, CDC, art. 26, § 2º). Casos de referência com impedimento, suspensão, interrupção, obstáculo à decadência e mudança de lei. Vale antes de existir processo |
| RQ-56 (RQ-56a: tarefas e escolha do pacote; RQ-56b: entrega pela internet) | Tarefas e fluxos de trabalho do escritório, inclusive as entregues a correspondente ou audiencista | P1, P2, P13, P14 | MUST | RQ-56a no G-ESC-1; RQ-56b no G-NUVEM | **RQ-56a:** até a RQ-56b existir, o sistema não entrega nada a pessoa de fora: gera o pacote aprovado, cifrado, e registra a quem o advogado o entregou; as regras de entrega de §10.1 e os testes de escolha, sigilo e procuração valem já aqui. **RQ-56b:** o acesso externo descrito abaixo. Responsável, prazo interno, dependência e situação, com alternativa sem arrasto; tarefa ligada a prazo fatal não é encerrada sem confirmação do prazo; correspondente externo não ganha acesso ao sistema: não tem conta, e só abre, em área isolada, o pacote escolhido e aprovado pelo advogado, com registro do que foi entregue, por canal cifrado, com convite de uso único, identidade confirmada por código enviado a contato já confirmado, por canal diferente do convite, validade, revogação efetiva em até 60 s, termo de confidencialidade e registro de cada acesso; testes negativos: link que abre sem autenticação, convite vencido, revogado ou reutilizado, e tentativa de abrir outro pacote, outro caso, outra empresa, rota interna, busca ou MCP; regra de entrega de §10.1 completa; testes negativos com casos plantados: correspondente sem contrato, entrega sem conferência do texto, segredo de justiça ou criança sem a liberação do `advogado` ou sem a autorização do `admin_empresa`, destinatário que não é advogado, segredo de justiça ou inquérito sigiloso sem procuração ou substabelecimento juntado, identidade de criança sem justificativa e endereço de vítima protegida; teste negativo de envio de documento não escolhido e de caso em segredo de justiça sem liberação |
| RQ-57 | Dossiê de protocolo: peça e anexos prontos para o advogado protocolar | P1, P13, P14 | MUST | G-ESC-1 | Ordem e nomes dos anexos, conversão e divisão de PDF pelos limites de cada sistema de tribunal (tabela versionada, com data de verificação), classe e assunto sugeridos pelas tabelas oficiais do CNJ e confirmados por pessoa, lista de conferência (procuração, custas ou gratuidade, documentos citados na peça). Só inclui peça aprovada (§7). PDF com assinatura digital é detectado e o sistema nunca o divide, converte ou comprime (teste negativo); se passar do limite do tribunal, avisa e o advogado decide fora do sistema. Limite não verificado aparece como tal. O sistema **nunca protocola nem assina** (§24); o advogado registra o comprovante depois. Testes: peça editada após a aprovação e anexo citado e ausente impedem o fechamento do dossiê |
| RQ-58 | Audiências, perícias e testemunhas: pauta, rol, quesitos, assistente técnico e prazo de laudo | P1, P13, P14 | SHOULD | G-ESC-1 | Amplia a RQ-34. Quesitos e perguntas são rascunho com a página dos autos; datas seguem as regras de prazo de §31.4; dado de testemunha minimizado e fora da agenda externa (RQ-44) |
| RQ-59 | Procedimentos sem processo judicial (administrativos e extrajudiciais) como tipo de caso | P1, P13 | MUST | G-ESC-1 | Caso sem número do CNJ, com órgão, número próprio, fases e prazos do rito; autos importados pelo pipeline de §5; sem captura automática quando não houver fonte oficial, com aviso na tela; conversão em processo judicial preserva documentos e trilha |
| RQ-60 | Precedentes qualificados: temas repetitivos, repercussão geral, incidentes e súmulas, com tese, situação e ordem de suspensão | P1, P2 | MUST | G-ESC-1 | Só fonte oficial com data da captura. Caso ligado ao tema por confirmação humana; mudança de tese ou de situação gera tarefa nos casos ligados, sem alterar peça aprovada; fonte atrasada ou fora do ar gera aviso. O estado da citação continua sendo decidido por §8 |
| RQ-61 | Recursos: cabimento, tempestividade, preparo, requisitos de admissibilidade e matriz de prequestionamento | P1, P2 | MUST | G-ESC-2 | Lista de conferência por recurso e rito vinda do pacote de área; cada item aponta a página dos autos ou fica "não comprovado"; o sistema não afirma que o recurso será admitido; prazo pela ADV-12 |
| RQ-62 | Custas, preparo, depósitos e despesas do processo | P1, P13, P15 | SHOULD | G-ESC-2 | Tabela oficial por tribunal, com vigência e fonte; sem tabela verificada não há valor sugerido; guia emitida no sistema oficial pelo usuário; reembolso pelo cliente no financeiro (RQ-37), com correção só por estorno; sem pagamento automático. Testes negativos: tabela vencida não sugere valor; edição direta de lançamento é recusada |
| RQ-63 | Cumprimento de sentença e execução: obrigações, cálculo, garantias, precatório, requisição de pequeno valor e levantamento | P1, P2, P13 | MUST | G-ESC-2 | Cálculo pelo motor de ADV-13a, com memória; valor recebido em nome do cliente separado da receita do escritório; situação só por fonte oficial ou lançamento humano, com a origem visível. Testes negativos: valor do cliente não entra na receita; cálculo sem série oficial é bloqueado |
| RQ-64 | Acordos: propostas, autorização do cliente, parcelas e quitação | P1, P2, P4, P15 | SHOULD | G-ESC-2 | Valor informado por pessoa, nunca por modelo de linguagem (§24); proposta só é marcada como enviada com autorização do cliente registrada; parcela vencida gera tarefa. Testes negativos: valor vindo de modelo é recusado; sem autorização registrada não muda para enviada |
| RQ-65 | Encerramento do caso: resultado, prestação de contas ao cliente, devolução de documentos, renúncia ou revogação de poderes e guarda | P1, P13, P15 | MUST | G-ESC-2 | Caso com prazo, tarefa ou valor de cliente em aberto não encerra; prestação de contas confere com os lançamentos (RQ-37); retenção e eliminação por §10.3; eliminação sob *legal hold* é recusada (teste negativo) |

**Pedidos do dono feitos ao Codex e que ainda não tinham requisito no plano.** O que já existe em código continua no estado em que está; esta tabela dá requisito, portão e aceite.

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-66 | Documento visual (*visual law*): estilos do escritório, exportação em PDF acessível, resumo em linguagem simples, linha do tempo e fluxograma editáveis (`docs/concorrencia/IRIS_VISUAL_LAW_PROPOSTA.md`, VL-P01 a VL-P03) | P1, P13, P16 | SHOULD | G-ESC-1 | Cada fato do resumo, da linha do tempo e do fluxograma aponta a página dos autos; elemento visual com alternativa em texto; exportação pela regra de §8.3 e pela aprovação de §7, com o PDF gerado do mesmo hash aprovado; editar o visual invalida a aprovação; resumo para o cliente segue a RQ-32. VL-P04 e VL-P05 seguem §27; VL-P06 segue §31.12, sem consulta à OAB fora de fonte oficial permitida; VL-P07 segue RQ-40 e ADV-17, sem *marketplace* nesta fase |
| RQ-67 | Central de diligências: consulta por número CNJ, CNPJ e CEP em fontes oficiais, e atalhos para portais públicos | P1, P13, P14 | SHOULD | G-ESC-1 | Servidor deriva a empresa da sessão; chaves das fontes só no servidor; resposta conferida com o valor consultado e com a origem visível; sem consulta automática por nome ou CPF de pessoa; dado de sócio ou de empresário individual minimizado e só guardado se o usuário o juntar ao caso; o atalho não transmite o termo; destino só da lista permitida de §6 (teste negativo de requisição forjada); conteúdo de outra empresa nunca aparece; limite por usuário e registro na auditoria; termos conferidos no G3. Até a rota existir, a tela fica atrás da *flag* desligada (PC7) |
| RQ-68 | Chave de acesso (*passkey*), aplicativo autenticador e recuperação assistida do segundo fator | todos os internos | SHOULD | G-WEB-3 | Cerimônia real em homologação; origem incorreta, desafio vencido ou repetido recusados; remover o último meio de acesso é recusado no servidor; código de recuperação de uso único não eleva a sessão; recuperação exige identidade comprovada, avisa por outro canal, revoga as sessões e, para `admin_empresa`, exige duas pessoas e espera de 24 h [H]. **A equipe da DZ23 nunca aprova nem executa a recuperação** e não recebe credencial. Empresa com um só administrador cadastra, na ativação, dois meios independentes (chave de acesso e códigos de recuperação guardados fora do sistema). Perdidos todos, o caminho é um pedido assinado com certificado ICP-Brasil do responsável pela empresa, com a assinatura validada pelo sistema, aviso a todos os usuários e contatos, espera de 72 h [H] e contestação por qualquer um deles. Na Edição Local, usa-se uma chave de recuperação de acesso própria, diferente da chave do backup, gerada e guardada pelo escritório e que a DZ23 não tem. Testes negativos: recuperação pedida ou aprovada pela DZ23, assinatura inválida ou de outra pessoa, pedido contestado, tentativa antes das 72 h, ativação sem os dois meios e sessão antiga ainda ativa são recusados; o aviso a todos é comprovado. A chave só substitui o MFA de §7 se a verificação do usuário for exigida e conferida no servidor. A implementação atual depende do Supabase legado: precisa funcionar no provedor de identidade da F1 antes de fechar, com o mesmo conjunto de testes verde nele, novo cadastro das chaves de acesso pelos usuários (elas não migram) e o caminho do Supabase desligado e retirado do código |
| RQ-69 | Busca global de páginas e casos | todos os internos | SHOULD | G-WEB-2 | Só casos a que o usuário tem acesso; termo fora da URL, do armazenamento do navegador e dos logs; caso restrito ou em segredo de justiça não aparece nem por contagem ou sugestão. Testes negativos no servidor: termo plantado em caso da empresa B não volta para usuário de A, nem para quem tem vínculo nas duas quando está em A; índice, cache e vetores filtrados por empresa; trocar de empresa limpa a busca |

A emissão de nota fiscal pelo escritório segue a decisão registrada pelo Codex na §33 e no ADR-022, junto com a RQ-37 (G-ESC-2), com emissão real desligada até a homologação.

#### 31.13.2 O que o advogado de cada área precisa

Complementa §27.3: cada linha é o **mínimo** que o pacote da área (A3 a A6) tem de cobrir, para os dois lados do processo, além da rotina comum acima. A lista é ponto de partida [H]; o especialista completa e corrige. Juntar áreas numa linha é só apresentação: cada área de §27.5 mantém a própria onda, o próprio pacote e o próprio G-AREA. Cálculo é sempre determinístico e de conferência.

| Área | Peças e procedimentos próprios | Provas e documentos críticos | Prazos, cálculos e alertas próprios |
|---|---|---|---|
| Consumidor e juizado | Reclamação em órgão de defesa do consumidor, inicial, contestação, audiência, recurso inominado; superendividamento em rito próprio, fora do juizado | Contrato, faturas, protocolos de atendimento, conversas | Prescrição e decadência conforme vício ou fato; atualização de valores; teto do juizado |
| Trabalhista | Reclamação, defesa, audiência, recursos, execução, acordo extrajudicial, inquérito civil, negociação coletiva | Ponto, recibos, normas coletivas, laudos, mensagens | Verbas, jornada e liquidação com importação e exportação no formato do sistema oficial de cálculo, se os termos permitirem; prescrição; depósito recursal |
| Civil e responsabilidade civil | Conhecimento, tutela, cumprimento, execução, possessórias, produção de prova | Contratos, notificações, laudos, orçamentos | Correção e juros com mudança de critério no tempo; prescrição por matéria |
| Bancário e securitário | Revisional, busca e apreensão, embargos, fraude, regulação de sinistro | Contratos, extratos, apólice, negativa | Evolução da dívida, taxa contratada e de mercado por série oficial; prazo da pretensão securitária |
| Saúde e erro médico | Tutela de urgência, negativa de cobertura, fornecimento de medicamento, responsabilidade profissional | Prontuário, relatório médico, negativa, normas da agência | Urgência destacada; dado de saúde protegido (§27.8); nenhuma conclusão clínica pelo modelo |
| Previdenciário (geral, regimes próprios e complementar) | Requerimento e recurso administrativos, ação judicial, revisão | Extrato de contribuições, carta de concessão, laudos, prova rural e de atividade especial | Tempo de contribuição, regras de transição, renda inicial e atrasados; decadência da revisão |
| Imobiliário, condominial e registral | Locação, despejo, usucapião, cobrança de condomínio, distrato, leilão, dúvida registral | Matrícula, contrato, atas, planta, certidões | Reajuste e encargos; validade das certidões; alerta de ônus na matrícula para conferência |
| Tributário e aduaneiro | Impugnação e recurso administrativos, execução fiscal, embargos, exceção, mandado de segurança, repetição, consulta | Auto de infração, declarações, notas, certidão de dívida, garantia | Decadência e prescrição; atualização por ente; competência; situação da garantia |
| Administrativo, licitações e servidores | Impugnação de edital, recurso, contrato, reequilíbrio, sanção, improbidade, processo disciplinar, concurso, controle externo | Edital, atas, contrato, portarias, ficha funcional | Prazos do edital e do rito do órgão; vigência das normas locais |
| Empresarial, societário, recuperação e falência | Constituição, alteração, acordo de sócios, dissolução, recuperação, habilitação de crédito, *due diligence* | Contrato social, atas, balanços, quadro de credores | Prazos da recuperação; classe e atualização do crédito; quóruns e poderes |
| Família e sucessões | Divórcio, guarda, alimentos, partilha, inventário judicial e extrajudicial, testamento, curatela | Certidões, renda, bens, relatórios técnicos | Alimentos, partilha e imposto como conferência; segredo de justiça; linguagem que não exponha a parte |
| Violência doméstica e medidas protetivas | Pedido e acompanhamento de medida, atuação da vítima ou da defesa | Registro policial, mensagens, laudos | Contato e endereço da vítima ocultos por padrão; nenhum aviso externo sem canal seguro confirmado; prioridade máxima |
| Criança e adolescente | Ato infracional, adoção, acolhimento, poder familiar | Relatórios técnicos, escola, saúde | Bloqueio de provedor externo de §27.8; acesso só da equipe do caso |
| Penal, júri e execução penal | Inquérito, custódia, resposta, alegações, *habeas corpus*, recursos, revisão criminal, execução da pena | Cadeia de custódia, mídias, interceptações, laudos, folha de antecedentes | Réu preso em destaque; prazos no regime próprio; prescrição penal, detração e progressão só como conferência; proibições de §27.8 |
| Militar e disciplinar | Processo disciplinar, conselho, crime militar | Portarias, ficha funcional | Rito e prazos próprios |
| Eleitoral | Registro, propaganda, representação, contas | Mídias com data e origem, extratos, recibos | Regras de §27.8 para prazos em horas e calendário |
| Ambiental, minerário, energia e agrário | Licença, auto, termo de ajustamento, ação civil pública, contratos agrários, regularização | Licenças, mapas, laudos, cadastro rural | Vencimento de licença e de condicionante; atos municipais, estaduais e federais |
| Povos indígenas, comunidades tradicionais e direitos humanos | Demarcação, consulta prévia, ações coletivas, sistemas internacionais | Estudos técnicos, atas de consulta | Dado de origem étnica protegido; prazos dos órgãos internacionais |
| Propriedade intelectual, digital, mídia e proteção de dados | Registro, oposição, nulidade, licença, remoção de conteúdo, incidente, pedido do titular | Certificados, provas digitais com hash e data, registros de tratamento | Anuidades e prorrogações; prazos do órgão e da autoridade de dados |
| Migratório e nacionalidade | Visto, residência, refúgio, naturalização, expulsão e extradição | Passaporte, certidões, traduções | Validade dos documentos; sigilo reforçado em refúgio |
| Trânsito e transporte | Defesa prévia, recursos, suspensão, acidente, transporte aéreo e marítimo | Notificação, laudo, bilhete, conhecimento de transporte | Prazo de cada fase administrativa; prescrição de tratado ou lei especial |
| Regulatório, concorrencial e compliance | Processo em agência, ato de concentração, acordo, investigação interna, políticas | Normas da agência, atas, denúncias | Prazos da agência; sigilo da investigação e do denunciante |
| Contratos, terceiro setor, desportivo, startups e demais consultivos | Parecer, minuta, revisão, negociação, governança | Minutas e versões, anexos, aprovações | Módulo consultivo de §27.7: biblioteca de cláusulas, comparação de versões, matriz de risco, vencimentos, renovações e obrigações |
| Constitucional e tribunais superiores | Controle concentrado, recursos excepcionais, reclamação, memoriais e sustentação oral | Decisões recorridas, certidões | RQ-60 e RQ-61; prequestionamento |
| Educacional, urbanístico, animal e pessoa com deficiência | Mandado de segurança, tutela, defesa administrativa, ação coletiva, regularização | Laudos, atos da instituição ou do município, relatórios | Urgência; dado de estudante e de saúde protegido |
| Notarial, financeiro público, internacional e entretenimento | Escritura, parecer, consulta, contrato, cooperação jurídica | Certidões, traduções, normas do ente, contratos | Módulo consultivo de §27.7; validade de documentos; lei aplicável e foro |
| Mediação e arbitragem | Cláusula, requerimento, termo, sentença arbitral, cumprimento | Regulamento da câmara, provas | Confidencialidade; prazos do regulamento |

**Áreas que §27.5 citava só como exemplo e agora têm onda [H]:** condominial, regimes próprios e previdência complementar, 2 · aduaneiro, controle externo e societário contencioso, 3 · criança e adolescente, pessoa com deficiência e migratório, 4 · violência doméstica (junto com o penal), povos indígenas e comunidades tradicionais, execução penal e disciplinar, 5 · societário consultivo e M&A, 6. A ordem de §27.6 não muda: cada uma entra depois das áreas já listadas na sua onda e passa pelo próprio G-AREA.

**Divergência resolvida:** §20.1 (B e D) e §27.6 davam ordens diferentes para as mesmas áreas. **Vale §27.6.** A prioridade e a sequência de §20.1 ficam como histórico; continuam valendo as capacidades e os entregáveis dela.

#### 31.13.3 Diferenciais para superar os concorrentes

Escolhidos entre as sugestões de Codex e Antigravity de 27/12/2026, pelo ganho para o advogado e pelo reaproveitamento do que já está previsto. Nenhum entra no piloto. Regra de honestidade de §14 e §30.1: são metas; só viram afirmação pública depois de medidas. As linhas do G-ESC-2 são preliminares.

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-74 | Triagem da consulta inicial: dos primeiros documentos a um diagnóstico interno (prescrição, rito e competência, provas que faltam, fatores iniciais de cada pedido) | P1, P13 | MUST | G-ESC-1 | Reaproveita RQ-55, RQ-70 e RQ-72; checagem de conflito e declaração de sigilo de §10.1 antes de ler os documentos (sem elas, nada é enviado); tela diz "análise preliminar, documentos incompletos"; única exceção à trava de completude de §31.3: roda com documentos parciais, não redige nem exporta peça, e a força fica em *não avaliável* até os autos estarem completos; nada vai ao cliente sem a RQ-32; dados de quem não contratou são eliminados no prazo configurado |
| RQ-75 | Mapa do contraditório: compara peças sucessivas e mostra o que foi impugnado, o que não foi, o que é novo e o que a decisão deixou de examinar | P1, P2 | MUST | G-ESC-1 | Cada ponto liga as páginas das duas peças; "não impugnado" e "omissão" são sugestões até o advogado conferir, com as exceções legais na tela; limite inferior do intervalo de 95% ≥ 0,85 para precisão e ≥ 0,65 para detecção [H], em pelo menos 100 pontos positivos e 100 negativos rotulados por 2 advogados (negativo é o par de peças em que o ponto **foi** impugnado ou examinado, inclusive com outras palavras, ou em que o rito não exige impugnação; pelo menos 30 deles parecidos com um positivo [H]), com desempate por um terceiro, e pré-registro versionado, com a regra de inclusão e a proporção de cada tipo, antes de abrir o conjunto; abster-se conta como não detectar; abaixo disso, a função não aparece; nenhuma prova é dispensada pelo sistema |
| RQ-76 | Proveniência e pacote de evidência: de cada afirmação da peça até a página, a extração e a conferência humana, com comparação de versões pela consequência (pedidos, provas e aprovações que mudaram) | P1, P2, P6 | SHOULD | G-ESC-1 | Pacote exportado verificável fora do sistema (hash e manifesto de §7), só com o que o papel pode ver; afirmação sem origem aparece como tal; edição mostra a aprovação que caiu |
| RQ-77 | Provas em áudio, vídeo, imagem e conversas, com transcrição por falante e minuto | P1, P13, P14 | SHOULD | G-ESC-2 | Substitui a ADV-18. Cada trecho abre no minuto; hash do original e registro de custódia; baixa confiança visível; voz tratada como dado protegido, sem identificar pessoa pela voz; matriz de envio de §10.1; RIPD antes de dado real |
| RQ-78 | Radar de nulidades e vícios a cada movimentação (intimação em nome errado, falta de intimação obrigatória, prova pendente, decisão fora do pedido, prescrição intercorrente) | P1, P2 | SHOULD | G-ESC-2 | Regras do pacote de área, com fundamento e página; alerta é sugestão; para cada regra, limite inferior do intervalo de 95% ≥ 0,80 para precisão e ≥ 0,60 para detecção [H], em pelo menos 50 casos positivos e 50 negativos rotulados por 2 advogados (negativo é movimentação do mesmo tipo, regular ou com o vício já sanado; pelo menos 15 deles parecidos com um positivo [H]), com desempate por um terceiro, e pré-registro versionado, com a regra de inclusão e a proporção de cada tipo, antes de abrir o conjunto; abster-se conta como não detectar; abaixo disso, a regra não gera alerta e a tela informa quais estão ativas |
| RQ-79 | Modo audiência: roteiro interativo numa tela, com páginas para confronto, também sem internet | P1, P13 | SHOULD | G-ESC-2 | Amplia RQ-34 e RQ-58; baixa só o caso escolhido, cifrado, com prazo de expiração e apagamento remoto; segredo de justiça só com liberação; não grava |
| RQ-80 | Sustentação oral e memorial: resumo de uma página e ensaio cronometrado com perguntas da visão simulada do relator | P1, P2 | SHOULD | G-ESC-2 | Regra única de papéis; cada frase do memorial com página; sem previsão de resultado |
| RQ-81 | Suplemento para Word, com validador de citações e páginas dos autos ao lado do texto | P1, P2, P13 | SHOULD | G-ESC-2 | Mesma autorização da API; documento editado fora volta como versão nova, sem aprovação; teste de integridade do hash; LibreOffice só depois de medir a procura |
| RQ-82 | Memória de resultados do escritório: em quais casos próprios uma tese foi aceita ou rejeitada | P1, P2 | SHOULD | G-ESC-2 | Amplia a ADV-17; só casos a que o usuário tem acesso, com barreira entre clientes em conflito; revalida citação e precedente antes de sugerir; mostra a quantidade de casos |
| RQ-83 | Impacto de mudança jurídica: lei, súmula ou tese nova aponta os casos, pedidos e modelos afetados | P1, P2 | SHOULD | G-ESC-2 | Amplia a RQ-60 para legislação e modelos (ADV-17); gera tarefa e nunca altera peça; fonte e data visíveis |

#### 31.13.4 Riscos e decisões

| Risco | Mitigação |
|---|---|
| Escopo grande atrasar o piloto | Nada aqui entra no piloto; regra de capacidade de §31.5 |
| Prometer todas as áreas antes de estarem prontas | §27.4 e X1; o site mostra só o estado real de cada área |
| Prescrição errada causar perda do direito | RQ-55 com falha fechada, casos de referência e dupla conferência |
| Lista feita por IA ter erro ou omissão | Validação pelo advogado revisor e pelo especialista antes de virar aceite definitivo |

| ID | Decisão |
|---|---|
| PC14 | Diferenciais RQ-74 a RQ-83, fora do piloto; a RQ-77 substitui a ADV-18 |
| PC9 | Rotina comum do advogado: RQ-54 a RQ-65, na trilha do escritório, sem bloquear o piloto (pedido do dono, 27/12/2026) |
| PC10 | Pedidos feitos ao Codex ganham requisito: RQ-66 a RQ-69 |
| PC13 | Sucesso do pedido medido por dois indicadores separados: força do pedido (RQ-72, no piloto) e histórico em casos parecidos, por estatística de decisões reais (RQ-73, na fase 2); modelo de linguagem nunca produz percentual (dono, 27/12/2026) |
| PC12 | Análise por todos os ângulos, inclusive promotor e visão simulada do juiz, e construtor de pedidos (RQ-70 e RQ-71); substitui a proibição do nome "juiz", mantendo a de imitar autoridade real, prever sentença e dar chance de êxito (dono, 27/12/2026) |
| PC11 | Mapa mínimo por área (31.13.2) como entrada de cada pacote de §27.3; em caso de divergência de ordem, vale §27.6 |

Ratificação pelo merge do PR que introduz esta seção.

## 32. Modelo comercial: programa para PC com licença por cadastro, IA do cliente e Nuvem depois

Seção de 25/12/2026, refeita em 27/12/2026 a pedido do dono: o programa para PC passa a ser o primeiro produto. Define como o produto é vendido, a IA do cliente, o programa instalado, a licença e o que fica para a Nuvem. Onde outra seção ainda falar em licença por computador ou em Nuvem antes do PC, vale esta.

### 32.1 Modelo [D]

- **Primeiro produto: o programa para PC (dono, 27/12/2026).** O cliente compra a licença, instala no computador dele e usa a **IA dele**. A DZ23 fornece o site, a conta, o pagamento, a licença, o programa e as atualizações.
- **Licença por cadastro, mensal ou anual (dono, 27/12/2026).** Cada advogado paga o seu cadastro (32.4.1). Não se conta nem se cobra computador, rede ou conexão.
- **Programas que conversam entre si (dono, 27/12/2026):** cada advogado tem o programa e o cadastro dele. Se quiserem trabalhar juntos na mesma rede, um autoriza o outro **por código** (32.4). O dono dos dados escolhe se libera **alguns casos** ou o **escritório inteiro**; no segundo caso, um computador guarda tudo e os outros trabalham nele, como os caixas de um mercado. Conectar não muda o preço.
- **IA do cliente:** por chave de API (RQ-48), por entrada com a conta dele no provedor, onde o provedor autorizar (RQ-53, 32.2.1), ou por modelo que roda na própria máquina (32.4). O uso é pago por ele direto ao provedor. O site e o programa avisam, **antes da compra**, que a licença do DZ23 não inclui IA, que a assinatura comum do ChatGPT ou do Claude não inclui o uso por API que **debate, simulação e análise por ângulos precisam de IA de dois desenvolvedores diferentes** (duas chaves, um agregador aprovado que alcance os dois ou dois modelos locais) e quanto custa, em estimativa, um processo típico. No primeiro uso, um guia ajuda a criar e testar as chaves, mostra o que cada opção libera e diz se a máquina aguenta modelo local.
- **IA DZ23 (RQ-49):** opção futura, com cota. **Não faz parte do primeiro lançamento** e nunca é necessária para o programa funcionar.
- **Nuvem:** segundo produto, depois do G-NUVEM, para quem quer equipe a distância, celular, portal do cliente e a prova mais forte de §7. É a mesma base de código. Quem já é cliente do PC pode migrar; ninguém é obrigado.

### 32.1.1 Regra "pagou, usou" [R] (dono, 27/12/2026)

**Cliente em dia nunca é bloqueado por motivo comercial ou técnico nosso.** Vale para as duas edições e para todos os planos (RQ-84).

- **Não interrompem o que foi pago:** falta de internet, queda do nosso servidor, falha na conferência da licença, relógio errado, troca de computador, atraso do banco em confirmar o pagamento ou uso acima do previsto.
- **Licença é uma coisa, conexão é outra:** sem internet, a licença continua valendo e o programa funciona, inclusive a IA que roda na própria máquina. A IA de um provedor na internet, a busca de publicações e as atualizações precisam de internet, como qualquer serviço on-line; a tela diz "sem internet", nunca "licença".
- **Tudo o que o plano contratado inclui funciona por inteiro**, até o fim do período pago, sem trava escondida nem função que para no meio do uso.
- **Uso acima do previsto (32.6):** gera aviso e conversa com o cliente, nunca bloqueio nem cobrança sem aceite. Preço ou limite só muda na renovação.
- **IA DZ23, quando existir:** a cota é a quantidade comprada. Há aviso com antecedência e, ao acabar, o cliente escolhe entre comprar mais e usar a IA dele. Só a chamada à IA DZ23 espera por essa escolha; o resto do sistema continua, e nada é cobrado sem aceite.
- **Quando o pagamento termina:** avisos antes, os prazos da tabela de 32.4.1 com tudo funcionando e, depois, leitura, exportação e cópia de segurança de todos os dados, com os prazos já cadastrados sempre visíveis. Dado do cliente nunca é retido nem apagado por falta de pagamento sem o prazo e o aviso do contrato (§10.3).
- **O que não é bloqueio comercial:** as proteções de sigilo (§10.1), citação (§8.3), aprovação (§7), isolamento entre empresas e área ainda não validada (§27.4) valem para todos, pagantes ou não, porque protegem o advogado e o cliente dele. A tela sempre diz o motivo e o caminho para seguir, e nenhuma delas pode ser usada para vender plano. Função que ainda não foi liberada não é vendida.

### 32.2 Chave própria de IA (RQ-48)

Entra no gateway de modelos da F4. Regras [R]:

- **Cadastro:** por empresa, só pelo `admin_empresa`, com registro na auditoria e **MFA novo, sem janela** (§7), também para trocar, apagar ou autorizar o complemento pela IA DZ23. Os demais administradores e o próprio usuário são avisados de cada mudança. A chave é validada ao gravar, guardada cifrada no cofre de segredos (§6 e §10.3) e nunca mais exibida (só os quatro últimos caracteres); não vai para log, para o navegador depois de salva, nem para o MCP; mensagem de erro do provedor é filtrada antes de ser registrada ou exibida. Trocar e apagar valem na hora: tarefa na fila ou em execução confere a chave vigente antes de cada chamada e nunca usa a antiga; chamada ainda não enviada é cancelada. Para chamada que o provedor já recebeu, o sistema interrompe a espera e descarta a resposta sem gravar o conteúdo (fica só o registro técnico na auditoria), mas **não consegue desfazer** o processamento nem a cobrança do lado do provedor; a tela avisa isso e recomenda revogar a chave também no painel do provedor. A eliminação da empresa destrói também as chaves de IA (§10.3).
- **Provedores:** na Nuvem, só os da lista aprovada no G3, que é a mesma lista de destinos permitidos dos workers (§6.1). Endereço de provedor informado pelo cliente não é aceito na Nuvem. Agregador segue a regra de 32.2.1 em qualquer forma de uso: chave própria, conta, IA DZ23 ou Edição Local.
- **Modelos:** a escolha é automática e econômica por padrão, com opção de escolher à mão (§9.1, RQ-89a e RQ-89b); cada função (§9) tem uma lista de modelos homologados na avaliação de §13. Modelo fora da lista funciona, mas o aviso "modelo não homologado: qualidade não avaliada" aparece no painel, na Sala de Debate, no editor e na fila de aprovação, e os resultados de §13 não valem para ele. O modelo informado na resposta do provedor é conferido com o pedido; se divergir, vier vazio ou não puder ser identificado, a resposta é descartada (§26). O manifesto da versão aprovada (§7) registra o modelo, a origem da IA (chave própria ou IA DZ23) e se era homologado.
- **Embeddings:** rodam num modelo padrão da plataforma, na nossa infraestrutura na Nuvem e na máquina do escritório na Edição Local, nunca na chave do cliente. Assim, trocar de provedor não invalida o índice de busca.
- **Debate e simulação** exigem pelo menos dois provedores distintos, com a distribuição de papéis de §9 e §31.3. Com chave de um só provedor, ficam indisponíveis, a não ser que a empresa tenha a IA DZ23 e autorize completá-los com ela, desde que o provedor por trás da IA DZ23 seja diferente do provedor do cliente.
- **Sem troca silenciosa:** chave recusada, sem saldo ou provedor fora do ar geram estado claro ("o provedor recusou a chave ou o saldo"). O gateway nunca troca de provedor, de modelo, nem passa para a IA DZ23 sem autorização registrada da empresa (regra nascida do incidente de §26).
- **Proteções que não mudam com a chave:** pseudonimização e inspeção de payload (§10.2), teto de contexto (§5.6), validador de citações (§8), regra de completude (§3) e os **bloqueios de §10.1**: dado sensível, dado de criança e adolescente e segredo de justiça seguem as mesmas travas, com chave própria ou não.
- **Custo e teto:** a fatura é do provedor. O controle é por **teto em tokens**, por empresa e por processo; o painel mostra também a estimativa em reais, identificada como estimativa, só para modelo com preço registrado. O teto em reais de §9 e a conciliação com a fatura valem para o uso pago pela DZ23 (RQ-12).
- **LGPD:** com chave própria, é o escritório quem contrata o provedor (§10.1). A regra de §10.1 continua obrigatória: só entra na lista aprovada o provedor cujos termos de **uso por API** foram conferidos no G3 quanto a não treinar com os dados, retenção, contrato de tratamento e transferência internacional, com registro do tipo de conta exigido. Como a conta é do cliente, o `admin_empresa` declara, antes de ativar, que a conta dele é desse tipo e está configurada assim; sem o aceite registrado, a chave não é usada. Quando o provedor permite conferir o tipo da conta, o sistema confere e o resultado prevalece sobre a declaração; plano gratuito ou que permita treino é recusado quando o provedor informa isso; quando não informa, vale a declaração, com o guia que mostra onde conferir, e a chave só recebe o nível 4 da matriz de §10.1 até o `admin_empresa`, com MFA novo e registro, anexar o comprovante do tipo de conta. A declaração só basta aqui, e não na conta pessoal de 32.2.1, porque quem declara é a empresa que contratou o provedor. ROPA e RIPD registram o arranjo.
- **Conexão por conta do provedor (OAuth), em vez de chave:** regras em 32.2.1 (RQ-53).
- **Isolamento:** a chave de uma empresa nunca atende a outra.

### 32.2.1 Entrar com a conta de IA do cliente (RQ-53)

Substitui, por decisão do dono de 27/12/2026, a regra anterior que proibia em qualquer caso o uso da assinatura do cliente. A regra agora é: **vale o que o provedor autoriza por escrito para aplicativo comercial de terceiros.** Situação lida nas páginas oficiais em 27/12/2026 [H até o G3]:

| Provedor | Entrar com a conta | Situação para o DZ23 |
|---|---|---|
| OpenAI (ChatGPT) | Programa oficial "Sign in with ChatGPT", com **duas permissões separadas**: identidade (entrar) e uso do plano (gastar a cota do usuário) | O dono informou em 27/12/2026 que já tem autorização. Entra no primeiro lançamento, pelo caminho que ela descrever, depois do registro no G3 |
| OpenRouter | Autorização oficial com PKCE, que entrega uma chave da conta do cliente | Pode ser usado, pago com os créditos do cliente, depois do G3 e do fechamento da RQ-53; até lá, opção oculta |
| Google (Gemini) | OAuth oficial da API, ligado a um projeto no Google Cloud | Avaliar no G3; a chave de API é o caminho mais simples. Reaproveitar a entrada do Gemini CLI viola os termos |
| Anthropic (Claude) | A regra pública não permite que um aplicativo de terceiros ofereça a entrada do Claude nem encaminhe pedidos pela assinatura; permite oferecer o **Claude Code sem modificação**, com termos comerciais aceitos e cada cliente entrando na própria conta | O dono informou em 27/12/2026 que já tem autorização. Entra no primeiro lançamento, pelo caminho que ela descrever, depois do registro no G3 |

Regras [R]:

- **Registro da autorização no G3:** o documento fica com o dono, fora do repositório. O G3 anota só provedor, data, validade e se ela cobre estes cinco pontos: produto **pago**; uso da **conta do cliente** (e não só chave); trabalho **jurídico**, que não é programação; caminho técnico permitido; tratamento dos dados, inclusive não treinar. Ponto não coberto fica desligado; o resto segue. Autorização vencida ou revogada desliga a conexão no próximo contato com a lista assinada de provedores, com aviso e a chave de API como alternativa (teste negativo de validade vencida e de cobertura parcial).
- **Comandar o programa oficial já instalado no computador** (como faz o T3 Code, `pingdotgg/t3code`, MIT, gratuito, lido em 27/12/2026) é tecnicamente possível, mas a licença do código não autoriza o uso da conta: a OpenAI informa que a entrada do Codex app-server nunca foi permitida a serviço comercial e indica o "Sign in with ChatGPT". Só é usado se a autorização registrada citar esse caminho. Nesse caso, o cliente entra na conta pelo programa do próprio provedor, o DZ23 não lê nem copia a credencial, e o programa roda sem ferramentas de arquivo, comando ou rede, em pasta vazia, só com texto já inspecionado, e mantém os níveis de §10.1, o teto e a trilha.
- **Só o fluxo oficial do provedor**, com registro do aplicativo do DZ23. Proibido reaproveitar a credencial de outro programa, pedir senha ou copiar sessão do navegador. Provedor sem autorização escrita registrada no G3 não aparece como opção.
- **Isolamento:** o cofre e toda consulta de credencial usam a chave (usuário, empresa), e a empresa da credencial tem de ser a da sessão ou da tarefa, inclusive em fila, tarefa agendada, retomada e renovação de token. Quem trabalha em duas empresas conecta a conta em cada uma, separadamente.
- **A conta é da pessoa:** a credencial pertence ao par (usuário, empresa) e só atende às ações que aquele usuário pediu; nunca é compartilhada com colega nem usada para tarefa de outro usuário ou da empresa. Conta ou chave da empresa continua na RQ-48. Se a autorização do provedor entregar uma chave, como no OpenRouter, a chave também fica presa ao usuário que autorizou.
- **Entrar não é autorizar o uso:** identidade e uso do plano têm consentimentos próprios. Só a permissão de uso, conferida na resposta do provedor, libera a chamada à IA; conta apenas identificada mostra "uso do plano não autorizado". A identidade nunca substitui a entrada no DZ23 (§31.12).
- **Quem libera:** o `admin_empresa` habilita cada provedor para a empresa; depois, cada usuário decide se conecta a própria conta. As duas ações exigem MFA novo e ficam na auditoria.
- **Guarda:** PKCE e `state` presos à sessão e à empresa. Na Nuvem, credencial cifrada no cofre do servidor; na Edição Local, no cofre do sistema operacional da máquina que faz as chamadas. No modo escritório da Edição Local, a entrada com conta pessoal fica **desligada**, para que uma máquina não guarde credenciais de várias pessoas: o cofre tem só a chave da empresa (ou nada, com modelo local ou IA DZ23), e o teste prova que não há credencial pessoal nele. Nunca na interface, em log ou no MCP. Desconectar e perder o vínculo com a empresa seguem o prazo de §31.12.
- **LGPD e sigilo:** vale tudo o que 32.2 exige da chave própria. Conta cujo tipo permita ao provedor treinar com o conteúdo, ou cujos termos não atendam a §10.1, não é aceita, mesmo que a entrada funcione. São três estados: provedor e tipo de conta aprovados no G3 **e confirmados pelo sistema** (uso liberado com dado de caso, depois do aceite do `admin_empresa`); tipo que não dá para confirmar (**bloqueado para dado de caso**; declaração não supre); provedor ou tipo reprovado (oculto). O arranjo entra no ROPA e no RIPD.
- **Limite do plano:** acabou a cota, a tarefa pausa com estado próprio ("o limite da sua conta de IA acabou") e pode ser retomada. Nunca passa para outra conta, para créditos pagos ou para a IA DZ23 sem autorização registrada.
- **Agregador:** serviço que repassa a chamada também trata os dados. Por isso, **o agregador e o provedor final** precisam estar aprovados no G3 (contrato, não treinar, retenção, transferência internacional). O destino é travado **antes do envio**: um só provedor final por chamada, sem alternativa automática e com a política de dados exigida; se a interface do agregador não garantir isso, ele não é habilitado. Resposta sem provedor final identificado, ou diferente do pedido, é descartada, o caminho é bloqueado e abre-se incidente (§17). Para a regra de dois provedores distintos, conta o provedor final.
- **Provedor que muda a regra:** se a autorização for retirada, a conexão é desligada para todos e a tela oferece chave de API ou IA DZ23, sem troca automática.

### 32.3 IA DZ23 opcional (RQ-49)

Fora do primeiro lançamento (MC8): entra com a Nuvem e, se o dono quiser, depois também no programa para PC. A empresa contrata a IA junto com a plataforma. Vale a economia de §15: cota por processo, por faixa de tamanho, e cota de debates e simulações; teto de gasto definido pela empresa; estimativa antes de ação cara (ADV-07a). Só é oferecida depois da medição de custo do G6 e da aprovação dos valores pelo dono; antes disso, a ativação é recusada pelo servidor.

### 32.4 Programa para PC (Edição Local)

É o primeiro produto (OR4). Tudo fica no computador do cliente.

- **O que é:** um programa para Windows, com **um só instalador** e uma só versão. A API, o banco e os arquivos rodam na máquina do advogado. O uso é pela janela do programa (§29.5), sem exigir navegador nem conhecimento técnico. Os autos entram no cofre do programa, cifrados; não são arquivos soltos no computador.
- **Sozinho (padrão):** tudo na mesma máquina, sem abrir acesso pela rede.
- **Conectado a outro programa, por código e com autorização (G-LOCAL-2):** o programa que guarda os dados chama-se aqui **PC central**, e o que acessa, **PC conectado**. Há dois alcances, à escolha de quem guarda os dados:
  - **casos escolhidos:** um advogado libera ao colega só os casos que quiser, para ver ou para trabalhar, com prazo opcional. O colega continua com os casos dele no próprio programa;
  - **escritório inteiro:** a equipe trabalha num só PC central, com o papel de cada um (§2). Quem já tinha casos no próprio programa pode passá-los para o central por exportação e importação conferidas, ou mantê-los separados.
- **Sem cópia entre programas:** o caso compartilhado **continua só na máquina de quem o guarda**; o outro trabalha nele pela rede. Não há sincronização nem duas versões do mesmo caso.
- **Cada pessoa com o próprio cadastro:** o central confere, sem internet, a assinatura do cadastro de quem se conecta. Cadastro vencido, depois do prazo de 32.4.1, só lê. A autoria é sempre de quem fez.
- **Autorização e sigilo:** casos escolhidos são liberados pelo `advogado` responsável; o escritório inteiro, pelo `admin_empresa`; os dois com MFA novo e com a lista exata do que será alcançado na tela. Caso em segredo de justiça, inquérito sigiloso ou caso com criança, adolescente ou vítima protegida **nunca entra pelo alcance geral**: exige a liberação do responsável, caso a caso. **Entre escritórios diferentes a conexão fica desligada até a checagem de conflito da RQ-31 estar entregue**; depois disso, só existe o alcance de casos escolhidos, com essa checagem obrigatória e **todas as regras de entrega a pessoa de fora de §10.1**: documento por documento, conferência antes, contrato e registro no ROPA, procuração ou substabelecimento em segredo de justiça, e endereço, contato e rotina de vítima protegida nunca. Exportar ou baixar é permissão à parte, desligada por padrão. Fora dos casos liberados, busca, contagem, nomes e avisos não revelam nada. Retirar a autorização vale na hora e fica na trilha dos dois lados, sem dado de caso no lado de quem perdeu o acesso.
- **IA em caso compartilhado:** usa a chave da empresa (RQ-48) ou o modelo local de quem guarda o caso, e só se ele autorizar, nunca a conta pessoal dele (RQ-53); a chave nunca passa para o outro programa.
- **PC central:** guarda processos, clientes, prazos, modelos, trilha e a chave de IA; faz o OCR, a busca e as chamadas à IA. Roda como serviço do Windows, mesmo sem ninguém com a sessão aberta (no modo de senha de abertura, depois que ela é digitada). Precisa estar ligado para os outros trabalharem nos casos dele: o programa avisa, oferece desligar a suspensão automática e recomenda uma máquina que fique ligada.
- **PC conectado:** dos casos de outro programa, não guarda autos, minutas nem chave de IA (só o temporário cifrado do texto ainda não salvo, descrito abaixo), e nunca fala direto com o banco dele.
- **Conectar (pareamento):** o central gera um código de uso único e validade curta, que leva também a impressão digital do certificado dele. O outro programa confere essa identidade **antes** de responder e prova que conhece o código sem enviá-lo aberto, ligado à chave pública da própria máquina. Na tela de quem autoriza aparecem nome da pessoa, do computador e um número de conferência igual nas duas telas; só com os dois números iguais a pessoa aprova. Pedido concorrente com o mesmo código cancela os dois. Cada máquina recebe credencial própria, guardada no cofre do Windows. Central falso é recusado.
- **Trabalho ao mesmo tempo:** gravação sobre versão antiga nunca apaga o trabalho do outro: quem salva depois vê a diferença e decide. A aprovação continua presa ao hash da versão (§7).
- **Central desligado ou rede caída:** a tela diz "PC central fora do ar", guarda o texto que está sendo escrito e salva quando a ligação volta, mesmo que seja preciso entrar de novo. Com a ligação ativa, o rascunho é salvo no central a cada poucos segundos. Sem ela, só o trecho ainda não salvo vai para um arquivo temporário cifrado, cuja chave fica **no central** e, no outro computador, só na memória: se o programa cair, ele só é aberto depois que a pessoa entra de novo no central, e é preso à pessoa e ao caso, nunca é mostrado nem salvo por outra que entrar naquele computador e é apagado ao salvar, ao retirar a autorização ou em 7 dias [H]; fechar a janela antes disso avisa que o texto não foi salvo. Sessão vencida esconde o texto da tela até a pessoa entrar de novo. Os casos próprios continuam funcionando. Nenhuma aprovação, exportação ou chamada de IA sobre caso do central é feita sem ele.
- **Quantidade de conexões:** o anunciado é o que foi medido no G-LOCAL-2 (meta de 10 [H]). Passar disso gera aviso, não bloqueio.
- **Máquina mínima e recomendada:** definidas pela LOC-0, por tamanho de processo (§5.6), com e sem modelo local, e conferidas pelo instalador, que avisa antes de instalar. O limite de §5.1 anunciado para o programa é o medido na máquina recomendada; numa máquina mais fraca, demora mais, e a tela mostra a estimativa.
- **IA:** a do cliente, por chave (32.2), por conta (32.2.1) ou por modelo na própria máquina, à escolha dele na instalação e depois nas configurações. A IA DZ23 não aparece no primeiro lançamento (32.3). Aqui o administrador pode informar outro endereço de provedor (serviço direto ou servidor do próprio escritório; agregador, só o aprovado no G3 e com as travas de 32.2.1; endereço que não identifique quem processa não conta como segunda origem no debate), sempre com MFA novo, aceite de LGPD (para endereço remoto **fora da lista do G3**, declaração sozinha não basta: o escritório anexa o contrato ou os termos do serviço; `advogado` ou `revisor` confere e registra, item a item, não treinar com os dados, retenção, região, transferência internacional e responsável; faltando ou vencendo qualquer item, o endereço não recebe dado de caso. Mesmo conferido, só recebe o nível 4 da matriz de §10.1, nunca os níveis 1 a 3. A tela diz que a DZ23 não avaliou o serviço, e tudo vai para o manifesto e o ROPA) e registro na trilha, e com regra de egresso própria: destino remoto só com TLS válido; HTTP só para modelo na própria máquina; redirecionamento recusado; endereço IP final conferido e fixado no momento da conexão (contra troca de DNS); faixas internas e de metadados de nuvem bloqueadas, exceto um endereço da rede local que o administrador cadastre de forma expressa, com MFA novo e com o certificado daquele servidor conferido e fixado no cadastro (certificado próprio é aceito assim; sem TLS, não); endereço de metadados é sempre recusado, mesmo cadastrado. Servidor de IA em outra máquina da rede só recebe o **nível 4**, porque o programa não tem como provar que ele não repassa nada para fora; os níveis 1 a 3 ficam com o modelo na própria máquina do sistema. O modelo que roda na própria máquina escuta só nela, nunca na rede: no modo escritório, os outros computadores usam o modelo **por meio do sistema**, com entrada, permissões e trilha, e nunca falam direto com ele. Debate e análise por ângulos exigem modelos de **duas origens distintas** (desenvolvedores diferentes), que podem ser dois modelos locais; com um só, ficam indisponíveis, com o motivo na tela. A IA DZ23, se contratada, é chamada pela internet como qualquer provedor.
- **Rede e entrada:** o acesso é só pela **rede do escritório**. O central escuta numa única porta, só na interface e no perfil de rede escolhidos (rede pública do Windows é recusada), com TLS e certificado próprio da instalação, conferido em cada PC no pareamento, e exige a credencial do PC **e** a sessão da pessoa. O banco e o modelo local nunca escutam na rede. Sessão com proteção contra requisição forjada; limite de tentativas e bloqueio temporário na entrada; registro das falhas. Entrada e MFA funcionam na própria instalação, sem depender de provedor externo: o MFA básico é o código do aplicativo autenticador, e chave de acesso (passkey) só é oferecida onde funcionar de verdade. A instalação gera uma **chave de recuperação de acesso** do administrador, diferente da chave do backup. O instalador cria a regra do firewall do Windows só para rede privada e só quando a conexão é ligada, e a tela de diagnóstico diz se firewall ou antivírus está bloqueando. O administrador só **libera** um colega a cadastrar MFA novo: quem cadastra é o próprio colega, com a senha dele, e o administrador não vê nem define senha ou segredo. Senha esquecida: o colega pede na própria tela, e só aquela sessão, por até 15 minutos [H], pode definir a senha nova depois que o administrador aprova, com MFA novo e conferindo o número mostrado nas duas telas. O colega ainda precisa do próprio segundo fator, então o administrador não consegue entrar no lugar dele; se perdeu os dois, usa um código de reserva. O administrador único usa a chave de recuperação de acesso. O colega e os outros administradores são avisados, e a aprovação de peças por aquele cadastro fica suspensa por 24 horas [H], salvo se ele usar um dos códigos de reserva dele (dez, de uso único, gerados no cadastro do MFA, guardados por ele e trocáveis a qualquer hora); os avisos aparecem dentro do programa; quem é o único administrador e perdeu o MFA usa a chave de recuperação de acesso; perdidas as duas, a restauração numa máquina limpa com a chave da cópia permite cadastrar novo acesso, com registro permanente na trilha. O cliente guarda essas **duas** chaves; a chave do cofre nunca sai da máquina nem é mostrada. A DZ23 não tem nenhuma delas. **Acesso de fora do escritório** fica desligado: o programa não abre porta na internet e orienta a não abrir; quem precisa trabalhar a distância espera a Nuvem.
- **Limite da prova [R]:** quem administra a máquina pode alterar o que está nela. Por isso a trilha local **não tem** a garantia de §7 contra o administrador (chave em serviço externo, armazenamento que não permite apagar e âncora externa). O produto diz isso com clareza e oferece, como opção, uma âncora externa só de hashes, sem conteúdo, que permite detectar alteração posterior do que já foi ancorado. O manifesto sempre declara a origem: "trilha local, sem âncora externa" ou "trilha local, com âncora externa de hashes".
- **MCP e fontes jurídicas:** o MCP fica desligado na Edição Local até revisão própria; legislação e jurisprudência são atualizadas pela internet em pacotes **assinados**, com chave que pode ser revogada e recusa de pacote adulterado ou mais antigo, e a tela mostra a data-base. **Relógio:** serve só para calcular a idade dessa base, nunca para limitar o uso. A idade é contada da data assinada do pacote até o relógio da máquina; relógio anterior à data do pacote mostra "confira a data do computador" e trata a base como vencida até ser corrigido. Base com mais de 7 dias [H] gera aviso; com mais de 30 dias [H], nenhuma citação recebe `CONFIRMADA`: aparece `INDISPONÍVEL`, com a data-base, e o advogado pode conferir e liberar à mão pela regra de §8.3. **Publicações:** ao religar a máquina, o sistema busca o período perdido; intervalo que a fonte não devolver aparece como "período sem captura: confira no diário oficial" até alguém confirmar.
- **O que o cliente precisa saber antes de escolher [R]:** os trechos enviados à IA saem da máquina para o provedor que ele contratou, a não ser que o modelo rode localmente; a IA do provedor é paga à parte, por ele; os outros PCs só trabalham com o central ligado; áudio e vídeo ainda não são analisados (RQ-77), e imagem solta, como foto de conversa ou nota fiscal, entra como documento com leitura de texto; não há celular nem acesso de fora do escritório, portal do cliente nem avisos por push; publicações e prazos só são capturados com a máquina ligada; a trilha local **não tem** a garantia de prova da Nuvem contra quem administra a máquina, e a âncora externa, quando ativa, só permite detectar alteração feita depois da ancoragem, sem impedir alteração anterior nem exclusão; **o backup é responsabilidade dele**. A tela de instalação e a página de preços dizem isso.
- **Licença:** 32.4.1.
- **Atualização:** o PC central atualiza primeiro e entrega a versão aos conectados; o cliente escolhe a hora, e nada é instalado com texto aberto: o central atende à versão anterior dos conectados até cada um salvar e trocar, e a mudança do banco só acrescenta, de modo que a versão anterior continua gravando e aprovando durante a troca. Pacotes assinados, conferidos antes de instalar, com cópia de segurança cifrada antes e volta automática à versão anterior se falhar, só para versão assinada, não revogada e com a cópia já conferida. Instalar versão mais antiga que a atual é recusado fora dessa volta automática, e a chave de assinatura pode ser revogada.
- **Segurança:** os controles de §6 e a aprovação com MFA e hash de §7, com o limite da prova descrito acima; banco, arquivos e índices cifrados em repouso com chave no cofre do sistema operacional. **Máquina desligada e roubada:** o cofre sozinho não basta, porque pode ser lido no disco por quem tem a máquina. Por isso a instalação oferece dois modos, e um deles é obrigatório: (a) **cifra de disco do Windows ligada, com TPM** (recomendado; o instalador confere e ajuda a ligar), em que o serviço sobe sozinho; ou (b) **senha de abertura**, em que a chave só existe na memória depois que o administrador a digita a cada vez que o computador liga; nesse modo, a instalação desliga a hibernação e o despejo de falha, liga a cifra do arquivo de paginação do próprio Windows (`fsutil behavior set encryptpagingfile 1`, a confirmar na LOC-1) e manda apagá-lo ao desligar, e avisa que queda de energia deixa um risco menor, que só o modo (a) elimina. Nenhum dos dois impede o uso; uma segunda via dessa chave fica na máquina, embrulhada pela chave de recuperação da cópia, para que reparo do Windows ou troca da conta do serviço não tranque os dados para sempre (teste na LOC-6); pastas do programa sem acesso para usuário comum do Windows; serviços com conta própria e permissão mínima; nenhuma telemetria de conteúdo. Suporte remoto só com consentimento e por tempo limitado (§6.1); o relatório de diagnóstico não leva dado de caso, é texto legível, passa por teste negativo com dados pessoais plantados, e o cliente o vê antes de enviar.
- **Componentes distribuídos:** instalar no computador do cliente é **distribuir** software. O G1 é refeito para tudo o que vai no instalador (banco, OCR, leitor de PDF, bibliotecas), com SBOM e avisos de licença; componente AGPL ou sem licença clara não entra sem licença comercial ou parecer. Arquivos usam o disco cifrado do próprio programa, não o MinIO.
- **Desinstalar** nunca apaga os dados sem confirmação própria, com oferta de cópia antes.
- **Backup:** automático, a cada 4 horas com a máquina ligada, que é também o **máximo** configurável (o cliente pode encurtar, não alongar), ao fechar a janela, se houve mudança desde a última, e ao encerrar pelo menu (no desligamento do Windows não há tempo garantido), para um destino fora do PC central escolhido na instalação (disco externo, outra máquina ou pasta sincronizada do cliente). A cópia é consistente entre banco e arquivos e cifrada com uma **chave de recuperação própria**, diferente da que fica no cofre do sistema, gerada na instalação e guardada pelo escritório fora da máquina. A instalação só termina depois que a pessoa **prova que guardou** a chave, digitando parte dela. Ela pode ser trocada a qualquer momento, por exemplo quando quem a guardava sai do escritório, com a segunda via da chave local embrulhada de novo, cópia nova cifrada pela chave nova e rotina guiada para apagar as antigas, que a pessoa que saiu ainda conseguiria abrir se tivesse acesso a elas; no uso por escritório inteiro, o programa recomenda um segundo administrador com guarda própria. As cópias são incrementais, conferidas por leitura da cadeia inteira depois de gravadas, com aviso quando a pasta sincronizada deixa arquivo só na nuvem ou em conflito, e ficam **várias versões** (diárias, semanais e mensais [H]); o programa recomenda uma delas em mídia desligada da máquina, porque vírus que sequestra arquivos também alcança disco conectado e pasta sincronizada. Queda de energia durante a gravação não estraga o banco nem a última cópia boa. A tela explica que, sem a chave, a cópia não abre em outra máquina e que a DZ23 não a tem. Teste de restauração guiado e aviso fixo na tela quando a última cópia boa tiver mais de 8 horas de uso da máquina, falhar ou não houver destino em outro disco ou máquina: nesse caso o texto é "se este computador quebrar, você perde os processos". O programa continua funcionando, mas o aviso não some até haver destino externo.
- **G-LOCAL-1 e G-LOCAL-2 fecham** quando todas as linhas MUST de cada um estão `CI_VERIFIED` ou `PASS`, com revisão do portão (§29.3), ROPA e RIPD da Edição Local e restauração testada em máquina limpa. O **G-LOCAL-1** fecha com os testes negativos automáticos de RQ-50 a RQ-52 e RQ-86. O pentest da aplicação instalada (entrada, administração, chave de IA e saída para a internet), do instalador, da licença e da atualização é um só e fecha no **G-WEB-3**. O **G-LOCAL-2** inclui pentest da rede: pareamento, central falso, PC retirado, escuta de tráfego e acesso direto ao banco. Resultados: `PROGRAMA_PC_10_DE_10` com o G-WEB-3 e `EDICAO_LOCAL_10_DE_10` com o G-LOCAL-2.

### 32.4.1 Licença por cadastro (RQ-51 e RQ-86)

- **O que se compra:** cadastros, por mês ou por ano. **Cada pessoa que entra no programa tem o seu**, com nome, usuário e papel próprios; cadastro não é dividido entre pessoas. O número de computadores não é contado nem cobrado.
- **Sozinho ou em rede:** quem trabalha sozinho compra um cadastro. Num escritório, cada advogado tem o dele, comprado por ele ou pelo escritório numa conta só. Usar em rede (32.4) é uma possibilidade do programa, sem plano nem preço próprio.
- **O que vem junto:** o programa, as atualizações e a base jurídica atualizada durante o período pago.
- **Nas máquinas da pessoa:** o mesmo cadastro pode ser instalado nos computadores dela, por exemplo no escritório e no notebook, sem pagar mais. A tela avisa antes que **os dados não passam sozinhos de um para o outro**: cada instalação tem os próprios casos, a não ser que uma se conecte à outra (32.4). O cadastro é pessoal e não pode ser usado por duas pessoas.
- **Uma sessão por cadastro em cada PC central** (nas instalações próprias, cada uma com os seus casos, o uso ao mesmo tempo é livre)**:** entrar em outro computador da rede encerra a sessão anterior, com aviso, depois de guardar no central o texto que estava aberto.
- **Duas identidades:** o número da **licença** vai na cópia de segurança; o número da **instalação** nasce em cada máquina, fica no cofre do Windows e nunca é copiado. É por isso que uma cópia restaurada em outra máquina é reconhecida, entra no prazo de máquina não confirmada da tabela e não é recusada.
- **Arquivo de licença assinado:** há **um por cadastro**, com sequência própria, e vale só nas instalações confirmadas daquela pessoa. Cada instalação cria o próprio par de chaves, a chave privada nunca sai da máquina nem é copiada, e o arquivo lista as **chaves públicas das instalações confirmadas**. Máquina nova manda só a chave pública dela, e a confirmação do titular gera um arquivo novo. Diz o cadastro por identificador opaco, a **data até quando está pago**, a emissão e a sequência. Assim, qualquer PC central confere sem internet se quem se conecta tem cadastro em dia, mesmo vindo de outra instalação, e um arquivo emprestado não serve em outra máquina. Conectar-se ao programa de outro escritório exige instalação já confirmada. No mesmo escritório, cadastros pagos por contas diferentes convivem. Nome, e-mail e OAB não vão no arquivo.
- **Renovação:** com internet, o programa busca a nova licença sozinho. Sem internet, o cliente baixa o arquivo no site, em qualquer aparelho, e abre no programa. Sem aparelho com internet, usa o **código de renovação** do recibo: cerca de 130 letras e números [H], em grupos com conferência própria, ou o QR do recibo lido pela câmera. O código traz a assinatura da DZ23, o cadastro, a data paga e a sequência; por isso não dá para adivinhar, só vale nas instalações confirmadas daquele cadastro, e usá-lo de novo não soma nada. Ele libera **todo o período pago**, sem contato nenhum do programa com o servidor. Se o servidor de licença ficar fora do ar, a DZ23 publica a extensão geral antes de alguém chegar ao fim do prazo, e o código continua valendo. Assim, quem pagou nunca perde função por falta de contato. O contato leva só o identificador da instalação, a versão, os identificadores opacos dos cadastros e a sequência da licença (teste negativo com inspeção do tráfego).
- **Até a data paga, nada é conferido como condição de uso:** pode ficar o período inteiro sem internet. Única exceção, porque aí não está pago: compra **desfeita** (reembolso, arrependimento ou contestação aceita pelo banco) encerra o período por resposta assinada: devolvido o dinheiro, o cadastro passa direto a leitura, exportação e cópia no próximo contato. Máquina que nunca mais se conecta pode usar até a data do código já emitido: risco aceito, limitado ao período de uma compra. Contestação ainda em análise conta como pago.
- **Fim do período, com um só conjunto de prazos**, usado em 32.1.1, RQ-51, RQ-84 e RQ-86 e guardado como configuração versionada, que só muda com aprovação do dono:

| Situação | Prazo inicial |
|---|---|
| Avisos antes da data | 30, 15 e 5 dias |
| Servidor confirma, em resposta assinada, que não houve renovação | 15 dias corridos com tudo funcionando |
| Nenhum contato com o servidor depois da data | 45 dias de uso com tudo funcionando e aviso diário, que mostra onde digitar o código de renovação |
| Programa instalado em máquina ainda não confirmada | 15 dias corridos com tudo funcionando, antes de confirmar a instalação |

- Pagamento em processamento no banco conta como pago até a resposta. Passado o prazo, **aquele cadastro** fica com leitura, exportação e cópia de segurança; os cadastros em dia do mesmo escritório não mudam em nada. Administrar cadastros, renovar e fazer cópia continua possível para o administrador. Renovar devolve tudo na hora.
- **Relógio:** "dia de uso" é cada dia diferente em que o programa foi aberto depois da data paga, contado um a um; um salto do relógio, de um dia ou de dez anos, soma no máximo um. Por isso relógio adiantado por engano nunca encerra a licença; basta corrigir a data. Relógio atrasado em relação à última resposta assinada mostra aviso e não apaga dias já contados.
- **Contagem fora da cópia de segurança:** os dias contados ficam no cofre do sistema operacional, não no banco; restaurar uma cópia na mesma máquina não zera a contagem.
- **Se o nosso servidor sair do ar:** a DZ23 publica uma **extensão geral assinada**, em endereço alternativo, que o programa aceita sozinho ou por arquivo. Ela vale só para licenças que estavam em dia, ou no prazo da tabela, na data do problema.
- **Resposta ou arquivo** adulterado, repetido, de sequência menor, de outro cadastro ou de chave revogada é ignorado e não derruba a licença em vigor. A troca da chave de assinatura é feita com antecedência, com a chave nova assinada pela antiga.
- **Computador novo, a mais, formatado, quebrado ou roubado:** o cliente faz sozinho, sem custo. Restaura a cópia ou começa vazio, usa por inteiro no prazo da tabela e confirma a instalação pela internet ou por arquivo. As outras instalações dele **não mudam em nada**. Se a máquina foi vendida ou roubada, ele a retira da lista, e ela passa a leitura no próximo contato. **Retirar não é o que protege os dados de uma máquina roubada**, que pode nunca mais ter internet: quem protege é a cifra do disco e do banco, a senha e o MFA. Por isso a tela de máquina roubada também leva o administrador a revogar, no próprio PC central e sem internet, a credencial daquela máquina, o que vale na hora, e guia a pessoa a cancelar a chave de IA no provedor, e a instalação já exige cifra do Windows ou senha de abertura (32.4, Segurança). Confirmar e retirar exige a confirmação do titular e fica registrado, com aviso a ele. Em rede, trocar um computador conectado é feito no central, sem internet.
- **Trocar a pessoa:** quando alguém sai, o administrador encerra o acesso dela. O cadastro só passa para outra pessoa por decisão da **conta que pagou**: se o advogado pagou o próprio, o cadastro vai embora com ele. O histórico, a autoria e as aprovações de quem saiu ficam no nome dela; o novo dono do cadastro nunca herda a identidade.
- **Cadastro emprestado:** o servidor só percebe quando há contato. Muitas instalações (mais de 3 [H]) ou uso ao mesmo tempo em lugares diferentes gera aviso ao titular e contato da nossa equipe. **Nada é bloqueado durante o período pago.** O nome de quem comprou aparece na peça, na trilha e na aprovação, o que por si desestimula o empréstimo.
- **Pessoa além do comprado:** quem já tem cadastro continua; a nova pessoa só entra com mais um cadastro, porque ele ainda não foi pago. Reduzir a quantidade na renovação faz o administrador escolher quem sai; sem escolha, sai o cadastro criado por último, mostrado antes com data, e a escolha pode ser desfeita até o fim dos 15 dias.
- **Risco aceito:** quem ficar sem contato usa por até 45 dias de uso além do pago; repetir a restauração em máquinas novas apagar o cofre ou manter o relógio parado e a máquina sem internet pode esticar isso, mas sem IA pela internet, atualização nem base jurídica nova. Proteção contra cópia nunca é perfeita e, na dúvida, a decisão é a favor do cliente.

### 32.4.2 Site, conta, pagamento e download (RQ-87)

- **O que a DZ23 hospeda:** site público, conta do cliente, pagamento, emissão de licença, download e pacotes de atualização e de legislação. **Nenhum dado de caso** passa por ali.
- **Na conta:** comprar e renovar (mensal ou anual), acrescentar ou retirar cadastros, passar um cadastro a outra pessoa, ver e retirar as instalações de cada um, baixar o programa e o arquivo de licença, nota fiscal, cancelar e pedir reembolso conforme os termos. Tudo sem falar com ninguém.
- **Pagamento:** na página do provedor escolhido pelo dono; o DZ23 não recebe nem guarda dado de cartão. Notificações assinadas e idempotentes; pagamento repetido não gera duas licenças; estorno e cancelamento seguem os termos e as tolerâncias de 32.4.1.
- **Segurança da conta e da assinatura:** MFA para transferir licença, trocar e-mail ou emitir arquivo. As chaves que assinam licença, extensão, programa e pacotes são **distintas**, ficam em cofre próprio (KMS ou HSM), fora do repositório e do CI comum, e cada uso é registrado.
- **LGPD:** na conta e na cobrança, a DZ23 é controladora dos dados do cliente dela. Nos dados de caso do programa para PC, a DZ23 não recebe nada; só atuaria como operadora num suporte remoto autorizado. A confirmar por parecer (§10.1).
- **Piloto:** antes de existir pagamento, o serviço de licença mínimo da LOC-4 atende o piloto, com cadastros criados à mão pela DZ23 e as mesmas respostas assinadas. A conta do cliente, com MFA e autoatendimento, é da SITE-1 e é provada na RQ-87.

### 32.4.3 Como o programa muda as regras da Nuvem

| Regra | Na Nuvem | No programa para PC |
|---|---|---|
| Chaves (§6.1, §10.3) | KMS | Cofre do Windows, na conta do serviço; chave de recuperação com o cliente |
| Trilha (§7) | KMS, armazenamento que não permite apagar e âncora externa | Trilha encadeada e assinada na máquina, com o limite da prova de 32.4 e âncora externa de hashes opcional, oferecida na instalação |
| Arquivos (§5) | S3 | Disco cifrado do PC central |
| Entrada (§31.12) | OIDC com MFA | Entrada e MFA da própria instalação |
| Isolamento (RQ-01) | Entre empresas | Uma empresa por instalação; as mesmas travas de banco continuam, por papel e por caso |
| Fila e cotas (§5.5) | Entre empresas | Entre processos do mesmo escritório |
| Disponibilidade (§17) | Compromisso da DZ23 | Depende da máquina e da rede do cliente; a DZ23 responde pelo programa, pela licença e pelas atualizações |

### 32.4.4 Fatias

| Fatia | Entrega | Portão |
|---|---|---|
| **LOC-0** | **Prova de empacotamento, na abertura de W-2:** num Windows limpo, sem ferramenta de desenvolvimento, sobem banco com busca vetorial, API, worker, OCR e uma janela mínima só de prova; mede memória, disco e tempo com autos de 1 mil, 5 mil e 20 mil páginas; ADR com a forma de empacotar, a máquina mínima e as licenças dos componentes; G1, ROPA e modelo de ameaças da F0-A são atualizados com o que ela decidir. Se um componente não servir, o dono decide antes de o resto seguir | G-WEB-2 |
| LOC-1 | Arquivos cifrados, cofre do Windows e entrada com MFA na instalação, atrás das mesmas interfaces da Nuvem | G-WEB-2 |
| LOC-2 | Janela do programa (§29.5) | G-DESK |
| LOC-3 | Instalador assinado, serviços, reparo e desinstalação | G-LOCAL-1 |
| LOC-4 | Licença, extensão, troca de computador e de pessoa, com um **serviço de licença mínimo** hospedado (emitir, renovar, encerrar, transferir), sem conta nem pagamento; é ele que atende o piloto | G-LOCAL-1 |
| LOC-5 | Atualização do programa e da base jurídica | G-LOCAL-1 |
| LOC-6 | Backup, restauração, chaves de recuperação e eliminação (RQ-25b) | G-LOCAL-1 |
| LOC-7 | Pareamento e rede | G-LOCAL-2 |
| LOC-8 | Trabalho ao mesmo tempo, queda do central e atualização dos conectados pelo central | G-LOCAL-2 |
| LOC-9 | Passar de um computador para escritório e trocar o central com conectados | G-LOCAL-2 |
| LOC-10 | Peça pronta para protocolo (RQ-88a) | G-WEB-3 |
| LOC-11 | Exportação completa de todos os casos (RQ-88b) | FECHAMENTO_PILOTO |
| SITE-1 | Site público completo (§29.3.3), conta, pagamento, emissão de licença e download; começa depois do G-WEB-3 (OR5) | FECHAMENTO_PILOTO |

O CI ganha um trabalho em Windows que instala, usa, atualiza, restaura e desinstala o programa a cada PR que toque nessas partes, com chave de assinatura **de teste**. A assinatura real só acontece no *environment* protegido, com aprovação do dono.

### 32.5 Requisitos

Extensão da matriz de §12, com as regras de §31.4 para prioridade e herança.

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-48 | Chave própria de IA por empresa (32.2) | P5, P1 | MUST | G-WEB-2 | Regras de 32.2. No G-WEB-2, no programa para PC; o que é próprio da Nuvem (lista fechada de endereços) e do MCP é repetido no G-NUVEM. Modelo na própria máquina pode receber todos os níveis de §10.1, e a inspeção prova que nada sai dela nem vai para log. Testes negativos: chave nunca aparece em resposta da API, em log nem no MCP; chave de uma empresa não atende a outra; endereço de provedor fora da lista é recusado na Nuvem; chave inválida ou sem saldo gera o estado próprio, sem troca de provedor, de modelo ou para a IA DZ23; debate com um só provedor fica indisponível; payload continua pseudonimizado; conteúdo do nível 1 da matriz de §10.1 nunca é enviado, o do nível 3 não sai sem a liberação própria nem, quando o provedor não informa o tipo da conta, sem o comprovante, e o do nível 2 não sai no piloto nem que alguém tente liberar; as travas de agregador de 32.2.1 valem para chave própria (destino alternativo barrado antes do envio); chave de plano gratuito conhecido é recusada; papel que não é `admin_empresa` não gerencia chave; cadastro, troca ou exclusão sem MFA novo é recusado; nenhuma chamada nova sai com chave trocada ou apagada, e resposta tardia é descartada sem gravar o conteúdo; erro do provedor não revela a chave; sem o aceite de LGPD a chave não é usada; modelo devolvido diferente do pedido, ou ausente, descarta a resposta |
| RQ-53 | Entrar com a conta de IA do cliente (32.2.1) | P1, P5, P13 | MUST para ChatGPT e Claude; SHOULD para os demais | G-WEB-3 | Regras de 32.2.1, provadas no CI com provedor simulado; `PASS` manual com conta real de cada provedor aprovado. Testes negativos: provedor sem autorização registrada não aparece nem aceita chamada; credencial de um usuário nunca atende a outro, à empresa nem a tarefa agendada por terceiro; usuário com vínculo nas empresas A e B: a credencial conectada em A é recusada em toda chamada, fila, retomada e renovação de B; perder o vínculo revoga no prazo de §31.12; conta pessoal é recusada no modo escritório da Edição Local; agregador que tente outro destino é barrado antes do envio; resposta forjada ou de outra sessão é recusada; identidade conectada sem a permissão de uso do plano não faz chamada; credencial não aparece na interface, em log nem no MCP; tipo de conta não confirmado ou termos reprovados não recebem dado de caso, mesmo com declaração; os níveis da matriz de §10.1 são respeitados; cota esgotada pausa sem trocar de conta nem de provedor; agregador sem provedor final identificado tem a resposta descartada e não conta como segundo provedor no debate; desconexão vale na hora. **A obrigação é condicional:** com a autorização registrada e cobrindo os cinco pontos de 32.2.1, a linha bloqueia o G-WEB-3; a opção nasce desligada, e o servidor só a liga com esse registro. Provedor cuja autorização não esteja registrada no G3, ou não cubra o uso, fica oculto e `BLOQUEADO_POR_DONO`, sem bloquear o portão; a chave de API continua funcionando |
| RQ-49 | IA DZ23 opcional, com cota e teto (32.3) | P5 | SHOULD | G-NUVEM | Cota e teto respeitados; cota esgotada não afeta o resto do sistema nem gera cobrança sem aceite (parte da RQ-84); estimativa antes de ação cara; custo conciliado com a fatura do provedor (RQ-12). Testes negativos: ativação ou chamada sem valores aprovados é recusada; ao atingir cota ou teto, só a chamada à IA DZ23 espera a escolha do cliente (comprar mais ou usar a IA dele), sem cobrança extra, e o resto do sistema continua |
| RQ-50 | Programa para PC em um computador: instalação e operação (32.4) | P5, P13 | MUST | G-LOCAL-1 | Instalação limpa numa máquina sem ambiente de desenvolvimento, pelo protocolo de uso de §29.3.4, com o instalador assinado; aviso de pouco espaço em disco antes de o banco parar, com orientação para liberar; nenhuma porta acessível pela rede (teste negativo); troca de MFA de colega: liberação sem MFA novo do administrador é recusada, o administrador não vê o segredo nem conclui a troca de senha ou de MFA de outra pessoa (teste negativo, inclusive com pedido vencido ou de outra tela), os avisos aparecem ao colega e aos outros administradores, a aprovação fica suspensa por 24 horas [H] e só o código de reserva, de uso único, dispensa a espera; IA do cliente por chave ou modelo local, e a IA DZ23 não aparece no primeiro lançamento; provedor remoto sem MFA novo ou sem aceite de LGPD é recusado; endereço remoto fora da lista do G3 sem contrato anexado, com item de conferência faltando ou vencido, ou só com declaração, não recebe dado de caso, e conteúdo dos níveis 1 a 3 nunca vai para ele; o manifesto declara a origem da trilha, e a inspeção do tráfego da âncora prova que só saem hashes; jornada do piloto completa; sem internet, tudo funciona menos o que depende dela, com o modelo local respondendo e a IA remota mostrando "sem internet"; os avisos obrigatórios de 32.4 aparecem antes da instalação; entrada e MFA sem internet; destino interno não cadastrado é recusado, inclusive por troca de DNS, e endereço de metadados é recusado mesmo cadastrado; redirecionamento, HTTP remoto e TLS inválido no provedor são recusados; o MCP fica desligado; debate com modelos de uma só origem fica indisponível; as travas de agregador de 32.2.1 valem para provedor remoto; usuário comum do Windows não lê os arquivos do programa; desinstalar não apaga dados sem confirmação; SBOM e avisos de licença no instalador |
| RQ-51 | Licença no programa e atualização (32.4.1) | P5 | MUST | G-LOCAL-1 | Inspeção do tráfego prova que nenhum dado de caso, nome ou e-mail sai pela licença, pela consulta da situação da área ou pelo endereço alternativo. Testes de que **nada para** com cliente em dia: 7, 31, 90 e 364 dias sem internet dentro do período pago, servidor fora do ar, resposta com erro, pagamento em processamento, relógio adiantado e atrasado, máquina reiniciada. Depois da data: com resposta assinada de término, tudo funciona por 15 dias; sem contato, por 45 dias de uso; só então o uso se limita a ler, exportar e copiar, com os prazos visíveis; renovar pela internet, por arquivo ou pelo código do recibo devolve tudo na hora; quem pagou e está sem nenhum contato há 60 dias de uso digita o código e usa por inteiro até o fim do período pago; código de outro cadastro, usado em instalação não confirmada, de sequência menor ou adulterado é recusado, e o mesmo código digitado duas vezes ou depois de restaurar cópia não estende a data; salto do relógio de 1 dia, 1 ano e 10 anos soma no máximo um dia de uso; restaurar cópia antiga na mesma máquina não zera a contagem; extensão geral assinada é aceita, e recusada para licença já encerrada antes do problema; reembolso encerra pela regra de 32.4.1, e contestação em análise não. O tempo é simulado por relógio injetável que só existe no build de teste, e um teste prova que ele não está no programa distribuído. Resposta ou arquivo adulterado, repetido, de sequência menor, de outro cadastro ou de chave revogada é ignorado e não derruba a licença em vigor. Atualização adulterada, assinada por chave revogada ou mais antiga é recusada; falha de atualização volta à versão anterior, com o banco íntegro. Situação da área conforme §27.4: suspensão recebida desliga só a IA daquela área; sem contato, avisos e confirmação do advogado nos prazos previstos. Pacote de legislação ou jurisprudência adulterado, assinado por chave revogada ou mais antigo é recusado; base vencida, ou relógio anterior à data do pacote, não confirma citação e permite a liberação humana de §8.3 |
| RQ-84 | Regra "pagou, usou" (32.1.1) | P1, P5, P13 | MUST | FECHAMENTO_PILOTO, antes da primeira venda | Testes de que cliente em dia não perde nenhuma função do plano com: serviço de cobrança ou de licença fora do ar, confirmação de pagamento atrasada, uso acima do previsto e troca de computador; a exportação completa da RQ-88b funciona com a licença vencida; fim do pagamento segue exatamente a tabela de prazos de 32.4.1 (mesmo teste da RQ-51) e depois permite ler, exportar e copiar; toda proteção que impede uma ação mostra o motivo e o caminho para seguir, e nenhuma oferece plano ou pagamento |
| RQ-52 | Edição Local: backup e restauração | P5 | MUST | G-LOCAL-1 | Cópia automática no intervalo e no destino escolhidos, consistente entre banco e arquivos, feita com o programa em uso; intervalo acima de 4 horas recusado; aviso fixo depois de 8 horas de uso sem cópia boa, quando falha e quando não há destino fora da máquina; perda simulada da máquina inteira recuperada pelo destino externo com, no máximo, o último intervalo perdido; cópia ilegível sem a chave de recuperação (teste negativo); restauração em máquina limpa com ela, pelo protocolo de uso de §29.3.4, conferida caso a caso, com tempo medido numa massa padrão e publicado por tamanho (sem prometer as metas da Nuvem); desligamento forçado (processo morto e máquina virtual desligada) durante gravação e durante cópia, sem perda do que já estava salvo; versão anterior recuperada quando a última cópia está cifrada por terceiro ou corrompida; troca da chave de recuperação; instalação que não avança sem a prova de guarda; aviso de backup velho; a chave de recuperação de acesso não abre a cópia, e a do backup não recupera o acesso na máquina em uso, só numa restauração limpa, com registro permanente (testes negativos); recuperar o acesso exige cadastrar MFA novo, encerra as sessões, fica na trilha e troca a chave usada, e chave inválida ou já usada é recusada |
| RQ-85 | Programas conectados por código (32.4) | P1, P2, P5, P13 | MUST | G-LOCAL-2 | A mesma pessoa em dois computadores da rede encerra a sessão anterior sem perder texto. Em rede real com pelo menos 3 computadores e 3 cadastros, nos dois alcances: pareamento com código, número de conferência e MFA; duas pessoas no mesmo caso sem perda de trabalho; central desligado, rede caída e volta, sem perder o texto aberto e com os casos próprios funcionando; meta de 10 conexões medida, e só o número medido é anunciado; casos passados ao central com contagem e hash conferidos; central atualizado com texto aberto no outro lado, na versão anterior, que salva, aprova e só depois troca de versão; queda do programa e de energia no meio da digitação, com o central fora do ar, recuperando o texto depois da entrada e deixando no disco só o temporário cifrado, ilegível sem o central. Testes negativos: caso não liberado não aparece em busca, contagem, aviso, erro nem trilha; prazo vencido e autorização retirada; cadastro sem licença válida; computador retirado ou perdido, cujo acesso ao central acaba na hora; `admin_empresa` sozinho incluindo caso sigiloso no alcance geral; qualquer conexão entre escritórios enquanto a RQ-31 não estiver ativa; código vencido, repetido, adivinhado ou disputado por outra máquina; central falso; certificado trocado; credencial copiada; acesso sem TLS, em rede pública, direto ao banco ou ao modelo local; sessão repetida, requisição forjada e força bruta; uso da chave de IA do outro sem autorização; conta pessoal de IA recusada no escritório inteiro; busca em disco no PC conectado não encontra autos, minuta nem chave de caso alheio, inclusive no perfil do navegador embutido e depois de queda do programa, salvo o arquivo exportado pela pessoa; central que muda de endereço na rede é reencontrado e conferido pelo certificado, sem novo código; a mesma credencial em uso em duas máquinas é recusada e avisada (chave não exportável do Windows, com TPM quando houver; sem TPM, teste próprio da detecção, porque a cópia por quem administra a máquina não pode ser impedida) |
| RQ-86 | Licença por cadastro, computadores e troca de pessoa (32.4.1) | P5, P13 | MUST | G-LOCAL-1 | Contra o serviço de licença mínimo da LOC-4: um cadastro vencido não afeta os outros da mesma instalação; segunda sessão do mesmo cadastro na mesma máquina encerra a anterior sem perder texto (entre computadores, na RQ-85); duas instalações do mesmo titular funcionam por inteiro ao mesmo tempo; máquina nova funciona por 15 dias antes da confirmação; máquina retirada passa a leitura no próximo contato; nos dois modos de proteção (cifra do Windows com TPM ou senha de abertura), o disco da máquina desligada normalmente, lido por fora, inclusive arquivos de paginação, hibernação e despejo do Windows, não revela dado de caso nem chave de IA; instalação sem nenhum dos dois não conclui; pasta do programa copiada para outra máquina não abre; cadastros de contas pagadoras diferentes na mesma instalação; arquivo de licença de outra pessoa é recusado; excesso de instalações só gera aviso; passar o cadastro a outra pessoa só pela conta que pagou, e preserva autoria e aprovações de quem saiu, e a nova aprova só em nome próprio, nunca no de quem saiu (teste negativo); pessoa além do comprado não entra e não afeta as outras; reduzir a quantidade respeita a escolha do administrador e pode ser desfeita no prazo; confirmação ou retirada de instalação sem o titular é recusada; antes da SITE-1, ela é o MFA do administrador no programa mais um código enviado ao contato já cadastrado, com registro de quem emitiu e aviso ao titular (a conta de autoatendimento é provada na RQ-87); arquivo e tráfego sem nome, e-mail ou OAB; nenhuma tela conta ou cobra computadores; toda troca fica registrada |
| RQ-88 | Peça e dados prontos para usar fora do programa: **RQ-88a**, peça com o timbre do escritório, em DOCX e PDF/A, dividida pelo tamanho que o advogado informar; **RQ-88b**, exportação completa de todos os casos de uma vez, em formatos abertos | P1, P13 | MUST | RQ-88a no G-WEB-3; RQ-88b no FECHAMENTO_PILOTO | RQ-88a: só peça aprovada sai sem marca de rascunho (§8.3); PDF/A validado por ferramenta independente; partes dentro do tamanho, numeradas e sem página perdida; arquivo com assinatura digital nunca é dividido, convertido nem alterado (teste negativo com PDF assinado de exemplo); os limites por tribunal ficam para a RQ-57. RQ-88b: originais, peças em DOCX e PDF, dados em CSV e JSON e índice legível, com contagem e hash conferidos; retoma se for interrompida; exige MFA, respeita papel e sigilo e funciona com a licença vencida; sai num arquivo cifrado com senha, em formato que abre sem o DZ23; sair sem cifra exige escolha expressa, com aviso e registro; nenhum temporário fica em claro |
| RQ-89b | Economia e qualidade do automático | P1, P5 | MUST | G-WEB-3 | Relatório, na avaliação de §13, comparando o automático com o modelo forte em tudo: carga sintética, modelos, versões e tabela de preços fixados e registrados antes; meta de gastar pelo menos 40% menos [H] sem ficar abaixo do piso de qualidade de cada tarefa. O portão exige o relatório; tarefa que não atingir o piso com modelo barato passa a usar o nível acima |
| RQ-89a | Escolha automática e econômica do modelo (§9.1) | P1, P5, P13 | MUST | G-WEB-2 | Sem configurar nada, cada tarefa usa o modelo mais barato da lista inicial homologada na F0 (G6), entre os ligados pelo cliente; as quatro opções funcionam por tarefa, caso e geral; subir de nível refaz só o trecho, uma vez, no mesmo provedor e dentro do teto; página já lida não é cobrada de novo, mas é relida se mudar o estado de sigilo dela; assinatura da lista conferida, com chave de teste só no CI. Testes negativos: provedor trocado sem autorização; modelo não homologado no automático; gasto acima do teto sem pergunta; debate com uma só origem; nível de sigilo contornado pela troca de modelo; build de produção que aceite lista assinada com chave de teste; lista de modelos adulterada ou de versão anterior à instalada (idade da lista, por si só, nunca bloqueia) |
| RQ-87 | Site: conta, pagamento, licença e download (32.4.2) | P5, P13 | MUST | FECHAMENTO_PILOTO, antes da primeira venda | Compra, renovação, mudança da quantidade de cadastros, transferência, cancelamento, estorno e download de ponta a ponta no modo de teste do provedor. Testes negativos: notificação de pagamento forjada ou repetida; licença de outra conta; conta sem MFA retirando instalação ou passando cadastro; nenhum dado de cartão e nenhum dado de caso no servidor; chave de assinatura ausente do repositório, do CI comum e dos logs; página mostra antes da compra que a IA é paga à parte, que debate, simulação e ângulos pedem dois provedores, o que fica na máquina, a responsabilidade pelo backup e as áreas liberadas |

Estas linhas são definitivas para o G-LOCAL-1 e o G-LOCAL-2: mudar segue o processo de §29.2.

### 32.6 Planos e preços (proposta, ainda não aprovada)

**Os valores propostos não ficam neste documento, porque o repositório é público:** estão com o dono, fora do repositório, e só são publicados depois da medição de custo do G6 e da aprovação dele (§29.6). Até lá, a página de preços mostra "preços em definição" (§29.3.3). O arquivo de configuração de produção só recebe números depois da aprovação: o repositório é público, e número não aprovado não pode ir para o site.

| Plano | Para quem | Cobrança | IA | Quando pode ser vendido |
|---|---|---|---|---|
| **Mensal** | Cada advogado, sozinho ou em escritório | Por cadastro, todo mês | Do cliente | Depois do FECHAMENTO_PILOTO |
| **Anual** | O mesmo | Por cadastro, uma vez por ano, com desconto [H] | Do cliente | Depois do FECHAMENTO_PILOTO |

- **É um produto só, com duas formas de pagar.** O programa é o mesmo nas duas. Computador e rede não aparecem como plano nem como preço. O uso em rede é anunciado só depois do G-LOCAL-2 e não muda o valor do cadastro.
- **Fora dos planos do primeiro lançamento:** ajuda para instalar, como serviço opcional; Nuvem, depois do G-NUVEM, e departamento jurídico, depois do G-ESC-2, ambos com cobrança a definir pelo dono.
- **Mensal ou anual:** o anual é o recomendado na página, sem esconder o mensal.
- **O que a DZ23 gasta no programa para PC:** site, licença, tarifa de pagamento, certificado, impostos, desenvolvimento e **suporte**. IA e armazenamento do caso são do cliente. A queda grande de custo por cliente é esperada [H], mas o suporte de instalação e de rede precisa ser medido no piloto antes de fechar o preço.
- **Fórmula da IA DZ23, para quando existir:** preço mínimo = custo medido no p95 ÷ 0,40, para respeitar a margem bruta de 60% de §15, antes dos impostos. Exemplo com o teto atual de §9: um debate que custe R$ 25 não pode ser vendido por menos de R$ 62,50. Processos são cobrados por faixa de tamanho (§5.6). Nenhum valor com IA incluída é proposto antes do G6.
- **Uso justo da Nuvem com chave própria:** armazenamento, OCR e embeddings rodam na nossa infraestrutura. Cada plano tem um limite de armazenamento e de páginas processadas por mês, definido depois do G6, com aviso ao se aproximar dele; passar do limite não bloqueia nem cobra sem aceite (32.1.1). Para proteger todos os clientes, a fila justa de §5.5 pode deixar **mais lento** um volume fora do comum, com a estimativa na tela, sem recusar nem descartar trabalho. Se esse custo passar de 40% da mensalidade no p95, a mensalidade ou o limite muda antes da venda.
- **Regras:** estimativa antes de ação cara e teto de gasto com IA definido pelo cliente, que ele mesmo pode mudar.
- **Lançamento:** o piloto segue §17 (gratuito ou com desconto, por 4 a 8 semanas), no programa para PC. Proposta para depois dele: desconto por tempo limitado ao escritório piloto que virar cliente. Teste grátis de 14 dias por licença de teste, na máquina do interessado. Os dois dependem de aprovação do dono.

### 32.7 Riscos

| Risco | Mitigação |
|---|---|
| Empacotar banco, OCR e API no Windows ser mais difícil que o previsto | LOC-0 no começo de W-2, antes de construir por cima |
| Suporte de instalação, antivírus, rede e máquina fraca consumir a economia | Instalador que confere a máquina, central de ajuda, diagnóstico sem dado de caso, instalação assistida paga e medição no piloto |
| Cliente comprar sem saber que a IA é paga à parte | Aviso antes da compra, estimativa por processo e guia para criar a chave |
| Perda de dados no PC do cliente | Backup automático fora da máquina, aviso de cópia velha, restauração testada, aviso antes da instalação |
| PC central desligado parar o escritório | Aviso, serviço que inicia com o Windows, texto aberto preservado e orientação de máquina dedicada |
| Cópia ilegal do programa | Licença assinada, valor nas atualizações e no suporte; risco residual aceito, sem prejudicar quem paga |
| **Código em repositório público, hoje sem arquivo de licença,** facilitar a cópia do produto | Decisão do dono antes da primeira venda: tornar o repositório privado ou manter público com licença proprietária; recomendação: privado. Até lá, nenhum segredo nem chave no código, e a segurança da licença não depende de esconder o código |
| Chave de assinatura vazar | Cofre próprio, chaves separadas, uso registrado, troca ensaiada e revogação |
| Escritório trabalhar a distância abrindo porta na internet | Programa não oferece isso e avisa do risco; Nuvem para quem precisa |
| Cliente escolhe modelo fraco e culpa o produto | Lista de modelos homologados e aviso de modelo não homologado |
| Vazamento de chave de IA do cliente | Cofre, nunca exibir, nunca registrar, testes negativos |
| Escritório acreditar que a Edição Local tem a mesma força de prova da Nuvem | Limite da prova avisado antes da instalação e registrado no manifesto; âncora externa opcional |
| Uso da conta de IA do cliente contra os termos do provedor | Só fluxo oficial, com autorização escrita registrada no G3 (32.2.1); senão, chave de API ou IA DZ23 |
| Provedor negar ou retirar a autorização de entrada com conta | A venda não depende dela: chave de API, modelo local e IA DZ23 continuam |
| Mensalidade fixa com custo de armazenamento e OCR crescendo | Limites de uso justo definidos depois do G6 |
| Preço divulgado antes de medir o custo | Tabela marcada como proposta; página em "preços em definição" até a aprovação |

### 32.8 Decisões

| ID | Decisão |
|---|---|
| MC1 | **Substituída em 27/12/2026 pela MC9.** Era mensalidade fixa por usuário, na Nuvem (dono, 24/12/2026) |
| MC2 | IA DZ23 como opção futura, com cota, depois do G6; fora do primeiro lançamento |
| MC3 | Duas edições, Nuvem e Local. A ordem foi invertida pela MC8 |
| MC4 | Chave própria (RQ-48) é MUST do G-WEB-2 |
| MC5 | Preços: só valem depois da medição e da aprovação do dono, e não ficam neste repositório público |
| MC6 | O cliente escolhe a IA dele: chave, conta autorizada pelo provedor ou modelo local; a entrada com conta é a RQ-53 e substitui a proibição geral anterior (dono, 27/12/2026) |
| MC7 | "Pagou, usou": cliente em dia nunca é bloqueado por motivo comercial ou técnico nosso (32.1.1; dono, 27/12/2026) |
| MC8 | **O programa para PC é lançado primeiro; a Nuvem vem depois** (dono, 27/12/2026) |
| MC9 | **Licença por cadastro de advogado, mensal ou anual**; computador e rede não são plano nem preço (dono, 27/12/2026; substitui a ideia de licença por PC do mesmo dia) |
| MC10 | **Os programas podem conversar entre si por código, com autorização**, cada pessoa com o próprio cadastro: casos escolhidos ou escritório inteiro num PC central, como num mercado, com um só instalador (dono, 27/12/2026) |
| OR5 (ver 29.9) | Primeiro o programa, depois o site: o site público volta depois do G-WEB-3 e fecha antes da primeira venda (§29.1; dono, 27/12/2026) |
| MC13 | Entrada com a conta ChatGPT e com a conta Claude do cliente no primeiro lançamento, com as autorizações que o dono informou ter (32.2.1; dono, 27/12/2026) |
| MC12 | Modelo de IA escolhido no automático, o mais barato que dá conta de cada tarefa, com opção de escolher à mão (§9.1; dono, 27/12/2026) |
| MC11 | O mesmo advogado instala nos computadores dele e troca de máquina sozinho, sem custo; prazos de tolerância de 32.4.1 em [H], ajustados no piloto |

**Pendentes do dono** (também em §29.6): contratar a hospedagem mínima de licença e atualização e a guarda das chaves de assinatura, sem as quais o G-LOCAL-1 e o piloto não fecham; decidir se o repositório fica privado antes da primeira venda; comprar o certificado de assinatura de código; escolher o provedor de pagamento; aprovar os termos de licença, cancelamento e reembolso, com parecer; aprovar preços, desconto anual e teste grátis; dizer se estagiário e secretária pagam o mesmo que advogado (até lá, toda pessoa que entra tem um cadastro igual); registrar no G3 as autorizações que já tem para uso da conta ChatGPT e da conta Claude dos clientes (os cinco pontos de 32.2.1).

Ratificação pelo merge do PR que introduz esta seção.
