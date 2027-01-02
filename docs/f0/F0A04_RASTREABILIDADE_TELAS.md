# F0A-04 — Rastreabilidade documental das telas

Fatia: AP21a-FONTES. Base: `325afbbb39583c3d189afcf15ff924441984b337`, branch `fatia/ap-21-fontes`. Autor da preparação: Codex. Estado: mapeamento documental, não homologação visual ou funcional. Revisão documental independente: Carver, concluída no escopo desta preparação; revisões Qwen e Antigravity e validação por dois advogados pendentes. Versão inicial da preparação: `0f3fea1`; correções posteriores identificadas pelo HEAD do PR #28.

## 1. Fontes e alcance

Fontes locais: [Plano Mestre](../plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md), §§3, 12–16, 22–24, 26–31, 32 e 34; [GOAL](../../GOAL.md), AP-21 e §§5–9; [guia dos desenhos](../plano/telas/README.md); HTMLs relacionados abaixo. Para a avaliação de fontes, ver [F0A-02](F0A02_FONTES_LEGISLACAO.md).

Os desenhos são referências de conteúdo, estrutura e estados, com exemplos inventados. A existência de arquivo ou texto não comprova interação, autorização, disponibilidade de IA ou qualidade visual. Não foi copiado código HTML, criado site ou implementada tela. O plano prevalece sobre divergências da referência.

Este mapa não substitui as matrizes oficiais nem reduz MUST. RQ/ADV remetem ao texto integral de §28, inclusive negativos e limiares que não cabem nas células. As nove telas centrais de §26.7 não esgotam o piloto: permanecem exigidas todas as telas de §26.1 com portão até G-APP-3, sem antecipar telas de portões posteriores. RQ-68 e RQ-69 continuam SHOULD; RQ-129 também, conforme plano. Nenhum requisito é promovido, dispensado ou marcado PASS aqui.

## 2. Estados transversais e critérios comuns

**E** significa a lista completa de RQ-14/§26.6: carregando, vazio, erro, sucesso, sem permissão, sem internet e autos incompletos. Todas as linhas abaixo herdam E. Sem internet afeta somente funções que dela dependem; autos incompletos afeta ações dependentes do conteúdo. Inaplicabilidade precisa ser justificada por ação, nunca usada para apagar um estado obrigatório do produto.

Além de E, planejar sessão expirada/reautenticação sem perda do texto, falha parcial, conflito de edição e retomada (RQ-08, RQ-20 e GOAL §7). Sucesso somente após confirmação real. Toda afirmação de fato liga à folha dos autos; cor tem ícone/texto; simulação tem rótulo fixo; ação destrutiva explica o que será perdido. Ver [Estados](../plano/telas/Estados.html).

Interface prevista na Etapa 1 não antecipa o aceite funcional: AP-14–17 usam contratos/transporte de teste nessa etapa; a prova real do G-APP-2 exige API, papéis e empresa A/B. RQ-14 fecha no G-APP-1; RQ-20, no G-APP-2. Funções fora da missão ficam ocultas e o acesso direto mostra “Em planejamento” (AP-13/RQ-101a).

## 3. Caminho principal: tela → jornada → requisito → estado → portão

Em todas as linhas, evidência local = arquivo de referência e regra do plano. Evidência funcional/visual = NOT_RUN. Estados específicos abaixo são critérios a verificar, não constatação de implementação.

| Tela de referência | Jornada e persona | RQ/ADV e seção de origem | Estados além de E / prova necessária | Portão e fatia |
|---|---|---|---|---|
| [Casos](../plano/telas/Main.html) | P1/P3 localizam e abrem caso autorizado | RQ-01, RQ-125a, RQ-101a; §§22.4, 26.7 | Filtros, lista vazia, duplicidade, caso restrito ausente inclusive de contagens | Interface G-APP-1/AP-14; real G-APP-2/AP-24–25 |
| [Novo caso](../plano/telas/NovoCaso.html) | P3 cria caso e envia autos | RQ-02, RQ-16, RQ-17, RQ-20, RQ-22, RQ-23; §12 | Pausa, retomada, arquivo falho, senha sem exposição, cota, duplicidade; original preservado | Interface G-APP-1/AP-14; real G-APP-2/AP-30–33 |
| [Inventário](../plano/telas/Inventario.html) | P1/P2/P3 conferem arquivos, páginas e ausências | RQ-17, RQ-20, RQ-21, RQ-24; §12.3 | Pendente, processando, pronta, falhou, ilegível, retirada por sigilo; documento citado ausente; aceite com motivo/MFA quando admitido | Interface G-APP-1/AP-14; real G-APP-2/AP-33/51 |
| [Autos e Sofia](../plano/telas/Autos.html) | P1/P3 navegam à folha e consultam o caso | RQ-03, RQ-18a, RQ-19, RQ-24, RQ-27b; ADV-04; §§12, 15, 26.7 | Leitura duvidosa, referência ausente, resposta sem fonte, ação sensível recusada, IA remota indisponível; navegar não depende de IA | Interface G-APP-1/AP-14; real G-APP-2/AP-32/55; repetir desempenho na janela no G-APP-3 |
| [Busca](../plano/telas/Busca.html) | Pessoa interna busca nos casos permitidos | RQ-19, RQ-69 (SHOULD), RQ-01; §§22, 28.2 | Sem resultado, restrição sem revelar caso, troca de empresa limpa busca; termo não fica em URL/log | G-APP-2/AP-41; antecipação de interface não fecha aceite |
| [Provas](../plano/telas/Provas.html) | P1/P3 ligam alegação, prova e motivo | RQ-04, RQ-03; ADV-01a; §13.1 | Com documento, só alegado, deduzido, contraditório, sem prova; leitura duvidosa exige conferência | Interface G-APP-1/AP-15; real G-APP-2/AP-40, após G7/G8 |
| [Ângulos](../plano/telas/Angulos.html) | P1/P2 examinam pontos e divergências simuladas | RQ-70, RQ-24; §13.3 | Falta de prova; página retirada por sigilo muda a declaração de ausência; papel não liberado oculto; custo antes do clique | G-APP-2/AP-53 no rito piloto; demais G-AREA |
| [Debate](../plano/telas/Debate.html) | P1 intervém, pausa e encerra debate | RQ-07, RQ-12, RQ-20, RQ-21, RQ-24; ADV-01a, ADV-07a; §15 | Teto atingido, provedor fora, origens insuficientes, divergência, pausa/retomada sem cobrança repetida | Interface G-APP-1/AP-15; real G-APP-2/AP-54 |
| [Simulação](../plano/telas/Simulacao.html) | P1/P2 ensaiam o rito do piloto | RQ-30a, RQ-126; §§16, 16.8 | Simulação identificada; pausa, retomada, cancelamento; autos incompletos bloqueiam; achado não vira prova | Implementação G-APP-2/AP-54; avaliação RQ-30b G-APP-3/AP-82 |
| [Pedidos](../plano/telas/Pedidos.html) | P1/P2 escolhem o que entra na peça | RQ-71, RQ-72a; §§13.4–13.5 | Sem suporte, incompatibilidade, ataque sem resposta; fatores visíveis, nível oculto até avaliação/liberação | G-APP-2/AP-53; RQ-72b G-APP-3/AP-82; demais ritos G-AREA |
| [Editor](../plano/telas/Minuta.html) | P1 redige, compara/restaura versões e aceita sugestões | RQ-10, RQ-132; ADV-03; §§23, 26.7 | Conflito de edição, salvamento falho, sugestão pendente; aceite de alteração invalida aprovação; DOCX de rascunho identificado | Interface G-APP-1/AP-16; real G-APP-2/AP-60/60b/61 |
| [Citações](../plano/telas/Citacoes.html) | P1/P2 conferem origem, data, contexto e cobertura | RQ-05, RQ-05b, RQ-06, RQ-09; ADV-02, ADV-05, ADV-06; §14 | Oito estados de §14.1; pesquisa dentro de editor/citações; indisponibilidade e cobertura limitada visíveis | Interface G-APP-1/AP-16; real G-APP-2/AP-42/43/61, G4/G5 e G7/G8 |
| [Fila de aprovação](../plano/telas/Aprovacoes.html) | P2 identifica versão pendente e devolvida | RQ-08, RQ-09, RQ-20; ADV-03; §§23, 26.7 | Aprovação invalidada por edição, devolvida, sessão expirada; versão exata e trilha acessíveis | Interface G-APP-1/AP-16; real G-APP-2/AP-61 |
| [Aprovar](../plano/telas/Aprovar.html) | P2 abre versão, confere e decide com MFA | RQ-08, RQ-09, RQ-20, RQ-125a; ADV-02/03/08a; §23 | Queda durante decisão, concorrência, MFA vencido, permissão revogada; agente nunca aprova | Interface G-APP-1/AP-16; real G-APP-2/AP-61 |
| [Exportar](../plano/telas/Exportar.html) | P1/P2 obtêm peça aprovada, sem protocolo automático | RQ-09, RQ-10, RQ-88a; ADV-02/03; §§14.3, 28.2 | Exportação falha sem sucesso falso; citação bloqueante; liberação com MFA novo; tamanho/partes; não alterar PDF assinado | Bloqueios/rascunho G-APP-2/AP-60/61; DOCX e PDF/A final G-APP-3/AP-80 |
| [Auditoria](../plano/telas/Auditoria.html) | P6 consulta e exporta trilha autorizada | RQ-08, RQ-01, RQ-125a; ADV-08a; §§10.1, 23, 26.7 | Filtro vazio, exportação falha, acesso negado; manifesto declara limite da trilha local e âncora opcional | Interface G-APP-1/AP-17; real G-APP-2/AP-61/63 |

Regra de citações, sem abreviação do bloqueio (§14.3): CONFIRMADA permite exportar; SUBSTITUÍVEL permite com alerta; INEXISTENTE, REVOGADA, FORÇADA e CONTRADITÓRIA exigem remoção/substituição; NÃO CONFIRMADA e INDISPONÍVEL exigem justificativa, MFA novo e registro no manifesto. A IA não escreve o estado do validador nem concede a liberação.

## 4. Telas de apoio necessárias ao caminho principal

| Referência | Jornada / persona | RQ/ADV e origem | Estados além de E | Portão funcional |
|---|---|---|---|---|
| [Entrar](../plano/telas/Entrar.html), [Administrador](../plano/telas/Administrador.html), [Pessoas](../plano/telas/Pessoas.html) | P5 administra identidades; pessoas entram sem internet | RQ-01, RQ-125a; §10.1, GOAL AP-23/25; RQ-68 SHOULD | Credencial recusada, MFA pendente, recuperação, sessão expirada, pessoa removida; admin não ganha acesso a caso por ser admin | Entrada/contas G-APP-2; primeiro uso completo G-LOCAL-1; avaliação RQ-68 no G-APP-3 |
| [Ligar IA](../plano/telas/LigarIA.html), [IA e gastos](../plano/telas/IA.html) | P1/P5 escolhem IA e orçamento | RQ-48, RQ-12, RQ-24, RQ-89a; ADV-07a; §§15.5–15.7 | Chave recusada, provedor não aprovado, teto, indisponibilidade, modelo local; credencial nunca integral em tela | Chave/modelo local G-APP-2; RQ-53/53b por conta G-APP-3 somente com G3; economia RQ-89b G-APP-3 |
| [Ativar](../plano/telas/Ativar.html) | P5/P13 ativam uma vez | RQ-137; §4.3 | Chave incompleta/recusada, espera curta; restaurar/ler/exportar cópia sem ativação; nunca pedir de novo após ativar | G-LOCAL-1/AP-72 |
| [Computador](../plano/telas/Computador.html) | P5/P13 conferem máquina e proteção | RQ-50, RQ-86; §10.1, LOC-0 | Capacidade insuficiente, proteção ausente, escolha dos modos suportados | G-LOCAL-1; parâmetros dependem de LOC-0 |
| [Chaves](../plano/telas/Chaves.html), [Cópia](../plano/telas/Copia.html) | P5 guarda recuperações e restaura | RQ-52, RQ-86; ADV-11a; §10.1 | Guarda não comprovada, cópia velha/falha, destino ausente, chave errada; recuperação de acesso diferente da cópia | G-LOCAL-1/AP-74/75 |
| [Atualização](../plano/telas/Atualizacao.html) | P5 escolhe atualização sem travar uso | RQ-51; §§4.2, 10.1 | Atualização disponível/falha, versão anterior recuperada, pacote recusado, base jurídica vencida | G-LOCAL-1/AP-73 |
| [Dados](../plano/telas/Dados.html) | P7 solicita direitos; P5 executa ações permitidas | RQ-15, RQ-25b, RQ-88b; ADV-08a; §24 | Pedido registrado, guarda legal, confirmação destrutiva/MFA, cópias antigas com retenção, falha parcial | Pedido G-APP-2; eliminação G-LOCAL-1; exportação completa FECHAMENTO_PILOTO |
| [Avisos](../plano/telas/Avisos.html), [Perfil](../plano/telas/Perfil.html), [Ajuda](../plano/telas/Ajuda.html), [Estados](../plano/telas/Estados.html) | Todas as personas compreendem estado e encontram orientação | RQ-14, RQ-20; ADV-21; §§26.1, 26.6; GOAL AP-12/17/75 | Aviso sem revelar caso restrito; salvar perfil falha sem perder entrada; ajuda offline; avisos Windows com janela fechada na etapa própria | Interface G-APP-1; ligação funcional G-APP-2; avisos Windows G-LOCAL-1; ajuda completa ADV-21 FECHAMENTO_PILOTO |

Além dessas referências, §26.1 e GOAL AP-81b/81c exigem no G-APP-3: Central de integrações/Google Drive (RQ-138/RQ-46), memória (RQ-128), revisão em tabela (RQ-131), auxiliares (RQ-129, SHOULD) e Word/planilha/apresentação (RQ-133). O [README](../plano/telas/README.md) informa ausência de desenho próprio: adaptar a base somente após G-BASE, com estados E, autorização/consentimento, falha parcial e desligamento aplicáveis. Não inventar links HTML para essas telas. Falta de desenho não dispensa MUST.

Fora desta fatia: [Sobre](../plano/telas/Sobre.html), RQ-87 no FECHAMENTO_PILOTO; [Conectar](../plano/telas/Conectar.html), RQ-85/ADV-11b no G-LOCAL-2; Escritório, Tribunal Virtual completo, áreas, contratos, Nuvem, celular, treinamento e Empresarial mantêm os portões de §§26 e 32. O mapa não os cancela nem antecipa sua implementação.

## 5. Divergências locais que a implementação deve resolver pelo plano

Constatações por leitura do texto dos HTMLs, não por teste em navegador. Os arquivos de referência não foram alterados nesta fatia.

| Referência | Diferença observada | Regra que prevalece / prova futura |
|---|---|---|
| Inventario.html | Exemplo anuncia análise liberada junto de páginas para conferir | §12.3/RQ-21: demonstrar leitura/aceite válido antes de liberar; contagem visual não basta |
| Pedidos.html | Exemplo mostra níveis “Forte” e “Média” | RQ-72a/72b e README: ocultar nível até avaliação e liberação; testar fatores sem nível no G-APP-2 |
| Dados.html | Texto menciona licença vencida | §§4.2–4.3: ativação única, sem vencimento que trave uso; não transportar esse texto para o produto |
| IA.html | Exemplo apresenta contas de IA como funcionando | §15.7/G3/RQ-53: desenho não comprova autorização; opção oculta sem o registro exigido |
| Estados.html | Inclui PC central desligado e alternativa de provedor | Rede é G-LOCAL-2; mudança de provedor só com autorização da tarefa, entre aprovados; não implementar rede antecipadamente |

## 6. Evidências ainda necessárias e dependências

| Frente | Preparação independente agora | Dependência para aceite |
|---|---|---|
| Rastreabilidade | Arquivos, jornadas, RQ/ADV, estados e portões acima | Dois advogados validam wireframes (§34.2); revisor técnico distinto avalia a fatia |
| Base e LOC-0 | Listar hipóteses de capacidade, recuperação, armazenamento e offline | G-BASE antes de construir sobre Mike; AP-20/LOC-0 define empacotamento, máquina mínima/recomendada e componentes; revisar telas Computador, Inventário, Autos, Cópia, Atualização e mensagens de capacidade |
| Fontes jurídicas | F0A-02 e estados de indisponibilidade | G4/G5 e recorte estadual/municipal; G7/G8 antes da F3; fonte não avaliada não vira citação confirmada |
| API e dados | Casos sintéticos e roteiro esperado por papel | Contratos reais, RLS e permissão contextual; nunca dado fictício apresentado como integração |
| Visual/acessibilidade | Checklist por tela | Comparação com referência em 1440×900 e 1024×768 (GOAL §7); perfil 390×844 e regressão de §27.1; teclado, zoom 200%, foco, alvos, axe; NVDA no G-APP-3. Perfis de teste não autorizam criar site/PWA |
| Resiliência | Resposta esperada para cada cenário RQ-20 | Execuções de upload interrompido, processamento parcial, OCR ruim, citação indisponível, debate interrompido/divergente, queda na aprovação, conflito, duplicidade e exportação falha; nenhum dado perdido ou sucesso falso |
| Fechamento AP-21 | Entregar estes documentos ao orquestrador | Atualização por LOC-0, revisões do GOAL §9, resultado/revisor/commit no CHECKPOINT pelo orquestrador; nenhuma linha promovida automaticamente |

Roteiro proposto para os dois advogados: percorrer entrada → caso/envio → inventário → autos/provas → ângulos/debate/simulação → pedidos → editor/citações → aprovação → exportação → auditoria; registrar por tela clareza, origem, ação permitida, bloqueio e recuperação. Repetir com restrição de acesso e falha aplicável usando somente dados sintéticos. Identificar avaliador, versão/commit, cenário, observação, decisão e pendência. Aceite de wireframe não substitui E2E autenticado nem avaliação jurídica dos resultados da IA.

## 7. Critérios desta entrega e limites de verificação

| Critério | Verificação local | O que não prova |
|---|---|---|
| Caminho principal e apoios rastreados | Conferência contra §§26, 28 e GOAL | Não é matriz oficial nem aceite de produto |
| Links relativos reais | Verificar cada destino Markdown em disco | Não testa navegação/controles dos HTMLs |
| Requisitos e seções existentes | Conferir IDs e seções no plano | Não executa critérios de RQ/ADV |
| Plano preservado | `npm.cmd run check:plano` e diff restrito aos dois documentos | O teste do plano não homologa estes novos documentos |

Evidência local: STATIC; implementação, navegador, E2E, axe, benchmark e aceite humano: NOT_RUN nesta fatia. Nenhum parecer foi consultado ou apresentado como revisão própria/independente. Rollback: retirar somente este arquivo novo. O resultado é preparação documental disponível para revisão, sem alteração de GOAL, plano, checkpoints ou matrizes.

## Auditoria dos wireframes · 02/01/2027

A referência é o [guia dos desenhos](../plano/telas/README.md) e os HTMLs
vinculados na tabela acima. O mapa registra intenção de navegação e
estados exigidos pelo Plano Mestre. A presença do HTML comprova apenas
a existência da referência documental.

| Recorte | Verificação necessária | Estado |
|---|---|---|
| [Casos](../plano/telas/Main.html) e [Novo caso](../plano/telas/NovoCaso.html) | Navegação, campos, erro de entrada e retorno sem perda do rascunho | NOT_VERIFIED |
| [Provas](../plano/telas/Provas.html) e [Citações](../plano/telas/Citacoes.html) | Abrir folha de origem, exibir ausência de fonte e cobertura limitada | NOT_VERIFIED |
| [Debate](../plano/telas/Debate.html) e [Minuta](../plano/telas/Minuta.html) | Pausar, cancelar, revisar alterações e invalidar aprovação após edição | NOT_VERIFIED |
| [Estados](../plano/telas/Estados.html) | Carregamento, vazio, erro, sem permissão e falha parcial | NOT_VERIFIED |

O mapeamento não aprova aparência, acessibilidade ou comportamento do
programa instalado. Conferir nomes de arquivos e destinos na implementação
de cada jornada e testar teclado, foco, escala de texto e contraste.
A revisão visual por pessoas distintas e a validação jurídica seguem
pendentes. Estado `STATIC/NOT_VERIFIED`.
