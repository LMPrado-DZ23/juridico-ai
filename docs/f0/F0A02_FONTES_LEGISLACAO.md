# F0A-02 — Preparação da avaliação de fontes de legislação

Fatia: AP21a-FONTES. Base documental: commit `325afbbb39583c3d189afcf15ff924441984b337`, branch `fatia/ap-21-fontes`. Autor da preparação: Codex. Estado: preparação documental; G5 não encerrado. Revisão documental independente: Carver, concluída no escopo desta preparação; revisões Qwen e Antigravity pendentes. Aceite jurídico: pendente. Versão inicial da preparação: `0f3fea1`; correções posteriores identificadas pelo HEAD do PR #28.

## 1. Escopo, autoridade e evidência

Este documento organiza a avaliação exigida pelo [GOAL](../../GOAL.md), AP-21, e pelo [Plano Mestre](../plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md), §§14.1–14.5, 28.2, 28.3 e 34. Não habilita fonte, conector, provedor nem área. Pesquisa de legislação e jurisprudência pertence ao editor e à conferência de citações (AP-43), sem tela nova. A rastreabilidade está em [F0A-04](F0A04_RASTREABILIDADE_TELAS.md).

| Classe | O que esta entrega contém | Limite |
|---|---|---|
| Evidência local — STATIC | Leitura do Plano §14, GOAL AP-21/AP-42/AP-43 e [G1 existente](G1_LICENCAS.md) | Comprova o conteúdo dos documentos, não a situação atual de terceiros |
| Proposta técnica | Catálogo, ficha e checklist de avaliação abaixo | Ainda não são conector implementado ou ensaio executado |
| Verificação externa — NOT_RUN | Termos, licenças, interfaces, cobertura e disponibilidade reais | Nenhum serviço foi consultado nesta fatia; nenhum endpoint foi presumido |
| Aceite humano — pendente | Recorte do piloto, G3/G4/G5, G7/G8 e revisão independente | Nenhuma assinatura, licença ou aprovação é atribuída por este documento |

O G1 existente registra autoverificação histórica e pendências do acervo de leis e das dependências transitivas. Suas afirmações não substituem inspeção das evidências nem revisão independente. Licença de código não deve ser estendida automaticamente ao conteúdo, à base de dados ou ao direito de redistribuir pacotes.

## 2. Catálogo completo de §14.5 e complementos do plano

Todos os itens têm verificação externa e aceite humano pendentes. Os identificadores abaixo servem apenas a este inventário; não são novos requisitos de produto.

| ID | Fonte candidata descrita no plano | Conteúdo e cobertura a avaliar | Condição e evidência faltante | Origem / uso |
|---|---|---|---|---|
| FON-01 | Planalto | Legislação federal; redações, alterações e datas | Termos G5; prova de recuperação de cada versão histórica usada | §14.5; ADV-05 |
| FON-02 | normas.leg.br | Legislação federal e versões por artigo | Termos G5; identificar quais normas, artigos e períodos são efetivamente cobertos | §14.5; ADV-05 |
| FON-03 | Portais do STF, STJ, TST, TSE e STM | Precedentes, súmulas e temas; avaliar cada tribunal separadamente | Interface pública ou licença, G4/G5; link estável, trecho, data, íntegra quando disponível e situação do precedente | §14.5; ADV-06 |
| FON-04 | Banco Nacional de Precedentes e DataJud, CNJ | Situação de temas e metadados de processo; registrar cada fonte separadamente | Termos G3; não presumir íntegra a partir de metadados; documentar campos, lacunas e limites | §14.5; ADV-06 e usos futuros de §19.3 |
| FON-05 | Diários oficiais e serviço oficial de publicações | Intimações e publicações, por jurisdição e período | Termos G3; fonte escolhida pelo dono; verificar recuperação de períodos sem captura | §§14.5, 19.3, 34.2; ADV-15a, G-ESC-1 |
| FON-06 | Banco Central | Séries de índices e taxas | Identificação e data da série, unidade, revisões e lacunas; termos das interfaces em G3 conforme §34.2 | §14.5; ADV-13a, G-ESC-1 |
| FON-07 | Tribunais de justiça, regionais e administrativos | Decisões e regras locais | Avaliação por pacote de área, com jurisdição, período, licença/interface e cobertura declarados | §14.5; ADV-06 e G-AREA aplicável |
| FON-08 | Conector de legislação consolidada com data, ainda sem fornecedor fixado | Redação vigente em data passada | G5: testar cobertura temporal e níveis de confiança; se não fechar, base própria versionada, também sujeita a avaliação | §§14.5, 34.1; RQ-06 |
| FON-09 | advocacia-aberta | Leis, súmulas, temas, teses e informativos do STF/STJ | Reconferir código, conteúdo autoral e material de terceiros separadamente; fonte/data por registro; cópia local não prova vigência | §§5.4, 14.4; contingência de inteiro teor |
| FON-10 | juridico-open e acervo ctresb/leis | Scripts e acervo jurídico aberto | G1/G5: conferir o acervo no commit fixado e sua licença própria; G8 para a conclusão jurídica pendente no G1 | §5.4 e G1 existente; candidato, não fonte aprovada |
| FON-11 | Fontes oficiais estaduais e municipais do recorte do piloto, ainda por identificar | Legislação estadual e municipal com vigência por data | Dono define estado/município; identificar fonte licenciada e validar vigência, sem extrapolar cobertura federal | ADV-05, §§14.4, 34.2 |
| FON-12 | Querido Diário | Diários municipais, apenas como fonte complementar | Reconferir licença, origem, cobertura e data; não substituir fonte oficial ou conferência de vigência | §5.4 |
| FON-13 | mcp-juridico-brasil, como biblioteca candidata | Número CNJ, tribunais, andamentos DataJud e prazo CPC | G1/G3; biblioteca não concede autorização à fonte; confirmar leitura de intimação permanece desligado | §5.4; MCP desligado no programa para PC |

FON-01–08 desdobram todas as sete linhas do catálogo de §14.5. FON-09–13 preservam contingências e dependências relevantes de §§5.4, 14.4 e ADV-05. O catálogo não transforma recurso posterior ao piloto em requisito antecipado, nem retira qualquer MUST vigente. Doutrina licenciada permanece ADV-20, POS_PILOTO, COULD, sem habilitação nesta fatia.

## 3. Ficha proposta para cada fonte avaliada

Preencher por fonte concreta, inclusive por tribunal/diário dentro dos grupos acima. Campo desconhecido recebe `pendente`, nunca valor presumido.

| Grupo | Campos obrigatórios para a avaliação | Evidência a anexar na fatia de avaliação |
|---|---|---|
| Identidade e origem | ID, instituição, nome, URL oficial verificada, interface autorizada, responsável técnico | Documento oficial, data da consulta, versão e referência recuperável |
| Permissão | Licença do código, do acervo e de terceiros; termos; atribuição; armazenamento, transformação e redistribuição; custos e limites | Texto/versão dos termos, commit se código, decisão do revisor, validade e restrições |
| Cobertura | Jurisdição, área, espécies normativas, tribunal, município, período, íntegra versus metadados, exclusões | Inventário consultado e amostra com denominador; não anunciar cobertura nacional por inferência |
| Tempo | Publicação, início/fim de vigência, versão por artigo, alterações, revogação, transição e vigência futura | Comparação rotulada por advogado entre fonte e resultado para a data relevante |
| Atualização | Frequência declarada e observada, versão, data-base, última sincronização bem-sucedida e lacunas | Registro de execução e amostra antes/depois; não confundir tentativa com sincronização concluída |
| Confiança | Nível com justificativa, origem primária/secundária, divergências e revisão necessária | Regra documentada e resultado dos ensaios; não inventar percentual de confiança |
| Operação local | Tamanho, formato, versão do pacote, armazenamento, assinatura, atualização e comportamento offline | ADR LOC-0 e ensaios das fatias responsáveis; limites medidos, não estimados como reais |
| Governança | Revisor técnico, jurídico, decisão, pendências, restrições e commit avaliado | Registro de resultado e artefatos; CHECKPOINT preenchido pelo orquestrador |

Não incluir credenciais, autos, dados pessoais ou contratos sigilosos no repositório público. Registrar apenas referência autorizada e conclusão publicável quando a evidência integral for restrita.

## 4. Checklist de avaliação, ainda não executado

| ID | Verificação concreta | Resultado esperado / evidência |
|---|---|---|
| AV-01 | Separar licença do conector, conteúdo, acervo e componentes transitivos | Permissão de cada uso comprovada; ambiguidade mantém componente/fonte sem habilitação; G1 não se confunde com G5 |
| AV-02 | Conferir acesso permitido, limites, atribuição, armazenamento e redistribuição no Windows | Registro dos termos e aceite; nenhum contorno de CAPTCHA ou controle de acesso (§14.4) |
| AV-03 | Comparar amostra por jurisdição, espécie normativa e período com inventário conhecido | Denominador, itens encontrados/ausentes, cobertura e exclusões publicáveis; metadado não conta como inteiro teor |
| AV-04 | Testar norma alterada, revogada, futura, com transição e sem data do fato | Conjunto versionado de pelo menos 40 casos [H], rotulado por advogado, conforme RQ-06; redação certa em 100% dos casos com data e norma na base; sem data ou fora da base, resultado “não verificado”; relatório de alarmes falsos |
| AV-05 | Distinguir data do fato, do ato processual, da publicação e da consulta | Aplicar §14.2; regra material/processual e transições conferidas no G8; dúvida não vira confirmação |
| AV-06 | Conferir modulação, cancelamento e superação de precedentes qualificados | Resultado temporal por precedente e lacunas explícitas, sem supor que a decisão mais recente resolve todos os casos |
| AV-07 | Verificar deterministicamente existência, vigência, página e trecho | RQ-05: conjunto com erros plantados; meta de §14.1 de detecção ≥95%, intervalo registrado e zero falsa confirmação de citação inexistente; o protocolo de contexto é separado em AV-07b |
| AV-07b | Avaliar semanticamente citações fora de contexto, com revisão humana | RQ-05b: conjunto próprio de 100 citações [H], metade fora de contexto, rotulado por 2 advogados; detecção de pelo menos 85% das plantadas [H], com intervalo e taxa de alarme falso publicados. Cada alerta mostra a frase e o trecho da fonte e registra a decisão humana. Testes negativos: o agente não altera o estado do validador; agente indisponível aparece como “contexto não verificado”, nunca como aprovado; alerta aberto impede a aprovação da peça e o nível forte até decisão humana com motivo |
| AV-08 | Testar referência removida, fonte indisponível, resposta incompleta e divergência entre fontes | Motivo e origem preservados; nunca converter falha de acesso em prova de inexistência ou em CONFIRMADA |
| AV-09 | Verificar link estável, trecho, data e limites mostrados no editor e nas citações | ADV-05/ADV-06; navegar da citação à evidência; ausência de fonte deixa indisponibilidade explícita |
| AV-10 | Exercitar atualização e envelhecimento da base jurídica local | §10.1/RQ-51: pacote adulterado, antigo ou com chave revogada recusado; data-base visível; aviso após 7 dias [H], sem CONFIRMADA após 30 dias [H]; relógio anterior ao pacote trata a base como vencida; idade considera também dias de uso |
| AV-11 | Conferir os oito estados e a exportação | CONFIRMADA permite; SUBSTITUÍVEL permite com alerta; INEXISTENTE, REVOGADA, FORÇADA e CONTRADITÓRIA bloqueiam até remover/substituir; NÃO CONFIRMADA e INDISPONÍVEL só liberam com motivo, MFA novo e manifesto (§14.3/RQ-09) |
| AV-12 | Avaliar contingência sem inteiro teor contratado | §14.4: fontes abertas e oficiais STF/STJ somente após avaliação; cobertura declarada e métrica no piloto; contingência não dispensa ADV-05/ADV-06 |

Os números acima são critérios do plano, não resultados desta entrega. Não há benchmark, disponibilidade comprovada ou autorização de serviço neste documento.

## 5. Dependências e sequência executável

| Frente | Pode ser preparada antes de LOC-0 | O que continua pendente |
|---|---|---|
| Catálogo e protocolo G5 | Fichas, critérios temporais, cobertura e matriz de permissões | Consulta autorizada às fontes, evidências primárias e revisão técnica independente |
| Recorte jurídico | Roteiro de amostragem e lacunas federal/estadual/municipal | Estado/município do escritório piloto; G7/G8 e gabarito do advogado (§34.2) |
| Licenças | Separação entre código, conteúdo e distribuição | F0A-01; composição efetiva do instalador decidida pela LOC-0; parecer aplicável |
| Pacotes e cache local | Contratos e campos propostos sem implementação sobre a base | G-BASE → LOC-0: ADR, componentes, armazenamento e capacidade; implementação/ensaios de atualização na AP-73 |
| UX das fontes | Mapa documental de editor/citações e estados | F0A-04, dois advogados, ligação real após dependências prontas |
| Fechamento | Preparar entregáveis com pendências explícitas | G3/G4/G5 e G7/G8 conforme uso; AP-21 atualizada por LOC-0; revisor, resultado e commit registrados pelo orquestrador |

G-BASE aberto não impede esta preparação (GOAL §5). Não permite declarar AP-21 integralmente concluída. LOC-0 não bloqueia a elaboração das fichas, mas seus resultados precisam atualizar a distribuição local, G1, ROPA e modelo de ameaças. Ausência de fontes mantém citações INDISPONÍVEL, conforme §34.2; ausência de liberação jurídica não autoriza iniciar F3.

## 6. Aceite documental e limites

| Critério desta fatia | Método de conferência | Limite |
|---|---|---|
| Catálogo cobre §14.5 | Comparar suas sete linhas a FON-01–08 | Cobertura documental, não cobertura efetiva de serviço |
| Critérios temporais, licença e cobertura concretos | AV-01–12 e ficha da seção 3 | Ensaios e decisões permanecem pendentes |
| Dependências explícitas | Seção 5 e GOAL AP-20/AP-21 | Nenhum portão fechado |
| Referências locais válidas | Verificação dos destinos Markdown e `npm.cmd run check:plano` | O verificador do plano não homologa este catálogo nem fontes externas |

Rollback da preparação: retirar somente este arquivo novo, preservando os documentos de origem. Revisão independente, parecer jurídico, execução contra fonte real e registro no CHECKPOINT ficam para o orquestrador e responsáveis, antes do aceite correspondente.

## Auditoria complementar · 02/01/2027

A consulta nesta passada alcançou a [LGPD compilada no Planalto](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm),
a [orientação da ANPD sobre titulares](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados)
e a [Lei 9.610](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm).
São referências para a análise documental. Não foi executada consulta
automatizada de legislação por data nem verificada cobertura dos tribunais.

| Fonte do catálogo | Evidência disponível | Verificação necessária |
|---|---|---|
| Planalto | Texto compilado consultado para LGPD | Comparar redações por artigo e data com fonte oficial e registrar alterações |
| ANPD | Orientação institucional consultada | Conferir aplicabilidade ao tratamento concreto e decisões do controlador |
| Demais FON-02 a FON-13 | Inventário histórico e proposta de avaliação | Verificar endereço, termos, limites, período e cobertura por fonte antes de habilitar |

Registrar para cada amostra norma, artigo, redação, data de vigência,
URL oficial, data de consulta, divergência e responsável pela conferência.
Se a fonte não fornecer histórico, registrar ausência e encaminhar à
conferência humana. Consultar conteúdo público não autoriza redistribuição
do acervo. Revisor independente desta atualização e aceite jurídico pendentes.
Estado `STATIC/NOT_VERIFIED` para F0A-02.
