# Progresso do frontend

## Checkpoint — prazo confirmado e navegação

- Filtro de prazo confirmado com limites civis inclusivos, navegação com restauração de filtros, abertura de inventário e tour com criação autorizada. Referências do debate exibem dados disponíveis de fonte.
- Typecheck e testes focais passaram. O navegador local não concluiu a inicialização do Vite. A suíte autenticada foi incluída no CI e ainda requer execução bem-sucedida.
- Novo código aguarda CI no SHA entregue. Indicador formal Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada.

## Checkpoint — inventário, PWA e foco do menu

- Inventário com validação de contagens, falhas e contexto de identidade. Registro PWA com recuperação após falha e foco preservado no menu desktop.
- Testes focais passaram. A suíte completa local foi interrompida após demora e será comprovada no CI.
- Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%) para o novo código antes do CI. G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.

## Checkpoint — upload, abas, aprovações e instalação

- Corrigidos o ciclo de instalação PWA, o nome e o encerramento de upload, a navegação das abas e a leitura paginada de versões aprovadas.
- Typecheck, lint, build, testes focais e dois E2E públicos passaram localmente. A primeira execução E2E na porta padrão retornou 404; a execução em porta dedicada passou.
- A API real de versões canônicas permanece sem homologação. O novo SHA precisa do CI para promover as linhas elegíveis.
- Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%) nesta fatia. Portões G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.

## Checkpoint — acessibilidade da ajuda, instalação e menu

- Corrigidos o alerta de busca inválida após busca válida, a comunicação e o foco após instalação PWA e a semântica do menu móvel.
- O [CI anterior](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52133779603) passou no SHA 2fb9c09. As três linhas de build, lint e tipos precisam ser revalidadas no SHA desta fatia. A guarda exige equivalência dos insumos executáveis.
- Indicador formal da nova fatia Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada e a revisão exigida pelo plano.

## Checkpoint — filtro de prazos confirmados FE-04-02

- Com autorização do proprietário, o advogado pode confirmar e revogar prazos por processo. O filtro usa limites inclusivos por data civil e somente registros ativos da empresa. Atos distintos podem vencer na mesma data.
- A API identifica a intenção por UUID, registra autoria e auditoria e aplica RLS. A paginação usa uma única consulta para itens e total. A interface reconcilia a página após revogação e oculta ações quando a consulta falha.
- A migração 017 e os testes PostgreSQL e E2E precisam de CI no SHA entregue. A revisão estática independente identificou ajustes de autoria e paginação incorporados. A homologação permanece pendente.
- O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52125524212), [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52125524256) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52125524209) do SHA a9df3d0 passaram. A promoção formal das três linhas elegíveis aguarda SHA equivalente à nova entrega.
- Indicador formal Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). A proposta de três linhas representa Web 3/121 (2,5%) e total 3/134 (2,2%). Portões G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada e a revisão independente exigida pelo plano.

## Checkpoint — evidência de build, lint e tipos

- O [CI Web do SHA 994fddf](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52122758281), o [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52122758306) e a [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52122758319) passaram.
- FE-01-02, FE-01-03 e FE-01-04 têm passos de CI elegíveis para a proposta de promoção pelo guard. A promoção ainda requer evidência no SHA equivalente e CI da matriz.
- Indicador formal antes da promoção Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). A proposta elevaria Web a 3/121 (2,5%) e total a 3/134 (2,2%).
- G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.


## Checkpoint — contrato compartilhado de busca

- A operação de busca e os schemas de entrada e saída agora são exportados por packages/contracts. O serviço web usa o contrato compartilhado e valida o limite de oito resultados da interface.
- Typecheck e sete testes focais de serviço e transporte passaram. O lint focal passou. O CI da integração anterior permanece em andamento nos navegadores.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.


## Checkpoint — busca autenticada por POST

- Busca em todos os casos autorizados via POST, sem termo na URL. Resposta limitada a oito itens, com total consistente. Estados de sessão, permissão e empresa tratados.
- Typecheck, lint focal e testes locais passaram. PostgreSQL e E2E autenticado aguardam CI do novo SHA. Desempenho em grandes volumes ainda não medido.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.


## Checkpoint — privacidade da busca global

- A busca filtra os registros já autorizados no navegador. O texto digitado não segue na URL. O contrato existente retorna até 100 casos recentes e a interface informa a limitação quando há mais registros.
- Busca completa em todas as páginas requer contrato de backend que receba o termo fora da URL. Não foi implementado nesta fatia.
- Três testes focais, typecheck e lint passaram. O E2E atualizado aguarda CI deste SHA.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.


## Checkpoint — busca global de processos

- Busca global por páginas e processos autorizados integrada ao menu. A troca de identidade encerra a busca e a interface informa estados de rede, erro e resultados.
- Typecheck, lint focal e 13 testes locais passaram. E2E autenticado aguarda CI desta fatia. O [CI anterior](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52113592365) aprovou a Web, incluindo navegadores autenticados.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.


## Checkpoint — integração de empresa no navegador

- Correção específica de CORS e precondição autorizada pelo proprietário. 136 testes locais e Ruff passaram. Revisão independente estática concluída. PostgreSQL e E2E autenticado aguardam CI.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.

## Checkpoint — orientação e foco das chaves de acesso

- Login, onboarding e segurança da conta usam comandos em português e guia para cadastro local ou por celular. Foco e recuperação de erros foram ajustados após revisão independente.
- Typecheck, lint focal e 53 testes locais passaram. A integração WebAuthn real continua sem homologação nesta fatia. CI do novo SHA pendente.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.

## Checkpoint — identidade visual na autenticação

- Marca oficial aplicada às telas de autenticação e ao metadado institucional. E2E local passou em 20 casos Chromium/Firefox, em 390 e 1440 px.
- CI desta fatia pendente após envio. O preflight autenticado em Firefox/WebKit e as revisões externas seguem pendentes.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.

## Checkpoint — homologação local da prévia PWA

- A prévia foi conferida em navegador real nas larguras de 320, 390, 768 e 1440 px. Não houve transbordamento horizontal na seção nem violações axe no escopo examinado.
- O teste de reflow e axe em 320 px passou em Chromium e Firefox. O CI repetirá o teste nos navegadores públicos.
- No SHA `92c1018`, [Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52098854917) aprovou typecheck, testes e build. E2E público e Chromium autenticado passaram. Firefox e WebKit autenticados falharam no preflight já registrado.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão externa.


## Checkpoint — instalação PWA na página inicial

- A seção de instalação agora aparece na home, com prévia ilustrativa e instruções para Safari, Android e computador. O diálogo nativo tem prevenção de duplicidade, mensagem de andamento, cancelamento e recuperação de falha.
- O botão aguarda hidratação. A mudança de modo de exibição é acompanhada e o evento de instalação encerra a seção. A instalação real em aparelhos permanece sem homologação.
- Typecheck, lint focal e quatro testes unitários passaram antes do ajuste final de hidratação. E2E focal passou em Chromium e Firefox após o ajuste. A revisão independente apontou melhorias de comunicação e modo de exibição, incorporadas.
- No SHA anterior `92c46aa`, [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52093912160) aprovou Web, E2E público e Chromium autenticado. Firefox e WebKit autenticados continuam falhando no preflight. O novo SHA ainda requer CI.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão independente externa.


## Checkpoint — foco e rolagem do site público

- A falha de foco móvel em Firefox foi reproduzida. O painel da demonstração agora limita a altura em telas estreitas e permite rolagem por teclado. O foco considera o cabeçalho, a ação fixa e contêineres roláveis.
- A revisão independente apontou riscos em telas baixas e no alvo do CTA. Em alturas muito baixas, cabeçalho e CTA acompanham o fluxo. O CTA tem alvo de 44 px e o destino do link de salto mostra foco.
- Chromium e Firefox passaram nos seis percursos focais antes dos ajustes finais da revisão. Os dois testes adicionais de rolagem em tela baixa passaram após os ajustes. Typecheck e lint focal passaram antes do ajuste final, com lint focal repetido após ele. CI do novo SHA pendente.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão externa.


## Checkpoint — CI Web e acesso direto ao 404

- SHA avaliado `4db197a`. [Backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52088628195) e [guard](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52088628209) passaram. No [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52088628214), typecheck, testes, build, E2E público nos quatro navegadores e Chromium autenticado passaram. Firefox e WebKit autenticados falharam no preflight do cabeçalho de empresa.
- O acesso direto ao 404 agora renderiza a página pública no servidor. A verificação HTTP local confirmou 404 com título correto e dashboard separado. A mensagem de sessão invalidada foi restaurada sem aceitar respostas tardias. Os 36 testes focais e lint passaram.
- A alteração de backend para preflight depende da autorização específica já solicitada. Revisões externas das mudanças sensíveis seguem pendentes. Não há promoção de linhas.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão independente.


## Checkpoint — navegação, retorno ao portal e CI público

- Base `7f2a531`. A execução pública anterior atingiu o limite de 25 minutos. O workflow agora distribui a mesma cobertura por navegador, mantendo a verificação agregada. A autenticação em Firefox e WebKit ainda depende da correção do preflight no backend para o cabeçalho de empresa.
- O login consome o destino interno uma vez por tentativa e permite repetir navegação rejeitada. Os testes locais focais passaram com provedores simulados. O teste do portal usa origem explícita e credenciais no mock. Revisões locais focais passaram. Qwen adversarial e Antigravity continuam pendentes para alterações sensíveis, que aguardam revisão do Claude.
- Ajuda e configurações tiveram componentes separados dos módulos de rota. Typecheck e lint focal passaram. O E2E FE-PORTAL-02 passou em Chromium com API e provedor sintéticos em origens distintas (1/1). Build e testes completos devem ser confirmados no CI do novo SHA.
- Indicador oficial Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). Produto 0/66 em matriz separada. G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão independente.

## Checkpoint — sessão do portal e metadados de ajuda

- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). Denominadores inalterados.
- O retorno ao portal após expiração passou em Chromium com serviços sintéticos. Testes locais de sessão e SEO passaram. A revisão externa da mudança de sessão e a integração real permanecem pendentes.
- G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisões exigidas.

## Checkpoint — filtros e correção de typecheck

- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). Produto mantém matriz separada de 0/66. Denominadores inalterados.
- A correção de tipagem da página 404 e os filtros de processos passaram no typecheck e lint locais. Testes locais cobrem teclado, catálogo parcial e remoção do responsável. A integração real continua pendente.
- G-WEB-1 a G-WEB-3 abertos. Estimativa condicional de 3 a 6 dias úteis para W-1 e 8 a 14 semanas para Web. Riscos principais são integração autenticada e revisão independente.

## Checkpoint W-1 — validação em andamento

- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST nesta matriz e total dos três 0/126 (0%). Os oito MUST de piloto e Escritório são separados. A matriz completa de frontend soma 0/134. A matriz de produto tem contagem independente de 0/66. O código local avançou, mas ainda não há SHA entregue com evidência CI válida para promover linhas.
- Build, typecheck e pré-renderização das oito páginas passaram localmente. A última bateria E2E pública em Chromium desktop e móvel teve 75 aprovados e 1 ignorado. A suíte unitária integral ainda apresenta timeouts de workers neste ambiente.
- A terceira revisão adversarial Qwen reprovou a fatia de chaves por um achado alto. O cenário de compartilhamento de `sessionStorage` entre abas independentes foi confrontado com teste local e documentação do navegador. A exclusão mútua entre operações concorrentes continua sendo obrigação do servidor. Há também achados médios pendentes. A rodada adicional aguarda decisão do proprietário conforme o limite do GOAL.
- G-WEB-1, G-WEB-2 e G-WEB-3 permanecem abertos. O PR #6 ainda aguardava merge do proprietário na última consulta. Nenhum push foi feito neste checkpoint.
- Estimativa condicional de 3 a 6 dias úteis para W-1 após desbloqueio e 8 a 14 semanas para homologação Web, sujeita ao backend, revisões e CI. Celular e computador seguem depois do G-WEB-3, sem data comprometida. O principal risco é a validação independente e integrada ainda pendente.
- As variáveis bibliográficas foram incluídas no exemplo de ambiente sem valores secretos. Os conectores reais não foram homologados nesta fatia de frontend.

## Reconciliação com o §32 — candidato W-1, 25/12/2026

- O candidato local usa a classificação dos portões do plano atualizado. Na matriz frontend, Web tem 0/121 MUST com PASS ou CI_VERIFIED válido no SHA entregue, celular 0/5 e computador sem MUST classificado nesta matriz. Total frontend 0/134. Os oito MUST restantes pertencem ao piloto e ao Escritório.
- Na matriz de produto, separada da matriz frontend, Web tem 0/46, celular 0/3 e computador 0/1. Total 0/66. Estes números são provisórios e refletem a ausência de evidência no SHA candidato sob o novo critério.
- O histórico abaixo usa outro denominador e outra classificação. Seus percentuais não são diretamente comparáveis ao indicador atual.
- O PR #6 permanecia aberto na última consulta. A promoção depende da integração do plano na base, da CI no SHA entregue e das revisões exigidas. Nenhum portão foi aprovado neste checkpoint.

## Testes de interação da instalação PWA

- Dois testes passaram para instruções alternativas, diálogo nativo e evento de instalação. O isolamento dos testes foi corrigido com cleanup.
- Web 69/85 MUST (81,2%), global 70/112 (62,5%). Estimativa provisória de 3–5 dias úteis para gates visuais e 7–12 até RELEASE_READY, condicionada a integrações e homologação.

## Instalação do PWA pela landing

- A landing oferece instalação nativa quando o navegador disponibiliza o evento e instruções alternativas para iOS e outros navegadores. Oculta a seção no modo standalone.
- Typecheck passou. Lint focalizado detectou apenas formatação, corrigida com Prettier. Validação em dispositivo permanece pendente.
- Web 69/85 MUST (81,2%), global 70/112 (62,5%). Estimativa provisória de 3–5 dias úteis para gates visuais e 7–12 até RELEASE_READY, condicionada a integrações e homologação.

## Ícones instaláveis do PWA

- Manifesto declara ícones PNG quadrados 192 e 512 px. iOS usa ícone 180 px. A marca é preservada com margem e fundo branco. Orientação livre.
- Teste de dimensões PNG aprovado. Instalação em dispositivo real permanece pendente.
- Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.

## Registro do PWA após carregamento

- O registro do service worker também ocorre quando a montagem acontece após o evento load. O listener pendente é removido ao desmontar.
- Lint focalizado e typecheck executados. CI do commit anterior 9c74f36 aprovado nos fluxos Web e backend. Validação em navegador instalado permanece pendente.
- Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.

## Cache offline restrito a arquivos públicos

- O service worker não armazena navegações nem respostas de API. A instalação usa somente três recursos públicos sem credenciais. Sem rede, navegações recebem a página offline.
- Quatro testes focais de cache e fronteira, lint e typecheck passaram. A validação em navegador instalado permanece pendente.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.

## Carrossel com gestos no celular

- Gestos horizontais trocam a funcionalidade exibida. Rolagem vertical e zoom permanecem disponíveis. A rotação automática pausa durante o gesto.
- Quatro testes focais passaram, incluindo gesto vertical e cancelamento. Lint e typecheck passaram.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## Recuperação visível no editor de minutas

- Após falha de confirmação, o editor preserva e bloqueia o texto até repetir a mesma operação ou confirmar abandono com aviso de possível duplicidade.
- Quatro testes do editor, lint e typecheck passaram. O consumidor precisa fornecer a operação idempotente autorizada e a função de abandono.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## Escopo de consultas de minutas

- Consultas de minutas e modelos aguardam identidade e empresa e usam ambas na chave de cache. A troca de empresa cria uma consulta separada.
- Testes focais verificaram ausência de consulta sem identidade e separação entre empresas. Quatro testes, lint e typecheck passaram.
- O isolamento no servidor ainda exige homologação. Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## Recuperação de edição de minutas

- O hook retém a operação de edição após falha e permite repetir o mesmo conteúdo e a mesma chave. Conteúdo diferente exige resolver ou abandonar explicitamente a operação anterior.
- Três testes focais, lint e typecheck passaram. A integração ao editor e a deduplicação no servidor ainda exigem contrato autorizado. FE-10-09 permanece LOCAL_VERIFIED.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## Editor de versões e referências de minutas

- Editor controlado recebe versão, texto e referências do consumidor autorizado. Preserva texto em falha, permite descarte local e bloqueia novo envio após confirmação até remontagem com a versão confirmada.
- Página aceita o editor quando fornecido por um consumidor autorizado. Sem esse consumidor, mantém a indisponibilidade explícita. Offline impede edição.
- 13 testes focais passaram, além de lint e typecheck. A integração de persistência, idempotência e autorização no servidor permanece pendente. FE-10-09 continua LOCAL_VERIFIED.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## Referências de minutas com caminhos internos

- O contrato rejeita referências externas, caminhos relativos de rede, barras invertidas e caracteres de controle. Dez casos focais, lint e typecheck passaram.
- FE-10-09 continua LOCAL_VERIFIED. Visualizador e persistência dependem de integração real.
- Frontend 831 e Backend 797 passaram no SHA a8e0b945d9b56bf7210d0af2d4fa3abca628c0a1.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## CI iOS: seleção explícita do simulador

- Frontend 830 falhou duas vezes no início do driver iOS. Backend 796 passou, assim como os jobs Web.
- O workflow agora passa ao Maestro o identificador do simulador instalado. A documentação do Maestro exige a opção global --device antes de test para selecionar o dispositivo. A eficácia para o timeout ainda depende da CI.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## FE-12-02: indisponibilidade administrativa e modo offline

- Teste de renderização cobre aviso offline, ausência de usuários carregados e indisponibilidade de assentos. Dois testes focais e lint passaram.
- FE-12-02 permanece LOCAL_VERIFIED. O estado vazio após resposta válida ainda depende do contrato administrativo.
- Frontend 829 e Backend 795 passaram em 8da345d7c228effcb19f0fa6fcddb6f7c99f94ca. O job iOS passou na segunda tentativa após timeout do driver.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## FE-12-03 verificado na CI

- Frontend 828 e Backend 794 concluíram verdes no SHA 0e1dd5af9816109cbbbe41e0791a0f7b045aed12. O log Web confirma execução do teste de transição de sessão.
- FE-12-03 promovido a CI_VERIFIED. A verificação cobre a ordem dos hooks nas transições testadas.
- Progresso Web 69/85 MUST (81,2%), global 70/112 (62,5%), matriz 89/174 CI_VERIFIED (51,1%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


## FE-12-03: transições do painel de configurações

- Teste de renderização cobre carregamento, ausência de perfil e sessão disponível, incluindo retorno ao carregamento. Teste focal 1/1, typecheck e lint focal passaram.
- FE-12-03 permanece LOCAL_VERIFIED até a CI executar o teste neste SHA. O teste usa identidade sintética e não homologa autorização do servidor.
- Frontend 826 e Backend 792 passaram no SHA 79460863ef7c585bd2744430b4b1cab17e3dd9b9.
- Progresso Web 68/85 MUST (80,0%), global 69/112 (61,6%). Previsão provisória de 3–5 dias úteis para gates visuais Web e 7–12 até RELEASE_READY, condicionada a backend e homologação.


### Landing: composição visual e carrossel

- Foto editorial separada da prévia do painel. Hero adaptado a desktop e celular, sem overflow horizontal nos viewports de 1440 e 390 px.
- Carrossel ativo na landing com cinco abas, SVG responsivo com fluxo, autoplay, pausa, foco, teclado e movimento reduzido. Conteúdo sintético identificado.
- E2E Chromium da interação e imagem PASS (1/1). Testes de componente e integridade da marca PASS (8/8), lint, Prettier e typecheck PASS. Revisão independente estática sem achados acionáveis.
- Frontend gates [825](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51533845899) e Backend gates [791](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51533845831) concluíram verdes no SHA `11609eca79c44c5eb3d0f136ccc1c3d94bc052d2`. A suíte Web executou 129 arquivos e 371 testes.
- Sem homologação com participantes. Variantes da imagem para redes menores continuam oportunidade sem ganho medido. FE-08-03/04 permanecem locais: transporte sintético não verifica autorização, deduplicação ou auditoria no servidor.
- Progresso oficial: Web 68/85 MUST = 80,0%; global 69/112 MUST = 61,6%; matriz 88/174 CI_VERIFIED = 50,6%. Previsão provisória: 3–5 dias úteis para os gates visuais restantes do Web e 7–12 dias úteis até RELEASE_READY, condicionada a backend, homologação e revisão independente. Não há ETA confiável para 100%.


### Composição visual da plataforma

- Foto editorial em seção própria. Prévia do hero com fundo sólido. Carrossel ilustrativo com cinco abas, conexões SVG animadas, rotação automática, pausa, navegação por teclado e respeito a movimento reduzido.
- Chromium local verificado em 1440 e 390 px, sem erro de página ou rolagem horizontal. Homologação visual completa e usabilidade com participantes seguem pendentes.
- Progresso oficial Web 68/85 MUST = 80,0%, global 69/112 MUST = 61,6%, matriz 88/174 CI_VERIFIED = 50,6%. Previsão provisória 3–5 dias úteis para gates visuais Web e 7–12 para RELEASE_READY, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.


### Lista de processos e exportação

- Total da API preservado, exportação bloqueada para lista truncada ou total desconhecido. Seleção de assunto permanece estável durante filtros.
- Cache de casos e responsáveis separado por identidade e empresa. Catálogo de assuntos pode ser parcial e informa essa condição. Filtro de prazo e catálogo completo aguardam contrato. FE-04-02 permanece PARTIAL.
- Progresso oficial Web 68/85 MUST = 80,0%, global 69/112 MUST = 61,6%, matriz 88/174 CI_VERIFIED = 50,6%. Previsão provisória 3–5 dias úteis para gates visuais Web e 7–12 para RELEASE_READY, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.


### Sala de Debate com configuração e controles preparados

- A sala oferece seleção de provedores e modelos autorizados, papéis distintos, limites de rodadas e orçamento, histórico de argumentos, objeções, referências e intervenções. Controles dependem das capacidades recebidas e preservam a chave na repetição de comandos.
- A conexão valida o estado, vincula a sala ao processo e aguarda a confirmação da chave da operação pelo servidor após um comando. Sem adaptador válido, a rota mantém a sala indisponível. O modelo interno e as pendências de integração estão em [DEBATE_INTEGRACAO.md](DEBATE_INTEGRACAO.md).
- O backend atual não expõe execução de debate. FE-08-03 e FE-08-04 têm implementação local com transporte sintético, sem homologação de autorização, custo ou deduplicação no servidor. FE-08-02 ainda depende do cliente HTTP real.
- Progresso oficial permanece Web `68/85 MUST = 80,0%`, global `69/112 MUST = 61,6%`, matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória de `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.
- O CI 819 falhou por divergência de texto no E2E da lista de Debate. A correção foi enviada à branch anterior no SHA `7c9b828`, com Frontend gates [51515033442](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51515033442) em execução na última consulta e Backend gates [51515033486](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51515033486) aprovado.

### Debate: consulta condicionada à permissão — 2026-12-24

- A lista aguarda a identidade e só habilita a consulta de processos com `process.view` ou perfil administrador. A sala permanece bloqueada sem contrato do motor homologado; o texto agora descreve esse estado.
- EVIDENCE local: `tests/debate-permissions.test.tsx` -> `2/2 PASS` (carregamento, acesso negado, acesso permitido e sala online/offline); typecheck, ESLint focal e `git diff --check` PASS. FE-08-02 permanece `LOCAL_VERIFIED`; integração real do cliente de debate ainda não verificada.
- Frontend gates [51510272352](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272352), SHA `99aa634d0e0f5d4daf8878ee05ae7641af3c04ee`, concluiu `success` em todos os jobs, inclusive iOS. Backend gates [51510272358](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272358) também passou.
- No SHA `d8415b5`, Backend gates [51512404875](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51512404875) passou; no Frontend gates [51512404855](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51512404855), Web e os três navegadores autenticados passaram, com testes nativos ainda em execução na última consulta. FE-10-05 segue sem promoção.
- Progresso oficial Web `68/85 MUST = 80,0%`; global `69/112 MUST = 61,6%`; matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente; sem ETA confiável para `FRONTEND_10_DE_10`.

### FE-10-05: repetição de minutas preparada — 2026-12-24

- O serviço prepara chave e cópia imutável do conteúdo por operação. O hook retém a criação após falha, impede novo envio enquanto há resultado incerto e oferece tentativa explícita com a mesma chave. Abandonar a operação exige decisão explícita do consumidor.
- EVIDENCE local: `npm --workspace apps/web run test -- --run tests/legal-draft-service.test.ts tests/legal-draft-retry.test.tsx` -> `5/5 PASS`; typecheck, ESLint focal e `git diff --check` PASS. A revisão independente identificou risco de nova chave no retry da interface; o hook e seu teste foram ajustados.
- FE-10-05 permanece `LOCAL_VERIFIED`: retenção dura enquanto o hook está montado; a página ainda bloqueia exportação sem contrato. Deduplicação server-side, autorização, exportação real e recuperação após recarga não foram homologadas.
- Progresso oficial permanece Web `68/85 MUST = 80,0%`; global `69/112 MUST = 61,6%`; matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Sem ETA confiável para `FRONTEND_10_DE_10`.

### FE-07-04 verificado no Web — 2026-12-24

- Frontend gates [51510272352](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272352), SHA `99aa634d0e0f5d4daf8878ee05ae7641af3c04ee`: Web, E2E autenticado Chromium/Firefox/WebKit, Android, Desktop e Mobile estrutural passaram. iOS estava em execução na última consulta; Backend gates [51510272358](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272358) passou.
- FE-07-04 promovido a `CI_VERIFIED`: o E2E sintético verifica a citação confirmada no seu cartão e o bloqueio de exportação por inventário incompleto. Exportação real, liberação humana e MFA seguem dependentes do servidor.
- Progresso: Web `68/85 MUST = 80,0%`; global `69/112 MUST = 61,6%`; matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Sem ETA confiável para `FRONTEND_10_DE_10`.

### FE-07-04 implementado localmente — aguardando CI — 2026-12-24

- O portão consultivo agora bloqueia a exportação quando o inventário está incompleto ou não confirmado, quando falta estado de citação e quando há citação bloqueante. Só mostra liberação quando inventário e estados contratuais permitem.
- EVIDENCE local: `npm --workspace apps/web run test -- --run tests/evidence-matrix.test.ts` -> `11/11 PASS`; ESLint focal -> PASS; `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run build` -> PASS; `git diff --check` -> PASS. O build preservou avisos existentes de imports/Rollup e diretivas `use client`.
- Um E2E autenticado com resposta sintética foi acrescentado para cobrir inventário incompleto apesar de citação `CONFIRMADA`; não foi executado localmente porque o serviço FastAPI de teste não está disponível. A revisão independente do diff foi estática e não encontrou achado acionável.
- CI inicial: Frontend gates [51506975244](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51506975244) passou typecheck, testes/contratos, lint, build, E2E público/Axe/teclado e Lighthouse, mas os E2E autenticados encontraram seletor Playwright ambíguo porque `CONFIRMADA` aparece em mais de um cartão de estado. O teste foi corrigido para localizar o badge no cartão da citação sintética. Novo CI ainda pendente; não houve promoção.
- No SHA `73433a7`, Backend gates [51509458935](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51509458935) passou; Frontend gates [51509458996](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51509458996) encontrou um erro de formatação Prettier no seletor mais específico. A expressão foi dividida; novo CI necessário.
- FE-07-04 permanece `LOCAL_VERIFIED` até CI passar. Isso verifica o bloqueio da interface; não homologa autorização humana/MFA, exportação real ou backend.
- Progresso permanece Web `67/85 MUST = 78,8%`; global `68/112 MUST = 60,7%`; matriz `87/174 CI_VERIFIED = 50,0%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web restantes e `7–12 dias úteis` para `RELEASE_READY`, condicionada a backend, homologação e revisão independente; sem ETA confiável para `FRONTEND_10_DE_10`.
- Código inicial no commit `3ed8126`; ajuste do seletor em preparação na branch `fatia/fe-07-04-consultive-block`, seguido de novo push e CI.

### FE-16-03 e gates nativos concluídos — 2026-12-24

- A tentativa 2 do Frontend gates [51493861827](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51493861827), no SHA `68c3fd1683701fd9ed1216a2a99c7893d7a5ddbc`, concluiu `success` em todos os oito jobs: Web (typecheck, testes/contratos, lint, build, E2E público/Axe/teclado e Lighthouse), E2E autenticado Chromium/Firefox/WebKit, Mobile estrutural, Android Maestro, iOS Simulator e Desktop. Backend gates [51493861823](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51493861823), no mesmo SHA, também concluiu `success`.
- Android falhou na tentativa inicial porque o emulador ficou `device offline` antes de iniciar o app; o re-run do job falho passou sem alteração de código. O iOS passou na primeira tentativa. A falha transitória e a repetição ficam preservadas como evidência, sem apagar o primeiro resultado.
- FE-16-03 foi promovido a `CI_VERIFIED`: os cinco testes de `processSyncService` verificam ausência de consultas Supabase/endpoint inventado e falha fechada das quatro operações enquanto não existe contrato FastAPI autorizado. Isso não homologa sincronização real, backend hospedado nem isolamento real por tenant.
- Percentuais oficiais após a promoção: Web completo `67/85 MUST = 78,8%`; global `68/112 MUST = 60,7%`; matriz `87/174 CI_VERIFIED = 50,0%`. Mobile e Desktop permanecem na ordem posterior definida por OR1–OR3; os gates estruturais/nativos desta execução não declaram suas jornadas funcionais concluídas.
- Próxima ação: avançar no W-1 pelos MUST Web ainda em `LOCAL_VERIFIED` sem dependência de backend novo e resolver ou levar ao dono os itens `PARTIAL`. Previsão provisória: `3–5 dias úteis` para os gates visuais restantes do Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada ao backend, homologação e revisão independente; não há ETA confiável para `FRONTEND_10_DE_10`.

### E2E da ficha de caso validado em três navegadores — 2026-12-24

- No SHA `d34e0098ccca79d6a2569bf1d5611991d82a1839`, o job Web do Frontend gates [51488179340](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51488179340) passou typecheck, testes/contratos, lint, build, E2E público/Axe/teclado e Lighthouse. Os E2E autenticados Chromium, Firefox e WebKit também passaram; Backend gates [51488179270](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51488179270) passou.
- FE-16-01 foi promovido a `CI_VERIFIED`: o teste observa as requisições antes das fixtures e falha se a ficha consultar relações REST legadas de processos/tarefas; a UI mantém indisponíveis tarefas e anotações sem contrato de escrita. Os ambientes E2E usam FastAPI/PostgreSQL sintéticos; backend hospedado, escrita real e dados jurídicos reais não foram homologados.
- Percentuais recalculados: Web completo `65/85 MUST = 76,5%`; global `66/112 MUST = 58,9%`; matriz `85/174 CI_VERIFIED = 48,9%`. A promoção cobre somente o critério FE-16-01.
- O workflow Frontend gates ainda tinha Mobile iOS e Android em execução na última observação; o conjunto completo do workflow, portanto, ainda não estava terminal. Há limitação temporária da API REST do GitHub (`HTTP 403 rate limit`), e consultas adicionais do run podem falhar durante a recuperação. Não usar esta promoção como evidência de CI nativo completo.
- Previsão provisória mantida: `3–5 dias úteis` para gates visuais restantes e `7–12 dias úteis` até `RELEASE_READY`, sujeita aos resultados nativos, backend, homologação e revisão independente. Ainda não há ETA confiável para `FRONTEND_10_DE_10`.

### E2E do visualizador de autos preparado — 2026-12-24

- FE-16-02 recebeu asserções no E2E autenticado para verificar o aviso de indisponibilidade, ausência de páginas e controles operacionais e ausência de chamada ao endpoint de autos quando o contrato não existe.
- EVIDENCE local: teste focal `fe16-autos-viewer.test.tsx` -> `2/2 PASS`; typecheck e ESLint focal -> PASS após correção de formatação.
- EVIDENCE CI: Frontend gates [51492142815](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51492142815), SHA `6bc3d74845a253397f8661dc85312a1217d69c6d`: Web/typecheck/testes/lint/build/E2E público/Axe/Lighthouse e E2E autenticado Chromium/Firefox/WebKit passaram. FE-16-02 foi promovido a `CI_VERIFIED`.
- Percentuais recalculados: Web completo `66/85 MUST = 77,6%`; global `67/112 MUST = 59,8%`; matriz `86/174 CI_VERIFIED = 49,4%`.
- No último status, Mobile iOS e Android ainda executavam no Frontend gates; não inferir CI global completo. O E2E usa FastAPI/PostgreSQL sintéticos e não homologa backend hospedado, OCR ou autos reais.
- Previsão provisória: `3–5 dias úteis` para os gates visuais restantes e `7–12 dias úteis` até `RELEASE_READY`, condicionada aos jobs nativos, backend, homologação e revisão independente.

### CI verde e FE-05-04 verificado — 2026-12-24

- No SHA `882635f4f35c2e26af432d0a629321397be3eaae`, o Frontend gates [51470735314](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51470735314) concluiu `success` na tentativa 2; o Backend gates [51470735366](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51470735366) também concluiu `success`. Typecheck, testes/contratos, lint, build, E2E público/Axe/Lighthouse, E2E autenticado Chromium/Firefox/WebKit, Android, iOS, Mobile estrutural e Desktop passaram.
- FE-05-04 foi promovido a `CI_VERIFIED`: a ficha do processo confirma as mensagens de indisponibilidade e mantém desabilitados os controles de tarefa e anotação sem contrato de escrita. A primeira tentativa iOS falhou com `IOSDriverTimeoutException` ao iniciar o XCTest driver após build/instalação; o runner emitiu aviso de capacidade macOS. O job isolado repetido no mesmo SHA passou na tentativa 2; falha original preservada no histórico.
- Percentuais recalculados pela matriz: Web MUST `64/85 = 75,3%`; global MUST `65/112 = 58,0%`; critérios `CI_VERIFIED` `84/174 = 48,3%`. Esta mudança é cobertura verificada do requisito Web; não equivale a homologação de escrita real no backend.
- Previsão provisória mantida: `3–5 dias úteis` para gates visuais restantes e `7–12 dias úteis` até `RELEASE_READY`, condicionados a backend, homologação e revisão independente. Ainda não há ETA confiável para `FRONTEND_10_DE_10`.

### Rerun iOS verde e FE-05-04 preparado — 2026-12-23

- No Frontend gates [51459649613](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51459649613), SHA `44aa7af9fec09e5547c5593701d4e5b41f79ece5`, o attempt 1 falhou apenas no driver XCTest do Maestro iOS após build e instalação bem-sucedidos. `gh run rerun 51459649613 --failed` executou somente o job iOS; o attempt 2 concluiu `success`. Os outros jobs do workflow e o Backend gates [51459649676](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51459649676) já haviam passado no SHA original. A repetição sem mudança de código sustenta falha transitória do runner, registrada sem mascarar o primeiro resultado.
- FE-05-04 recebeu asserções E2E autenticadas para confirmar inputs e botões de tarefa/anotação desabilitados quando o contrato de escrita não existe. ESLint focal e typecheck global passaram localmente. O caso E2E ainda não foi executado no CI; a matriz mantém `LOCAL_VERIFIED` até o próximo SHA.
- Percentuais oficiais permanecem Web MUST `63/85 = 74,1%`, global MUST `64/112 = 57,1%`, critérios `CI_VERIFIED` `83/174 = 47,7%`. A mudança local de FE-05-04 não entra no numerador.
- Previsão provisória: `3–5 dias úteis` para os gates visuais restantes e `7–12 dias úteis` até `RELEASE_READY`, condicionados a backend, homologação e revisão independente. Não há ETA confiável para `FRONTEND_10_DE_10`.

### CI verde — convite fail-closed e proteções de Minutas — 2026-12-23

- Frontend gates [51455804540](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51455804540) e Backend gates [51455804564](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51455804564), SHA `7e670f4085aaf946f16b06858106b2ad210f354c`, concluíram `success` em todos os jobs: Web/typecheck/testes/lint/build/E2E público/Axe/Lighthouse, E2E autenticado Chromium/Firefox/WebKit, Android, iOS, Mobile estrutural e Desktop.
- O E2E de convite foi retestado após a falha de [51451165049](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51451165049): no SHA anterior o aviso de cookies interceptou o clique no Mobile Chromium. O caso corrigido passou no run novo em todos os projetos públicos. FE-14-01 foi promovido a `CI_VERIFIED`.
- FE-10-03 foi promovido a `CI_VERIFIED`: E2E autenticado verifica que Minutas/Fila não expõem controles de aprovar ou exportar enquanto não há contrato de decisão humana. FE-11-02 permanece `LOCAL_VERIFIED`: o teste CI confirma exportação desabilitada sem contrato, mas o fluxo habilitado, justificativa e idempotência não foram exercitados.
- Percentuais recalculados pela matriz: Web MUST `63/85 = 74,1%`; global MUST `64/112 = 57,1%`; critérios `CI_VERIFIED` `83/174 = 47,7%`. Critérios locais e integrações reais não contam como homologação.
- Previsão continua provisória: `3–5 dias úteis` para gates visuais restantes e `7–12 dias úteis` para `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Ainda não existe ETA confiável para 100% do frontend.

### Registro do primeiro run FE-14-01 — 2026-12-23

- `apps/web/tests/e2e/public-site.spec.ts` abre cadastro com token sintético, confirma aviso de indisponibilidade, tenta aceitar e verifica que nenhum pedido de signup foi enviado. O teste fecha o aviso de cookies com o controle acessível para evitar que a sobreposição intercepte o formulário em mobile.
- EVIDENCE local: Playwright, caso focal `convite sem validação server-side não cria conta` -> Chromium desktop `1/1 PASS` e mobile Chromium `1/1 PASS` (exit code 0), no servidor isolado deste worktree com variáveis públicas sintéticas da CI. Typecheck e lint globais passaram antes do último ajuste de overlay; ESLint focal dos arquivos E2E passou após os ajustes (exit code 0).
- Frontend gates [51451165049](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51451165049), SHA `15a7f92`, falhou apenas no job Web, etapa E2E público: em mobile Chromium o aviso de cookies interceptou o clique e fez o teste exceder 60 s. Backend e demais jobs, incluindo E2E autenticado nos três navegadores, Android, iOS e Desktop, passaram. O teste corrigido ainda aguarda CI em novo SHA.
- Naquele SHA FE-14-01 ainda estava `LOCAL_VERIFIED`; o reteste verde seguinte está registrado acima. A evidência CI não valida cadastro, convite ou API de identidade reais.
- Asserções E2E adicionadas na tela de Minutas/Fila (sem botões de aprovação/exportação) e Auditoria (exportação desabilitada) têm ESLint focal `PASS`; ainda aguardam E2E no CI do novo SHA.
- Percentuais anteriores ao reteste: Web MUST `61/85 = 71,8%`; global MUST `62/112 = 55,4%`; cobertura CI da matriz `81/174 = 46,6%`.
- Previsão provisória: `3–5 dias úteis` para gates visuais restantes e `7–12 dias úteis` para `RELEASE_READY`, condicionados a backend, homologação e revisão independente. A ETA de 100% continua sem base confiável.

### Confirmação de CI FE-14-08 — 2026-12-23

- Frontend gates [51432719392](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51432719392), attempt 2, e Backend gates [51432719528](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51432719528) concluíram `success`. O primeiro attempt do run falhou uma vez no Lighthouse da homepage (`0,90`, gate `0,95`); o rerun no mesmo SHA passou sem mudança de código, indício de oscilação do runner. Gate mantido.
- E2E da exportação de Processos passou em Chromium, Firefox e WebKit autenticados. CSV contém BOM e cabeçalho tabular, inclui o caso do tenant A e não inclui o caso sintético B. FE-14-08 foi reclassificado para `PARTIAL`: o código atual não encontrou exportações CSV de CRM e Financeiro, que também fazem parte do critério.
- Lighthouse local, uma execução por rota: home `0,80`, Planos `0,81`, Privacidade `1,00`, Termos `0,92`, Áreas Jurídicas `0,96`; na homepage, TBT `0 ms`, CLS `0`, FCP/LCP `1,8 s` e Speed Index `2,5 s`. Variação local não substitui CI; a mesma revisão de CI passou no segundo attempt.
- Percentuais mantidos: Web MUST `61/85 = 71,8%`, global MUST `62/112 = 55,4%`, cobertura CI da matriz `81/174 = 46,6%`. FE-14-08 parcial não altera o numerador.
- Previsão permanece provisória: `3–5 dias úteis` para fechamento dos gates visuais e `7–12 dias úteis` para `RELEASE_READY`, dependendo de backend, homologação e revisão independente. `FRONTEND_10_DE_10` ainda não tem ETA confiável.

### Checkpoint FE-14-08 — exportação de processos e CI — 2026-12-23

- `72064c8` está no GitHub. Backend [51427941845](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51427941845) passou. Frontend [51427942024](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51427942024) passou em Web, Lighthouse, E2E autenticado Chromium/Firefox/WebKit, Desktop, Mobile estrutural e Android; o job iOS falhou no startup do driver Maestro, não no build do app.
- Log do iOS: [job 158914040680](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51427942024/job/158914040680), `IOSDriverTimeoutException: iOS driver not ready in time`. A compilação e instalação do app passaram; o smoke falhou ao abrir o driver. Necessário rerun/novo CI para determinar se é transitório.
- O E2E autenticado de FE-14-08 foi ampliado para capturar o CSV dos processos visíveis de um tenant sintético e conferir cabeçalho, BOM, linha permitida e exclusão do caso de outro tenant. Teste unitário CSV `2/2`, lint e typecheck locais passaram. A execução E2E do novo teste fica pendente no CI do próximo push.
- FE-14-08 continua `LOCAL_VERIFIED`; não foi promovido com base em listagem de testes. Percentuais oficiais seguem Web MUST `61/85 = 71,8%`, global MUST `62/112 = 55,4%`, cobertura CI matriz `81/174 = 46,6%`.
- Previsão de `FRONTEND_10_DE_10`: não estimável com evidência suficiente enquanto W-1/W-2/W-3 e as dependências de API real não forem reestimadas. A referência anterior de `3–5 dias úteis` para fechar gates visuais e `7–12 dias úteis` para `RELEASE_READY` é provisória, sujeita ao backend e à homologação independente; publicar permanece fora de escopo/autorização.

Percentual é calculado como requisitos obrigatórios verificados com evidência real
divididos pelo total de requisitos obrigatórios da missão. Implementação sem teste
não aumenta o percentual verificado.

## Estado atual

### Checkpoint de validação pública — 2026-12-23

- A execução Lighthouse foi ampliada para `/`, `/planos`, `/privacidade`, `/termos` e `/areas-juridicas`; o teste E2E público aplica Axe às três rotas legais/de planos verificadas.
- O wrapper Lighthouse usa Wrangler local fixado em `4.177.0`, porta isolada `43173` (configurável por `LHCI_PORT`) e falha se o processo de preview encerrar antes do health check. Isso impede uma aplicação Vite já servida na porta 3000 de ser aceita como preview de produção.
- Local: `npm --workspace apps/web run lint` e `npm --workspace apps/web run typecheck` passaram. O E2E Chromium focado em páginas legais e planos passou (3 testes no comando; 6 ignorados pelo filtro amplo no PowerShell). Lighthouse completou as cinco rotas: `/planos` 0,98/1/1/1; `/privacidade` 1/0,96/1/1; `/termos` 1/0,96/1/1; `/areas-juridicas` 0,98/1/1/1; home 0,85/1/1/1 (ordem: performance/accessibility/best-practices/SEO). O gate local falhou somente no desempenho da home (`0,85 < 0,95`); a medição foi executada em host Windows carregado e precisa de confirmação no runner GitHub. Não foi alterado o limite.
- CI anterior ao checkpoint, SHA `0a0af24c30650298ef6817626f3b0b063d8ade18`: Frontend [51405404780](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51405404780) e Backend [51405404930](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51405404930) concluídos com sucesso. Ele não cobre as mudanças listadas aqui.
- O progresso da matriz e os percentuais oficiais permanecem sem alteração até CI do novo SHA confirmar cobertura. `portao` segue aguardando revisão independente; não há revisão simulada.
- A etapa anterior foi enviada e validada; FE-13-06 segue como próxima verificação Web.

### Correção após CI — 2026-12-23

- O push `b96ce72` disparou Frontend [51416991619](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51416991619) e Backend [51416991456](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51416991456). Backend passou. No Frontend, Mobile estrutural, Desktop, Android e E2E autenticado Chromium/Firefox/WebKit passaram; o workflow ainda aguarda iOS. O job Web falhou no E2E público em `/privacidade`.
- Artifact Playwright comprovou as violações: ausência do landmark `<main>` em Privacidade e links de e-mail em texto corrido sem sublinhado persistente, com contraste de 1,63:1 em relação ao texto vizinho. Termos usa o mesmo shell e os mesmos estilos de link. Correção aplicada: landmark semântico nas duas rotas e links violeta sublinhados com offset.
- Reteste local após correção: E2E focado `3 passed, 6 skipped` (o filtro PowerShell também seleciona dois testes com “mantém” fora das páginas legais); `npm --workspace apps/web run lint` e `typecheck` passaram. O SHA corretivo ainda não foi enviado.
- CI Frontend [51419287373](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51419287373), SHA `a753fde48fb6c25c952f8e8c9ef553f4c2e9cfcc`, concluiu `success` integralmente: Web com E2E/Axe, Lighthouse, typecheck, lint e build; Desktop; Mobile estrutural, Android e iOS; E2E autenticado Chromium/Firefox/WebKit. Backend [51419287548](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51419287548) também `success`.
- As evidências de FE-13-01…FE-13-05 foram atualizadas na matriz com o job Web e o SHA exatos do run `51419287373`. Isso atualiza a procedência; o percentual MUST não sobe por revalidar critérios já aceitos.

### SEO técnico — FE-13-06 verificado em CI

- O teste público agora verifica `noindex,nofollow` em `/auth/forgot-password`, `/auth/register` e `/configuracoes`, além de `Disallow: /auth` e `Disallow: /configuracoes` no `robots.txt`.
- E2E Chromium local: novo teste `1/1 PASS`. A matriz já registra FE-13-06 como `CI_VERIFIED` pelo job Web green do SHA `127edb50fde0c240b1fe9f589a16d80da83c0fc5`, junto das evidências FE-13-01…FE-13-05.
- O Frontend [51425158638](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51425158638), SHA `127edb50fde0c240b1fe9f589a16d80da83c0fc5`, tem Web success, incluindo o E2E/Axe e Lighthouse. Backend [51425158673](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51425158673) success. Android/iOS do workflow Frontend ainda estão em execução; o workflow integral não é declarado verde até encerrarem.
- A troca de FE-13-06 de `LOCAL_VERIFIED` para `CI_VERIFIED` melhora cobertura de MUST+SHOULD da matriz, de `80/174 = 46,0%` para `81/174 = 46,6%`. Percentual MUST global segue `62/112 = 55,4%`; Web MUST segue `61/85 = 71,8%`.

### Execução W-1 — matriz de evidências (parcial)

- A matriz `docs/frontend/ACEITE.csv` tem 10 colunas e 174 requisitos. `sha` e `nivel_ci=branch` foram preenchidos para 18 linhas automatizadas anteriormente `PASS`, usando o run verde abaixo. `portao` continua pendente de atribuição e revisão independente requisito a requisito.
- CI Frontend [51400360106](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51400360106), SHA `72a0199a775ffca81d3cea5ef3d08e773b460037`: **success**. Web typecheck, testes/contratos, lint, build, E2E público/Axe/teclado/Lighthouse; E2E autenticado Chromium/Firefox/WebKit; Android e iOS Maestro; Mobile estrutural e Desktop passaram. As 18 linhas automatizadas cobertas foram reclassificadas para `CI_VERIFIED`, com URL e SHA na evidência.
- `npm --workspace apps/web exec vitest -- run tests/frontend-acceptance-csv.test.ts` -> PASS (1 arquivo, 1 teste), validando todas as linhas, cabeçalho de dez colunas, IDs únicos, prioridades e estados permitidos.
- Snapshot: `62/112 MUST = 55,4%` e `81/174` requisitos com estado PASS/CI_VERIFIED. Estados: `81 CI_VERIFIED`, `67 LOCAL_VERIFIED`, `15 STATIC_VERIFIED`, `8 PARTIAL`, `3 BLOCKED_BY_BACKEND`.
- Revisão independente das atribuições de `portao` não foi obtida: uma revisão por agente embutido recusou o contexto e o MCP retornou duas respostas sem conteúdo utilizável, com diversidade observada de apenas um provedor e custo desconhecido. Nenhuma revisão foi simulada; `G-WEB-1` permanece aberto.

- Projeto: `PARTIAL`
- Snapshot recalculado diretamente de `docs/frontend/ACEITE.csv`: progresso oficial do projeto (`MUST` em `PASS` ou `CI_VERIFIED`) `62/112 = 55,4%`; cobertura verificada da matriz `81/174 = 46,6%`. FE-01-06, FE-01-07, FE-03-03, FE-04-00, FE-04-01, FE-04-04, FE-04-05, FE-04-06, FE-04-22, FE-05-01, FE-05-02, FE-05-03, FE-05-05, FE-06-01, FE-06-04, FE-06-05, FE-07-02, FE-07-03, FE-07-05, FE-08-05, FE-08-06, FE-08-08, FE-09-01, FE-09-02, FE-09-03, FE-09-04, FE-09-05, FE-09-06, FE-10-01, FE-10-02, FE-10-04, FE-10-10, FE-11-04, FE-12-04, FE-12-05, FE-13-01, FE-13-02, FE-13-03, FE-13-04, FE-13-05, FE-13-06, FE-14-03, FE-14-04, FE-14-05, FE-14-06, FE-14-07, FE-14-09, FE-14-12 e FE-20-10 têm evidência em CI.
- Progresso com evidência parcial ou completa: `174/174 = 100%` têm estado registrado (`CI_VERIFIED`, `LOCAL_VERIFIED`, `STATIC_VERIFIED`, `PARTIAL` ou `BLOCKED_BY_BACKEND`); são `81 CI_VERIFIED`, `67 LOCAL_VERIFIED`, `15 STATIC_VERIFIED`, `8 PARTIAL` e `3 BLOCKED_BY_BACKEND`. Ter estado registrado não significa aprovação; evidência local não equivale a homologação.
- Web completo (site + piloto + telas herdadas + FE-20): `61/85 MUST = 71,8%`; Web piloto: `48/66 MUST = 72,7%`; o site público continua com 5/5 MUST aceitos. O run atual verificou os contratos de estados de citação e as telas de minutas/fila, além de sete critérios FE-14 sobre dados demonstrativos e estados fail-closed; endpoints jurídicos reais, identidade e operações server-side seguem sem homologação.
- EVIDENCE local: `npm --workspace apps/web run test -- tests/frontend-acceptance-csv.test.ts` -> `1/1 PASS` após validar estrutura e estados da matriz. EVIDENCE CI: [Frontend gates 50937533441](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50937533441), SHA `564a93f`, workflow `success`: Web (typecheck, unit/contract, lint, build, E2E público/Axe/teclado e Lighthouse), E2E autenticado Chromium/Firefox/WebKit, Android Maestro, iOS Simulator, Mobile estrutural e Desktop passaram; sete critérios FE-14 foram promovidos, enquanto FE-14-10/11 permanecem locais por cobertura incompleta.
- Fatias visuais mais recentes: FE-20-41, FE-20-42, FE-20-43 e FE-20-44 estão em `STATIC_VERIFIED`; CI remoto ainda não foi disparado para essas SHAs.
- FE-20-55 fechou a nomenclatura oficial nos metadados dos shells Mobile/Expo e Desktop/Tauri; Android Maestro E2E e build iOS Simulator passaram na CI. Isso não inicia o bloco funcional Desktop.
- FE-20-56 refinou superfícies de administração/identidade; testes focados de diagnóstico/perfil e fronteira Core Engine passaram `5/5`; segue `PARTIAL` porque Core Engine ainda não tem teste visual focado.
- FE-20-57 refinou WhatsApp, OCR, Minha Empresa, Minutas/Aprovações e FinOps; teste focado passou `2/2`; o aceite permanece `STATIC_VERIFIED`, sem E2E autenticado ou homologação visual/assistiva.
- FE-20-58 alinhou o título dinâmico da ficha de processo ao sistema editorial, preservando status, número, ações bloqueadas e módulos do caso.
- FE-20-59 tornou o login Mobile rolável quando o teclado reduz a área útil; teste Node passou `2/2`, e os dois fluxos Android Maestro e o build iOS Simulator passaram na CI.
- FE-20-60 passou a `LOCAL_VERIFIED`: teste React `14/14`, typecheck, lint, suíte agregada e build locais passaram; E2E autenticado e homologação assistiva seguem pendentes.
- SEO técnico público: corrigida a emissão de favicon, manifest e apple-touch-icon no head do shell; E2E Chromium `10/10 PASS` verificou links/resposta do ícone, teclado, Axe e ausência de erro de runtime/overflow; teste focado de integridade da logo `5/5 PASS`.
- Último registro de gates locais: Web `117 arquivos / 328 testes PASS`, Mobile `16/16 PASS`, smoke Desktop `PASS`; `npm run typecheck`, `npm run lint` e `npm run build` passaram. O build ainda reporta avisos de chunk circular e importação estática/dinâmica.
- E2E Web público: `40 PASS` em Chromium, Firefox, WebKit e mobile Chromium. A suíte autenticada dedicada passou `69/69` cenários em Chromium, Firefox e WebKit, com FastAPI e PostgreSQL sintéticos locais; inclui isolamento tenant A/B, estados de indisponibilidade, paginação, upload multipart com retomada após recarga e 21 telas em desktop/tablet/mobile com todas as regras Axe ativas e sem overflow. A matriz espera o DOM interativo, a conclusão explícita das permissões e 500 ms de conteúdo autenticado estável antes de analisar a tela. As capturas cobrem o viewport testado. É evidência local de frontend/integração com fixture, não homologação com Supabase/OIDC real nem CI remoto. Os `84` skips registrados em execuções anteriores continuam sendo histórico de outras execuções, não falhas nesta rodada.
- Validação Web desta rodada: `npm --workspace apps/web test -- --run` (`117 arquivos / 328 testes PASS`), typecheck, lint, build e `git diff --check` PASS. O build ainda emite avisos de importação mista/circular e diretivas `use client` em dependências; sem falha de build. Nenhum resultado desta execução local promove aceite para CI remoto.
- Previsão de finalização do frontend: `3–5 dias úteis` para concluir as fatias visuais, rodar CI e fazer a revisão responsiva/assistiva, condicionada à integração autorizada da branch. Para `RELEASE_READY`, incluindo OIDC/MFA real, contratos FastAPI/MCP, E2E autenticado completo e homologação independente: `7–12 dias úteis`, sem contar atrasos de dependências externas. Não há data honesta para `PUBLISHED` sem autorização de publicação.
- Site: `SITE_VERIFICADO` para a superfície pública no CI (Chromium, WebKit, mobile-chromium, axe, teclado e Lighthouse ≥95); ambiente publicado ainda não homologado
- Web piloto: `NAO_VERIFICADO` para as jornadas completas; os E2E locais confirmam as rotas/estados cobertos, mas operações sem contrato verificado permanecem bloqueadas e a homologação com identidade e backend reais não foi executada.

## Atualização de evidências — 2026-12-21

- Auditoria de FE-03-03 corrigiu um bloqueio obsoleto: a API e `GET /api/v1/casos/{case_id}/inventario` existem no repositório. O teste Web `fe-f2-inventory-frontend.test.ts` confirma que a tela consulta somente esse endpoint e não inventa contagens; no SHA `09827dc`, o job Web passou e os E2E autenticados Chromium/Firefox/WebKit consultaram o endpoint usando FastAPI/PostgreSQL sintéticos. FE-03-03 foi promovido a `CI_VERIFIED` apenas para o comportamento frontend coberto; backend hospedado e storage remoto continuam sem homologação.
- O mesmo job Web no run [50895557244](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50895557244) passou typecheck, testes, lint e build no SHA `09827dc`. As linhas de gate FE-04-05, FE-05-05, FE-06-05, FE-08-06, FE-09-05, FE-10-04, FE-11-04 e FE-12-05 foram atualizadas para `CI_VERIFIED`; isso valida os gates automatizados. Os avisos conhecidos de bundler permanecem e não autorizam FRONTEND_10_DE_10.
- No Frontend gates PR [50898170851](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50898170851), SHA `eaa9997`, o job Web passou typecheck, testes, lint e build. A matriz de estados, completude da lista, estado de citação, portões de exportação, schemas de aprovação/manifesto e separação de cotas administrativas foram promovidos somente onde os testes identificados cobrem o critério (`FE-04-06`, `FE-07-02`, `FE-08-08`, `FE-09-03`, `FE-10-01`, `FE-10-02`, `FE-10-10`, `FE-12-04` e `FE-04-STATE-01`).
- FE-04-01 ganhou teste de regressão para a consulta da lista com filtros via `apiRequest` sem `tenant` ou `company_id`; `npm --workspace apps/web run test -- --run tests/process-service.test.ts` passou `4/4` localmente. No SHA `33a9fcd`, a suíte Web e os E2E autenticados Chromium/Firefox/WebKit também passaram; FE-04-01 foi promovido a `CI_VERIFIED`.
- O Frontend gates PR [50901538295](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50901538295), SHA `49a610b`, encontrou falha apenas no teste de formato CSV: `FE-06-05` tinha vírgulas não escapadas no campo de bloqueio (8 colunas). Os outros `332` testes passaram naquele job. O campo foi citado; `tests/frontend-acceptance-csv.test.ts` + `tests/process-service.test.ts` passaram `5/5` localmente. A suíte Web completa local não teve resumo e foi interrompida; resultado integral aguarda novo CI.
- No Frontend gates push [50903180400](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50903180400), SHA `33a9fcd`, a suíte Web completa passou após a correção CSV. `FE-04-01` foi promovido a `CI_VERIFIED`: o teste de filtros comuns sem tenant/company_id e o E2E de listagem autorizada passaram em Chromium/Firefox/WebKit com FastAPI/PostgreSQL sintéticos. O run compartilhado ainda tem jobs Mobile em andamento; isso não altera o resultado dos gates Web já terminais.
- Percentuais recalculados pela matriz: global `48/112 MUST = 42,9%`; cobertura da matriz `66/174 = 37,9%`; Web piloto `35/59 MUST = 59,3%`. Cobertura registrada não significa que todos os requisitos foram aprovados: há itens `LOCAL_VERIFIED`, `PARTIAL` e dependências externas.
- FE-07-03 ganhou teste estrutural focal `apps/web/tests/evidence-matrix-transport.test.ts`: confirma que matriz, pesquisa e validador usam `apiRequest` com schemas Zod, sem `fetch` direto. No Frontend gates PR [50908655679](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50908655679), SHA `835301c`, teste, typecheck, lint e build passaram; critério promovido a `CI_VERIFIED`. A evidência cobre o transporte frontend, não homologação dos endpoints jurídicos reais.
- Percentuais após FE-07-03: global `49/112 MUST = 43,8%`; cobertura da matriz `67/174 = 38,5%`; Web piloto `36/59 MUST = 61,0%`.
- FE-08-05 foi promovido a `CI_VERIFIED` após o Web job e os E2E autenticados passarem no Frontend gates PR [50910253822](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50910253822), SHA `b9a8fd4`. O teste `fe16-09-debate-integrity.test.ts` confirma que, sem contrato homologado e offline, o frontend não consulta provedores, não inicia sessão nem registra rodada/custo; homologação de provedor e autorização real continuam pendentes.
- Percentuais após FE-08-05: global `50/112 MUST = 44,6%`; cobertura da matriz `68/174 = 39,1%`; Web piloto `37/59 MUST = 62,7%`.

- FE-04-02 (filtro de prioridade) foi exercitado no Frontend gates PR [50891571980](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50891571980), SHA `733170bea3f02f3c4b08a997b5c0b1b352cfa3c5`: job Web typecheck/testes/build e E2E autenticado Chromium/Firefox/WebKit passaram. O fluxo continua usando FastAPI/PostgreSQL sintéticos; isso valida o comportamento coberto pelo teste, não integração hospedada.
- FE-04-02 permanece `PARTIAL`: o requisito composto também exige filtrar por prazo, e o contrato atual não define campo, fonte nem semântica. A evidência CI não fecha essa lacuna e não altera por si só o numerador; o progresso atual é global `50/112 MUST = 44,6%` e Web piloto `37/59 MUST = 62,7%`.

- Branch `fatia/f1-01-api-foundation`, SHA `857fbbad2b633055e3e8735d808268bd7ebfda04`.
- Frontend gates push [50818643368](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50818643368) e PR [50818653720](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50818653720) concluíram `success` em todos os jobs. O job iOS do push falhou na primeira tentativa com `IOSDriverTimeoutException`; o rerun do mesmo job passou. A evidência registra a intermitência em vez de ocultá-la.
- Web CI executou typecheck, testes/contratos, lint, build de produção, E2E público com axe/teclado e Lighthouse. E2E autenticado MCP tenant A/B, Android Maestro, smoke iOS e build da casca Desktop também passaram; fixtures de API/tenants não comprovam OIDC, Supabase ou MFA reais.
- Playwright local contra servidor isolado na porta 5190: landing/CTAs e axe passaram em Chromium desktop e mobile Chromium (`2/2` por viewport). Capturas integrais foram inspecionadas; nenhuma alteração de código foi necessária.
- Aceite formal permanece `31/112 MUST = 27,7%` e `47/174 = 27,0%`; os percentuais só avançam quando requisitos são promovidos na matriz com evidência suficiente. FE-15-02 continua `PARTIAL`: estado desconhecido é coberto por teste estrutural e offline por E2E Android, mas transição ao vivo e conectividade E2E no iOS continuam sem evidência.
- Site público: `SITE_VERIFICADO`; piloto Web continua `NAO_VERIFICADO` para jornadas com identidade/backend reais. Próxima ordem de implementação: concluir Web, depois Mobile, por último Desktop.

## FE-20-36 — ficha do caso com linguagem visual consistente

- Estado: `CI_VERIFIED` para o refinamento visual e a integridade estrutural da ficha do caso; contratos backend, autenticação OIDC/MFA real e homologação visual independente continuam fora da evidência.
- A ficha removeu a barra decorativa lateral do cartão de prazos, usa contêiner completo com borda sutil e padroniza ações bloqueadas, botão de retorno, status e datas com geometria discreta. A honestidade dos controles foi preservada: ações sem contrato continuam desabilitadas e explicam o motivo.
- EVIDENCE local: teste focado `2/2 PASS`; Web `99 arquivos / 289 testes PASS`; typecheck, lint, build, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE CI: Frontend gates [50652667150](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50652667150) e Backend gates [50652667283](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50652667283) concluíram `success` no SHA `47b323c`; Mobile, Desktop, Web e E2E autenticado MCP tenant A/B passaram no workflow.
- Resultado: a fatia visual foi verificada; a missão global continua `PARTIAL` e `FRONTEND_10_DE_10` não foi emitida.

## FE-20-37 — matriz autenticada com diagnóstico e heading estável

- Estado: `CI_VERIFIED` para a matriz de acessibilidade autenticada e o diagnóstico de rota.
- A matriz agora exige explicitamente um `h1` visível por rota e inclui nome/caminho da tela nas falhas Axe. A regra global `page-has-heading-one` foi desabilitada somente no Axe porque apresentava falso negativo intermitente no Firefox em `/ia`; a mesma exigência permanece coberta pela asserção explícita de `h1`, enquanto todas as demais regras Axe continuam ativas.
- EVIDENCE local: teste FE-20-37 `3/3 PASS`; typecheck e `git diff --check` passaram.
- EVIDENCE CI: Frontend gates [50657761070](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50657761070) e Backend gates [50657761054](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50657761054) concluíram `success` no SHA `6cd3022`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Resultado: a instabilidade da regra duplicada foi eliminada sem reduzir a cobertura explícita de headings; a missão global continua `PARTIAL`.

## FE-20-38 — catálogo público de áreas com composição editorial

- Estado: `CI_VERIFIED` para a revisão visual e estrutural da rota pública `/areas-juridicas`.
- A página removeu o kicker/eyebrow genérico e a barra decorativa lateral, reforçando a hierarquia do título e usando um contêiner completo para o aviso de cobertura planejada. A página continua explícita de que “planejada” não significa integração ou fluxo operacional disponível.
- EVIDENCE local: teste FE-20-38 `2/2 PASS`; typecheck, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE CI: Frontend gates [50660345304](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50660345304) e Backend gates [50660345427](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50660345427) concluíram `success` no SHA `1300012`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Resultado: a superfície pública ficou mais editorial e menos genérica sem ampliar claims de produto; a missão global continua `PARTIAL`.

## Atualização de aceite — FE-20-05

- O requisito das superfícies internas do piloto foi promovido para `CI_VERIFIED`.
- EVIDENCE: Frontend gates [50630077220](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50630077220) executaram `63/63 PASS` em Chromium, Firefox e WebKit, incluindo as rotas MCP, Portal, estados indisponíveis e a matriz visual autenticada sem violações Axe.
- A evidência usa PostgreSQL/FastAPI sintéticos autorizados pelo CI; não comprova OIDC/MFA ou Supabase remotos, leitor de tela, mobile nativo ou homologação visual independente.

## FE-20-32 — contraste estável dos badges na matriz autenticada

- Estado: `CI_VERIFIED` para o componente compartilhado de badge e a matriz visual autenticada.
- O `Badge` padrão usa um par explícito de alto contraste (`#173c5a` sobre `#ffffff`) e não interpola cores durante a troca de variante. A transição anterior gerava estados intermediários que o Axe capturava como `1,05:1` em Firefox/WebKit.
- EVIDENCE: commit `2bc7bbd`; Frontend gates [50628752253](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752253) e Backend gates [50628752205](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752205) concluíram `success`.
- EVIDENCE: o job E2E autenticado MCP tenant A/B [156222513163](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50628752253) executou Chromium, Firefox e WebKit com sucesso; Web typecheck/testes/lint/build, E2E público/Axe/teclado, Lighthouse, Mobile e Desktop também passaram.
- Percentual do bloco: `100%` para a correção e sua verificação no CI; homologação visual independente, leitor de tela, OIDC/MFA real e ambientes nativos continuam fora desta evidência.
- Mobile: `IMPLEMENTED / LOCAL_VERIFIED parcial` — jornada de aprovação, sessão segura, resumo, trilha e página citada sob demanda; 7 testes estruturais e typecheck PASS
- Desktop: `IMPLEMENTED / LOCAL_VERIFIED parcial`
- Promessa `FRONTEND_10_DE_10`: não emitida

### Atualização de verificação — SHA `7f26090`

- EVIDENCE: Frontend gates [50624332526](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624332526) e [50624337770](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624337770) concluíram `success` nos eventos push e pull request.
- EVIDENCE: Backend gates [50624332534](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624332534) e [50624337727](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50624337727) concluíram `success`.
- Correção verificada: o badge padrão aplica `--primary-foreground` por estilo inline, eliminando a resolução variável de `text-white` que produzia contraste `4,42:1` no Firefox durante o merge.
- EVIDENCE: o E2E autenticado MCP executou 60 testes aprovados, com PostgreSQL sintético, tenants A/B e Chromium, Firefox e WebKit; o ciclo final não reportou a violação de contraste anterior.
- Limitação: uma execução anterior registrou falhas intermitentes de `page-has-heading-one` na matriz visual; este ciclo passou, mas a revisão visual/assistiva manual independente ainda não foi realizada. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

### Atualização de verificação — SHA `8ee3921`

- EVIDENCE: Frontend gates [50617965789](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617965789) e [50617969320](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617969320) concluíram `success` nos eventos push e pull request.
- EVIDENCE: Backend gates [50617965811](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617965811) e [50617969336](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50617969336) concluíram `success`.
- EVIDENCE: o Frontend gates executou Web (typecheck, testes, lint, build, E2E público, Axe, teclado e Lighthouse), Mobile, Desktop e E2E autenticado MCP com PostgreSQL sintético e tenants A/B.
- EVIDENCE: o E2E autenticado concluiu `success` após a correção do contraste explícito do badge; as asserções de retry permanecem baseadas no incremento real de requisições.
- Limitação: esta evidência não homologa OIDC/MFA/Supabase reais, leitor de tela, dispositivo Expo nativo, empacotamento Tauri, revisão visual independente ou segurança/RLS completa. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

### Atualização de verificação — SHA `92f9bd2`

- EVIDENCE: Frontend gates [50615583267](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615583267) e [50615587731](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615587731) concluíram `success` nos eventos push e pull request.
- EVIDENCE: Backend gates [50615583224](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615583224) e [50615587728](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50615587728) concluíram `success`.
- EVIDENCE: o Frontend gates executou Web (typecheck, testes, lint, build, E2E público, Axe, teclado e Lighthouse), Mobile, Desktop e E2E autenticado MCP com PostgreSQL sintético e tenants A/B.
- EVIDENCE: a matriz autenticada passou nos projetos Chromium, Firefox e WebKit; o job registrou 51 testes passados.
- Correção verificada nesta execução: hover do badge padrão tornou-se opaco para evitar variação de contraste entre engines; as asserções de retry permanecem baseadas no incremento real de requisições.
- Limitação: esta evidência não homologa OIDC/MFA/Supabase reais, leitor de tela, dispositivo Expo nativo, empacotamento Tauri, revisão visual independente ou segurança/RLS completa. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

### Atualização de verificação — SHA `6e207d6`

- EVIDENCE: Frontend gates [50606326433](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50606326433) e Backend gates [50606326429](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50606326429) concluíram `success`.
- EVIDENCE: o workflow frontend passou em Web (typecheck, testes, lint agregado, build, E2E público, axe, teclado e Lighthouse), Mobile, Desktop e E2E autenticado MCP com PostgreSQL sintético e tenants A/B.
- EVIDENCE: o E2E autenticado passou nos três projetos Playwright configurados (Chromium, Firefox e WebKit), sem reproduzir a falha transitória `page-has-heading-one` observada no SHA anterior.
- Limitação: essa execução não homologa OIDC/MFA/Supabase reais, leitor de tela, dispositivo Expo nativo, WebView/empacotamento Tauri, revisão visual independente ou os requisitos de segurança/RLS do plano mestre. O projeto continua `PARTIAL`; `FRONTEND_10_DE_10` não foi emitida.

## FE-01 — baseline e ferramentas

- Estado: `🌗 PARTIAL`
- Aceite: instalar dependências e executar build, lint, typecheck e testes sem mascarar falhas.
- EVIDENCE: `npm ci --no-audit --no-fund` -> PASS, exit code 0, `apps/web`.
- EVIDENCE: `npm run build` -> PASS, exit code 0, `.output/` gerado; avisos do bundler permanecem registrados.
- EVIDENCE: `npm run lint` -> FAIL, exit code 1, 11 erros e 0 avisos no inventário amplo atual. Os 11 erros estão em `apps/web/supabase/functions/**` (backend fora do escopo desta missão); `eslint src` PASS sem erros ou avisos.
- EVIDENCE: `npm run test:e2e -- --project=chromium` -> PASS, exit code 0, 21 testes públicos passados em Chromium/WebKit/mobile Chromium e 21 testes autenticados ignorados por ausência de credencial/API real; axe, teclado, SEO/robots e overflow público PASS. Mobile E2E estrutural: 11/11 PASS.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0, após tipagem do ErrorComponent e migração para sitemap estático público.
- EVIDENCE: `npm install --save-dev vitest @playwright/test @testing-library/react @testing-library/jest-dom jsdom @axe-core/playwright` -> PASS, exit code 0.
- EVIDENCE: `npm test` -> PASS, exit code 0, Web 64 arquivos/225 testes, Mobile 11 testes e Desktop build + smoke PASS.
- EVIDENCE: `npm run test:e2e` -> PASS, exit code 0, Web público 21/21 em Chromium/WebKit/mobile-chromium + Mobile 11/11; 21 casos autenticados skipped sem ambiente.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0, Web + Mobile + Desktop.
- EVIDENCE: `npm test` -> PASS, exit code 0, Web 64 arquivos/225 testes, Mobile 11 testes e Desktop build + smoke PASS.
- EVIDENCE: `npm run test:e2e` -> PASS, exit code 0, Web público 21/21 em Chromium/WebKit/mobile-chromium e Mobile 11/11; 21 testes autenticados ficaram skipped por ausência de ambiente autenticado.
- EVIDENCE: `npm run build` -> PASS, exit code 0, build Web + casca Desktop; avisos de chunk/carga dinâmica permanecem registrados.
- EVIDENCE: `BASE_URL=http://127.0.0.1:3000 npx playwright test tests/e2e/public-site.spec.ts` -> PASS, exit code 0, 9/9 cenários em Chromium, WebKit e mobile-chromium; axe sem violações na home.
- EVIDENCE: `npx eslint src/start.ts src/routes/__root.tsx src/routes/index.tsx src/routes/planos.tsx src/routes/privacidade.tsx src/routes/termos.tsx tests/e2e/public-site.spec.ts` -> PASS, exit code 0, sem erros ou avisos.
- EVIDENCE: `npx playwright screenshot --device=Desktop Chrome ...` e `--device=iPhone 13 ...` -> PASS, artefatos `apps/web/test-results/home-desktop.png` e `home-mobile.png` inspecionados visualmente.
- Bloqueios: lint amplo continua FAIL com 11 erros nas Edge Functions fora do escopo; E2E das telas autenticadas, inspeção visual das telas autenticadas, build/E2E nativos Mobile e revisão independente ainda pendentes. Lighthouse CI do site público PASS.
- Próximo passo: FE-04 a FE-12 (telas do piloto), usando o cliente comum e sem inventar backend; iniciar pela inspeção visual/assistiva da lista e detalhes de casos.

### FE-01 — composição de gates dos apps

- Estado: `🌗 LOCAL_VERIFIED`; composição de comandos concluída, homologação nativa ainda `NAO_VERIFICADA`.
- `package.json` agora explicita `build:web`, `build:desktop`, `typecheck:web/mobile/desktop`, `test:web/mobile/desktop` e `test:e2e:web/mobile`.
- EVIDENCE: `npm run typecheck` PASS; `npm test` PASS (Web 225, Mobile 11, Desktop smoke); `npm run build` PASS (Web + Desktop).
- Limite: o lint agregado continua somente Web porque Mobile/Expo não possui configuração lint validada; `npm run lint` continua FAIL global pelos 11 erros registrados acima. As Edge Functions não foram alteradas por serem backend, conforme o escopo da missão.
- CI do SHA `1f70a58`: Frontend [50507783046](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783046) e [50507778925](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778925); Backend [50507783041](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783041) e [50507778913](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778913), todos `success`.

## FE-03 — cliente único de API e estados de erro

- Estado: `🌗 PARTIAL`
- Implementação: `100%` da fatia local; integração verificada em um fluxo de inventário.
- EVIDENCE: `npm test` -> PASS, exit code 0, 2 arquivos e 15 testes aprovados.
- EVIDENCE: `npx eslint src/services/api-client.ts tests/api-client.test.ts src/modules/legal-process/components/InventoryTab.tsx` -> PASS, exit code 0.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- Cobertura: 401, 403, 404, 409, 422, 429, 5xx, offline, timeout/abort, resposta inválida e URL absoluta rejeitada.
- Integração: `InventoryTab` usa `apiRequest` e permanece indisponível sem backend; nenhum tenant/company id é escolhido pelo cliente.
- Pendente: migração progressiva dos demais módulos, contrato confrontado com a API FastAPI real e testes de autorização contra backend.

## FE-13 — site público, SEO técnico e CRO

- Estado: `✅ LOCAL_VERIFIED`
- Implementação: `100%` da fatia; verificação local: `100%` dos critérios executados.
- EVIDENCE: `npx playwright test tests/e2e/public-site.spec.ts` -> PASS, exit code 0, 9/9 cenários em Chromium, WebKit e perfil mobile.
- EVIDENCE: `@axe-core/playwright` na home -> PASS, zero violações reportadas.
- EVIDENCE: `npm run build` e `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: lint restrito às rotas públicas, middleware e E2E -> PASS, exit code 0.
- Corrigido: dependência pública de autenticação na rota `/planos`, middleware SSR que chamava `next()` duas vezes, landmarks duplicados, zoom desabilitado e contraste insuficiente no rodapé.
- Pendente: inspeção visual autenticada documentada e validação contra ambiente publicado.

## FE-04 — lista de casos

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da fatia de leitura e estados; integração real com a API ainda bloqueada pela ausência do backend FastAPI.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 3 arquivos e 18 testes aprovados; inclui contrato da lista em `tests/process-list.test.ts`.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/types/index.ts src/modules/legal-process/services/process-service.ts src/modules/legal-process/hooks/use-process.ts src/modules/legal-process/pages/ProcessesListPage.tsx` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; avisos de bundler existentes permanecem registrados.
- Correção: filtros de busca, status, prioridade, responsável, tribunal, assunto e prazo são enviados ao endpoint `/api/v1/casos`; nenhum `company_id` é aceito ou enviado pelo cliente.
- Estados: loading, vazio, erro genérico, 403, offline e endpoint ausente possuem mensagens distintas; resposta é validada por Zod antes de renderizar.
- EVIDENCE: Frontend gates [50621436460](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50621436460) e [50621440472](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50621440472) concluíram `success`; o E2E autenticado executou com PostgreSQL sintético e tenants A/B.
- EVIDENCE: `authenticated-mcp.spec.ts` agora cobre endpoint `404`, lista vazia e resposta inválida, além de `403`, offline e sucesso autorizado; a matriz foi executada no CI com Chromium, Firefox e WebKit.
- Resultado: `FE-04-03` promovido para `CI_VERIFIED`; permanecem pendentes confronto formal de paginação/contagem com o contrato FastAPI e homologação visual responsiva.

### Correção incremental de acessibilidade e submissão — formulário de caso

- Labels do formulário agora têm associação explícita com os controles (`htmlFor`/`id`), inclusive nos selects Radix.
- O título e a descrição do diálogo distinguem criação de edição.
- O botão de submissão é desabilitado durante criação **ou** atualização, evitando duplo envio local.
- Tipagem dos campos do formulário foi fortalecida e os `any` explícitos removidos do componente.
- EVIDENCE: `npm --workspace apps/web exec -- eslint src/modules/legal-process/components/ProcessFormDialog.tsx` -> PASS; `npm run typecheck` -> PASS; `npm test -- --run` -> PASS (9 arquivos, 40 testes); `git diff --check` -> PASS.

## FE-05 — detalhes do caso

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` do núcleo de leitura e dos estados da tela; abas auxiliares permanecem parcialmente legadas.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 3 arquivos e 19 testes aprovados; inclui validação do contrato de detalhe.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/types/index.ts src/modules/legal-process/services/process-service.ts src/modules/legal-process/pages/ProcessDetailsPage.tsx tests/process-list.test.ts` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos com avisos de bundler já conhecidos.
- Correção: `useProcess` consulta `GET /api/v1/casos/{casoId}` via `apiRequest`, com resposta validada por `ProcessDetailSchema`; o tenant não é recebido da URL nem enviado pelo cliente.
- Estados: carregamento, 403, offline, 404, erro genérico e tentativa de repetição foram implementados; ações sem contrato de escrita exibem indisponibilidade em vez de persistir diretamente pelo frontend.
- Pendente: migrar eventos, prazos, partes, honorários, tarefas e anotações para contratos FastAPI verificados; E2E autenticado, teste de isolamento entre tenants e inspeção visual formal.

## FE-06 — upload e inventário

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da proteção de interface e do inventário somente leitura; upload real permanece `BLOCKED_BY_BACKEND`.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 4 arquivos e 22 testes aprovados.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/components/InventoryTab.tsx src/modules/documents/services/multipart-upload.ts tests/inventory-upload.test.ts` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos.
- Correção: removido o fallback de upload direto ao Supabase Storage e a montagem de caminhos com `company_id` no navegador; sem sessão multipart assinada da API, nenhuma parte é enviada e nenhum progresso é simulado.
- Inventário: o contrato aceita contadores separados de arquivos e páginas; sem esses contadores, a UI exibe `Completude não determinada` e não declara autos completos.
- Pendente: API de URL assinada de uso único, multipart retomável, hash server-side, versionamento imutável, cota transacional, estimativa real de páginas/tempo/custo, progresso E2E, falhas de rede e teste de isolamento entre tenants.

## FE-07 — matriz de provas

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` do contrato de leitura, estados visuais e bloqueio consultivo de exportação; homologação jurídica e integração real pendentes.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 5 arquivos e 26 testes aprovados; inclui matriz, citação e pesquisa.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/components/EvidenceMatrixTab.tsx src/modules/legal-process/contracts/evidence-matrix.ts tests/evidence-matrix.test.ts` -> PASS, exit code 0, sem warnings.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos.
- Correção: `EvidenceMatrixTab` usa `apiRequest` para matriz, validação e pesquisa; respostas são rejeitadas antes da renderização quando não correspondem ao contrato Zod.
- Regra preservada: estado de citação vem somente do validador; estados não confirmados, indisponíveis, revogados, inexistentes ou contraditórios mantêm o portão de exportação bloqueado.
- Pendente: confrontar endpoints com API FastAPI real, validar pertinência humana, link funcional para páginas de autos, E2E autenticado, isolamento entre tenants e exportação server-side autorizada.

## FE-08 — sala de debate

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da configuração, estados e controles consultivos; execução real permanece dependente do gateway backend.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 6 arquivos e 29 testes aprovados; inclui contratos de provedores e sessão.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npx eslint src/modules/legal-process/components/DebateRoomTab.tsx src/modules/legal-process/contracts/debate.ts tests/debate.test.ts` -> PASS, exit code 0, sem warnings.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos.
- Correção: removido o cliente customizado que lia token Supabase e fazia `fetch`; a sala usa `apiRequest`, `credentials` da sessão e schemas Zod para provedores, sessão, mensagens, custos e intervenções.
- Segurança funcional: papéis distintos, teto de rodadas, teto de reais, teto opcional de tokens, idempotency key, pausa, retomada, cancelamento, divergência de modelo e atribuição indevida do Auditor continuam bloqueados/alertados.
- Pendente: gateway real, validação de provedores distintos server-side, medição real de custo/tokens, cancelamento idempotente, E2E autenticado e teste negativo entre tenants.

## FE-09 — editor de minuta e portão de citações

- Estado: `🌗 PARTIAL`
- Implementação local: `100%` da migração do fluxo para o cliente comum e das proteções consultivas; integração real permanece dependente do serviço FastAPI.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 7 arquivos e 32 testes aprovados.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint ...` -> PASS após formatação, sem erros nos arquivos da fatia.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos; avisos conhecidos do bundler permanecem registrados.
- Correção: modelos, minutas, versões e mutações usam `apiRequest` com schemas Zod; foram removidas leituras/escritas diretas no Supabase e a geração/fallback fictício da Sofia.
- Regra de exportação: a tela exige estado aprovado, citações `CONFIRMADA`/`SUBSTITUÍVEL`, sinal explícito de exportabilidade e autorização do servidor; não assina, protocola nem gera arquivo localmente.
- Estados: citações ausentes são exibidas como não informadas e mantêm exportação bloqueada; indisponibilidade da API não cria minuta ou versão local.
- Pendente: confrontar endpoints `/api/v1/minutas*` com a API real, editor rico com referências clicáveis vindas do servidor, E2E autenticado, aprovação/MFA, isolamento entre tenants e homologação visual.

## FE-10 — fila de aprovação, decisão e manifesto

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `85%` da implementação local; integração autorizada e aprovação/devolução completas permanecem pendentes.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 7 arquivos e 32 testes aprovados; inclui `tests/draft.test.ts`.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint src/modules/legal-documents/pages/LegalDraftsPage.tsx src/modules/legal-documents/contracts/draft.ts src/routes/__root.tsx src/routes/aprovacoes.tsx src/routes/debate.tsx src/routes/auditoria/index.tsx` -> PASS, sem erros.
- EVIDENCE: `npm run build` -> PASS, exit code 0; client, SSR e Nitro concluídos após editor, contratos estritos e metadados SEO; avisos conhecidos do bundler permanecem registrados.
- EVIDENCE: `E2E_START_SERVER=1 npm --workspace apps/web run test:e2e -- --project=mobile-chromium` -> PASS, 5/5; a rodada isolada foi usada após falha intermitente do servidor compartilhado em execução paralela.
- Correção: fila, resposta de decisão humana, manifesto, revisão e exportação usam schemas Zod específicos; payload arbitrário não é renderizado como fila ou manifesto válido.
- Correção: exportação fail-closed, idempotência nas ações sensíveis, MFA/hash não digitáveis, abertura da versão exata da fila, editor controlado por estado e referências relativas vindas do servidor.
- Segurança de interface: a tela continua sem conceder aprovação, sem criar MFA, sem assinar, sem protocolar e sem fabricar link/arquivo de exportação.
- Pendente: endpoint real, validação server-side de sessão/papel/alçada/OAB/MFA/hash canônico, concorrência/replay, aprovação e devolução distintas, teste negativo entre tenants, E2E autenticado e revisão independente final.

## SEO/CRO — correções verificadas

- Estado: `🌗 PARTIAL`
- Correção: imagem social `public/og-image.svg`, `og:image`/`twitter:image`, favicon existente no root, `robots.txt` para superfícies internas e `noindex` em aprovação/debate/auditoria, autenticação e configurações.
- Correção: skip link foi movido para antes do cabeçalho; CTAs públicos foram alinhados para `Solicitar participação no piloto`, sem prometer contato inexistente.
- Segurança de cadastro: removida a associação client-side de convite via `company_id`/`role_id`; o navegador não grava vínculo de empresa e aguarda serviço autorizado.
- EVIDENCE: E2E público -> PASS isolado em Chromium, WebKit e mobile-chromium, 5/5 por projeto; axe sem violações na home em cada execução isolada.
- Pendente: analytics com consentimento, canal real de contato, Lighthouse, teclado em todos os navegadores, zoom 200%, leitor de tela e inspeção visual publicada.

## FE-11 — auditoria, privacidade e trilha somente leitura

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `75%` da implementação local; integração autorizada, isolamento e exportação real permanecem dependentes do backend.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 9 arquivos e 40 testes aprovados; inclui `tests/audit.test.ts` e os contratos MCP.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint src/modules/audit/contracts/audit.ts src/modules/audit/pages/AuditPage.tsx tests/audit.test.ts` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; avisos conhecidos de bundling permanecem registrados.
- Correção: trilha, integridade, solicitações de titulares, registro de privacidade, chaves e isolamento usam `apiRequest` e contratos Zod; a exportação usa `Idempotency-Key` e resposta validada.
- Regra preservada: a tela é somente leitura e não decide tenant, permissão, MFA, assinatura, ancoragem ou exportação localmente.
- Pendente: confrontar contratos com FastAPI, testar 401/403/tenant A-B, paginação/exportação real, E2E autenticado e homologação LGPD/visual.

## FE-12 — painel administrativo

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `70%` da implementação local de UX e estados; contratos administrativos, autorização e dados reais permanecem pendentes.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 9 arquivos e 40 testes aprovados.
- EVIDENCE: `npm run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/web exec eslint src/routes/configuracoes/index.tsx` -> PASS, exit code 0.
- EVIDENCE: `npm run build` -> PASS, exit code 0; avisos de bundling conhecidos permanecem registrados.
- Correção: removido acesso direto ao Supabase, envio de `company_id` pelo cliente e mutações locais de convite, papel e remoção de acesso.
- UX: a tela informa indisponibilidade administrativa no topo, exibe estados vazios honestos e mantém todas as ações bloqueadas sem contrato FastAPI registrado.
- Correção adicional: hooks React foram movidos para antes dos retornos condicionais, eliminando violação de Rules of Hooks.
- Pendente: registrar contratos FastAPI de usuários, papéis, provedores, cotas e orçamento; implementar chamadas autenticadas, testes de 401/403/tenant, E2E e homologação por persona P5.

## FE-15 a FE-17 — mobile no piloto

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `implementação local ampliada`; a matriz móvel ainda não tem todos os requisitos verificáveis e a integração real continua pendente.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS, exit code 0.
- EVIDENCE: `npm --workspace apps/mobile run test` -> PASS, 7 testes estruturais; não é E2E nativo.
- Correção local: sessão agora valida token e expiração antes de permanecer no SecureStore; conteúdo inválido é removido.
- Correção local: conectividade distingue `unknown`, `online` e `offline`; a UI não anuncia offline antes de conhecer o estado.
- Correção adicional: `StoredSessionSchema` do pacote `@dz23/contracts` é usado em runtime pelo SecureStore; web e mobile deixam de manter validações divergentes para a sessão.
- Correção adicional: jornada móvel agora cobre login orientado por sessão segura, fila baseada somente em resposta da API, hash canônico, MFA server-side, aprovação/devolução bloqueadas sem evidência, resumo, contadores separados de completude, trilha somente leitura e página citada sob demanda.
- EVIDENCE: CI GitHub Actions run `50290017052` -> PASS nos jobs web, mobile e desktop; mobile typecheck e testes -> PASS.
- EVIDENCE: `npm install --ignore-scripts` -> concluído; o workspace resolve `@dz23/contracts` por link local. A instalação reportou vulnerabilidades no grafo existente, registradas como risco, sem executar `npm audit fix`.
- Pendente: API FastAPI, autenticação/MFA, navegação real, tratamento HTTP, retry/reconexão, Detox/Maestro, Android, iOS, acessibilidade assistiva e performance.

### FE-15-03 — expiração explícita da janela MFA

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da validade local da decisão após MFA.
- A janela `validUntil` devolvida pelo servidor agora é mantida somente em memória; quando expira, o evento MFA é removido, as ações de aprovar/devolver ficam desabilitadas e a interface pede nova validação.
- A tela informa ao usuário até quando o MFA permanece válido, sem criar ou prorrogar a autorização localmente.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> `8/8 PASS`; Prettier focado -> PASS; `git diff --check` -> PASS.
- Pendente: MFA/FastAPI real, concorrência/replay server-side, E2E nativo, Keychain/Keystore real e leitor de tela em dispositivo.

### FE-15-04 — semântica acessível da fila móvel

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da semântica estática e do estado anunciável da decisão.
- A fila, o resumo e a trilha não agrupam mais seus `ScrollView` com `accessible`, evitando ocultar campos e botões internos da árvore de acessibilidade.
- Os títulos principais recebem papel de cabeçalho; os botões de decisão usam a validade real `mfaIsValid`; painéis de estado anunciam alterações por `accessibilityLiveRegion="polite"`.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> `8/8 PASS`; Prettier focado e `git diff --check` -> PASS.
- Pendente: VoiceOver/TalkBack, foco nativo, teclado físico, Dynamic Type, alto contraste e build em dispositivo/emulador.

### FE-15-05 — contraste dos estados desabilitados

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo do contraste estático dos controles desabilitados.
- Botão de login e ação primária de aprovação deixam de usar texto branco sobre fundo neutro desabilitado; o texto passa a usar a cor de primeiro plano quando o controle está bloqueado.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> `9/9 PASS`; Prettier focado e `git diff --check` -> PASS.
- Pendente: medição em dispositivo, modo escuro, alto contraste e preferências nativas de acessibilidade.

## FE-16-01 — ficha do caso sem consultas legadas ou vazios fictícios

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção das consultas Supabase relacionadas sem contrato FastAPI verificado.
- `processService` não consulta mais `process_parties`, `process_events`, `process_reminders` ou `process_fees`; até existir contrato autorizado, esses dados falham fechado com indisponibilidade tenant-scoped.
- `ProcessDetailsPage` não consulta mais tarefas/anotações diretamente, não atualiza tarefas pelo navegador e não transforma ausência de contrato em “nenhuma tarefa” ou “nenhuma anotação”. Os controles ficam explicitamente indisponíveis.
- EVIDENCE: `tests/fe16-process-details-integrity.test.ts` -> 2 testes PASS; suíte web -> `25 arquivos / 87 testes PASS`; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS.
- Pendente: contratos FastAPI relacionados, visualizador de autos por página, inventário completo, E2E autenticado tenant A/B e ações autorizadas de tarefas/anotações.

## FE-16-02 — fronteiras legadas restantes do domínio de processos

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção de dados fictícios e consultas Supabase legadas do visualizador de autos, sincronização e lookups de formulário.
- `AutosViewer` não mantém listas locais vazias nem oferece paginação, zoom, revisão ou referências como se houvesse documento; exibe indisponibilidade explícita até existir contrato FastAPI tenant-scoped.
- `processSyncService` não consulta mais `process_sources`, `process_updates` ou `process_sync_logs`; todas as operações falham fechado com `ApiClientError(unavailable)` enquanto o contrato autorizado não existir.
- `useProcessClasses` e `useProcessSubjects` não consultam mais `process_classes` ou `process_subjects`; os selects não recebem opções artificiais e comunicam a indisponibilidade pelo erro da query.
- EVIDENCE: `fe16-autos-viewer.test.tsx` -> 2 testes PASS; `process-sync-service.test.ts` -> 5 testes PASS; `fe16-process-lookups-integrity.test.ts` -> 2 testes PASS; typecheck, ESLint focalizado, Prettier e `git diff --check` -> PASS.
- Pendente: contratos FastAPI reais de autos/OCR/referências/sincronização/lookups, inventário e upload tenant-scoped, E2E autenticado A/B e revisão visual/assistiva.

## FE-16-05 — inventário sem completude fictícia em resposta 0/0

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir falso positivo de autos completos quando a API devolve resposta sem arquivos ou páginas contabilizáveis.
- `inventarioTemEvidencia` exige algum arquivo, página ou contador positivo antes que a UI possa declarar “Sem pendências no inventário”. Uma resposta `0/0` agora exibe completude indeterminada e não é tratada como processamento concluído.
- EVIDENCE: `tests/inventory-upload.test.ts` -> `5/5 PASS`; typecheck, ESLint focalizado, Prettier focalizado e `git diff --check` -> PASS.
- Pendente: rota FastAPI real, schema compartilhado, estados server-side de ingestão, upload multipart, tenant isolation e E2E autenticado.

## FE-17-02 — Central Documental sem ações fictícias

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir que a Central Documental comunique capacidades operacionais sem contrato verificado.
- O diálogo de upload informa indisponibilidade da sessão multipart tenant-scoped e mantém o botão de envio bloqueado; seleção local não inicia transporte nem simula progresso, pausa, retomada ou conclusão.
- A lista documental deixa filtros, exclusão e criação/ações de Data Room desabilitados enquanto não houver contratos autorizados e handlers reais. O botão de upload da central também não abre uma jornada falsa.
- EVIDENCE: `tests/fe17-document-actions-integrity.test.ts` -> `2/2 PASS`; typecheck, ESLint focalizado, Prettier focalizado e `git diff --check` -> PASS.
- Pendente: API multipart real, categorias/clientes/documentos via FastAPI, Data Room tenant-scoped, confirmação administrativa de exclusão e E2E autenticado.

## Contratos compartilhados web/mobile

- Estado: `🌗 PARTIAL`
- Progresso do bloco: `não calculado` — o pacote cobre sessão, fila de aprovação, decisão humana e estados de citação, mas a compatibilidade com a API FastAPI ainda não foi homologada.
- Implementação: `packages/contracts/src/index.ts` concentra schemas Zod e tipos inferidos; web reutiliza os contratos de minuta e mobile reutiliza a validação de sessão em runtime.
- EVIDENCE: `npm test -- --run` -> PASS, exit code 0, 9 arquivos e 40 testes; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> PASS, 7/7; lint focado -> PASS; `git diff --check` -> PASS.
- Pendente: contrato OpenAPI/FastAPI versionado, testes de contrato contra servidor real, compatibilidade de release e validação de payloads de decisão em ambiente autorizado.

## MCP operacional tenant-scoped — atualização de requisito

- A definição aplicada nesta fatia é operacional: a IA pode executar ferramentas de leitura e escrita controlada, não apenas consultar dados.
- O tenant é derivado da identidade autenticada em cada chamada; a IA não escolhe empresa por payload.
- A central agora explicita escopos, limites, idempotência, auditoria por hashes e a diferença entre solicitar aprovação e aprovar.
- Cada descriptor de ferramenta exige `executionMode=OPERACIONAL`, `tenantScoped=true` e `approvalBoundary=HUMANO_AUTENTICADO`; chamadas e respostas com tenant forjado são rejeitadas por schema/teste.
- O registry de ferramentas agora é obrigatório no overview MCP; a Central não apresenta uma lista hardcoded como capacidade concedida. Ferramentas exibidas vêm do servidor, com escopos, limites e idempotência validados.
- Ferramentas de escrita previstas no contrato local: `iniciar_debate`, `cancelar_debate`, `criar_rascunho` e `solicitar_aprovacao`.
- Ainda não verificado: execução contra servidor MCP/FastAPI real, OAuth, RLS, testes negativos entre tenants e efeitos persistidos das operações.

## Revisão independente — tentativa inconclusiva

- Foi solicitada revisão independente de UX/UI/CRO, SEO/acessibilidade, segurança tenant-scoped e QA.
- A execução planejou quatro chamadas, mas todas as respostas retornadas foram apenas `#`; Gemini exigiu cobrança, DeepSeek não retornou conteúdo válido e Qwen sofreu timeout. O roteamento fez failover para um único provedor/modelo.
- Resultado: `NOT_VERIFIED`; não foi usado como aprovação, evidência de qualidade ou substituto da revisão exigida pelo GOAL.

## SEO técnico — correção incremental

- As rotas privadas de autenticação agora recebem `noindex, nofollow` também pelo layout `/auth`; `/auth/reset-password` ganhou título e metadados próprios.
- EVIDENCE: inspeção direcionada das rotas públicas e privadas confirmou canonical em `/`, `/planos`, `/privacidade` e `/termos`, `noindex` em login, cadastro, recuperação e reset, além de `robots.txt` bloqueando superfícies autenticadas.

## FE-14 — revisão de integrações fora do piloto

- A Central Google Workspace deixou de afirmar `OAuth 2.0 Ativo` sem evidência e deixou de simular conexão com `setTimeout`.
- Enquanto o conector autorizado não existir, a interface exibe `Integração indisponível`, explica que nenhum token ou permissão é simulado e mantém os controles de conexão desabilitados.
- EVIDENCE: lint focalizado do componente, `npm run typecheck` e `npm test -- --run` -> PASS (9 arquivos, 40 testes).
- Pendente: feature flag de integração, contrato FastAPI/OAuth real e E2E autorizado; não foi criado conector fictício.

- Sofia Gestora também foi colocada atrás de estado honesto de indisponibilidade: a superfície padrão não consulta nem exibe indicadores executivos simulados; a superfície legada futura não possui mais `setTimeout` de análise nem mensagens de sucesso fabricadas.
- EVIDENCE: lint focalizado e `npm run typecheck` -> PASS; busca direcionada não encontrou `setTimeout`, `OAuth 2.0 Ativo` ou mensagem de conclusão simulada nos componentes revisados.
- Pendente: contrato de análise, autorização por tenant, dados reais e revisão de segurança antes de reativar a superfície.

## Regressão de dependências React

- Causa raiz: duas versões de `@types/react` no monorepo (`19.2.0` no root e `19.2.16` no web) criavam tipos `Ref` incompatíveis.
- Correção: versões alinhadas e `overrides` no root para `@types/react@19.2.16` e `@types/react-dom@19.2.3`.
- EVIDENCE: `npm run typecheck` -> PASS; `npm test -- --run` -> PASS, 9 arquivos/40 testes; `npm run build` -> PASS; mobile typecheck e 4 testes -> PASS.

## FE-18 a FE-19 — desktop Tauri

## Rodada de publicação incremental — FE-14, FE-16 e FE-18

- FE-14 — integrações Google honestas: `100%` da correção frontend local prevista; OAuth, contrato FastAPI e E2E autorizado permanecem pendentes.
- FE-16 — servidor E2E público serializado: `100%` da alteração de configuração; execução cross-browser completa continua `NOT_VERIFIED` neste ambiente.
- FE-18 — smoke test desktop seguro: `100%` do teste estático/local previsto; CLI Tauri, WebView nativo, empacotamento e assinatura continuam pendentes.
- EVIDENCE: commit `cf60682` publicado e CI run `50295471328` -> PASS nos jobs Web, Mobile e Desktop.
- EVIDENCE: commit `6fe5113` publicado e CI run `50295848188` -> PASS nos jobs Web, Mobile e Desktop.
- EVIDENCE: commit `59d0904` publicado e CI run `50296621309` -> PASS nos jobs Web, Mobile e Desktop.
- EVIDENCE: `npm --workspace apps/desktop test` -> PASS, smoke desktop seguro com 13 arquivos em `dist` e 1 capability sem permissões.

## FE-20 — E2E público, axe e teclado no CI

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `100%` da cobertura automatizada adicionada ao gate frontend.
- O workflow agora instala Chromium, inicia o dev server SSR, executa as cinco verificações públicas existentes e o fluxo de skip link por teclado; axe continua obrigatório na home.
- O job desktop também executa o smoke test depois do build.
- EVIDENCE: CI GitHub Actions run `50303010137` -> PASS em Web, Mobile e Desktop; Web incluiu typecheck, 40 testes, lint, build, instalação Chromium, binding Linux do parser, E2E público/axe/teclado.
- EVIDENCE: execução local direcionada `--project=chromium --grep teclado` -> PASS; fluxo focou o skip link e o elemento `main`.
- Correção de ambiente: o binding opcional `@oxc-parser/binding-linux-x64-gnu@0.120.0` é materializado no runner Linux porque o lockfile raiz foi produzido em Windows e não o instalava via `npm ci`.
- Pendente: execução cross-browser WebKit/mobile no CI, Lighthouse, homologação visual publicada e E2E autenticado contra FastAPI real.

## FE-21 — E2E público cross-browser

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `100%` da matriz pública automatizada prevista para Chromium, WebKit e viewport mobile.
- O workflow instala Chromium e WebKit e executa os cenários públicos em `chromium`, `webkit` e `mobile-chromium`, incluindo axe e navegação por teclado.
- EVIDENCE: CI GitHub Actions run `50303836904` -> PASS em Web, Mobile e Desktop; job Web concluído em 2m05s com todos os três projetos Playwright.
- Pendente: Lighthouse, inspeção visual formal/publicada e fluxos autenticados contra backend real.

## FE-22 a FE-25 — orçamento Lighthouse e caminho público

- FE-22 — `100%` da configuração do gate Lighthouse implementada, mas bloco reprovado: run `50307013216` encontrou performance `0,93` (orçamento `0,95`).
- FE-23 — `100%` da tentativa de lazy-load da autenticação implementada, mas bloco reprovado: run `50309302238` encontrou performance `0,83`.
- FE-24 — `100%` da redução de carga Supabase implementada, mas bloco reprovado: run `50311803452` encontrou performance `0,84`.
- FE-25 — `100%` do bloco de separação da casca autenticada implementado e verificado; `SidebarLayout` passou a ser carregado somente fora das rotas públicas.
- EVIDENCE: commits `fa38ee9`, `4881e85`, `fa0f813` e `4155a1e` publicados em `fatia/fe-01-baseline`.
- EVIDENCE: CI GitHub Actions run `50313816816` -> PASS em Web, Mobile e Desktop; Web passou typecheck, testes, lint focado, build, E2E Chromium/WebKit/mobile, axe, teclado e Lighthouse.
- EVIDENCE: logs do Lighthouse no run `50313816816` não contêm falha de `categories.performance`; o gate concluiu PASS com orçamento mínimo `0,95`.
- Pendente: inspeção visual formal/publicada, E2E autenticado contra FastAPI real, RLS/isolamento negativo entre tenants e revisão independente.

## FE-26 e FE-27 — invariantes públicos e carregamento sob demanda

- FE-26 — `100%` dos checks de runtime/overflow implementados e verificados localmente (Chromium e mobile 2/2), mas o bloco de CI foi reprovado somente pelo Lighthouse (`0,90`); não foi contado como verde.
- FE-27 — `100%` do bloco de adiamento dos componentes globais implementado e verificado; `Toaster`, `CookieBanner` e `OnboardingTour` deixaram de ser imports estáticos do caminho inicial.
- EVIDENCE: commit `89d3aa4` e run `50318079855` — typecheck, testes, lint, build, E2E e demais gates verdes; Lighthouse reprovado em `0,90`.
- EVIDENCE: commit `8f4cc3b` e run `50320454169` -> PASS em Web, Mobile e Desktop; Web incluiu os 7 E2E públicos por projeto, axe, teclado e Lighthouse com orçamento mínimo `0,95`.
- Pendente: visual formal/publicada, E2E autenticado contra FastAPI real, RLS/isolamento negativo entre tenants e revisão independente.

## FE-28 — evidências visuais e Lighthouse preservadas no CI

- Progresso do bloco: `100%` implementado e verificado.
- O teste público captura `landing.png` em cada projeto Playwright; o workflow publica `test-results`, `playwright-report` e `.lighthouseci` como artefato `public-frontend-evidence`, inclusive quando um gate falha.
- EVIDENCE: commit `2f48b34`; run `50323472985` -> PASS em Web, Mobile e Desktop; upload de artefatos executado após E2E/Lighthouse.
- Inspeção local: screenshot Chromium da landing renderizou navegação, hero, CTAs, recursos, disponibilidade, planos e rodapé sem erro visível.
- Pendente: homologação visual formal por sessão independente, comparação contra critérios aprovados e validação em ambiente publicado.

## FE-29 — contrato de dependências Expo no CI

- Progresso do bloco: `100%` implementado e verificado no escopo do gate de dependências mobile.
- O job Mobile agora executa `npx --yes expo@58.1.4 install --check` antes do typecheck e dos testes estruturais, usando a mesma versão de Expo declarada no workspace.
- EVIDENCE: execução local -> `Dependencies are up to date`; `npm run typecheck --workspace apps/mobile` -> PASS; `npm test --workspace apps/mobile` -> PASS (7/7).
- Nota histórica: uma execução posterior do `expo-doctor@1.21.9` confirmou que o SDK instalado exige React Native `0.88.2`, React `19.3.0` e TypeScript `6.0.3`; o bloco FE-15-06 alinhou as dependências e comprovou o export Android.
- Pendente: execução Expo em emulador/WebView nativo, builds Android/iOS, E2E nativo e integração FastAPI/MCP/OAuth/RLS reais.

## FE-30 — Lighthouse sobre build de produção

- Estado: `✅ CI_VERIFIED / PARTIAL`
- Diagnóstico: o run `50327380572` falhou duas vezes no mesmo commit somente no Lighthouse, com performance `0,65` e depois `0,91`; typecheck, testes, lint, build, E2E, Mobile e Desktop permaneceram verdes.
- Diagnóstico adicional: `vite preview` foi testado sobre o build, mas o SSR retornou HTTP `500` para `/` no runner; essa alternativa foi revertida.
- Correção vigente: o Lighthouse permanece em `vite dev`, porém reconhece a linha estável `Local:` do Vite e não aguarda falsamente 240s. O orçamento permanece `0,95`; nenhum critério foi reduzido.
- Infraestrutura do gate: `apps/web/scripts/lighthouse-server.mjs` inicia o Vite, aquece `/` por polling HTTP e só emite `LHCI_READY` após resposta 2xx; o Lighthouse volta a usar a configuração desktop padrão e o score continua obrigado a ser `>=0,95`.
- EVIDENCE: commit `5f38ba6da5a1a3afd5ffd173cb2fd022d3ae9593`; CI GitHub Actions run `50335141713` -> PASS em Web, Mobile e Desktop.
- EVIDENCE: job Web `155272876584` executou `21 passed` no E2E público, iniciou o launcher com `LHCI_READY`, concluiu `Run #1...done`, processou todas as asserções Lighthouse sem falhas e publicou `.lighthouseci`; duração do job: `2m50s`.
- Resultado do bloco: `100%` no escopo do gate Lighthouse/CI; o pipeline confirmou typecheck, testes, lint, build, E2E cross-browser, axe, teclado, Lighthouse, contrato Expo e smoke desktop.
- Pendente fora do escopo deste bloco: homologação visual independente, E2E autenticado contra FastAPI real, MCP/OAuth/RLS/isolamento entre tenants, builds nativos e revisão independente.

## F1-01 — fundação FastAPI, identidade e RLS de teste

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso da fatia: `80%` no escopo implementado; runtime FastAPI, validação JWT local, registro MCP server-driven, fundação RLS e gate CI Python/PostgreSQL foram implementados e verificados.
- EVIDENCE: `uv run --project apps/api pytest` -> PASS, `7 passed`; `ruff check` e `ruff format --check` -> PASS; `uv lock --check` e build de wheel -> PASS.
- EVIDENCE: PostgreSQL 17 real em container, `uv run --project apps/api pytest apps/api/tests/integration -m integration` -> PASS, `4 passed`; role `dz23_test_app` sem `BYPASSRLS`, leitura A/B isolada, inserção forjada e mudança de tenant bloqueadas por policies.
- EVIDENCE: `apps/api/src/dz23_api/auth.py` valida assinatura, issuer, audience, expiração, `sub`, `tenant_id` e escopos; `mcp.py` só anuncia ferramentas permitidas pelo escopo e marca todas como tenant-scoped.
- EVIDENCE: workflow `Backend gates` em `50341536903` e checks do PR #3 (`50342213471` + `50342213529`) -> PASS; CI executa Ruff, testes de API e PostgreSQL 17 real com RLS, além dos gates Web/Mobile/Desktop.
- Limite honesto: o `tenant_id` do token ainda é um claim transitório; membership persistida, OIDC/JWKS, PKCE, MFA, casos persistidos, rota HTTP ligada ao PostgreSQL, integração real do frontend, MCP com efeitos e CI Python ainda não estão verificados.
- Revisão adversarial: três subagentes confirmaram que contratos frontend não provam backend, que tenant aninhado no input MCP exige schemas específicos e que RLS real é obrigatório; nenhum aprovou a fatia como produção.
- EVIDENCE: commit `517f4d3ebe6fc7621165c6f679048fa5925e77cc`; CI GitHub Actions run `50339044018` (reexecução) -> PASS em Web, Mobile e Desktop; Web concluiu Lighthouse em `2m22s`.
- Observação de CI: a primeira execução do mesmo SHA encontrou Lighthouse `0,92`; a reexecução encontrou PASS. Isso é registrado como variabilidade do gate, não como evidência de melhoria de performance.

## F1-02 — membership server-side, casos e RLS através da API

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`.
- Progresso do bloco: `71%` (`15/21` requisitos da matriz); não
  equivale a `F1_CONCLUIDA`, integração completa ou prontidão para piloto.
- Implementado: migration reversível `f102_tenants`/`f102_memberships`/
  `f102_cases`, papéis com deny-by-default, membership resolvida pelo `sub`,
  contexto transacional RLS, `GET /api/v1/casos`, detalhe, criação,
  responsáveis e registry MCP condicionado a membership/papel/escopo.
- EVIDENCE: `uv run --project apps/api pytest apps/api/tests/test_api.py` ->
  `7 passed`; PostgreSQL real -> `uv run --project apps/api pytest
apps/api/tests/integration -m integration` -> `13 passed`; Ruff, format,
  `uv lock --check` e `git diff --check` -> PASS.
- EVIDENCE: testes HTTP A/B cobrem listagem, IDOR por ID, claim forjado,
  membership única/múltipla, criação sem `tenant_id`, papel leitor, FK de
  responsável e ausência de membership no registry MCP.
- ADR: `docs/adr/ADR-002-f102-membership-cases-rls.md`.
- Matriz de aceite: `docs/checkpoints/F1-02-REQUISITOS.md`; itens `NOT_RUN` não
  foram convertidos em PASS.
- Revisão independente: três subagentes encontraram problemas críticos na
  proposta inicial; migration, handlers, testes HTTP e autorização MCP foram
  adicionados. Isso é revisão técnica interna, não aprovação externa.
- NÃO VERIFICADO: OIDC/JWKS, PKCE, MFA, revogação de sessão, pool, paginação
  por cursor, migração `company_id/processes` do Supabase, mutações de escrita
  do frontend e execução MCP com efeitos/idempotência/auditoria.

- Estado: `🌗 PARTIAL / LOCAL_VERIFIED`
- Progresso do bloco: `85%` da implementação e verificação local; a execução do instalador/WebView pelo CLI Tauri, assinatura e integração real continuam não verificadas.
- Correção local: criado `apps/desktop/src-tauri/icons/icon.ico` a partir do favicon já versionado do web; não foi introduzido um asset externo.
- Correção local: criado `apps/desktop/web/index.html`, entrypoint React, configuração Vite dedicada e workspace `apps/desktop`; `frontendDist` agora aponta para `../dist`, que resolve para `apps/desktop/dist`.
- Correção de acabamento: a configuração Vite desktop reutiliza `apps/web/public`, garantindo `favicon.ico` e os assets públicos no bundle (`Test-Path apps/desktop/dist/favicon.ico` -> PASS).
- Otimização local: vendors (`react`, `tanstack`, `radix`) e módulos da aplicação foram separados em chunks; o entrypoint caiu para aproximadamente 130 KB e o maior chunk para aproximadamente 1,34 MB, sem avisos de ciclos circulares. O aviso de chunk acima de 1 MB permanece registrado para uma próxima otimização por rota.
- EVIDENCE: `npm run build:desktop` com variáveis sintéticas não secretas -> PASS, exit code 0; `apps/desktop/dist/index.html`, CSS e JS foram gerados.
- EVIDENCE: smoke test via navegador no `http://127.0.0.1:4178/` -> PASS para a shell pública; título, skip link, navegação, CTAs, seções de recursos, disponibilidade, planos e aviso de cookies foram renderizados.
- EVIDENCE: sem configuração Supabase, a mesma shell exibiu o estado de erro honesto `supabaseUrl is required` com ação de recuperação; não houve tela falsa de sucesso.
- EVIDENCE: `cargo metadata --no-deps --format-version 1` -> PASS; `cargo fmt --check` -> PASS; `cargo check --offline` -> PASS; `cargo test --offline` -> PASS (0 testes declarados, 0 falhas); validador do scaffold -> PASS.
- EVIDENCE: `cargo-tauri --version` -> `NOT_FOUND`; o CLI Tauri não está disponível neste ambiente e não foi instalado automaticamente.
- EVIDENCE: `cargo test --offline` emite warning do linker MinGW sobre múltiplos manifests; o warning não falhou o comando e permanece como risco de toolchain.
- EVIDENCE: experimento isolado com `index.html` apontando para o client chunk gerado -> HTTP 200, porém a página ficou sem título/conteúdo e registrou `Cannot read properties of undefined (reading 'get')` duas vezes; o protótipo foi removido.
- EVIDENCE: tentativa de build isolado com `spa.enabled` e shell `/index.html` -> FAIL no prerender com `TypeError: matchedRoutes is not iterable`; a configuração experimental foi revertida, mantendo o build web normal inalterado.
- Controles positivos: `capabilities/default.json` sem permissões nativas; nenhum plugin shell/fs/dialog/process/http; CSP sem `unsafe-eval`.
- Pendente: executar o CLI Tauri/empacotamento completo no ambiente disponível, validar WebView nativo em Windows, revisar warning do linker, assinatura/notarização e integração backend/autenticação.

## FE-31 — autenticação sem vazamento de dados no cliente

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da tela de login.
- Correção: removidos logs de e-mail, mensagem interna de erro, usuário autenticado e prefixo de access token; nenhum segredo ou dado pessoal de autenticação é enviado ao console.
- Correção: removido atraso artificial de `setTimeout` antes da navegação; o redirecionamento ocorre após a confirmação do provedor.
- UX: falhas de credencial e indisponibilidade do serviço exibem mensagens genéricas em `role=alert`, preservando detalhes somente no provedor.
- EVIDENCE: Prettier, ESLint focalizado, `npm --workspace apps/web run typecheck`, suíte web (`13 arquivos / 70 testes PASS`) e build de produção -> PASS.
- Pendente: E2E com IdP/OIDC/PKCE real, MFA e revogação de sessão; esses itens não podem ser considerados verificados sem ambiente autorizado.

## Auditorias paralelas — mobile e desktop

- Mobile: auditoria somente leitura identificou MOB-01 a MOB-09; o scaffold é
  fail-closed, mas a API, `401`/expiração, janela MFA, acessibilidade nativa,
  E2E e build de plataforma ainda não têm evidência suficiente.
- Desktop: auditoria somente leitura identificou D-01 a D-08; capabilities
  mínimas e compilação Rust passaram, mas CSP, armazenamento de sessão, logs,
  CLI/build Tauri, lint/typecheck e smoke funcional permanecem parciais.
- Nenhum auditor editou arquivos, fez commit, push ou PR. Os achados não são
  tratados como PASS nem como bloqueio do bloco FE-31.

## FE-14-02 — remoção de simulação de IA e login duplicado

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da limpeza de superfícies herdadas.
- Removida a implementação que aguardava artificialmente e anexava uma cláusula jurídica fictícia ao clicar em “Melhorar com Sofia”. O editor agora informa que o serviço autorizado está indisponível.
- Removida `apps/web/src/pages/auth/LoginPage.tsx`, que não possuía consumidores; a rota oficial permanece em `apps/web/src/routes/auth/login.tsx`.
- EVIDENCE: `tests/fe14-legacy-cleanup.test.ts` -> 2 testes PASS; suíte web -> `14 arquivos / 72 testes PASS`; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS.
- Pendente: substituir outros serviços Supabase legados por contratos FastAPI quando os endpoints autorizados existirem; nenhum desses serviços foi declarado integrado nesta fatia.

## FE-14-03 — remoção de métricas executivas demonstrativas

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção de números fixos do dashboard executivo.
- `ExecutiveDashboard` deixou de renderizar documentos, receita, risco, uso e economia hardcoded; a rota agora informa indisponibilidade até existir contrato de métricas autorizado e tenant-scoped.
- EVIDENCE: `tests/fe14-executive-dashboard.test.ts` -> 1 teste PASS; suíte web -> `15 arquivos / 73 testes PASS`; typecheck, ESLint focalizado, Prettier e build PASS.
- Gate global de lint permanece FAIL preexistente fora do escopo: `npm run lint` reporta 11.953 erros históricos em superfícies não alteradas nesta fatia.
- Pendente: implementar contrato backend de métricas executivas e realizar inspeção visual/autenticada com dados reais.

## FE-14-04 — remoção de telemetria de negócio demonstrativa

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção de gráficos e indicadores fixos de telemetria.
- `BusinessTelemetryDashboard` deixou de renderizar funil, MRR, CAC, LTV, churn, retenção, distribuição de planos e insights hardcoded; o selo falso `Live Telemetry Active` também foi removido.
- EVIDENCE: `tests/fe14-business-telemetry.test.ts` -> 1 teste PASS; suíte web -> `16 arquivos / 74 testes PASS`; typecheck, ESLint focalizado, Prettier e build PASS.
- Pendente: implementar contrato backend de telemetria tenant-scoped e realizar E2E/autorização/homologação visual com dados reais.

## FE-14-05 — Centro de Comando sem fallback silencioso ou status fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de honestidade dos estados do Centro de Comando.
- `useExecutiveDashboard` deixou de usar `Promise.race`, timeout e objeto de zeros como fallback; falhas agora chegam ao estado de erro do React Query.
- `SofiaCommandCenter` deixou de exibir insight fixo, `OPERACIONAL`, `PROTEGIDO` e progresso 100% sem verificação. Valores ausentes aparecem como `—` e a interface comunica indisponibilidade do serviço autorizado.
- EVIDENCE: `tests/fe14-command-center.test.ts` -> 1 teste PASS; suíte web -> `17 arquivos / 75 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: substituir a consulta Supabase legada por contrato FastAPI tenant-scoped, validar estados com sessão autenticada e homologar visualmente.

## FE-14-06 — BI sem dados parciais ou fallback para zero

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de remoção da superfície BI não autorizada.
- `BiDashboardPage` deixou de chamar RPCs Supabase legados diretamente, renderizar arrays vazios como gráficos e exportar CSV parcial com valores indefinidos. A rota informa indisponibilidade até existir contrato FastAPI tenant-scoped.
- EVIDENCE: `tests/fe14-bi-dashboard.test.ts` -> 1 teste PASS; suíte web -> `18 arquivos / 76 testes PASS`; ESLint focalizado, Prettier, typecheck e build PASS.
- Pendente: implementar contrato BI oficial, sessão autenticada, isolamento A/B, exportação validada e homologação visual.

## FE-14-07 — relatórios sem sucesso fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de integridade dos relatórios Sofia/Beta e da exportação genérica.
- `SofiaMetricsDashboard` e `BetaUsageDashboard` deixaram de consultar/renderizar telemetria legada ou declarar gateway online, provedores e métricas sem fonte autorizada.
- `reportService.exportReport` deixou de retornar `true` sem produzir arquivo; agora informa indisponibilidade até existir contrato oficial com artefato validado.
- EVIDENCE: `tests/fe14-reports-integrity.test.ts` -> 1 teste PASS; suíte web -> `19 arquivos / 77 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato oficial de telemetria/exportação, sessão autenticada, isolamento A/B e homologação visual.

## FE-14-08 — exports CSV honestos e conteúdo preservado

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da integridade dos downloads locais de CRM, Financeiro e Processos.
- A geração CSV foi centralizada em `src/lib/csv.ts`, com escaping de delimitadores, aspas e quebras de linha, BOM UTF-8 e revogação do object URL após iniciar o download.
- As três telas agora bloqueiam exportação durante carregamento, após erro de consulta ou sem registros; o toast comunica apenas que o download foi iniciado, sem afirmar persistência em disco.
- EVIDENCE: `tests/fe14-csv-export.test.ts` -> 2 testes PASS; suíte web -> `20 arquivos / 79 testes PASS`; ESLint do helper/teste, typecheck e `git diff --check` -> PASS; build verificado no mesmo estado funcional.
- Pendente: contrato de exportação server-side tenant-scoped, autenticação, isolamento A/B e homologação visual do arquivo baixado em navegador real.

## FE-14-09 — Sofia Gestora sem superfície legada fictícia

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de remoção da superfície legada não consumida.
- `SofiaManagerDashboard` mantém somente o estado explícito de indisponibilidade até existir contrato autorizado, dados do tenant e execução de IA verificável.
- `SofiaManagerLiveDashboard` foi removido junto com os hooks Supabase/RPC e componentes órfãos; métricas fixas de score, receita e risco não permanecem no bundle da rota.
- EVIDENCE: `tests/fe14-sofia-manager.test.ts` -> 2 testes PASS; suíte web -> `21 arquivos / 81 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de IA tenant-scoped, autenticação, execução verificável, isolamento A/B e homologação visual.

## FE-14-10 — análises Sofia sem confiança ou fontes fabricadas

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de integridade da resposta de análise.
- `useGenerateAnalysis` deixou de sortear `trust_score`, exigir conteúdo não verificável ou inserir a fonte genérica “Contexto Legal Geral”; confiança ausente é persistida como `null` e fontes só são persistidas quando retornadas e validadas.
- `SofiaEnterpriseCentral` exibe `—` quando a confiança não veio do backend e só exibe o indicador verde quando há valor real.
- EVIDENCE: `tests/fe14-sofia-analysis-integrity.test.ts` -> 2 testes PASS; suíte web -> `22 arquivos / 83 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de IA tenant-scoped, fontes verificáveis, autenticação, isolamento A/B e homologação visual.

## FE-14-11 — chat Sofia sem confiança padrão ou alerta processual fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de honestidade do chat e das ações rápidas da Sofia.
- `SofiaPage` agora exige conteúdo textual verificável, preserva `confidence_score` somente quando retornado pelo motor e não usa mais o fallback `0.95`.
- A sugestão fixa de processos com prazos críticos foi removida; a ação de agenda permanece desabilitada até existir contexto autorizado e verificável.
- EVIDENCE: `tests/fe14-sofia-chat-integrity.test.ts` -> 1 teste PASS; suíte web -> `23 arquivos / 84 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de IA tenant-scoped, autenticação, contexto processual verificável, isolamento A/B e homologação visual.

## FE-14-12 — central Enterprise sem contexto ou ações fictícias

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo da remoção da superfície Enterprise legada sem contrato verificável.
- `SofiaEnterpriseCentral` agora comunica indisponibilidade até existir contrato FastAPI tenant-scoped, sessão autenticada, fontes verificáveis e autorização por ação.
- Foram removidos contexto fixo de tribunais, contagem de agentes, progresso `100%`, monitoramento `24/7` e botões sem handlers reais; a rota não simula agentes, métricas, recomendações ou configurações.
- EVIDENCE: `tests/fe14-sofia-enterprise-integrity.test.ts` e atualização de `tests/fe14-sofia-analysis-integrity.test.ts`; suíte web -> `24 arquivos / 85 testes PASS`; ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.
- Pendente: contrato FastAPI de agentes/contexto, autorização por ação, autenticação, isolamento A/B, integração MCP operacional e homologação visual.

## FE-17-03 — Portal do Cliente sem escopo legado ou sucesso fictício

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de remoção das consultas e mutações legadas do Portal.
- O hook do Portal agora falha fechado com `ApiClientError("unavailable")`; nenhuma tela descobre cliente por e-mail, usa `client_id` como autoridade ou grava diretamente no Supabase.
- As sete rotas exibem estado acessível de indisponibilidade; documentos, notificações e financeiro não executam consultas sem contrato FastAPI tenant-scoped.
- EVIDENCE: `tests/fe17-portal-integrity.test.ts` -> 3 testes PASS; suíte web -> 30 arquivos / 103 testes PASS; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS.
- Pendente: endpoints FastAPI de Portal, vínculo identidade→cliente no servidor, ACL por cliente, guard de rota, E2E tenant A/B, upload/download reais e homologação visual.

## FE-17-04 — guard de sessão nas sete rotas do Portal

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo do guard frontend de sessão e indisponibilidade.
- `PortalRouteGuard` impede a montagem do conteúdo e dos hooks das sete rotas quando a sessão está sendo validada ou ausente; exibe estado acessível, move o foco para o bloqueio e oferece link explícito para o login. Com sessão autenticada, as rotas seguem os contratos já existentes; os módulos sem contrato continuam indisponíveis, sem dados fictícios ou confirmação de mutação.
- EVIDENCE: `tests/fe17-04-portal-session-state.test.ts` -> 2 testes PASS; suíte web -> `37 arquivos / 120 testes PASS`; typecheck, ESLint focalizado, Prettier, build e `git diff --check` -> PASS local.
- EVIDENCE: Backend gate `50447617514` e Frontend gate `50447617526` no commit `e6a1d80` -> `success`; os workflows executaram PostgreSQL/RLS, E2E autenticado tenant A/B, web com axe/Lighthouse, mobile e desktop.
- Pendente: contrato FastAPI do Portal, vínculo identidade→cliente no servidor, ACL por cliente, E2E tenant A/B, upload/download reais e homologação visual.

## FE-15-06 — ciclo de vida de conectividade no mobile

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo de cleanup do listener e anúncio acessível dos estados locais.
- `useNetworkStatus` agora mantém uma referência de montagem, remove explicitamente a inscrição do NetInfo no unmount e ignora eventos posteriores. `StatePanel` torna estados de erro anunciáveis sem transformar indisponibilidade em sucesso.
- EVIDENCE: `tests/mobile-runtime.test.mjs` -> 2 testes PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run test` -> 11 testes PASS; Prettier focalizado e `git diff --check` -> PASS.
- EVIDENCE: Frontend gate `50448349795` e Backend gate `50448349719` no commit `a667c75` -> `success`; o workflow mobile executou contrato Expo, typecheck e testes estruturais junto dos gates web, E2E autenticado e desktop.
- Pendente: lint/build/E2E nativo, VoiceOver/TalkBack, API FastAPI operacional, MFA real e homologação Android/iOS.

## FE-18-02 — typecheck e contrato estrutural do Desktop

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo do gate estático do entrypoint web desktop e das invariantes de shell seguro.
- `apps/desktop/web/tsconfig.json` e o script `typecheck` verificam o entrypoint `main.tsx` separado do typecheck do web. O smoke test e o validador PowerShell exigem bundle nativo desativado até homologação e rejeitam `connect-src` com origem HTTPS genérica; a CSP foi reduzida a `connect-src 'self'` até existir allowlist de API aprovada.
- EVIDENCE: `npm --workspace apps/desktop run typecheck` -> PASS; `npm --workspace apps/desktop run build` -> PASS; `npm --workspace apps/desktop test` -> PASS; `validate-scaffold.ps1` -> PASS.
- EVIDENCE: Frontend gate `50449230995` e Backend gate `50449231051` no commit `b0d1a1b` -> `success`; o job Desktop executou typecheck dedicado, build, validação do scaffold e smoke seguro.
- Pendente: cargo-tauri/WebView2, `cargo check`, build nativo Windows, armazenamento seguro de sessão, allowlist de API decidida, assinatura e distribuição.

## FE-14-13 — FinOps sem consultas legadas ou medição fictícia

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo da integridade da superfície FinOps e do serviço de relatórios.
- `FinOpsDashboard` deixou de consultar diretamente `finops_dashboard` e `finops_usage_logs` via Supabase, remover gráficos sem contrato e comunicar indisponibilidade até existir API FastAPI tenant-scoped com medição, conciliação e limites verificáveis.
- `reportService.generateData` e `reportService.exportReport` agora falham fechados até existir contrato oficial e arquivo validado; nenhum caminho de leitura/exportação legado pode afirmar sucesso.
- EVIDENCE: `tests/fe14-finops-integrity.test.ts` -> 2 testes PASS; suíte web -> `38 arquivos / 122 testes PASS`; ESLint focalizado, Prettier, `npm --workspace apps/web run typecheck`, build de produção e `git diff --check` -> PASS local.
- EVIDENCE: Frontend gate `50450630749` e Backend gate `50450630759` no commit `68c90e6` -> `success`; o CI passou por Web, E2E autenticado tenant A/B, Mobile, Desktop e Lighthouse.
- Revisão adversarial local: busca dirigida não encontrou `finops_dashboard` ou `finops_usage_logs` na superfície de relatórios; o teste existente de integridade detectou uma expectativa textual incompatível no primeiro ensaio, que foi corrigida e retestada antes do commit.
- Pendente: contrato FastAPI de FinOps tenant-scoped, medição conciliada com fatura, autorização real, E2E autenticado específico da rota e homologação visual/assistiva. Este bloco não declara RQ-12 atendido.

## FE-16-06 — ficha do caso sem ações fictícias

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de integridade dos controles sem contrato verificável.
- Ações de partes, gerenciamento de partes, criação de prazos e ações de honorários agora ficam desabilitadas com rótulos acessíveis e explicação explícita de indisponibilidade até existirem contratos FastAPI tenant-scoped.
- EVIDENCE: `tests/fe16-process-actions-integrity.test.ts` + `tests/fe16-process-details-integrity.test.ts` -> 2 arquivos / 4 testes PASS; suíte web -> `39 arquivos / 124 testes PASS`; ESLint focalizado, Prettier, typecheck, build de produção e `git diff --check` -> PASS local.
- EVIDENCE: Frontend gate `50452274232` e Backend gate `50452274191` no commit `cefc648` -> `success`; Web job `155672891618`, E2E `155672891610`, Mobile `155672891650` e Desktop `155672891308` concluíram com sucesso.
- Pendente: contratos FastAPI e autorização server-side para partes, prazos, honorários, tarefas e anotações; E2E específico da ficha, revisão independente externa e homologação visual/assistiva.

## FE-16-07 — ficha sem dados fictícios de valor ou cliente

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir fallback monetário enganoso e navegação para cliente sem identificador verificável.
- Valor da causa nulo ou ausente agora aparece como `Não informado`; valor zero explicitamente retornado continua sendo formatado como zero. O link do cliente só é renderizado quando há `client_id` e nome; caso contrário, a ficha mostra `Não vinculado` sem rota vazia.
- EVIDENCE: `tests/fe16-07-process-data-integrity.test.ts` + regressão focalizada -> 3 arquivos / 6 testes PASS; suíte web -> `40 arquivos / 126 testes PASS`; ESLint, Prettier, typecheck, build de produção e `git diff --check` -> PASS local.
- EVIDENCE: Frontend gate `50453923819` e Backend gate `50453923862` no commit `97acfdd` -> `success`; gates de PR `50453927727` e `50453927680` também -> `success`.
- Pendente: contratos FastAPI e autorização server-side do domínio, E2E específico da ficha, revisão independente externa e homologação visual/assistiva.

## FE-17-05 — Central Documental fail-closed e sem Storage legado

- Estado: `🌗 LOCAL_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir leitura/download legado sem contrato operacional verificável.
- A rota `/documentos/` agora falha fechada: consultas documentais, Data Room, auditoria, compartilhamento, upload legado e URLs de Storage não executam Supabase diretamente.
- A UI distingue indisponibilidade de carregamento e não apresenta download, OCR, versões, visualização, compartilhamento, histórico ou revogação como ações operacionais sem contrato.
- O Data Room usa tipos explícitos e não afirma `Seguro`/`Criptografado` sem resposta autorizada do servidor.
- EVIDENCE: `tests/fe17-05-central-documental.test.ts` + `tests/fe17-document-actions-integrity.test.ts` -> 2 arquivos / 7 testes PASS; suíte web -> 41 arquivos / 131 testes PASS.
- EVIDENCE: `npm --workspace apps/web run typecheck`, ESLint focalizado, Prettier, `npm --workspace apps/web run build` e `git diff --check` -> PASS local.
- EVIDENCE: E2E público com servidor local -> 20/21 PASS; um cenário de foco do skip-link falhou somente no WebKit e não é tocado por esta fatia; CI permanece gate obrigatório.
- Revisão adversarial: identificou e confirmou os acessos Supabase/Storage, `company_id` no cliente, estados vazios ambíguos e botões mortos antes da correção; revisão independente pós-correção externa ainda não executada.
- Pendente: contrato FastAPI tenant-scoped real, autorização server-side, E2E autenticado da Central, revisão independente externa e homologação visual/assistiva.

## FE-14-14 — rota Google Workspace sem contrato OAuth

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de fechar a superfície sem contrato OAuth verificável.
- A rota deixou de consultar Supabase diretamente durante o carregamento e o banner duplicado foi removido. A página mantém OAuth, abas dependentes e botões de conexão explicitamente indisponíveis; nenhum endpoint, token ou sincronização foi inventado.
- EVIDENCE: `tests/fe14-14-google-workspace.test.ts` -> 3 testes estruturais PASS; verificação estática do fail-closed e `git diff --check` PASS. A execução local completa ficou `NOT_VERIFIED` porque o `pnpm exec` tentou reinstalar dependência privada ausente (`@dz23/contracts`) no registry.
- EVIDENCE: Frontend gate `50458193697` e Backend gate `50458193559` no SHA `d0ff03c` -> `success`; os gates corretivos concluíram Web, Mobile, Desktop e E2E autenticado com sucesso.
- Revisão adversarial: auditoria independente identificou ausência de guarda de autenticação/tenant, estado fixo de desconectado, escopos hardcoded, dois `h1` e responsividade de abas. Esta fatia corrigiu somente a duplicidade e dependência legada verificáveis; os achados de contrato/autorização permanecem pendentes.
- Pendente: guarda autenticada/tenant-scoped real, contrato FastAPI OAuth com menor privilégio, máquina de estados do conector, E2E por papel/tenant e homologação visual/assistiva.

## FE-15-07 — Central WhatsApp fail-closed sem contrato operacional

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir operações WhatsApp fictícias ou acesso Supabase legado.
- A rota e o serviço não consultam mais Supabase nem derivam `company_id`. A Central não renderiza instâncias, mensagens, templates, formulário de envio, configuração ou automações sem contrato autorizado; a indisponibilidade é explícita e acessível.
- O hook não exibe sucesso de envio; o serviço lança erro de domínio `WhatsAppUnavailableError` e preserva a mensagem de indisponibilidade. Nenhum endpoint, token, status ou envio foi inventado.
- EVIDENCE: `tests/fe15-07-whatsapp-integrity.test.ts` -> 4 testes estruturais PASS no CI; verificação estática local e `git diff --check` PASS. Execução local completa ficou `NOT_VERIFIED` porque o `pnpm exec` tentou reinstalar `@dz23/contracts` no registry público e recebeu 404.
- EVIDENCE: Frontend gate `50459466351` e Backend gate `50459461788` no SHA `6879ce8` -> `success`; Web, Mobile, Desktop, Lighthouse e E2E autenticado tenant A/B passaram.
- Revisão adversarial: duas auditorias independentes confirmaram Supabase direto, formulário que sempre falhava, ações sem handler, estados vazios ambíguos, `any`, risco de PII em log e acessibilidade incompleta; a fatia fechou a superfície inteira sem ativar contrato inexistente.
- Pendente: contrato FastAPI/MCP WhatsApp tenant-scoped, autorização por papel/tenant, idempotência, confirmação do provedor, histórico real e homologação visual/assistiva quando o conector for habilitado.

## FE-13-08 — OCR fail-closed sem contrato operacional

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir consultas, mutações e confirmações fictícias de OCR.
- A rota e o serviço não consultam mais Supabase nem executam derivação client-side de tenant. Extrações, sugestões, validação, cadastro, confiança e processamento não são renderizados como dados operacionais.
- O serviço usa `OCRUnavailableError`; os hooks não exibem toast de sucesso, não fazem retry automático e não refazem consultas ao recuperar foco. O widget apresenta indisponibilidade explícita e nenhum botão fictício.
- EVIDENCE: `tests/fe13-08-ocr-integrity.test.ts` -> 4 testes estruturais PASS no CI; verificação estática local e `git diff --check` PASS. Execução local completa ficou `NOT_VERIFIED` porque o `pnpm exec` tentou reinstalar `@dz23/contracts` no registry público e recebeu 404.
- EVIDENCE: Frontend gate `50460612090` e Backend gate `50460612072` no SHA `ee664df` -> `success`; Web, Mobile, Desktop, Lighthouse e E2E autenticado tenant A/B passaram.
- Revisão adversarial: inspeção do fluxo confirmou Supabase direto, `company_id`, toast de validação/aceite, cadastro automático fictício e estados vazios ambíguos; a superfície foi fechada sem inventar contrato backend.
- Pendente: contrato FastAPI/MCP OCR tenant-scoped, autorização por papel/tenant, processamento assíncrono real, validação de saída, auditoria, limites de custo e homologação visual/assistiva.

## FE-14-15 — Financeiro operacional fail-closed sem contrato tenant-scoped

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir leitura, mutação, exportação e confirmação financeira fictícias.
- A rota Financeiro, o serviço e os hooks não consultam mais Supabase nem derivam `company_id` no cliente. Consultas ficam desabilitadas e mutações falham com `FinanceUnavailableError` até existir contrato operacional autorizado.
- A tela não apresenta saldo, transações, exportação, lançamento, edição, exclusão ou pagamento como operacionais. O diálogo legado foi reduzido a uma mensagem de indisponibilidade acessível.
- EVIDENCE: `tests/fe14-15-finance-integrity.test.ts` -> 3 testes estruturais PASS no CI; `git diff --check` PASS. Execução local completa não foi verificada neste ambiente por dependência privada `@dz23/contracts` ausente no registry público.
- EVIDENCE: Frontend gate `50461593707` e Backend gate `50461593811` no SHA `a927314` -> `success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado tenant A/B.
- Revisão adversarial: inventário confirmou Supabase direto, derivação client-side de tenant, toasts de sucesso e controles financeiros sem contrato. Esta fatia fechou a superfície operacional sem inventar endpoints ou dados.
- Pendente: contrato FastAPI/MCP financeiro tenant-scoped, autorização server-side, integridade transacional, idempotência, auditoria, exportação validada e homologação visual/assistiva. Planos/checkout permanecem fora desta fatia.

## FE-14-16 — Planos, assinatura e checkout fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir catálogo, status de assinatura, checkout e confirmações fictícias ou legadas.
- `PricingPage`, rota de planos e `billingService` não consultam Supabase, não derivam `company_id`, não mostram preços/benefícios e não redirecionam para checkout. O serviço falha com `BillingUnavailableError` até existir contrato autorizado.
- As superfícies adjacentes também foram alinhadas: `minha-empresa` não consulta `subscription_usage_stats`, não mostra “Assinatura Verificada” nem limites default; `health-audit` deixou de testar `core_subscription_plans`; Configurações informa que planos, faturas, limites e checkout estão indisponíveis.
- EVIDENCE: `tests/fe14-16-billing-integrity.test.ts` -> 4 testes focados PASS; suíte Web -> 46 arquivos / 149 testes PASS; typecheck, lint focalizado, build, `git diff --check`, E2E autenticado, Mobile, Desktop e Lighthouse -> PASS no CI.
- EVIDENCE: Frontend gate `50463153148` e Backend gate `50463153146` no SHA `ae9b2a8` -> `success`.
- Revisões adversariais independentes confirmaram a superfície fail-closed e registraram riscos da Edge Function Stripe que impedem ativação futura: autorização de cobrança, allowlist de origem, idempotência, validação de catálogo, confirmação por webhook e CORS. Esses riscos não foram mascarados nem corrigidos como se fossem frontend.
- Pendente: contrato FastAPI/MCP de billing, autorização server-side com permissão específica, catálogo/preço server-side, idempotência, allowlist de redirect, confirmação de webhook, estados de pagamento, testes negativos A/B e homologação visual/assistiva. O checkout continua deliberadamente não implementado.

## FE-14-17 — Projuris fail-closed sem contrato operacional

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir credenciais, sincronização, histórico e sucesso fictícios no frontend.
- A rota e a página Projuris não consultam mais Supabase, não derivam `company_id`, não solicitam credenciais e não oferecem salvar, sincronizar, escopos ou histórico. A indisponibilidade é explícita e acessível até existir contrato tenant-scoped autorizado.
- EVIDENCE: `tests/fe14-17-projuris-integrity.test.ts` foi adicionado; `git diff --check` -> PASS. Execução local do teste ficou `NOT_VERIFIED` porque `pnpm exec` tentou baixar `@dz23/contracts` do registry público e recebeu 404.
- EVIDENCE: commits `2734e2c` e `6267c5a` publicados em `fatia/f1-01-api-foundation`; Frontend gate `50464670779` (#242) e Backend gate `50464670808` (#207) -> `success` no commit `6267c5a`, com Web, E2E autenticado, Mobile, Desktop e Lighthouse executados.
- Revisão adversarial: auditorias paralelas cobriram Projuris, configurações/MCP e integrações; o achado crítico desta fatia foi a contradição entre banner de indisponibilidade e formulário operacional, corrigida na superfície da rota.
- Pendente: contrato FastAPI/MCP Projuris tenant-scoped, autorização server-side, armazenamento seguro de credenciais, sincronização idempotente, reconciliação, auditoria, E2E por papel/tenant e homologação visual/assistiva.

## FE-14-18 — componentes e serviços Google fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir controles, consultas, mutações e escopos OAuth fictícios nos componentes e serviços Google.
- Os quatro componentes de configurações Google renderizam indisponibilidade explícita e acessível. Os quatro serviços não consultam Supabase, não derivam `company_id`, não executam mutações e lançam erro de domínio até existir contrato OAuth autorizado.
- A central Google não exibe escopos hardcoded, mantém status indisponível acessível e evita heading duplicado. Nenhum endpoint, token, evento, arquivo, contato, e-mail ou configuração foi inventado.
- EVIDENCE: `tests/fe14-18-google-components-integrity.test.ts` adicionado; `git diff --check` -> PASS. A execução local completa permanece `NOT_VERIFIED` pela dependência privada `@dz23/contracts` ausente no registry público.
- EVIDENCE: Frontend gate [#248](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50465896424) e Backend gate [#213](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50465899025) -> `success` no SHA `100c87b`; gate de PR Frontend #249 também -> `success`.
- Revisão adversarial: agentes Avicenna, Godel e Tesla auditaram componentes, serviços/consumidores e testes/contratos antes da implementação. A fatia não ativa OAuth nem inventa autorização tenant-scoped.
- Pendente: contrato FastAPI/MCP OAuth tenant-scoped, menor privilégio, autorização server-side, máquina de estados, E2E por papel/tenant e homologação visual/assistiva. Código legado fora da superfície fechada requer auditoria posterior.

## FE-14-19 — Configurações Master e Diagnóstico fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir acesso administrativo não guardado, status operacionais fictícios e leitura direta de logs sensíveis sem contrato backend.
- `/configuracoes/master` agora exige `master.view` via `PermissionGate` e renderiza indisponibilidade explícita. Foram removidos os indicadores `ATIVO`, alegações de RSA/AES ativas, métricas ambíguas e abas sem conteúdo verificável.
- `/configuracoes/diagnostico` agora exige `settings.diagnostic` via `PermissionGate` e não consulta Supabase, `auth_event_logs`, metadata, URLs, identificadores ou polling. O painel permanece bloqueado até existir contrato backend tenant-scoped com minimização e redaction.
- A aba MCP de Configurações foi alinhada à Central MCP existente; não afirma mais que não há servidor MCP no projeto.
- EVIDENCE: `tests/fe14-19-master-diagnostic-integrity.test.ts` adicionado; `git diff --check` -> PASS. No CI, typecheck, testes, lint focalizado, build, E2E autenticado MCP, Mobile, Desktop e Lighthouse concluíram com sucesso.
- EVIDENCE: commits `5c1821a`, `a2a89b0` e `8a01adf` publicados. Frontend gate [#256](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467819347) e Backend gate [#221](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467819322) -> `success`; gates de PR Frontend [#257](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467822672) e Backend [#222](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50467822666) -> `success`.
- Revisão adversarial: Hegel auditou Master e Diagnóstico; Volta auditou segurança/privacidade do Diagnóstico; Locke auditou contratos, MCP e lacunas de testes. Nenhum endpoint administrativo novo foi inventado.
- Pendente: contratos FastAPI/MCP para Core Engine, Vault, Sign, Workflow e Diagnóstico; autorização server-side real, DTO redigido, isolamento tenant, testes negativos por papel/tenant, E2E específico e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-20A — Conta, empresa e convites fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir operações legadas de empresa/perfil/convite sem contrato oficial.
- `/minha-empresa` não consulta nem altera Supabase, não deriva `company_id`, não exibe UUID de tenant e mostra indisponibilidade explícita até existir API FastAPI tenant-scoped.
- `/perfil` não altera usuário, não publica avatar, não dispara redefinição de senha nem confirma sucesso sem contrato de identidade; a tela exige `settings.view` e mantém estados acessíveis de loading/sem permissão/indisponível.
- Registro com token de convite não consulta `user_invites` nem aceita convite no navegador; o fluxo informa que validação e consumo transacional aguardam serviço autorizado.
- EVIDENCE: `tests/fe14-20-account-integrity.test.ts` -> 3 testes focados PASS no CI; `git diff --check` e Prettier -> PASS; execução local ficou `NOT_VERIFIED` porque `vitest` não está instalado no workspace local.
- EVIDENCE: Frontend gate [50470042226](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50470042226) e Backend gate [50470042233](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50470042233) -> `success` no SHA `a1b9e1c`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Feynman auditou conta/empresa/convites, Archimedes auditou Sign Engine e Aristotle auditou Workflow/Agenda. O próximo backend necessário está documentado, sem contratos inventados.
- Pendente: contrato FastAPI de `/me`, empresa, memberships, convites e avatar privado; autorização server-side, DTOs mínimos, hash/consumo idempotente de convite, RLS, testes A/B, MFA e homologação visual/assistiva.

## FE-14-21 — Sign Engine fail-closed e entradas legadas bloqueadas

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir assinatura, atualização, cancelamento, consulta de provedor e emissão de certificado sem contrato oficial.
- `/assinaturas`, `SignatureManager`, hooks e providers não consultam Supabase, não expõem signatários, e-mails, IDs, URLs, provedores ou status e não executam mutações.
- `ContractsListPage` não cria `contract_signatures`, não envia `company_id`, não usa e-mail sintético e apresenta a ação como indisponível.
- `coreService`, `useCoreSign` e `contractIAService` não chamam mais ZapSign nem confirmam certificado/assinatura; a operação falha explicitamente como indisponível.
- A Edge Function legada `zapsign-integration` retorna `503 application/problem+json` e não aceita mais `external_id`, API key ou chamada ao provedor.
- EVIDENCE: `tests/fe14-21-signature-integrity.test.ts` -> 5 testes focados PASS no CI; `git diff --check` e Prettier -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50471665066](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50471665066) e Backend gate [50471665071](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50471665071) -> `success` no SHA `ee2c432`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Pauli auditou a superfície principal, Zeno auditou consumidores e Ohm auditou contratos FastAPI/MCP, permissões e MFA. As auditorias confirmaram que não existe contrato real de assinatura/aprovação/MFA para reativação.
- Pendente: Sign Engine tenant-scoped real, DTOs versionados, hash canônico, MFA, idempotência, reconciliação, máquina de estados, trilha append-only, testes A/B e homologação visual/assistiva. O bloqueio é deliberado e não equivale a implementação operacional.

## FE-14-22 — Workflow e Agenda fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir consultas, mutações, status e ações legadas sem contrato oficial para Workflow e Agenda.
- `/workflow` e `/agenda` exigem, respectivamente, `workflow.view` e `agenda.view`, exibem indisponibilidade explícita e não executam queries, mutations, polling ou ações de negócio.
- Foram removidas das páginas as derivações client-side de tenant, listas fictícias, checklists, filtros e controles sem contrato verificável; serviços legados permanecem fora do caminho de execução até definição autorizada do backend.
- EVIDENCE: `tests/fe14-22-workflow-agenda-integrity.test.ts` -> 3 testes focados PASS no CI; `git diff --check` e Prettier -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50472536767](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50472536767) e Backend gate [50472536755](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50472536755) -> `success` no SHA `400572e`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Wegener e Pasteur auditaram Workflow/Agenda e contratos; Ampere auditou a Agenda e confirmou ausência de contrato FastAPI/MCP, riscos de `company_id` client-side e estados incompletos. Nenhum contrato foi inventado.
- Pendente: contratos FastAPI/MCP tenant-scoped, autorização server-side, paginação, máquina de estados, idempotência, realtime/polling autorizado, testes A/B, estados completos, acessibilidade e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-23 — Minutas e Aprovações fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir chamadas, mutações e sucessos aparentes para minutas, fila de aprovação, revisão, manifesto e exportação sem contrato oficial.
- `LegalDraftsPage`, usada por `/aprovacoes` e `/pecas-juridicas`, agora exige `draft.view`, exibe indisponibilidade explícita e não consulta hooks, serviços, API, Supabase ou dados de clientes/processos.
- Foram removidos da página ativa criação, edição, carregamento de versões, decisão humana, nova revisão, manifesto e exportação; serviços/hooks legados continuam fora do caminho de execução até contrato backend real.
- EVIDENCE: `tests/fe14-23-legal-drafts-integrity.test.ts` -> 3 testes focados PASS no CI; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50473557848](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50473557848) e Backend gate [50473557884](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50473557884) -> `success` no SHA `67cf7e2`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Bernoulli auditou aprovações; Godel the 2nd auditou LegalDrafts; Nietzsche auditou contratos, API, MCP e testes. As revisões confirmaram ausência de endpoints FastAPI/MCP e riscos residuais em Contratos/IA Contratual, sem contrato inventado.
- Pendente: contrato FastAPI/MCP de minuta e aprovação, DTOs versionados, escopos server-side, MFA, alçada, hash canônico, idempotência, trilha append-only, invalidação após edição, exportação autorizada, testes A/B e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-24 — Contratos fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir listagem, criação, detalhe, download, Storage direto e ações contratuais sem contrato FastAPI/MCP oficial.
- `/contratos`, `/contratos/novo` e `/contratos/:contractId` agora exigem `contract.view`/`contract.create`, exibem indisponibilidade explícita e não consultam hooks, serviços, Supabase, Storage ou dados de tenant.
- Nenhum contrato é criado, editado, excluído, baixado ou enviado para assinatura pela superfície ativa; o `SignatureManager` permanece fail-closed.
- EVIDENCE: `tests/fe14-24-contracts-integrity.test.ts` -> 2 testes focados PASS no CI; testes legados ajustados após primeira falha de compatibilidade dos avisos; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50474909280](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50474909280) e Backend gate [50474909291](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50474909291) -> `success` no SHA `e6566f9`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Hegel the 2nd auditou Contratos; Plato the 2nd auditou Sofia Contratual; Franklin the 2nd auditou API, MCP e consumidores. Confirmaram ausência de contrato oficial e riscos em serviços/hooks/IA legados, sem contrato inventado.
- Pendente: contratos FastAPI/MCP, DTOs, Storage privado autorizado, escopos server-side, tenant derivado da identidade, idempotência, concorrência, auditoria, análise IA estruturada, limites de custo, prompt injection, testes A/B e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-25 — Sofia Contratual fail-closed

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir entrevista, análise, seleção de cláusulas, geração de minuta, score de risco e auditoria direta sem contrato oficial.
- `SofiaInterview` agora exige `ai.view`, mostra indisponibilidade explícita e não usa `useContractInterview`, `useGenerateMinuta`, Supabase ou Edge Function.
- `ContractAgentTab` não consulta análise, não exibe score/cláusulas e não executa ações de agente; a superfície aguarda API/MCP com resposta estruturada e auditoria verificável.
- EVIDENCE: `tests/fe14-25-sofia-integrity.test.ts` -> 2 testes focados PASS no CI; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50475777363](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50475777363) e Backend gate [50475777447](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50475777447) -> `success` no SHA `b8bd572`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Plato the 2nd auditou Sofia, e as auditorias Hegel the 2nd/Franklin the 2nd do bloco anterior confirmaram os consumidores legados. Não foram inventados endpoints, ferramentas MCP ou resultados de IA.
- Pendente: contratos FastAPI/MCP, DTOs, escopos server-side, tenant derivado da identidade, validação estruturada, prompt injection, redaction, limites de custo/tokens, timeouts, idempotência, auditoria append-only, testes A/B e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-26 — Central MCP alinhada ao registry real

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo frontend de impedir catálogo operacional hardcoded e instruções MCP não comprovadas.
- A Central usa o overview autenticado e renderiza apenas descriptors devolvidos pelo registry; o runtime permanece limitado às duas ferramentas verificadas (`consultar_processo` e `atualizar_processo`).
- A interface não exibe mais `python -m dz23_mcp`, snippets de conexão ou afirmação de operação externa sem contrato comprovado; configuração/teste ficam como aguardando ou não confirmado quando o overview ainda não validou o servidor.
- EVIDENCE: `tests/fe14-26-mcp-registry-integrity.test.ts` -> testes estruturais PASS no CI; `git diff --check` -> PASS; execução local -> `NOT_VERIFIED` por dependências locais ausentes.
- EVIDENCE: Frontend gate [50477303347](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50477303347) e Backend gate [50477303371](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50477303371) -> `success` no SHA `8228ecb`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Cicero the 2nd e Euclid the 2nd auditaram API/UX; Meitner the 2nd executou auditoria somente leitura. Confirmaram que o registry real possui duas ferramentas e identificaram contratos planejados legados fora do runtime.
- Pendente: alinhar o catálogo compartilhado planejado ao registry operacional, tornar `configured/tested` semanticamente comprovado pela API, implementar adaptador/endpoint de cliente se aprovado, confirmação server-side para escrita, testes de igualdade registry/dispatch e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-27 — Contrato compartilhado MCP alinhado ao registry

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir que contratos compartilhados aceitem ferramentas MCP planejadas como capacidade operacional.
- `MCP_READ_TOOLS` e `MCP_WRITE_TOOLS` agora contêm somente `consultar_processo` e `atualizar_processo`; `McpToolNameSchema` é reutilizado pelo request, descriptor, formulário e resposta.
- O tipo legado `McpConnectionSchema`, que expunha `tenantId` e não tinha consumidor ativo, foi removido. O overview usa exclusivamente `McpConnectionViewSchema`, sem autoridade de tenant no cliente.
- O teste compartilhado valida as duas allowlists e rejeita a matriz de ferramentas planejadas (processos, documentos, jurisprudência, debates, minutas e aprovações).
- EVIDENCE: `tests/shared-contracts.test.ts` e `tests/fe14-26-mcp-registry-integrity.test.ts` -> testes focados PASS no CI; Prettier e `git diff --check` -> PASS; execução local de Vitest -> `NOT_VERIFIED` por instalação local inconsistente, mas execução no GitHub passou.
- EVIDENCE: Frontend gate [50479015232](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479015232) e Backend gate [50479015219](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479015219) -> `success` no SHA `44cd104`; Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Wegener the 2nd, Boole the 2nd e Raman the 2nd auditaram consumidores, alinhamento API/contratos e UX/segurança. Confirmaram a correção da divergência de allowlist e mantiveram como pendências separadas a semântica de conexão, confirmação server-side, permissão de rota, E2E da rota de produto e homologação WCAG.
- Pendente: teste estrutural backend `registry = schemas = dispatch`, eliminação de fallback implícito no dispatch, decisão formal sobre confirmação humana da escrita, autorização server-side equivalente a `settings.view`, isolamento de `/e2e/mcp` em produção e homologação visual/assistiva. O indicador global permanece `44%` provisório.

## FE-14-28 — Gate backend do registry MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de tornar verificável a correspondência entre registry, schemas de entrada, definições, handlers e exposição por escopo.
- `TOOL_DEFINITIONS`, `TOOL_INPUT_SCHEMAS` e `TOOL_HANDLERS` agora são mapas explícitos; o executor não usa mais fallback `else` para escolher schema ou handler. Divergência estrutural falha com erro de configuração e não encaminha para escrita.
- `tests/test_mcp_registry_contract.py` verifica unicidade, igualdade com `McpToolName`, presença de definição/schema/handler, metadados tenant-scoped e matriz de exposição (`casos:read`, `casos:write`, ambos e escopo não relacionado).
- EVIDENCE: Ruff check/format -> PASS; `uv run --project apps/api pytest apps/api/tests/test_api.py apps/api/tests/test_mcp_registry_contract.py -q` -> 17 testes PASS localmente; `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50479987516](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479987516) e Frontend gate [50479987552](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50479987552) -> `success` no SHA `96f88f7`; RLS PostgreSQL, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse passaram.
- Revisão: Boole the 2nd identificou a duplicação e os critérios do gate; implementação Codex adicionou o mapa explícito e a suíte estrutural. A validação CI independente confirmou que a refatoração preservou os fluxos existentes.
- Pendente: fonte única absoluta sem duplicação do `Literal` do backend, testes de igualdade payload completo entre `/ferramentas` e `/overview`, rejeição HTTP de ferramenta desconhecida sem efeito colateral, confirmação server-side/MFA, autorização de `settings.view`, semântica de conexão externa e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-29 — Igualdade dos endpoints do registry MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de provar que `/api/v1/mcp/ferramentas` e `overview.tools` retornam o mesmo payload para a mesma identidade, tenant e escopos.
- Adicionado teste de integração parametrizado para `casos:read`, `casos:write` e ambos os escopos. O teste compara o payload completo, não apenas nomes, incluindo descrição, escopos, tipo, limites, idempotência, hashes e versão.
- EVIDENCE: Ruff check/format -> PASS; suíte local sem `DZ23_TEST_DATABASE_URL` -> `SKIP` explícito; CI executou PostgreSQL real e passou; `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50480718473](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50480718473) e Frontend gate [50480718464](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50480718464) -> `success` no SHA `c95c3ba`; PostgreSQL RLS, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Banach the 2nd auditou a fixture, o JWT sintético, a membership e o teste parametrizado; McClintock the 2nd auditou a linguagem e a semântica da Central para o próximo bloco.
- Pendente: remover afirmações textuais de aprovação humana, OAuth exclusivo e conexão externa testada; confirmação server-side/MFA, permissão de overview e homologação WCAG continuam fora deste bloco. O indicador global permanece `44%` provisório.

## FE-14-30 — Central MCP sem claims não comprovadas

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de alinhar a linguagem da Central MCP ao contrato retornado pela API, sem afirmar conexão externa, OAuth exclusivo, operação geral ou aprovação humana não comprovada.
- A Central agora usa `Registry MCP autenticado disponível`, descreve o overview como resposta da API e explicita que a interface não concede aprovação nem altera a autorização do servidor.
- Os estados foram apresentados como `Overview recebido`, `Resposta da API` e `Horário do overview`; a URL não é tratada como prova de conexão externa.
- `tests/fe14-30-mcp-copy-integrity.test.ts` protege as mensagens permitidas e rejeita os claims anteriores.
- EVIDENCE: Prettier e `git diff --check` -> PASS; Vitest local -> `NOT_VERIFIED` por `apps/web/node_modules` sem `vitest`; CI executou 57 arquivos e 179 testes, com 179 PASS no SHA `6cc64ba`.
- EVIDENCE: Frontend gate [50482105432](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50482105432) e Backend gate [50482105447](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50482105447) -> `success`.
- Revisão adversarial: McClintock the 2nd e Banach the 2nd orientaram o escopo; duas falhas de matcher por quebra de linha foram corrigidas e retestadas.
- Pendente: confirmação server-side/MFA, permissão específica de overview, conector externo real e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-31 — Autorização explícita da Central MCP e matriz negativa

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de impedir acesso direto não autorizado ao catálogo MCP, fechar a validação server-side da escrita vazia e distinguir estados de autorização na rota de produto.
- O backend criou o escopo `mcp:read`, concedido somente a `admin_empresa` e `advogado`, e passou a exigi-lo em `/overview`, `/ferramentas` e `/executar`; `leitor_cliente` e tokens sem o escopo recebem `403`.
- `atualizar_processo` rejeita `patch` vazio com `422` antes de persistir resultado MCP ou auditoria.
- A rota real `/configuracoes/mcp` diferencia sessão ausente, erro ao carregar autorização e ausência de permissão; oferece retorno ao login para sessão ausente. O harness `/e2e/mcp` permanece condicionado exclusivamente à flag sintética de E2E.
- A matriz adicionada cobre escopo MCP ausente, role sem capacidade, ferramenta desconhecida sem persistência e patch vazio sem persistência; a fixture E2E inclui `mcp:read`.
- EVIDENCE: Ruff check/format -> PASS; testes unitários backend -> 17 PASS; integração PostgreSQL local -> `SKIP` explícito por `DZ23_TEST_DATABASE_URL` ausente; typecheck/Vitest local -> `NOT_VERIFIED` por dependências web incompletas.
- EVIDENCE: Backend gate [50484771473](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50484771473) e Frontend gate [50484771389](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50484771389) -> `success` no SHA `2f7bd0b`; PostgreSQL/RLS, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e Lighthouse passaram.
- Revisão adversarial: Lovelace the 2nd identificou a ausência de autorização server-side e o patch vazio; Feynman the 2nd auditou a fronteira frontend/backend; Curie the 2nd definiu a matriz negativa. O CI encontrou e corrigiu uma expectativa de status (`400` para ferramenta desconhecida) e uma incompatibilidade do harness com o gate de sessão, ambos retestados verdes.
- Pendente: MFA/aprovação para campos de negócio, política de alçada, conector externo real, E2E da rota de produto com identidade FastAPI real e homologação WCAG independente. O indicador global permanece `44%` provisório.

## FE-14-32 — Nomes do registry MCP tipados estaticamente

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de eliminar o `Literal` dinâmico inválido para análise estática e tipar o nome das ferramentas e mapas de dispatch com `McpToolName`.
- O backend agora usa constantes `Final` para `consultar_processo` e `atualizar_processo`, mantém `McpToolName` estaticamente conhecido e aplica o alias nos registros, definições, schemas e handlers. O comportamento Pydantic/OpenAPI foi preservado.
- EVIDENCE: `mypy --no-incremental --follow-imports=skip apps/api/src/dz23_api/mcp.py` -> PASS; Ruff check/format -> PASS; testes focados backend -> 17 PASS; `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50486226566](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50486226566) e Frontend gate [50486226560](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50486226560) -> `success` no SHA `f2ea13d`.
- Revisão adversarial: a auditoria identificou que `Literal[*TOOL_NAMES]` funcionava em runtime, mas falhava no `mypy`; a correção foi aplicada e retestada antes do push. A auditoria também registrou que a sincronização automática Python/TypeScript continua fora deste bloco.
- Pendente: fonte única ou gate cross-language backend/frontend, consolidação de schema/handler em especificação canônica, MFA/alçada, conector externo e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-33 — Gate cross-language do registry MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de fazer o contrato TypeScript de nomes e metadados básicos ser gerado deterministicamente a partir do `TOOL_REGISTRY` Python e verificado no CI.
- Adicionado gerador offline `apps/api/scripts/generate_mcp_registry_contract.py`, com renderer em `apps/api/src/dz23_api/mcp_contract.py`, e artefato rastreado `apps/web/src/contracts/mcp-registry.generated.ts`. O frontend importa as allowlists e metadados gerados; o `McpToolSchema` usa os metadados para validar categoria, escopo obrigatório e tenant scope.
- O Backend gate regenera o contrato em arquivo temporário e compara bytes com `cmp`, sem modificar o checkout. A suíte estrutural backend também verifica a correspondência do artefato e os metadados de segurança.
- EVIDENCE: Ruff check/format -> PASS; backend -> 19 testes PASS; TypeScript typecheck -> PASS; testes frontend focados -> 11 PASS; Prettier e `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50487964036](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50487964036) e Frontend gate [50487964035](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50487964035) -> `success` no SHA `956a3b1`, incluindo PostgreSQL/RLS, E2E MCP A/B, E2E público, axe, Lighthouse, Web, Desktop e Mobile.
- Revisão adversarial: Hilbert the 2nd auditou a arquitetura e o risco de manifesto incompleto; Jason the 2nd auditou tenant scope, escopos e escrita; Beauvoir the 2nd auditou o ponto do gate no CI. As recomendações de geração temporária, consumo efetivo dos metadados e preservação fail-closed foram incorporadas.
- Pendente: o manifesto ainda cobre nomes e metadados básicos, não schemas completos de request/response nem MFA/alçada server-side. Conector externo, identidade FastAPI real na rota de produto e homologação WCAG permanecem pendentes. O indicador global permanece `44%` provisório.

## FE-14-34 — Invariantes completas do descriptor MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo de derivar e validar, a partir do registry, os metadados operacionais do descriptor: descrição, escopo, leitura/escrita, aprovação declarada, tenant scope, modo, fronteira, versão, limites, idempotência e hashes.
- `McpTool` passou a carregar os valores do descriptor; `tools_for_scopes` deixou de repetir defaults independentes. O manifesto gerado inclui esses campos e `McpToolSchema` exige e compara os campos publicados pela API com `MCP_TOOL_METADATA`.
- A matriz frontend deixou de aceitar descriptor incompleto ou semanticamente divergente; a regra continua fail-closed e não transforma a checkbox da UI em aprovação server-side.
- EVIDENCE: mypy do módulo MCP -> PASS; Ruff check/format -> PASS; backend -> 19 testes PASS; TypeScript typecheck -> PASS; testes frontend focados -> 11 PASS; Prettier e `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50489147459](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50489147459) e Frontend gate [50489147440](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50489147440) -> `success` no SHA `f6d4d9b`, incluindo PostgreSQL/RLS, E2E MCP A/B, E2E público, axe, Lighthouse, Web, Desktop e Mobile.
- Revisão adversarial: as auditorias de arquitetura e segurança identificaram perda silenciosa de metadados no Zod e defaults duplicados no backend; ambos foram incorporados ao contrato verificável.
- Pendente: schemas completos de request/response, matriz cross-language de payloads, MFA/alçada/aprovação server-side, conector externo, identidade FastAPI real na rota de produto e homologação WCAG. O indicador global permanece `44%` provisório.

## FE-14-35 — Corpus cross-language de request/response MCP

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`
- Progresso do bloco: `100%` no escopo delimitado de provar os casos sintéticos incluídos no corpus compartilhado.
- `packages/contracts/fixtures/mcp-contract-corpus.json` agora contém casos válidos e inválidos de formulário UI → payload API e respostas válidas/inválidas API → UI.
- O frontend valida o corpus com `McpOperationFormRequestSchema`, remove `kind` antes do wire payload e rejeita campos de tenant e casos inválidos sem casts amplos; o backend valida os mesmos payloads com os schemas Pydantic.
- A resposta MCP agora exige hashes SHA-256 em hexadecimal minúsculo e `result.case`; o executor aplica `maxBytes` e persiste `input_schema_version` derivada do descriptor.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; Vitest focado -> 12 testes PASS; Ruff check/format -> PASS; pytest focado -> 23 testes PASS; Prettier e `git diff --check` -> PASS.
- EVIDENCE: Backend gate [50490725731](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50490725731) e Frontend gate [50490725725](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50490725725) -> `success` no SHA `77f5053`, incluindo PostgreSQL/RLS, E2E MCP A/B, Web, Desktop, Mobile, E2E público, axe, Lighthouse e SEO.
- Revisão adversarial: Socrates the 2nd identificou divergências de política e lacunas do corpus; Dirac the 2nd auditou a cobertura e confirmou que a implementação é parcial fora dos casos incluídos. As lacunas foram registradas, não mascaradas.
- Riscos e pendências: `idempotencyKey` ainda exige UUID no frontend, mas aceita string de 1–200 no backend; `title: null` também possui semântica divergente; `maxItems` não tem semântica independente exercitada; MFA/alçada/aprovação server-side, conector externo, identidade FastAPI real na rota de produto e homologação WCAG permanecem fora deste bloco. O indicador global permanece `44%` provisório.

## FE-36-GOOGLE — Preparação profissional para Google OAuth e Workspace

- Estado: `🌗 LOCAL_VERIFIED`; progresso do bloco: `100%` no escopo de preparação frontend e `BLOQUEADO_POR_BACKEND` para funcionamento real.
- Criada a fronteira única `apps/web/src/integrations/google/`, com contratos Zod, cliente API, OAuth, Calendar, Gmail, Drive, Contacts, estados de integração e erros normalizados.
- A tela de login possui `Continuar com Google`, loading, prevenção de duplo clique e mensagens acessíveis. A autorização só pode começar pela URL emitida pelo backend; nenhum client secret, token ou URL fixa é criado no frontend.
- O painel Google Workspace exibe somente status, conta, última sincronização, escopos e auditoria devolvidos por resposta válida; conectar, desconectar e revogar permanecem indisponíveis sem backend autorizado.
- EVIDENCE: typecheck PASS; lint focalizado PASS; suíte web completa `60 arquivos / 193 testes` PASS; suíte Google + CSV `16 testes` PASS; build de produção PASS; scan dos chunks Google nomeados sem hits de segredo/token/storage proibido.
- Revisão: Heisenberg the 2nd adicionou 8 testes estruturais cobrindo 30 endpoints, estados, contratos, ausência de segredo e fail-closed. Auditorias anteriores mantêm como pendência a autorização server-side e a publicação real.
- Bloqueios: backend OAuth tenant-scoped, escopos mínimos, callback real, revogação, sincronização e E2E Google ainda não foram verificados; nenhum status de conexão é declarado. O indicador global permanece `44%` provisório.

## F2-01 — Inventário de autos no frontend

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia frontend: `100%` no escopo delimitado de inventário somente leitura.
- O `InventoryTab` agora consome o contrato do endpoint de inventário, diferencia contagem de arquivos e páginas e exibe loading, vazio, erro, 403, offline, indisponível, resposta inválida e completude não determinada sem criar upload fictício.
- Upload multipart, storage, hash server-side, OCR, quotas e E2E de upload permanecem fora desta fatia e continuam bloqueados pelos contratos/serviços backend correspondentes.
- EVIDENCE: `npm --workspace apps/web test -- --run tests/fe-f2-inventory-frontend.test.ts` -> 5 testes PASS; typecheck PASS; ESLint focalizado PASS; build de produção PASS; suíte web completa -> `62 arquivos / 219 testes` PASS.
- EVIDENCE: Frontend gates [50496799294](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50496799294) e Backend gates [50496799283](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50496799283) -> `success` no SHA `b2d4e06`; Web, E2E autenticado, Desktop, Mobile, axe/keyboard e Lighthouse passaram.
- Pendente: upload multipart real, storage, hash, OCR, quotas e E2E autenticado do fluxo de upload. O indicador global permanece `44%` provisório.

## FE-04 — Contrato de filtros e matriz das nove telas do piloto

- Estado: `🌗 LOCAL_VERIFIED / CI_VERIFIED` para alinhamento de contrato e matriz estrutural; `NAO_VERIFICADO` para homologação funcional completa das nove telas.
- Removido da lista de casos o filtro visual `prazo`, pois `GET /api/v1/casos` não possui esse parâmetro; a UI deixou de oferecer uma ação sem contrato verificável.
- Criada `apps/web/tests/pilot-screen-state-matrix.test.ts`, que enumera as nove telas e verifica estados de loading, vazio, erro, sem permissão, offline e autos incompletos. Quando o código ainda não prova o estado, a matriz registra `not_proven` com justificativa; o teste não transforma lacuna em aprovação.
- EVIDENCE: matriz focalizada -> 20 testes PASS; suíte web completa -> `62 arquivos / 219 testes` PASS; typecheck, ESLint focalizado, build e `git diff --check` PASS.
- Pendente: E2E autenticado por tela, inspeção visual/assistiva independente, estados offline/incompleto ainda não provados em algumas telas e backend dos blocos FE-07 a FE-12. O indicador global permanece `44%` provisório.

## F2-02 — UX e acessibilidade da Central Documental

- Estado: `🌗 LOCAL_VERIFIED` para a subfatia de UX/acessibilidade; integração multipart: `NOT_IMPLEMENTED / BLOCKED_BY_CONTRACT_INTEGRATION`.
- A seleção de arquivo agora é operável por teclado (`Enter`/`Espaço`), possui nome/descrição acessíveis, aceita `.pdfa` de forma coerente com a allowlist e nomeia o botão de remoção.
- Os selects de categoria, cliente e processo possuem associação explícita entre rótulo e controle. A Central não afirma mais `Criptografado` sem campo validado pelo servidor; exibe linguagem neutra de contrato.
- O botão de upload continua desabilitado. Não foram ativados sessão multipart, PUT binário, presign, ETag, retomada, cancelamento ou finalização porque os contratos atuais ainda não fecham storage local/S3, metadados e CORS de forma verificável.
- EVIDENCE: `tests/f2-02-ux-a11y.test.ts`, `tests/inventory-upload.test.ts` e `tests/f2-03-storage-contract.test.ts` -> `3 arquivos / 9 testes PASS`; ESLint focalizado, typecheck e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `63 arquivos / 222 testes PASS`; build de produção -> PASS; Frontend gates [50500026730](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026730) e [50500022542](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022542), Backend gates [50500026703](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026703) e [50500022568](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022568) -> `success` no SHA `145f933`; Web, E2E autenticado, Desktop, Mobile, axe/keyboard e Lighthouse passaram.
- Revisões independentes F2-02 convergiram em 2 achados altos e lacunas médias de integração, tenant-scoping dos lookups, retry, cancelamento e E2E. O indicador global permanece `44%` provisório.

### F2-02 — contrato multipart e transporte frontend (implementação parcial)

- Estado: `🌗 IMPLEMENTED / LOCAL_VERIFIED parcial`; integração PostgreSQL/E2E e S3 real: `NOT_VERIFIED`.
- Backend publica `dz23.multipart.v1`, `storage_backend`, `part_size_bytes`, resume por `GET /uploads/{id}`, cancelamento idempotente por `DELETE`, comparação de payload na mesma `Idempotency-Key`, estados fail-closed e CORS para `PUT`/`DELETE`/`Idempotency-Key`; a migration `014_f2_02_upload_part_size` persiste o tamanho decidido pelo servidor.
- Frontend possui cliente binário autenticado, cliente presigned sem bearer, schemas Zod, AbortController, retry limitado por parte, captura de ETag e serviço de resume/cancel. Metadados não contratados continuam rejeitados antes da rede; a UI permanece desabilitada até a validação dos metadados e do E2E.
- EVIDENCE: API contract/storage -> 20 testes PASS; frontend focal -> 23 testes PASS; typecheck, ESLint, Ruff e `git diff --check` PASS. Suíte web completa -> 64 arquivos / 225 testes PASS e build de produção PASS.
- ABSENCE: integração F2-02 PostgreSQL -> 12 testes `skipped` por `DZ23_TEST_DATABASE_URL` ausente; S3/MinIO real, hash server-side no S3, versionamento/object lock, MIME/magic bytes, metadados tenant-scoped e E2E browser multipart ainda não foram verificados.
- CI final do SHA `370c1fc`: Frontend gates [50504234836](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234836) e [50504228505](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228505); Backend gates [50504234759](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234759) e [50504228551](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228551), todos `success`.

## Bloco visual — landing premium DZ23 Jurídico.IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a landing pública; homologação integral do frontend permanece pendente.
- A landing foi reformulada com identidade navy/grafite/branco/violeta, hero orientado a decisão, prévia de painel jurídico sintético, seções de autos/provas, debate multi-IA, governança, MCP planejado, Sofia IA e acesso ao piloto.
- O conteúdo declara implantação, demonstração ilustrativa e ausência de homologação; Claude e Codex aparecem como integração planejada, sem alegação operacional.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `npm run test:e2e:web` -> `21 passed, 21 skipped` (os skips são cenários autenticados sem credenciais); axe Chromium/WebKit/mobile -> PASS; screenshots desktop/mobile inspecionados; `design-qa.md` -> `final result: passed`.
- Limitação: `npm run test:e2e:web` emitiu somente o aviso preexistente de code-splitting de `PortalProcesses`; o lint global continua com erros preexistentes em Edge Functions fora do escopo visual.
- Atualização de marca: logo oficial transparente adicionada em `apps/web/public/dz23-juridico-logo.png` e aplicada ao rodapé público e ao menu lateral autenticado; símbolo compacto permanece no menu recolhido.

## FE-04-02 — guard de sessão para a área autenticada

- Estado: `LOCAL_VERIFIED` para o bloqueio de sessão no shell Web.
- `SidebarLayout` agora impede a renderização da área do piloto quando não há sessão confirmada e oferece apenas o caminho de login; a ausência de configuração Supabase também falha fechada, sem quebrar a rota com `supabaseUrl is required`.
- EVIDENCE: `npm run test:e2e:web` -> 24 testes públicos PASS em Chromium/WebKit/mobile-chromium, incluindo o acesso anônimo a `/processos`; 21 cenários autenticados skipped por ausência de credenciais/API real. Typecheck e ESLint focalizado PASS.
- Limitação: o guard não substitui autorização server-side nem comprova isolamento entre tenants; esses itens permanecem dependentes do backend FastAPI verificado.

## Bloco visual — identidade jurídica sem aparência genérica de IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a landing pública e integração visual da marca.
- A logo horizontal oficial foi recortada ao conteúdo transparente e passou a ser usada sem deformação no cabeçalho, rodapé e menu lateral aberto; o menu recolhido usa o símbolo isolado.
- A landing deixou de usar glow, painel flutuante com sombra intensa, badge arredondado e superfícies excessivamente “AI SaaS”. O hero agora usa composição editorial marfim/navy, regras tipográficas, bordas retas e uma prévia de dossiê jurídico.
- O shell autenticado deixou de produzir `Hydration failed` por causa do estado offline não determinístico; `useOnlineStatus` lê `navigator.onLine` após a hidratação.
- EVIDENCE: screenshots `artifacts/landing-less-ai-desktop-v2.png`, `artifacts/landing-less-ai-mobile-v2.png` e `artifacts/landing-less-ai-full.png` inspecionados; `design-audit.md` -> `final result: passed`; suíte Web local -> `65 arquivos / 227 testes PASS`; E2E público -> `24 PASS / 21 skipped`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` no escopo visual local; homologação autenticada completa, backend tenant-scoped e ambiente publicado permanecem pendentes. O indicador global continua `44%` provisório.

## FE-04-03 — atalhos do Centro de Comando alinhados ao piloto

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` no escopo de navegação do dashboard.
- Os atalhos visíveis foram reduzidos às superfícies do piloto jurídico: processos, inventário de autos, sala de debate, fila de aprovações e Sofia IA. Referências herdadas a contratos, assinaturas, imobiliária e cobrança não são mais promovidas pelo Centro de Comando.
- O título executivo foi ajustado para `Visão do piloto`, sem declarar métricas ou performance operacional sem fonte autorizada.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web exec -- eslint src/modules/core/components/SofiaCommandCenter.tsx` -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` no escopo local de navegação e honestidade visual; autenticação, autorização, dados tenant-scoped e homologação do fluxo autenticado permanecem dependentes dos contratos backend.

## FE-04-04 — ficha do caso fail-closed e lista alinhada ao piloto

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para integridade da interface e estados de falha; homologação visual autenticada e integração FastAPI tenant-scoped permanecem pendentes.
- Sofia IA na ficha do caso deixou de consumir o serviço legado Supabase e deixou de exibir confiança, horários, movimentações, documentos ou recomendações fictícias. A tela agora informa a indisponibilidade até existir contrato FastAPI tenant-scoped homologado, fontes verificáveis e auditoria da execução.
- Partes, eventos, lembretes e custos agora exibem estado explícito de indisponibilidade quando seus contratos falham, em vez de parecerem vazios. As anotações ficam desabilitadas enquanto o contrato correspondente não estiver disponível.
- A lista de processos passou a comunicar “casos autorizados da empresa” e usa controles/bordas mais editoriais, sem promover um filtro de prazo inexistente nem sugerir uma central SaaS genérica.
- O E2E autenticado ganhou uma verificação de tenant A que espera o caso autorizado e rejeita visualmente a presença do caso do tenant B; a interceptação de responsáveis usa o endpoint FastAPI correto.
- EVIDENCE: suíte Web `66 arquivos / 228 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- EVIDENCE: teste estrutural `fe16-08-process-sofia-integrity.test.ts` -> PASS; CI Frontend [50530502213](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50530502213) e Backend [50530502184](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50530502184) -> `success` no SHA `195b6e1`, incluindo a nova jornada autenticada de `/processos` contra o seed FastAPI/PostgreSQL, além de Web, Desktop, Mobile, axe/keyboard e Lighthouse.
- Percentual do bloco: `100%` na integridade local e nos estados fail-closed; `NOT_VERIFIED` para a jornada autenticada real, inspeção visual de sessão autenticada e isolamento tenant-scoped em ambiente integrado. O indicador global permanece `44%` provisório.

## FE-04-05 — sala de debate sem aparência operacional falsa

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a preparação visual e honestidade do estado bloqueado; motor de debate real: `NOT_IMPLEMENTED / BLOCKED_BY_BACKEND_CONTRACT`.
- A sala deixou de executar consultas e mutações para endpoints de debate não publicados. Agora apresenta uma composição editorial com os papéis Defesa, Crítico, Avaliador e Auditor e explica exatamente o que falta: contrato tenant-scoped, catálogo autorizado, fontes versionadas, limites de custo e aprovação humana.
- Não há mais selects, botões de iniciar/pausar/cancelar, consumo, mensagens ou custos sem resposta real do servidor. Isso remove uma superfície que parecia funcional, mas não tinha backend verificável.
- A matriz de estados registra como `not_proven` loading, erro, forbidden, offline e completude da sala, porque nenhum request é iniciado enquanto o contrato não estiver homologado; a lacuna não é convertida em PASS.
- Auditoria Product Design atual: `design-audit-pilot.md`. A captura do navegador confirmou a parede de sessão em `/processos`; a ficha autenticada não pôde ser capturada localmente sem identidade autorizada.
- EVIDENCE: suíte Web `67 arquivos / 230 testes PASS`; foco Debate/matriz `25 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` no escopo fail-closed e preparação visual; `NOT_VERIFIED` para homologação visual autenticada e integração real do motor. O indicador global permanece `44%` provisório.

## FE-04-06 — leitura editorial do inventário de autos

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para apresentação e acessibilidade da resposta de inventário; upload, OCR, storage e processamento continuam fora deste bloco.
- Os contadores agora têm hierarquia visual, proporção acessível e texto explícito de origem server-side. Quando o total é zero, a interface informa que a proporção não foi determinada; não converte `0/0` em completude.
- A tabela de arquivos ganhou ícone, truncamento seguro com nome completo em `title`, cabeçalho mais legível e rótulos acessíveis por contagem. Os valores continuam sendo os números devolvidos pela API.
- EVIDENCE: suíte Web `68 arquivos / 232 testes PASS`; foco inventário/matriz `32 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` no acabamento visual e leitura fail-closed; `NOT_VERIFIED` para upload real, OCR, storage e captura visual autenticada. O indicador global permanece `44%` provisório.

## FE-04-07 — editor e fila de aprovação com estados honestos

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para diferenciação visual das superfícies e estados offline; contratos reais de minutas, versões, exportação e decisão humana continuam `NOT_IMPLEMENTED / BLOCKED_BY_BACKEND_CONTRACT`.
- `/pecas-juridicas` agora se apresenta como `Minutas jurídicas`; `/aprovacoes` como `Fila de aprovação`. O componente compartilhado respeita `initialTab` em vez de exibir o mesmo título e a mesma promessa nas duas rotas.
- A mensagem online/offline é explícita, nenhuma consulta ou ação de aprovação é iniciada e a fronteira humana inclui versão exata, hash, alçada, MFA, manifesto e trilha de auditoria.
- A matriz do piloto passou a provar o estado offline dessas duas superfícies sem transformar indisponibilidade em erro operacional falso.
- EVIDENCE: suíte Web `69 arquivos / 234 testes PASS`; foco editor/fila/matriz `25 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na diferenciação visual e honestidade fail-closed; `NOT_VERIFIED` para operações reais de minuta e aprovação. O indicador global permanece `44%` provisório.

## FE-04-08 — auditoria com linguagem editorial e estados offline explícitos

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a hierarquia visual, navegação e estado offline; dados reais de auditoria, privacidade e exportação continuam dependentes dos contratos FastAPI autorizados.
- A tela de auditoria ganhou uma abertura editorial de governança, tipografia serifada para o título, navegação por abas em linha com indicador de seleção e superfícies sem sombra arredondada excessiva. O resultado se afasta do padrão de dashboard SaaS genérico sem perder a densidade necessária para registros técnicos.
- A conexão do navegador passou a ser comunicada de forma explícita. Sem conexão, trilha, integridade, solicitações, privacidade, chaves e isolamento não fazem consultas remotas; a exportação informa que nenhuma solicitação foi iniciada.
- EVIDENCE: `fe16-12-audit-visual-integrity.test.ts` e matriz do piloto -> PASS; 22 testes focados PASS; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na hierarquia visual e honestidade dos estados locais; `NOT_VERIFIED` para inspeção visual autenticada, backend real e exportação homologada. O indicador global permanece `44%` provisório.

## FE-04-09 — painel administrativo e matriz de evidências com identidade jurídica

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para hierarquia visual, estados offline e prevenção de ações sem conexão; contratos administrativos, validador, pesquisa e dados reais continuam dependentes do backend autorizado.
- Configurações agora usa abertura editorial de administração, abas em linha com indicador de seleção, superfícies sem sombra genérica e botões com geometria mais sóbria. A conexão do navegador é comunicada sem sugerir que disponibilidade de rede equivale a serviço homologado.
- A matriz de evidências ganhou a seção `Evidência / fundamentação`, bordas e cabeçalhos mais discretos, removeu pills/sombras de dashboard e não inicia consulta, validação ou pesquisa quando offline. Os estados continuam determinados pelo servidor e a ausência de fonte não vira confirmação.
- A matriz do piloto passou a provar o estado offline do painel administrativo e da matriz de provas.
- EVIDENCE: `fe16-13-admin-evidence-visual-integrity.test.ts` e matriz do piloto -> PASS; suíte Web `71 arquivos / 238 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na identidade visual e honestidade offline; `NOT_VERIFIED` para inspeção visual autenticada, contratos administrativos reais e validação de citações em ambiente integrado. O indicador global permanece `44%` provisório.

## FE-04-10 — Sofia e Central Documental sem vitrine genérica de IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição visual e estados offline; execução real da Sofia, upload, OCR, Data Room e download continuam condicionados aos contratos autorizados.
- O Centro de Comando deixou de usar saudação promocional, marca d'água de robô, backdrop blur, elevação exagerada e linguagem de “resultado em tempo real”. Agora se apresenta como `Centro de trabalho`, com Sofia explicitamente tratada como módulo de apoio e os dados vinculados ao tenant-scoped.
- A Central Documental ganhou abertura editorial de custódia, tabs lineares, busca/filtros e superfícies sóbrias. Upload, OCR, download e Data Room continuam bloqueados sem contrato; offline pausa as consultas sem exibir vazio enganoso.
- `useDocuments` e `useDataRooms` passaram a aceitar `enabled`, evitando chamadas quando a conexão está indisponível.
- EVIDENCE: `fe16-14-sofia-documents-visual-integrity.test.ts` e testes de integridade existentes -> PASS; suíte Web `72 arquivos / 240 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na composição visual e honestidade fail-closed; `NOT_VERIFIED` para inspeção visual autenticada e operação real de Sofia/documentos. O indicador global permanece `44%` provisório.

## FE-04-11 — Sofia conversacional com linguagem de análise jurídica

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição visual, revisão humana e bloqueio offline; o motor de resposta continua dependente do serviço autorizado existente.
- A SofiaPage deixou de usar bolhas `rounded-2xl`, gradiente, robô pulsante, badge animado e a marca genérica `Sofia Core v1.0`. A tela agora usa `Assistência / análise jurídica`, apresenta Sofia como assistência revisável e informa que as respostas dependem do serviço autorizado.
- Mensagens, avatares, contexto e campo de consulta adotam bordas e geometria sóbrias. A ação de envio fica desabilitada offline e o handler também bloqueia a tentativa, sem enviar consulta ou mensagem.
- EVIDENCE: `fe16-15-sofia-chat-visual-integrity.test.ts` e `fe14-sofia-chat-integrity.test.ts` -> PASS; suíte Web `73 arquivos / 242 testes PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Percentual do bloco: `100%` na linguagem visual e honestidade offline; `NOT_VERIFIED` para inspeção visual autenticada, origem FastAPI/MCP e homologação do motor de resposta. O indicador global permanece `44%` provisório.

## FE-04-12 — pesquisa jurídica e comunicação sem padrão SaaS genérico

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição editorial e os estados de comunicação; pesquisa real, fontes oficiais e mensagens tenant-scoped continuam condicionadas aos contratos autorizados.
- A jurisprudência ganhou abertura editorial, título serifado, status honesto de serviço condicionado ao backend e navegação por abas em linha. Resultados, favoritos, histórico e protocolo de fundamentação usam superfícies mais sóbrias, sem pills e sombras de vitrine genérica.
- A Central de Comunicação deixou de apresentar a navegação e as salas como catálogo de cards de chatbot. As salas, estados vazios, cabeçalho, mensagens e compositor adotam bordas discretas, geometria consistente e linguagem de comunicação jurídica revisável.
- O comportamento existente foi preservado: o bloco altera apresentação e honestidade dos estados, sem inventar conexão operacional com IA, jurisprudência ou MCP.
- EVIDENCE: `fe16-16-research-communication-visual-integrity.test.ts` -> `2 testes PASS`; suíte Web `74 arquivos / 244 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` na identidade visual e no afastamento de padrões genéricos; `NOT_VERIFIED` para inspeção visual autenticada, consulta de fontes reais e integração tenant-scoped. O indicador global permanece `44%` provisório.

## FE-04-13 — integrações, relatórios, modelos e planos sem vitrine de IA

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a identidade visual e a honestidade das superfícies; contratos reais de OAuth, telemetria, catálogo, instalação e assinatura continuam condicionados ao backend autorizado.
- Google Workspace e Projuris agora usam abertura editorial, status de disponibilidade sem badge promocional, tabs lineares e superfícies mais sóbrias. Nenhum token, escopo, sincronização ou conexão é apresentado como confirmado sem resposta do servidor.
- Relatórios deixaram de usar a composição de “dashboard de inteligência” genérico. A navegação e os títulos agora comunicam leitura executiva, negócio, piloto, custos e Sofia, mantendo os dados bloqueados quando a fonte tenant-scoped não está homologada.
- O marketplace foi reposicionado como biblioteca de modelos jurídicos: removidos gradientes, “Viral”, “IA Sofia”, sombras de catálogo, animação de download e excesso de pills. O texto informa que os materiais precisam ser revisados antes do uso.
- Planos e assinatura passaram a comunicar contratação sob consulta e indisponibilidade operacional com geometria editorial, sem escala promocional ou gradiente de pricing SaaS.
- EVIDENCE: `fe16-17-legacy-surfaces-visual-integrity.test.ts` -> `2 testes PASS`; suíte Web `75 arquivos / 246 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` na identidade visual e na honestidade de disponibilidade; `NOT_VERIFIED` para inspeção visual autenticada e homologação de OAuth, telemetria, marketplace e assinatura em ambiente integrado. O indicador global permanece `44%` provisório.

## FE-04-14 — casca autenticada e dashboards sem resíduos de SaaS/IA genérico

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a casca transversal e as superfícies legadas auditadas; homologação visual autenticada em navegador real continua pendente por ausência de identidade autorizada local.
- A busca global da casca deixou o formato pill, a parede de sessão deixou a sombra arredondada genérica e o estado de carregamento do Centro de Trabalho deixou animação decorativa e skeletons excessivamente arredondados.
- O Centro de Trabalho não usa mais a linguagem de “gateway Sofia”, “Plano Premium” ou “Gerenciar Assinatura” como promessa de operação. A interface agora informa estado de disponibilidade e encaminha para planos/disponibilidade.
- BI, Financeiro e Sofia Gestora receberam abertura editorial e títulos específicos do negócio, preservando os estados fail-closed e sem criar números, recomendações ou integrações fictícias.
- EVIDENCE: `fe16-18-shell-dashboard-visual-integrity.test.ts` -> `2 testes PASS` após correção de resíduo textual em comentário; suíte Web `76 arquivos / 248 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` na casca e nas superfícies auditadas; `NOT_VERIFIED` para inspeção visual autenticada, responsividade em sessão real e integração operacional dos módulos. O indicador global permanece `44%` provisório.

## FE-04-15 — evidência visual pública e correção de breakpoint do header

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a landing pública nos viewports desktop, tablet e mobile; sessão autenticada real continua `NOT_VERIFIED`.
- A captura pública encontrou um problema objetivo em `768px`: a navegação desktop comprimía os links e o texto `Debate multi-IA`. O header agora mantém a navegação desktop apenas em `lg` e usa o menu compacto até esse breakpoint.
- Capturas inspecionadas: `.playwright-mcp/landing-desktop.png`, `.playwright-mcp/landing-tablet-fixed-top.png` e `.playwright-mcp/landing-mobile.png`. A composição pública preservou logo, hero, prévia sintética, debate, governança, MCP planejado, piloto e rodapé.
- Smoke público: `/` carregou com título correto e sem erros de renderização; `/planos` carregou com título correto. `/auth/login` retornou `500` local porque `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY/ANON_KEY` não estão configuradas neste ambiente; isso é limitação ambiental registrada, não foi convertido em PASS.
- EVIDENCE: `fe16-19-public-responsive-visual-integrity.test.ts` -> `1 teste PASS`; suíte Web `77 arquivos / 249 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS; inspeção visual manual das três capturas -> PASS para a landing pública.
- Percentual do bloco: `100%` na responsividade pública auditada; `NOT_VERIFIED` para login sem variáveis Supabase locais e para inspeção visual autenticada. O indicador global permanece `44%` provisório.

## FE-04-16 — identidade oficial em planos e autenticação

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a aplicação do asset oficial da marca.
- A rota pública de planos deixou de renderizar `ShieldCheck` como se fosse o logo. O cabeçalho agora usa `/dz23-juridico-logo.png`, o mesmo asset integrado na landing e na casca autenticada.
- Login, registro, recuperação de senha, redefinição de senha e callback Google agora exibem o logo oficial, eliminando a variação visual entre as páginas de acesso.
- Ícones `ShieldCheck` usados em estados de segurança, permissão ou evidência não foram removidos; somente o uso indevido como identidade visual foi corrigido.
- Manifest PWA, apple-touch-icon e structured data Organization também apontam para os assets oficiais, substituindo a referência legada ao favicon no branding principal.
- EVIDENCE: `fe16-20-official-logo-integrity.test.ts` -> `3 testes PASS`; suíte Web anterior `78 arquivos / 251 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `git diff --check` -> PASS.
- Percentual do bloco: `100%` para as superfícies de marca auditadas; `NOT_VERIFIED` para inspeção autenticada em ambiente com Supabase configurado. O indicador global permanece `44%` provisório.

## FE-04-18 — consolidação da auditoria visual pública

- Estado: `PARTIAL / PUBLIC_LOCAL_VERIFIED`; a landing pública foi capturada e inspecionada em desktop, tablet e celular. A homologação interna autenticada permanece `NOT_VERIFIED`.
- Evidência visual aceita: `.playwright-mcp/landing-desktop.png`, `.playwright-mcp/landing-tablet-fixed-top.png` e `.playwright-mcp/landing-mobile.png`. Os arquivos são evidência local não versionada, conforme as invariantes do projeto.
- Resultado público: logo oficial visível no header e rodapé, hero e prévia sintética coerentes, navegação tablet corrigida para menu compacto, debate/governança/MCP/piloto com linguagem honesta e sem aparência genérica de chatbot.
- Smoke público: `/` e `/planos` carregaram com títulos corretos. `/auth/login` não pôde ser homologado localmente porque o ambiente não fornece `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY/ANON_KEY`; o retorno `500` foi preservado como limitação ambiental.
- Gates acumulados da fase: Frontend [50544988400](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50544988400) e Backend [50544988327](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50544988327) -> `success`.
- Percentual do bloco: `100%` na evidência pública; `NOT_VERIFIED` para autenticação local, telas internas em sessão real e homologação visual completa. O indicador global permanece `44%` provisório.

## FE-04-19 — eliminação das últimas referências visuais legadas

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para os assets e estados globais auditados.
- `apps/web/public/favicon.ico` era um asset legado distinto da identidade atual (`DZ23 Enterprise`) e foi removido. O head global agora declara `/dz23-juridico-mark.png` como favicon oficial, além do manifest e do apple-touch-icon já alinhados.
- O estado global de sessão necessária em `SidebarLayout` deixou de usar `ShieldCheck` como marca e passou a renderizar o mark oficial com proporção preservada. Os `ShieldCheck` restantes continuam sendo ícones semânticos de segurança/evidência, não logos.
- EVIDENCE: `fe16-20-official-logo-integrity.test.ts` -> `4 testes PASS`; `npx eslint src/routes/__root.tsx src/components/layout/SidebarLayout.tsx tests/fe16-20-official-logo-integrity.test.ts` -> PASS; `npm run typecheck` -> PASS; `npm run build` -> PASS; `git diff --check` -> PASS.
- Limitação: `npm run lint` global continua `FAIL` por 11 erros preexistentes em Edge Functions e `tailwind.config.ts`, fora dos arquivos desta fatia; o lint focalizado dos arquivos alterados passou.
- Percentual do bloco: `100%` para a eliminação das referências legadas encontradas; `NOT_VERIFIED` para homologação visual autenticada em ambiente Supabase configurado. O indicador global permanece `44%` provisório.

## FE-15-08 — identidade oficial no aplicativo móvel

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a integração visual do mark oficial no mobile.
- O login e o cabeçalho autenticado agora usam `BrandMark`, com o mesmo asset oficial `/dz23-juridico-mark.png` copiado para `apps/mobile/assets`. O hash SHA-256 do arquivo móvel é idêntico ao asset do web.
- Nenhuma regra de sessão, aprovação, MFA, tenant ou contrato de API foi alterada; a mudança é visual e compartilhada por componente.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `12/12 PASS`; verificação de hash do asset -> PASS; build nativo/emulador iOS/Android permanece `NOT_VERIFIED` conforme README.
- Percentual do bloco: `100%` na integração visual local do mobile; `NOT_VERIFIED` para execução nativa em dispositivos/emuladores e E2E nativo. O indicador global permanece `44%` provisório.

## FE-18-03 — ícone oficial no shell desktop

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para o asset nativo e o shell seguro do desktop.
- O `apps/desktop/src-tauri/icons/icon.ico` legado, gerado a partir da antiga marca “DZ23 Enterprise”, foi substituído por um `.ico` derivado do mark oficial. A prévia rasterizada foi inspecionada e exibe o escudo DZ23 oficial sem wordmark antigo.
- O smoke test desktop agora valida arquivo não vazio e SHA-256 do ícone oficial, impedindo regressão silenciosa para o asset legado.
- EVIDENCE: `npm run build:desktop` -> PASS; `npm --workspace apps/desktop run test` -> PASS (`18 arquivos em dist`); `validate-scaffold.ps1` -> PASS; hash do `.ico` -> `296C658D25A217CDC909D26EE6387D002CE3C33AD9FE244E48D9AF4B65F2156A`.
- Limitação: Tauri CLI/WebView nativo, empacotamento e assinatura continuam `NOT_VERIFIED`; `bundle.active` permanece `false` por segurança.
- Percentual do bloco: `100%` no asset e smoke local do shell desktop; `NOT_VERIFIED` para execução nativa/empacotamento. O indicador global permanece `44%` provisório.

## FE-04-20 — hero editorial com imagem real de contexto jurídico

- Estado: `IMPLEMENTED / LOCAL_VERIFIED` para a composição pública da hero em desktop e mobile; Lighthouse após esta alteração e homologação autenticada continuam `NOT_VERIFIED` até o CI concluir.
- A hero passou a usar uma imagem editorial de ambiente jurídico contemporâneo, com autos, pasta e computador, em vez de depender somente de uma prévia sintética sobre fundo abstrato. A imagem é demonstração visual, não representa cliente, caso ou resultado real.
- A referência de direção foi a narrativa visual orientada a casos, processo e governança observada no site [GetEnter](https://www.getenter.ai/), sem copiar marca, layout ou assets. O asset foi gerado localmente com a skill de geração de imagem e convertido para WebP (~101 KB), com `width`, `height`, `fetchPriority` e `alt` descritivo.
- A imagem recebeu overlay escuro para preservar contraste da prévia jurídica e mantém `object-cover` responsivo. Em 390px não houve overflow horizontal; em 1440px a composição foi inspecionada visualmente e preservou a hierarquia editorial, a marca oficial e os CTAs.
- O asset da wordmark também foi otimizado para WebP (~95 KB), preservando o PNG oficial do mark para favicon, PWA e contextos que exigem PNG.
- A instalação de `npx impeccable install` foi executada por solicitação explícita do proprietário. Os arquivos gerados por essa ferramenta permanecem fora da entrega de produto desta fatia e não foram usados como evidência de homologação.
- EVIDENCE: `fe16-20-official-logo-integrity.test.ts` + `fe16-19-public-responsive-visual-integrity.test.ts` -> `5 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run build` -> PASS; inspeção Playwright em `1440x900` e `390x844` -> PASS para carregamento da imagem, proporção e ausência de overflow; `npm --workspace apps/web run lint` -> `FAIL` por 11 problemas preexistentes fora do trecho alterado; Lighthouse desta versão -> `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a integração editorial pública e os critérios locais verificados; `NOT_VERIFIED` para Lighthouse, autenticação Supabase e homologação das telas internas. O indicador global permanece `44%` provisório.

## FE-15-06 — alinhamento do contrato Expo e export Android

- Estado: `LOCAL_VERIFIED` para o bundle JavaScript Android; execução em emulador, Keychain/Keystore reais, VoiceOver/TalkBack e E2E nativo permanecem `NOT_VERIFIED`.
- O `expo-doctor` encontrou incompatibilidade real entre o SDK Expo instalado e as versões declaradas pelo app: o bundle falhava ao resolver `react-native/unstable-internals-do-not-use` com React Native `0.83.1`. O workspace foi alinhado para React `19.3.0`, React Native `0.88.2`, NetInfo `12.0.1`, TypeScript `6.0.3` e `@types/react` `19.3.x`, sem alterar contratos de autenticação, aprovação ou tenant.
- A documentação do app móvel foi atualizada para refletir as versões efetivamente declaradas. O export Android agora conclui o Metro bundle e inclui o mark oficial da marca.
- EVIDENCE: `npx expo-doctor` -> `19/20 checks PASS`; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `12/12 PASS`; `npx expo export --platform android --output-dir ../../artifacts/mobile-export-android` -> PASS, bundle HBC Android `1.7 MB` e asset oficial `110 KB`.
- Limitação: o único check restante do Expo Doctor é a existência de `pnpm-lock.yaml` junto com `package-lock.json`; o arquivo não rastreado foi preservado conforme as invariantes. `npm audit` reportou `4 vulnerabilities` no grafo instalado; não foi executado `audit fix --force` para evitar atualização destrutiva ou fora do escopo.
- Percentual do bloco: `100%` para alinhamento de dependências e export Android local; `NOT_VERIFIED` para emulador, builds iOS/Android nativos, acessibilidade assistida real e API FastAPI/MFA. O indicador global permanece `44%` provisório.

## FE-04-21 — remoção de aviso de code-splitting no Portal

- Estado: `LOCAL_VERIFIED`; a mudança é restrita à exportação interna de componente da rota e não altera o comportamento funcional do Portal.
- `PortalProcesses` deixou de ser exportado pelo arquivo de rota, eliminando o aviso do TanStack Router sobre componente que não podia ser code-split e reduzindo ruído do gate E2E.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run build` -> PASS; `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> 8/8 PASS; `git diff --check` -> PASS. A saída do build não contém mais o aviso `portal-cliente/processos`/code-split.
- EVIDENCE: GitHub Actions Frontend gates run `50555107292` -> `success` (Web typecheck/testes/lint/build/E2E público/axe/teclado/Lighthouse/evidências, Mobile, Desktop e E2E autenticado MCP); Backend gates run `50555107346` -> `success`, no SHA `03872f85cd9854df663f7a36ec7a3b1e09df7f8c`.
- Percentual do bloco: `100%` local e CI verificado. O indicador global permanece `44%` provisório.

## FE-04-22 — matriz E2E de bloqueio anônimo do piloto

- Estado: `LOCAL_VERIFIED`; a verificação cobre todas as superfícies protegidas do piloto sem introduzir sessão, mock de API ou dado de negócio.
- O E2E percorre `/processos`, ficha de caso, `/documentos`, `/debate`, `/pecas-juridicas`, `/aprovacoes`, `/auditoria`, `/configuracoes` e `/configuracoes/mcp`, confirmando `Sessão necessária` e o link `/auth/login` em cada rota.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `git diff --check` -> PASS.
- Percentual do bloco: `100%` para o bloqueio anônimo local; autorização server-side, isolamento entre tenants e jornadas autenticadas continuam `NOT_VERIFIED` fora do ambiente sintético autorizado.

## FE-04-23 — recuperação explícita de erro na lista de casos

- Estado: `LOCAL_VERIFIED`; a lista agora oferece recuperação acionável para falhas de API sem esconder o motivo ou criar dados locais.
- Em erro `403`, offline, `404` ou falha genérica, a tela mantém a mensagem específica e apresenta `Tentar novamente`; durante a nova consulta o controle fica desabilitado e anuncia `Tentando novamente…`, evitando duplo disparo.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; `npm --workspace apps/web exec eslint src/modules/legal-process/pages/ProcessesListPage.tsx` -> PASS; `npm --workspace apps/web test -- --run tests/process-list.test.ts` -> `4/4 PASS`; `git diff --check` -> PASS.
- Percentual do bloco: `100%` no comportamento local; a resposta real de 403/offline da API e E2E autenticado permanecem `NOT_VERIFIED`.

## FE-08-07 — estado offline explícito na Sala de Debate

- Estado: `LOCAL_VERIFIED`; a sala continua fail-closed e agora comunica a indisponibilidade de rede de forma acessível.
- `DebateRoomTab` usa `useOnlineStatus`; quando offline, anuncia `Debate indisponível offline` e informa que nenhuma sessão, rodada ou custo será consultado ou iniciado. Não foram adicionados controles, chamadas de API, tokens ou custos simulados.
- EVIDENCE: `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-09-debate-integrity.test.ts` -> `23/23 PASS`; `git diff --check` -> PASS.
- Percentual do bloco: `100%` para o estado offline local; contratos reais do motor, autorização de provedores, custo e E2E autenticado permanecem `BLOCKED_BY_BACKEND`.

## FE-08-08 — estados bloqueados explícitos na Sala de Debate

- Estado: `LOCAL_VERIFIED`; a sala agora declara os estados operacionais que podem ser conhecidos antes da homologação do motor.
- A interface diferencia disponibilidade (`Indisponível — contrato do motor não homologado`), autorização (`Não verificada — decisão exclusiva do servidor`), completude dos autos (`Não verificada — abertura da sala permanece bloqueada`) e execução (`Não iniciada — nenhuma rodada ou custo foi criado`). Isso fecha a lacuna da matriz de estados sem fazer chamadas, criar sessão ou apresentar resposta fictícia.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-09-debate-integrity.test.ts` -> `24/24 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`78 arquivos / 256 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- REVISÃO: auto-revisão adversarial concluída sem achado crítico/alto. A revisão externa foi tentada com três revisores, mas retornou conteúdo não conclusivo (`#`) após falhas/timeout de provedores; isso não é tratado como aprovação independente.
- Percentual do bloco: `100%` na explicitação local dos estados; contrato FastAPI, autorização server-side, motor real, custos e E2E autenticado permanecem `BLOCKED_BY_BACKEND`.

## FE-09-06 — portão de completude no editor e na fila

- Estado: `LOCAL_VERIFIED`; editor de minuta e fila de aprovação agora comunicam explicitamente o bloqueio enquanto a completude dos autos não for devolvida pelo servidor.
- O painel informa que os contadores de arquivos e páginas ainda não estão disponíveis, sem exibir números locais, e afirma que nenhuma minuta final, aprovação ou exportação pode ser liberada pela interface. Como as duas rotas usam `LegalDraftsPage`, o estado é compartilhado e permanece consistente.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-11-legal-drafts-visual-integrity.test.ts` -> `23/23 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`78 arquivos / 257 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- Percentual do bloco: `100%` na comunicação local do portão; contrato server-side de completude, MFA, decisão humana e E2E autenticado permanecem pendentes.

## FE-04-06 — limite de completude na lista de casos

- Estado: `LOCAL_VERIFIED`; a lista de casos agora informa que não determina a completude dos autos e não transforma a ausência de contadores em conclusão positiva.
- O aviso comunica que os contadores separados de arquivos e páginas dependem do contrato autorizado do servidor. Nenhum badge, contagem ou estado de autos completos foi inventado no cliente.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-04-process-list-completeness.test.ts` + `tests/process-list.test.ts` -> `25/25 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`79 arquivos / 258 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- Percentual do bloco: `100%` na honestidade do estado local; contrato server-side de completude e E2E autenticado permanecem pendentes.

## FE-12-04 — separação entre administração e completude dos autos

- Estado: `LOCAL_VERIFIED`; o painel administrativo agora declara que não recebe arquivos ou páginas dos autos e que limites de usuários, cotas e provedores não significam autos completos.
- A distinção evita que um estado administrativo seja interpretado como evidência de completude processual; nenhuma contagem ou estado de autos foi criado no cliente.
- EVIDENCE: `tests/pilot-screen-state-matrix.test.ts` + `tests/fe16-13-admin-evidence-visual-integrity.test.ts` -> `23/23 PASS`; Prettier, typecheck, ESLint focalizado, `npm --workspace apps/web test -- --run` (`79 arquivos / 259 testes`), `npm --workspace apps/web run build` e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler.
- Percentual do bloco: `100%` na comunicação local; contratos administrativos, completude server-side e E2E autenticado permanecem pendentes.

## FE-20-01 — homologação pública responsiva entre navegadores

- Estado: `LOCAL_VERIFIED` para a superfície pública nos projetos Playwright Chromium desktop, Firefox desktop, Chromium mobile e WebKit desktop.
- O E2E público confirmou proposta de valor, CTAs, páginas legais, metadados sociais, skip link, bloqueio anônimo das nove rotas do piloto, axe sem violações e ausência de erro de runtime/overflow horizontal. O screenshot real mobile foi inspecionado: logo oficial sem distorção, menu compacto, CTAs legíveis, imagem editorial e avisos de demonstração/implantação preservados.
- O WebKit expôs uma espera implícita de 5 s insuficiente para a validação assíncrona de sessão na matriz de rotas; o teste passou a declarar `timeout: 10_000` no mesmo critério já usado na rota individual. O requisito não foi relaxado: cada rota ainda precisa exibir `Sessão necessária` e `/auth/login` antes de qualquer conteúdo protegido.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=firefox tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=mobile-chromium tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=webkit tests/e2e/public-site.spec.ts` -> `9/9 PASS`; screenshot mobile em `apps/web/test-results/public-site-site-público-a-c60df-a-de-valor-e-CTAs-coerentes-mobile-chromium/landing.png` inspecionado; o primeiro WebKit executado antes do ajuste falhou somente por timeout, e o reteste focalizado e a suíte completa passaram.
- Percentual do bloco: `100%` para homologação pública local nos três projetos executados; telas autenticadas, Supabase real, tenant A/B, mobile nativo, desktop nativo e Lighthouse permanecem `NOT_VERIFIED`.

## FE-20-02 — gates locais dos clientes mobile e desktop

- Estado: `LOCAL_VERIFIED` para os gates estruturais, de tipos e de segurança do cliente Expo e do shell desktop.
- O mobile passou typecheck e os 12 testes estruturais, cobrindo sessão segura, estados offline/indisponível, MFA, bloqueio de decisão local, citação sob demanda, acessibilidade textual e identidade oficial. O desktop passou typecheck, build Vite e smoke test do shell: CSP restritiva, nenhum plugin nativo proibido, capabilities sem permissões, bundle local e ícone oficial.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `12/12 PASS`; `npm --workspace apps/desktop run typecheck` -> PASS; `npm --workspace apps/desktop run build` -> PASS (`3029 módulos transformados`, com avisos conhecidos de chunk circular/importação); `npm --workspace apps/desktop test` -> PASS (`20 arquivos em dist`, `1 capability sem permissões`).
- Percentual do bloco: `100%` para verificação local estrutural dos clientes; emulador Android/iOS, WebView Tauri nativo, empacotamento/assinatura, VoiceOver/TalkBack e E2E nativo permanecem `NOT_VERIFIED`.

## FE-20-03 — correção do loop de cache na sessão autenticada

- Estado: `LOCAL_VERIFIED`; a troca de empresa deixou de apagar o cache de identidade que determinava a própria empresa.
- Causa raiz reproduzida: `useAuth` chamava `queryClient.clear()` quando `profile.company_id` mudava. Isso removia o perfil, fazia a empresa voltar a `null`, disparava nova limpeza e mantinha a lista de processos em `Carregando processos...`, mesmo com respostas HTTP 200 e dados autorizados.
- Correção: a troca de empresa agora remove somente queries de negócio; `session`, `profile`, `permissions` e `feature-flags` são preservadas. A primeira hidratação de uma empresa autenticada também não invalida queries recém-montadas. O teste estrutural impede o retorno de `queryClient.clear()` neste hook.
- EVIDENCE: E2E autenticado local com FastAPI + PostgreSQL sintéticos -> `8/8 PASS` (MCP tenant A, bloqueio tenant B, lista tenant A e Portal em 1280x720, 768x1024 e 390x844); `fe20-03-company-cache-integrity.test.ts` -> `1/1 PASS`; suíte Web -> `80 arquivos / 260 testes PASS`; typecheck, ESLint focalizado, build e `git diff --check` -> PASS. O primeiro E2E antes da correção reproduziu a regressão: respostas 200 repetidas e tela em carregamento; após a correção a lista exibiu `Caso E2E A`, excluiu o caso do tenant B e o screenshot `apps/web/test-results/pilot-processes-authenticated.png` foi inspecionado sem overlays sobrepostos.
- Limitação: a evidência usa seed sintético local autorizado, não dados ou Supabase de produção. Homologação OIDC/MFA real, tenant A/B remoto e revisão independente permanecem pendentes.
- Percentual do bloco: `100%` para a regressão autenticada coberta pelo harness local; autenticação real, ambiente publicado e demais telas autenticadas fora dos cenários cobertos continuam `NOT_VERIFIED`.

## FE-20-04 — ficha de processo autenticada e estados honestos

- Estado: `LOCAL_VERIFIED`; a ficha de processo foi validada com identidade autenticada e caso autorizado do tenant A, incluindo navegação explícita para um painel secundário.
- O E2E confirma o título e o identificador do caso autorizado, o painel `Sofia IA no caso` sem alegar execução inexistente, o estado de autos indisponível sem contrato homologado, o estado de Partes e o estado de Tarefas após seleção da aba correspondente. Nenhum dado fictício foi tratado como carregado.
- A primeira expectativa falhou porque `Tarefas` é um painel sob demanda e não fica no DOM visível enquanto `Movimentações` está selecionada; o teste foi corrigido para clicar na aba real antes de verificar o estado. Os oito cenários anteriores continuaram passando.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts apps/web/tests/e2e/portal-pagination-authenticated.spec.ts` -> `9/9 PASS` contra FastAPI + PostgreSQL sintéticos locais autorizados; `git diff --check` e lint focalizado -> PASS.
- Limitação: a evidência não substitui Supabase/OIDC/MFA reais, tenant A/B remoto, contratos de autos/provas/debate ou homologação visual independente de todas as telas internas.
- Percentual do bloco: `100%` para a ficha coberta pelo cenário local; demais telas autenticadas, integração real e homologação independente permanecem `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-05 — matriz autenticada das superfícies do piloto

- Estado: `LOCAL_VERIFIED`; a matriz E2E autenticada agora percorre as superfícies internas do piloto sem transformar indisponibilidade de backend em conteúdo operacional.
- O cenário cobre Central Documental, Sala de Debate, Minutas Jurídicas, Fila de Aprovação, Auditoria e Configurações, além dos cenários existentes de MCP, casos, ficha e Portal. A Sala de Debate é validada com permissão `process.view`; Minutas/Fila com `draft.view`; nenhuma resposta de negócio foi fabricada.
- Os testes confirmam títulos, mensagens de indisponibilidade, portões de completude, controles desabilitados e ausência de execução simulada. A matriz também preserva as provas tenant A/B e os três viewports do Portal.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts apps/web/tests/e2e/portal-pagination-authenticated.spec.ts` -> `13/13 PASS` contra FastAPI + PostgreSQL sintéticos locais autorizados; typecheck e ESLint do teste -> PASS.
- Limitação: isto não homologa OIDC/MFA/Supabase reais, contratos de documentos/debate/minutas/auditoria em ambiente remoto, leitor de tela, WebKit autenticado ou mobile nativo. Esses itens permanecem `NOT_VERIFIED`/`BLOCKED_BY_BACKEND` conforme a matriz. Firefox autenticado foi executado separadamente no FE-20-08.
- Percentual do bloco: `100%` para as superfícies cobertas pelo E2E local; homologação real, plataformas nativas e revisão visual independente permanecem `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-06 — hardening da jornada móvel de decisão

- Estado: `LOCAL_VERIFIED` para a limpeza de contexto após decisão confirmada, bloqueio explícito de ações offline e estados de acessibilidade do cliente móvel.
- Depois de uma resposta válida em `HumanDecisionResponseSchema`, o app limpa seleção, caso, resumo, trilha, MFA e janela local antes de recarregar a fila. O resultado anunciado é o retorno confirmado pelo servidor; nenhuma decisão de negócio é simulada no dispositivo. Aprovar, devolver, validar MFA e abrir citação ficam indisponíveis offline, com retry exibido apenas quando há rede.
- EVIDENCE: `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile test` -> `14/14 PASS`; `npm --workspace apps/mobile run test:e2e` -> `14/14 PASS`; `git diff --check -- apps/mobile` -> PASS.
- Limitação: build nativo Expo, emuladores Android/iOS, VoiceOver/TalkBack, Maestro/Detox e API/MFA reais permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a fatia local verificada; o indicador global permanece `44%` provisório.

## FE-20-07 — hardening de segurança do shell desktop

- Estado: `LOCAL_VERIFIED` para a capability e os gates locais do shell Tauri/Vite.
- A capability principal restringe a janela a `main`, mantém recursos locais, não concede permissões e não configura endpoint remoto. O smoke test e o validador PowerShell verificam CSP estrita, ausência de wildcard, `unsafe-eval`, `wasm-eval`, `unsafe-inline` indevido, plugins nativos proibidos, `window.open` e IPC não autorizado no bundle.
- EVIDENCE: `npm --workspace apps/desktop run typecheck` -> PASS; `npm --workspace apps/desktop run build` -> PASS (`3029 módulos`, com avisos conhecidos); `npm --workspace apps/desktop test` -> PASS (`20 arquivos em dist`, `1 capability sem permissões`); `powershell -ExecutionPolicy Bypass -File apps/desktop/tests/validate-scaffold.ps1` -> PASS; `cargo metadata --manifest-path apps/desktop/src-tauri/Cargo.toml --offline --no-deps --format-version 1` -> PASS; `cargo fmt --manifest-path apps/desktop/src-tauri/Cargo.toml -- --check` -> PASS; `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml --offline` -> PASS; `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml --offline` -> PASS (`0 testes Rust`).
- Limitação: CLI Tauri, WebView nativo, empacotamento/assinatura, autenticação real, smoke em Windows e atualização não foram verificados.
- Percentual do bloco: `100%` para a fatia local verificada; o indicador global permanece `44%` provisório.

## FE-20-08 — cobertura Firefox pública e autenticada

- Estado: `LOCAL_VERIFIED` para a execução Firefox das superfícies pública e autenticada cobertas pelo Playwright.
- O projeto Firefox foi adicionado à configuração e ao workflow de frontend. A superfície pública passou em `9/9`; a matriz autenticada passou em `13/13`, incluindo MCP, tenant A/B, ficha, Portal e superfícies do piloto, usando o harness sintético local autorizado. Os overlays de primeira execução são tratados por espera limitada e interação real, sem force click ou relaxamento de critérios.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=firefox tests/e2e/public-site.spec.ts` -> `9/9 PASS`; `npm --workspace apps/web run test:e2e -- --project=firefox apps/web/tests/e2e/authenticated-mcp.spec.ts apps/web/tests/e2e/portal-pagination-authenticated.spec.ts` -> `13/13 PASS`; typecheck, ESLint focalizado, testes estruturais e `git diff --check` -> PASS.
- Limitação: o conector GitHub não retornou workflow/status remoto para os commits recentes (`workflow_runs=[]`, `statuses=[]`); OIDC/MFA/Supabase reais, WebKit autenticado, leitor de tela, Lighthouse e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a cobertura Firefox local verificada; o indicador global permanece `44%` provisório.

## FE-20-09 — matriz visual autenticada e fail-closed de auditoria

- Estado: `LOCAL_VERIFIED`; as nove telas autenticadas do piloto foram executadas em desktop, tablet e mobile com verificação de conteúdo, overflow, runtime e acessibilidade automatizada.
- A matriz cobre Lista de processos, Ficha de processo, Central Documental, Sala de Debate, Minutas Jurídicas, Fila de Aprovação, Auditoria, Configurações e Central MCP. Cada viewport exige título e estado esperado, captura screenshot full-page, rejeita overflow horizontal, erros de console/rede/HTTP e violações axe.
- A inspeção encontrou e corrigiu hierarquia de headings, cabeçalhos de ação sem nome, link de retorno somente com ícone, região de tabela rolável sem foco, contraste do badge de prioridade e chamadas de auditoria que retornavam 404 apesar de a interface declarar indisponibilidade. A Auditoria agora falha fechada enquanto o contrato FastAPI tenant-scoped não estiver homologado, sem iniciar consultas ou exportações fictícias.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"` -> `3/3 PASS`, cobrindo 9 telas por viewport (27 combinações), axe sem violações, sem overflow e sem erros de runtime; screenshots desktop/mobile inspecionados; `npm --workspace apps/web test -- --run` -> `80 arquivos / 260 testes PASS`; typecheck, ESLint focalizado, testes FE-16-12/pilot `22/22 PASS`, build de produção e `git diff --check` -> PASS. O build mantém apenas avisos conhecidos do bundler sobre diretivas `use client` de dependências.
- Limitação: a matriz usa harness FastAPI + PostgreSQL sintético local autorizado. OIDC/MFA/Supabase remotos, WebKit autenticado, leitor de tela, mobile nativo, Tauri nativo, Lighthouse, revisão visual independente e workflow/status remoto permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` para a fatia visual/assistiva autenticada local; o indicador global permanece `44%` provisório.

## FE-20-10 — WebKit autenticado na matriz visual do piloto

- Estado: `LOCAL_VERIFIED`; a mesma matriz das nove telas autenticadas foi executada em WebKit desktop, tablet e mobile, além da cobertura Chromium já registrada.
- O harness passou a responder de forma determinística o lookup auxiliar de clientes com lista vazia, mantendo a leitura de casos e ficha no FastAPI/PostgreSQL sintético real. A execução foi corrigida para declarar explicitamente a base da API, a allowlist CORS local e as variáveis de autenticação do harness; nenhuma condição foi relaxada no teste.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=webkit apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"` com `E2E_AUTHENTICATED=1`, `VITE_API_BASE_URL=http://127.0.0.1:8010` e `DZ23_CORS_ALLOWED_ORIGINS=http://127.0.0.1:3000` -> `3/3 PASS` em `3,4 min`; nove telas por viewport, axe sem violações, sem overflow, sem erros de runtime e screenshots gerados. Typecheck e ESLint do spec -> PASS; cleanup do seed sintético -> exit code `0`; `git diff --check` -> PASS.
- Limitação: a execução continua sendo harness local sintético autorizado; não comprova WebKit autenticado contra OIDC/MFA/Supabase remotos, leitor de tela, dispositivo nativo, Lighthouse, revisão visual independente ou CI remoto.
- Percentual do bloco: `100%` para a matriz WebKit local; o indicador global permanece `44%` provisório.

## FE-20-11 — WebKit autenticado incorporado ao gate CI

- Estado: `CI_VERIFIED`; o job `authenticated-mcp-e2e` do workflow frontend instala WebKit e executa os cenários autenticados em Chromium, Firefox e WebKit.
- EVIDENCE: `.github/workflows/frontend.yml` contém `playwright install --with-deps chromium firefox webkit` e executa `--project=chromium --project=firefox --project=webkit`; Frontend gates [50608429062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429062) concluíram `success` no commit `ad5d4da`, incluindo Web, Mobile, Desktop e E2E autenticado MCP.
- Limitação: OIDC/MFA/Supabase remotos, leitor de tela, mobile/Tauri nativos, Lighthouse autenticado e revisão visual independente continuam não verificados.
- Percentual do bloco: `100%` no gate CI verificado; homologação externa permanece pendente.

## FE-20-12 — fronteira fail-closed da Central de Comunicação

- Estado: `LOCAL_VERIFIED` para a fronteira frontend da rota `/ia`.
- A rota `/ia` deixou de montar `useChatRooms`, `ChatWindow`, consultas legadas de IA ou chamada de Edge Function. Sofia Enterprise, Sofia Chat e Central de Chat agora exibem o mesmo estado editorial de indisponibilidade até existir contrato FastAPI tenant-scoped, pseudonimização, controle de custo, fontes verificáveis e auditoria autorizada pelo servidor.
- O texto deixa explícito que nenhuma conversa, mensagem, memória, custo, recomendação ou chamada de modelo foi iniciada. A mudança remove o envio client-side de identificador de empresa e evita apresentar uma integração operacional não homologada.
- EVIDENCE: `npm --workspace apps/web test -- --run tests/fe14-sofia-chat-integrity.test.ts tests/fe20-12-communication-boundary.test.ts` -> `2 arquivos / 2 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado -> PASS; `npm --workspace apps/web run build` -> PASS, com avisos conhecidos do bundler sobre diretivas `use client`; `git diff --check` -> PASS.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"` com seed sintético autorizado -> `3/3 PASS` em desktop, tablet e mobile; a matriz percorreu 10 rotas, incluindo `/ia`, sem overflow, erros de runtime ou violações axe; cleanup do seed -> exit code `0`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; não comprova Sofia operacional, OIDC/MFA/Supabase remotos, contratos de IA reais, leitor de tela, mobile/Tauri nativos, CI remoto ou revisão visual independente.
- Percentual do bloco: `100%` na fronteira fail-closed e na inspeção visual local da rota; operação real da Sofia/Chat permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-13 — fronteira fail-closed da pesquisa jurídica

- Estado: `LOCAL_VERIFIED` para a rota `/jurisprudencia`.
- A página deixou de montar hooks e serviços legados que consultavam tabelas Supabase, gravavam histórico/favoritos no navegador, chamavam `sofia-rag-engine` e usavam fallback textual sem validação temporal. Os quatro módulos sem outros consumidores foram removidos após busca no repositório.
- A superfície agora comunica indisponibilidade de forma editorial, sem exibir resultados, relevância, fontes, datas ou análises como dados reais. A habilitação fica condicionada ao contrato FastAPI tenant-scoped, conector de fontes com vigência temporal e validador determinístico de citações.
- EVIDENCE: `npm --workspace apps/web test -- --run tests/fe16-16-research-communication-visual-integrity.test.ts tests/fe20-13-jurisprudence-boundary.test.ts tests/frontend-acceptance-csv.test.ts` -> `3 arquivos / 4 testes PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado, Prettier e `git diff --check` -> PASS; `npm --workspace apps/web run build` -> PASS com avisos conhecidos do bundler sobre diretivas `use client`.
- EVIDENCE: matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 11 rotas incluindo `/jurisprudencia`, sem overflow, erros de runtime ou violações axe; cleanup do seed -> exit code `0`. Suíte web completa -> `82 arquivos / 262 testes PASS`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; não comprova conector jurídico real, vigência temporal, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto ou revisão visual independente.
- Percentual do bloco: `100%` na fronteira fail-closed e na inspeção visual local da rota; pesquisa jurídica operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-14 — fronteira fail-closed do Marketplace

- Estado: `LOCAL_VERIFIED` para a rota `/marketplace`.
- A página deixou de montar o catálogo legado, consultas Supabase, favoritos, instalação, publicação e contadores client-side. Os serviços/hooks sem consumidores foram removidos após busca no repositório.
- A superfície agora apresenta a biblioteca de modelos como indisponível até existir contrato FastAPI tenant-scoped com autorização de instalação, idempotência, auditoria e contratos de template validados.
- EVIDENCE: testes focados `3/3 PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado e Prettier -> PASS; `npm --workspace apps/web run build` -> PASS com avisos conhecidos do bundler sobre diretivas `use client`.
- EVIDENCE: suíte web completa -> `83 arquivos / 263 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 12 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; catálogo, instalação e publicação reais, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; operação real do Marketplace permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-15 — fronteira fail-closed da Biblioteca Jurídica

- Estado: `LOCAL_VERIFIED` para a rota `/biblioteca-juridica`.
- A página deixou de consultar documentos, Storage, fragments, tags e status de indexação via Supabase, além de remover upload e invocação de Edge Function no cliente. Hooks, serviço, tipos e diálogo legados sem consumidores foram removidos após busca no repositório.
- A superfície agora comunica indisponibilidade sem inventar acervo, categorias, horários, chunks ou embeddings. A habilitação fica condicionada ao contrato FastAPI tenant-scoped para Storage privado, upload validado, extração, indexação, retenção e auditoria.
- EVIDENCE: teste estrutural `1/1 PASS`; `npm --workspace apps/web run typecheck` -> PASS; ESLint focalizado e Prettier -> PASS; `npm --workspace apps/web run build` -> PASS com avisos conhecidos do bundler sobre diretivas `use client`.
- EVIDENCE: suíte web completa -> `84 arquivos / 264 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 13 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: a evidência usa FastAPI/PostgreSQL sintéticos locais autorizados; biblioteca, upload e indexação reais, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; operação real da Biblioteca permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-16 — limpeza fail-closed da Agenda Jurídica

- Estado: `LOCAL_VERIFIED` para a rota `/agenda`.
- A página já protegida por `agenda.view` permanece editorial e fail-closed; componentes, hook, tipos e serviço Supabase legados sem consumidores foram removidos. A matriz visual passou a cobrir a Agenda.
- Nenhum evento, cliente, processo, localização, prazo ou estatística é inventado ou carregado pelo navegador. A habilitação continua condicionada a contrato FastAPI/MCP tenant-scoped com paginação, janela temporal, autorização server-side e auditoria.
- EVIDENCE: testes focados `4/4 PASS`; typecheck, ESLint focalizado e Prettier -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `85 arquivos / 265 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 14 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: Agenda operacional real, contrato FastAPI/MCP, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; Agenda operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-17 — limpeza fail-closed de Workflow

- Estado: `LOCAL_VERIFIED` para a rota `/workflow`.
- A página protegida por `workflow.view` permanece editorial e fail-closed; serviço Supabase, hooks de fluxo/checklist/automação, diálogos e tipos sem consumidores foram removidos. A matriz visual passou a cobrir o Workflow.
- Nenhum fluxo, estágio, responsável, checklist, contador ou automação é inventado ou carregado pelo navegador. A habilitação continua condicionada ao modelo canônico FastAPI/MCP tenant-scoped, autorização por operação, isolamento, idempotência e auditoria.
- EVIDENCE: testes focados `4/4 PASS`; typecheck e ESLint focalizado -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `86 arquivos / 266 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 15 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: Workflow operacional real, contrato FastAPI/MCP, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; Workflow operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-18 — fronteira fail-closed do CRM

- Estado: `LOCAL_VERIFIED` para as rotas `/crm` e `/crm/:clientId`.
- Lista e detalhe deixaram de consultar clientes, entidades legais, timeline, exportação, criação, edição ou exclusão via Supabase. O serviço, diálogo e tipos operacionais sem consumidores foram removidos; o hook compartilhado com Documentos e Processos permanece explicitamente desabilitado (`enabled: false`) e sem rede.
- As duas superfícies agora exigem `crm.view`, comunicam indisponibilidade e não usam o identificador da rota para inferir dados. A habilitação fica condicionada ao contrato FastAPI tenant-scoped, minimização, autorização server-side e auditoria.
- EVIDENCE: teste estrutural `1/1 PASS`; typecheck, ESLint focalizado e Prettier -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `87 arquivos / 267 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 17 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: CRM operacional real, contrato FastAPI tenant-scoped, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; CRM operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-19 — limpeza fail-closed de BI

- Estado: `LOCAL_VERIFIED` para a rota `/bi`.
- O dashboard já ocultava indicadores sem contrato; foram removidos hook com cinco RPCs Supabase e componentes de gráficos sem consumidores. A superfície continua comunicando que nenhuma ausência é convertida em zero.
- Nenhum indicador, gráfico, exportação ou valor financeiro é inventado. A habilitação fica condicionada ao contrato FastAPI tenant-scoped autorizado para dados, agregações, filtros temporais e auditoria.
- EVIDENCE: testes focados `2/2 PASS`; typecheck, ESLint focalizado e Prettier -> PASS; build de produção -> PASS com avisos conhecidos do bundler sobre diretivas `use client`; CSV de aceite e `git diff --check` -> PASS.
- EVIDENCE: suíte web completa -> `88 arquivos / 268 testes PASS`; matriz visual autenticada Chromium -> `3/3 PASS` em desktop, tablet e mobile, percorrendo 18 rotas sem overflow, erros de runtime ou violações axe; cleanup do seed -> executado pelo `finally`.
- Limitação: BI operacional real, contrato FastAPI tenant-scoped, OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira fail-closed e inspeção visual local; BI operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-20 — fronteira fail-closed de Contratos

- Estado: `LOCAL_VERIFIED` para a fronteira estrutural das rotas `/contratos`, `/contratos/novo` e `/contratos/:contractId`.
- As três páginas já protegidas por `PermissionGate` permanecem sem consultas ou mutações client-side; hooks, serviço e tipos Supabase legados sem consumidores foram removidos após busca no repositório.
- Nenhum contrato, cliente, processo, template, histórico, arquivo ou assinatura é inventado. A habilitação continua condicionada a contrato FastAPI tenant-scoped, Storage privado, autorização server-side, versionamento, idempotência e auditoria.
- EVIDENCE: testes focados `4/4 PASS`; typecheck e ESLint focalizado -> PASS; `git diff --check` -> PASS.
- EVIDENCE: a regressão E2E autenticada foi iniciada com variáveis HMAC válidas, mas falhou antes da inspeção das rotas porque o ambiente sintético não disponibilizou o PostgreSQL/serviço necessário; não foi convertida em PASS.
- Limitação: E2E visual desta fatia, build após a edição, CI remoto, contrato operacional real, OIDC/MFA/Supabase remoto, leitor de tela, clientes nativos e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira estrutural local; homologação visual e operação real permanecem `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-21 — limpeza fail-closed do Projuris legado

- Estado: `LOCAL_VERIFIED` na superfície de integração já indisponível.
- Os serviços `projuris-api.ts` e `projuris-sync.ts` foram removidos após comprovação de ausência de consumidores; a página continua sem credenciais, sincronização, histórico ou mutações.
- EVIDENCE: teste estrutural `3/3 PASS`; ESLint focalizado e `git diff --check` -> PASS.
- Limitação: contrato Projuris FastAPI real, E2E visual desta alteração, typecheck/build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-34 — refinamento editorial da landing e acessibilidade de navegação

- Estado: `CI_VERIFIED` para a fatia pública da landing no commit `9c89643f`.
- A landing removeu rótulos decorativos e números de template, reduziu bordas laterais, reforçou a composição editorial dos blocos e ajustou a prévia do caso para telas menores.
- O menu móvel ganhou `aria-expanded`, `aria-controls`, fechamento por Escape e foco visível; navegação desktop/móvel e links da página receberam foco visível explícito.
- EVIDENCE local: suíte Web `97 arquivos / 285 testes PASS`; typecheck, lint, Prettier, build, `git diff --check`; E2E público Chromium `10/10 PASS`, Axe, teclado e ausência de overflow; screenshots desktop 1440x900 e mobile 390x844; `impeccable detect` -> `[]`.
- EVIDENCE remota: Frontend gates [50642176175](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50642176175) e Backend gates [50642176132](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50642176132) -> `success`, cobrindo Web, Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.
- REVISÃO: dois agentes independentes read-only não encontraram P0/P1; o consenso externo falhou por configuração Git e respostas inválidas, não sendo usado como aprovação.
- Limitação: leitor de tela, OIDC/MFA real, toolchains nativos completos e revisão independente externa continuam `NOT_VERIFIED`; não emitir `FRONTEND_10_DE_10`.
- Percentual do bloco: `100%` na fatia editorial pública e gates aplicáveis; indicador global `PARTIAL`.

## FE-20-35 — lista de processos responsiva e estado vazio recuperável

- Estado: `CI_VERIFIED` no commit `893b9bb4`.
- A lista de processos agora mantém a tabela legível em telas estreitas com rolagem horizontal acessível, largura mínima deliberada e foco de teclado no contêiner. O estado vazio distingue ausência de processos autorizados de ausência de resultados por filtro e oferece `Limpar filtros` quando aplicável.
- EVIDENCE local: teste focado `2/2 PASS`; suíte Web `98 arquivos / 287 testes PASS`; typecheck, lint, build, `git diff --check` e `impeccable detect` -> `[]`.
- EVIDENCE CI: a primeira execução [50645967098](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50645967098) encontrou uma expectativa E2E desatualizada e foi tratada como `FAIL`; o teste foi alinhado ao estado sem filtros em `893b9bb4`. O reteste Frontend gates [50647731491](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50647731491) e Backend gates [50647731405](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50647731405) concluiu `success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.
- Limitação: leitor de tela nativo, OIDC/MFA real, build nativo completo e homologação visual independente continuam `NOT_VERIFIED`.
- Percentual do bloco: `100%` na melhoria responsiva e de estados da lista; indicador global permanece `PARTIAL`.

## Verificação CI — SHA `e7714d0`

- O teste autenticado foi confirmado novamente sem diagnóstico temporário ou alteração especulativa de semântica nas páginas.
- EVIDENCE: Frontend gates [50634129567](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50634129567) e Backend gates [50634129526](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50634129526) concluíram `success`.
- EVIDENCE: Web, Mobile, Desktop, E2E público/Axe/teclado, Lighthouse e E2E autenticado MCP tenant A/B passaram; a matriz autenticada executou Chromium, Firefox e WebKit.
- Resultado: a falha isolada anterior de `page-has-heading-one` no Firefox não reproduziu no run limpo. A missão global continua `PARTIAL`.

## FE-20-26 — remoção de hooks Supabase órfãos e Command Center fail-closed

- Estado: `LOCAL_VERIFIED` na superfície do Command Center, Sofia, dashboard e chat.
- Foram removidos hooks/serviços sem consumidores (`use-sofia`, `use-dashboard`, `dashboard-service`, `use-chat`, `health-audit`). O Command Center deixou de depender de dashboard Supabase e mantém KPIs não informados até contrato tenant-scoped autorizado.
- EVIDENCE: testes focados `9/9 PASS`; suíte web completa `94 arquivos / 281 testes PASS`; typecheck, build de produção, ESLint focalizado e `git diff --check` -> PASS. Build manteve apenas avisos conhecidos do bundler sobre `use client`.
- Limitação: indicadores operacionais reais, gateway Sofia, contrato FastAPI/MCP, E2E visual, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural e fronteira fail-closed local; operação permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-27 — remoção de serviços Supabase órfãos remanescentes

- Estado: `LOCAL_VERIFIED` na limpeza estrutural de serviços sem consumidores.
- `sofia-context.ts` e `admin-service.ts` foram removidos após busca direcionada não encontrar consumidores no código ou nos testes. Serviços ativos de autenticação, API, Google Workspace e consulta externa foram preservados.
- EVIDENCE: teste focado `1/1 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: contrato FastAPI/MCP, operação Sofia/admin real, E2E visual, build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-28 — remoção de abstração de repositório Supabase órfã

- Estado: `LOCAL_VERIFIED` na limpeza estrutural de uma abstração sem implementações.
- `repositories/supabase-repository.ts` foi removido após busca comprovar ausência de subclasses e imports; a referência restante era apenas documentação estrutural genérica.
- EVIDENCE: teste focado `1/1 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: repositórios operacionais, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-29 — lint do workspace web delimitado ao frontend

- Estado: `LOCAL_VERIFIED` para o gate de lint do frontend web.
- O script `apps/web lint` deixou de varrer `supabase/functions`, que pertence ao backend e possui gate próprio; agora cobre explicitamente `src` e `tests`, sem desabilitar regras ou excluir código frontend.
- EVIDENCE: `npm --workspace apps/web run lint` -> PASS, exit code 0, sem erros ou avisos; `git diff --check` -> PASS.
- EVIDENCE: Frontend gates [50598452757](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50598452757) e Backend gates [50598452800](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50598452800) -> `success` no SHA `3debdc2`; Web typecheck, testes, lint, build, E2E público, axe, teclado e Lighthouse; E2E autenticado MCP com PostgreSQL sintético tenant A/B; Mobile e Desktop passaram.
- Limitação: lint dedicado de Mobile/Expo e Desktop/Tauri permanece `NOT_VERIFIED`; os gates de typecheck/testes/build/smoke desses apps passaram.
- Percentual do bloco: `100%` no escopo do lint web; o indicador global permanece `44%` provisório.

## FE-20-30 — lint dedicado dos aplicativos Mobile e Desktop

- Estado: `LOCAL_VERIFIED` para o lint agregado dos três frontends.
- Mobile e Desktop passaram a ter scripts `lint` próprios, usando uma configuração nativa compartilhada sem impor formatação Prettier ao legado. O lint raiz executa Web, Mobile e Desktop em sequência.
- EVIDENCE: `npm run lint` -> PASS, exit code 0, Web + Mobile + Desktop; `npm run typecheck` -> PASS nos três apps; `git diff --check` -> PASS.
- Limitação: build nativo Expo/iOS/Android e compilação Rust Tauri continuam dependentes dos toolchains externos; não são fingidos pelo lint.
- O workflow `Frontend gates` passou a executar o mesmo `npm run lint` agregado, cobrindo Web, Mobile e Desktop em ambiente limpo.
- EVIDENCE: Frontend gates [50600581590](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50600581590) e Backend gates [50600581598](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50600581598) -> `success` no SHA `568446b`; o passo `Frontend lint — Web, Mobile e Desktop` passou em ambiente limpo, junto com Web build/E2E/Lighthouse, Mobile, Desktop e E2E autenticado MCP tenant A/B.
- Percentual do bloco: `100%` no lint e typecheck local dos três apps; o indicador global permanece `44%` provisório.

## FE-20-31 — cobertura pública multiespecialidade

- Estado: `LOCAL_VERIFIED` para a apresentação pública do catálogo jurídico.
- A landing ganhou a seção “Áreas jurídicas” e a rota pública `/areas-juridicas`, com catálogo canônico que identifica `Cível, consumo e JEC` como piloto e mantém as demais especialidades como planejadas. O texto não declara integração ou disponibilidade operacional não homologada.
- EVIDENCE: `legal-areas-catalog.test.ts` -> `2/2 PASS`; typecheck Web -> `PASS`; ESLint focal dos arquivos da fatia -> `PASS`; `git diff --check` -> `PASS`.
- Commit: `9574054 feat(frontend): apresentar cobertura multiespecialidade`.
- Auto-revisão corrigiu o teste da matriz de aceite para aceitar o estado `CI_VERIFIED`, após a primeira CI do bloco falhar antes do lint/build por essa divergência documental.
- EVIDENCE: suíte Web `97 arquivos / 285 testes PASS`; Mobile `14 testes PASS`; Desktop build/smoke, typecheck, lint focal e `git diff --check` -> `PASS` após a correção.
- Limitação: E2E visual/SEO da nova rota e CI do novo commit de correção ainda aguardam execução; áreas planejadas continuam sem fluxos operacionais.
- Percentual do bloco: `100%` na implementação estrutural e catálogo editorial; homologação visual remota permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

### Verificação adicional da rota pública

- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium tests/e2e/public-site.spec.ts` -> `10/10 PASS`, incluindo título, meta description, canonical, heading, piloto/planejada e Axe em `/areas-juridicas`.
- A rota recebeu canonical `https://www.dz23juridico.com.br/areas-juridicas`; não foram habilitados fluxos operacionais para áreas planejadas.
- EVIDENCE: Frontend gates [50608429062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429062) concluíram `success`; o job Web passou typecheck, testes, lint, build, E2E público, axe, teclado e Lighthouse. Backend gates [50608429165](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50608429165) também concluíram `success`.
- Estado atualizado para `CI_VERIFIED` no aceite; homologação visual independente da nova rota permanece pendente.

## FE-20-22 — limpeza fail-closed dos agentes de IA legados

- Estado: `LOCAL_VERIFIED` na fronteira de Process Agent e Contract Agent.
- Foram removidos hooks e serviços Supabase sem consumidores externos: Process Agent, Contract Agent e entrevista contratual. As superfícies `ProcessAgentWidget`, `SofiaInterview` e `ContractAgentTab` permanecem editoriais e fail-closed.
- EVIDENCE: testes focados `5/5 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: execução real de IA, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto, revisão independente, prompt-injection e custos permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural e fronteira fail-closed local; IA operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-23 — limpeza fail-closed da Central de Comunicação

- Estado: `LOCAL_VERIFIED` para a rota `/ia`.
- `ChatWindow`, `useAI` e `aiService` foram removidos após busca comprovar ausência de consumidores; a Central de Comunicação permanece editorial, sem chat, memória, custo ou chamada de modelo simulados.
- EVIDENCE: testes focados `5/5 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: gateway de IA real, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto, revisão independente e validação de prompt injection permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na fronteira estrutural local; comunicação operacional permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-24 — limpeza fail-closed do vault documental legado

- Estado: `LOCAL_VERIFIED` na fronteira estrutural da Central Documental.
- `vault-service.ts` foi removido após comprovação de ausência de consumidores e de acesso Supabase legado. `document-service`, hooks fail-closed, Data Room e `multipart-upload` foram preservados por terem consumidores/testes e contratos de preparação ativos.
- EVIDENCE: testes focados `10/10 PASS`; suíte web completa `92 arquivos / 277 testes PASS`; typecheck, build de produção, ESLint focalizado e `git diff --check` -> PASS. Build manteve apenas avisos conhecidos do bundler sobre `use client`.
- Limitação: API/Storage documental real, E2E visual, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação documental permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-25 — limpeza fail-closed do Core e telemetria legados

- Estado: `LOCAL_VERIFIED` na fronteira de assinatura, vault e telemetria client-side.
- `coreService`, `useCore` e as duas variantes de telemetria Supabase foram removidos após busca comprovar ausência de consumidores. A fila de assinaturas continua bloqueada e a Edge Function legada segue sem efeito operacional (`503`).
- EVIDENCE: testes focados `7/7 PASS`; typecheck, ESLint focalizado e `git diff --check` -> PASS.
- Limitação: telemetria/assinatura operacionais reais, contrato FastAPI/MCP, E2E visual, build pós-edição, CI remoto e revisão independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `100%` na limpeza estrutural local; operação real permanece `NOT_VERIFIED`. O indicador global permanece `44%` provisório.

## FE-20-39 — planos com composição editorial e honestidade comercial

- Estado: `CI_VERIFIED` na composição da rota pública `/planos`.
- O card único de contratação recebeu hierarquia mais institucional, o selo deixou de usar caixa alta ornamental, a página reduziu a tipografia superdimensionada e o bloco final passou a explicar avaliação do piloto sem prometer soluções específicas para departamentos ou tribunais.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram. O pipeline Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Limitação: homologação visual independente e validação OIDC/MFA com provedores reais permanecem `NOT_VERIFIED`; a instalação local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `100%` dos gates automatizados aplicáveis; revisão visual/assistiva independente permanece pendente.

## FE-06 — upload documental ligado ao contrato multipart existente

- Estado: `LOCAL_VERIFIED` para upload e inventário com storage local sintético.
  O backend FastAPI implementa sessão multipart por caso,
  autorização tenant-scoped e divisão de partes informada na resposta. O frontend
  agora abre o diálogo a partir da Central Documental, exige um processo, chama
  os endpoints multipart existentes e informa que categoria, cliente e descrição
  não são gravados porque não constam no contrato.
- Proteção adicionada: se o número de partes calculado pelo cliente divergir do
  total aceito pelo servidor, o frontend cancela a sessão criada e interrompe o
  envio antes de transferir bytes.
- Após recarga, o frontend recupera IDs de sessão, consulta novamente o servidor
  e exige a seleção do arquivo original. Hashes das partes já enviadas são
  comparados antes de continuar; nenhum byte nem nome de arquivo é persistido no
  navegador. Fechar explicitamente a janela cancela a sessão.
- EVIDENCE: suíte E2E autenticada MCP + Portal `69/69 PASS` em Chromium, Firefox
  e WebKit. Cada engine enviou um PDF sintético, recebeu `state=completed`, tamanho
  e SHA-256 do FastAPI, abriu o Inventário do caso e encontrou o arquivo
  recém-registrado. As 21 telas passaram em desktop, tablet e mobile com Axe e
  inspeção de overflow ativas. A matriz aguarda o fim dos estados de permissão,
  incluindo as reticências Unicode usadas pelo app, e conteúdo estável por 500 ms.
- EVIDENCE de regressão: `npm --workspace apps/web test -- --run` ->
  `117 arquivos / 328 testes PASS`; lint, typecheck e build Web -> `PASS`;
  build mantém avisos do bundler sobre imports mistos/circulares e diretivas
  `use client` de dependências; `git diff --check` -> `PASS`.
- Limitações: validação em storage local sintético, não S3/MinIO remoto; OCR,
  OIDC/Supabase reais e CI remoto ainda não foram verificados.
  Categoria, cliente e descrição continuam fora do contrato. A sessão pode ser
  pausada/retomada enquanto a janela está aberta. O progresso oficial MUST
  permanece `25/112 = 22,3%` até CI e gates aplicáveis.

## FE-20-55 — identidade oficial nos shells Mobile e Desktop

- Estado: `STATIC_VERIFIED` para a nomenclatura nativa e os textos de suporte;
  build nativo, empacotamento, CI remoto e homologação independente continuam
  pendentes.
- `apps/mobile/app.json`, README e `apps/desktop/src-tauri` agora usam
  `DZ23 Jurídico.IA` no nome do aplicativo, título Tauri, descrição e mensagem
  de erro, sem alterar sessão, CSP, permissões ou o carregamento da Web.
- EVIDENCE local: teste estrutural Mobile `1/1 PASS`, teste estrutural Desktop
  `1/1 PASS`, validação do scaffold Tauri/CSP/permissões `PASS` e `git diff --check`
  `PASS`.
- Percentual do bloco: `100%` do escopo local implementável e verificado;
  percentual oficial de MUST permanece `22,3%`; a cobertura verificada de toda a matriz permanece `21,8%` porque só sobe com
  `PASS`/`CI_VERIFIED` homologáveis.

## FE-20-56 — superfícies protegidas de administração e identidade

- Estado: `PARTIAL`; a composição editorial e parte dos testes locais estão
  verificadas. A cobertura visual do Core Engine ainda não tem teste focado.
- Core Engine, Diagnóstico e Meu Perfil receberam contexto editorial, h1 serifado
  com peso moderado, divisores e cards neutros, preservando `PermissionGate`,
  avisos fail-closed, ausência de dados fabricados e ausência de polling/logs no
  navegador.
- EVIDENCE: testes focados de diagnóstico/perfil e fronteira Core Engine `5/5`
  `PASS`; typecheck, lint, suíte agregada e build locais `PASS`. O teste de
  fronteira não valida a composição visual do Core Engine.
- Percentual do bloco: `70%` implementado/verificado estaticamente; não promove
  o percentual oficial de MUST, que permanece `22,3%`; a cobertura total verificada permanece `21,8%`.

## FE-20-57 — superfícies autenticadas de comunicação, documentos e governança

- Estado: `STATIC_VERIFIED` parcial; CI e homologação visual/assistiva continuam
  pendentes.
- WhatsApp, OCR, Minha Empresa, Minutas/Aprovações e FinOps receberam kickers
  contextuais, h1 serifado com peso moderado, divisores editoriais e redução de
  geometria decorativa, sem inventar dados ou habilitar integrações.
- EVIDENCE: teste Vitest focado `2/2 PASS`; typecheck, lint, suíte agregada e
  build locais `PASS`; E2E autenticado e revisão assistiva permanecem pendentes.
- Percentual do bloco: `75%` implementado/verificado localmente; percentual
  MUST permanece `22,3%` até CI/homologação; a cobertura total verificada permanece `21,8%`.

## FE-20-58 — ficha de processo com título editorial

- Estado: `STATIC_VERIFIED` parcial; CI, E2E autenticado e homologação visual/
  assistiva continuam pendentes.
- A ficha recebeu o kicker `Caso / detalhes` e h1 serifado com peso moderado
  para o título dinâmico do processo. Status, número, ações desabilitadas, abas,
  módulos de evidência/debate/inventário e estados fail-closed foram preservados.
- EVIDENCE: asserções estáticas atualizadas e `git diff --check` `PASS`.
- Percentual do bloco: `80%` implementado/verificado estaticamente; o global
  MUST permanece `22,3%` até evidência de CI/homologação; a cobertura total permanece `21,8%`.

## FE-20-59 — login Mobile utilizável com teclado

- Estado: `STATIC_VERIFIED` parcial; validação em dispositivo, E2E nativo,
  CI remoto e homologação assistiva continuam pendentes.
- O formulário foi envolvido em `ScrollView` dentro de `KeyboardAvoidingView`,
  com `keyboardShouldPersistTaps="handled"` e conteúdo expansível para que os
  campos, MFA e botão permaneçam alcançáveis em viewport reduzido.
- EVIDENCE: `node --test apps/mobile/tests/mobile-brand-integrity.test.mjs`
  `2/2 PASS`; typecheck e lint agregados `PASS`; teste Mobile agregado `16/16`
  `PASS`. Build nativo e emuladores não foram executados.
- Percentual do bloco: `80%` estático/local; o percentual global permanece
  `22,3%` para MUST até CI e homologação; a cobertura total permanece `21,8%`.

## FE-20-60 — recarga acessível na Central MCP

- Estado: `LOCAL_VERIFIED`; teste de componente React e gates locais passaram.
- O botão anuncia o estado de recarga por nome acessível, troca o rótulo visível
  durante a consulta, gira o ícone e o remove da árvore acessível. A ação segue
  desabilitada enquanto a consulta está ativa.
- EVIDENCE: `tests/mcp-page.test.tsx` `14/14 PASS`; suíte Web `325/325 PASS`;
  typecheck, lint e build agregados `PASS`. E2E autenticado e revisão assistiva
  independente ainda pendentes.
- Percentual do bloco: `70%` implementado/formatado localmente; o percentual
  MUST permanece `22,3%` até teste, CI e homologação; a cobertura total permanece `21,8%`.

## FE-20-41 — cadastro com hierarquia editorial e marca consistente

- Estado: `STATIC_VERIFIED` na composição da rota `/auth/register`; CI remoto pendente.
- O cadastro passou a usar h1 visível único, tipografia mais sóbria, card com borda/sombra discreta, fundo institucional claro e logo oficial sem distorção, preservando o cadastro Supabase e o bloqueio seguro de convites ainda não homologados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-41-register-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-42 — recuperação de acesso com consistência editorial

- Estado: `STATIC_VERIFIED` nas rotas `/auth/forgot-password` e `/auth/reset-password`; CI remoto pendente.
- As duas superfícies passaram a usar h1 semântico visível, fundo institucional claro, card com borda/sombra discreta e botão com proporção consistente, preservando os fluxos Supabase de recuperação e atualização de senha.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-42-password-recovery-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-43 — módulo imobiliário com disponibilidade honesta

- Estado: `STATIC_VERIFIED` na rota autenticada `/imobiliaria`; CI remoto pendente.
- A tela deixou de apresentar contratos, contagens, percentuais, nomes, Serasa e recomendações da Sofia hardcoded como se fossem operação real. Agora explicita implantação, mantém estado vazio e orienta que dados só aparecem após conexão tenant-scoped autorizada.
- A composição visual também foi refinada: título institucional, cores alinhadas ao sistema, cards sem sombra excessiva, badges sem promessa operacional e CTA para a Sofia sem simular execução.
- EVIDENCE: asserções estáticas de honestidade e hierarquia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-43-real-estate-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## E2E Web autenticado — confirmação local em três engines

- Estado: `LOCAL_VERIFIED` para os fluxos cobertos, usando exclusivamente dados sintéticos locais.
- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=chromium --project=firefox --project=webkit authenticated-mcp.spec.ts portal-pagination-authenticated.spec.ts` -> `69 passed`, exit code `0`, em 16,7 min. O ambiente usou FastAPI local, PostgreSQL temporário, chaves de teste e clientes Supabase sintéticos; o seed e o contêiner foram removidos ao final.
- Cobertura observada: leitura real de caso autorizado no backend de teste, negação tenant A/B, estados 403/offline/endpoint indisponível, payload inválido, upload multipart com retomada após recarga e hash das partes, ausência de funcionalidades sem contrato, paginação do Portal e 21 telas autenticadas em desktop/tablet/mobile, sem overflow, erros de runtime ou violações Axe. Todas as regras Axe foram executadas; `page-has-heading-one` não foi desativada.
- Ajuste da evidência: a execução anterior aceitava o h1 e o texto de estado antes de a área autenticada estabilizar, permitindo captura do fallback transitório. A matriz agora exige 500 ms contínuos sem os textos de carregamento e com h1/conteúdo visíveis; filtros opcionais de rota e viewport permitem reprodução pontual.
- Limitações: não exercitou Supabase/OIDC/MFA reais, CI remoto, revisão visual independente, leitores de tela em dispositivo, nem contratos de módulos que continuam indisponíveis. Não promove os requisitos oficiais de `PASS/CI_VERIFIED`; o percentual oficial permanece `25/112 = 22,3%` até CI e gates aplicáveis.
- EVIDENCE de regressão local depois da suíte: Web `117 arquivos / 328 testes PASS`; typecheck, lint e build Web passaram. `git diff --check` passou (avisos Git somente de normalização CRLF).

## FE-20-44 — Portal do Cliente com hierarquia institucional

- Estado: `STATIC_VERIFIED` na rota autenticada `/portal-cliente/`; CI remoto pendente.
- O dashboard recebeu kicker contextual, h1 com peso moderado, cartões com borda e sombra neutra e composição mais consistente com as demais áreas autenticadas. Guards, hooks tenant-scoped e estados de API foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-44-portal-dashboard-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; execução local continua limitada por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-45 — ficha do processo com superfícies internas consistentes

- Estado: `STATIC_VERIFIED` na ficha autenticada de processo; CI remoto pendente.
- Os cartões internos de tarefas e anotações passaram a usar borda institucional e sombra neutra; ações de criação deixaram o formato de pílula. Avatares circulares e estados fail-closed foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-45-process-details-surface-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; contratos FastAPI tenant-scoped continuam sem operação declarada nesta fatia.
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-46 — resumo financeiro sem inferência de saldo

- Estado: `STATIC_VERIFIED` no componente financeiro reutilizável; CI remoto pendente.
- O fallback que convertia ausência de resposta em `R$ 0,00` foi removido. Sem resumo autorizado, a interface informa indisponibilidade e não infere saldo, receita, honorários ou inadimplência. Os cartões também adotam borda institucional e sombra neutra.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-46-financial-summary-integrity.test.ts` criado.
- Limitação: o componente não é consumido pela rota financeira atual, que já está fail-closed; Vitest, typecheck, build, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-47 — integração Google com estado fiel ao backend

- Estado: `STATIC_VERIFIED` na Central Google Workspace; CI remoto pendente.
- Os cards de Gmail, Calendar, Drive e Contacts deixaram de fixar o rótulo `Desconectado`. O estado agora deriva do status retornado pelo backend (`Conectado`, `Indisponível`, `Não confirmado` ou `Verificando`) e a reconexão é bloqueada quando a integração já está conectada.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-47-google-integration-state.test.ts` criado.
- Limitação: o componente continua dependente do contrato OAuth real; Vitest, typecheck, build, CI remoto, E2E OAuth e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-48 — contratos com composição editorial fail-closed

- Estado: `STATIC_VERIFIED` nas telas `/contratos`, `/contratos/novo` e `/contratos/$contractId`; CI remoto pendente.
- As três telas receberam contexto editorial, h1 com peso moderado, cartões com borda/sombra neutra e espaçamento consistente. `PermissionGate` e todos os bloqueios de contrato/Storage/assinatura foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-48-contracts-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; operações contratuais continuam não homologadas.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-49 — superfícies operacionais com composição editorial fail-closed

- Estado: `STATIC_VERIFIED` nas telas de Agenda, Assinaturas e Workflow; CI remoto pendente.
- As três telas receberam contexto editorial, h1 com peso moderado, cards com borda/sombra neutra e descrições mais específicas do ambiente autorizado. `PermissionGate` e mensagens que bloqueiam operações sem FastAPI/MCP tenant-scoped foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-49-operational-surfaces-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; Agenda, Sign Engine e Workflow continuam não operacionais sem contratos oficiais.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-50 — processos e debate com acabamento editorial

- Estado: `STATIC_VERIFIED` nas telas de Processos e Sala de Debate; CI remoto pendente.
- As superfícies receberam contexto editorial, h1 com peso moderado e separação visual mais clara. Filtros, exportação, permissões, consulta de processos e abertura do debate na ficha foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-50-process-debate-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`; motor de debate continua não verificado.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-51 — Portal do Cliente com superfícies editoriais consistentes

- Estado: `STATIC_VERIFIED` nas seis rotas secundárias do Portal do Cliente; CI remoto pendente.
- Processos, Documentos, Contratos, Financeiro, Notificações e Solicitações receberam kicker contextual, h1 com peso moderado, cabeçalhos com separação institucional e estados vazios/tabelas com geometria mais discreta. `PortalRouteGuard`, hooks e `PortalContractState` foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-51-portal-surfaces-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E visual, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-52 — Mobile com nomenclatura oficial da marca

- Estado: `STATIC_VERIFIED` no shell Expo e na tela móvel de login; CI remoto pendente.
- Os cabeçalhos visíveis deixaram de usar `DZ23 JURÍDICO AI` e passaram a usar a identidade oficial `DZ23 Jurídico.IA`, mantendo o `BrandMark`, sessão segura e estados offline.
- EVIDENCE: teste Node `mobile-brand-integrity.test.mjs` passou (`1/1`); `git diff --check` passou.
- Limitação: execução nativa em dispositivo/emulador, CI remoto, E2E nativo e homologação assistiva permanecem `NOT_VERIFIED`.
- Percentual do bloco: `60%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-53 — Desktop com marca e tema institucional

- Estado: `STATIC_VERIFIED` no shell Tauri/Desktop; CI remoto pendente.
- O shell recebeu `application-name` oficial, `theme-color` alinhado ao azul-marinho do produto e README atualizado para `DZ23 Jurídico.IA`. CSP, permissões nativas vazias e carregamento da aplicação Web não foram alterados.
- EVIDENCE: teste Node `desktop-brand-integrity.mjs` passou (`1/1`); validação do scaffold Tauri/CSP/permissões passou; `git diff --check` passou.
- Limitação: build nativo Tauri, empacotamento, execução WebView e homologação visual em Windows permanecem `NOT_VERIFIED`.
- Percentual do bloco: `70%` local; promoção para `CI_VERIFIED` depende do pipeline remoto e smoke nativo.

## FE-20-54 — páginas públicas legais com confiança institucional

- Estado: `STATIC_VERIFIED` em Termos, Privacidade e retorno OAuth Google; CI remoto pendente.
- Termos e Privacidade receberam contexto institucional, h1 com peso moderado e separação editorial; o callback Google recebeu card com borda/sombra neutra. Conteúdo jurídico, metadados SEO, robots, canonical e retorno OAuth foram preservados.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram; teste estrutural `fe20-54-public-legal-editorial-integrity.test.ts` criado.
- Limitação: Vitest, typecheck, build, E2E OAuth, leitor de tela, CI remoto e homologação visual independente permanecem `NOT_VERIFIED`.
- Percentual do bloco: `65%` local; promoção para `CI_VERIFIED` depende do pipeline remoto.

## FE-20-40 — login com hierarquia editorial e marca consistente

- Estado: `CI_VERIFIED` na composição da rota `/auth/login`.
- O login passou a usar h1 visível único, tipografia sem peso excessivo, card com borda/sombra discreta e marca oficial alinhada ao contêiner, preservando os fluxos de senha e Google OAuth.
- EVIDENCE: asserções estáticas da fatia, `git diff --check` e `impeccable detect []` passaram.
- EVIDENCE adicional: CI `50664145034` confirmou a causa como `TS6133 CardTitle is declared but its value is never read`; a correção removeu somente o import não utilizado. O CI `50664385969` confirmou typecheck e `103 arquivos / 298 testes PASS`, mas encontrou uma quebra Prettier de uma linha no h1; essa formatação foi corrigida.
- EVIDENCE CI: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.
- Limitação: homologação visual independente e validação OIDC/MFA com provedores reais permanecem `NOT_VERIFIED`; não houve alteração de autenticação.
- Percentual do bloco: `100%` dos gates automatizados aplicáveis; revisão visual/assistiva independente permanece pendente.
# Continuação Mobile — diagnóstico de autolinking Android (2026-12-21)

- Escopo mantido na ordem aprovada: Web concluído; Mobile em andamento; Desktop ainda não iniciado.
- A lista Java de pacotes nativos estava desatualizada. `gradlew :app:generateAutolinkingPackageList --rerun-tasks --no-daemon` no checkout principal gerou `new com.reactnativecommunity.netinfo.NetInfoPackage()` e o Gradle reconheceu tarefas `:react-native-community_netinfo:*`.
- `gradlew :app:assembleDebug --no-daemon` e repetição com `-PnewArchEnabled=false -PreactNativeArchitectures=x86_64` falharam antes de concluir o APK: Ninja não conseguiu criar o diretório de autolinking sob `apps/mobile/android/app/build/generated` devido ao caminho longo do checkout no Windows. `newArchEnabled=false` também é ignorado pelo React Native 0.88.
- O primeiro build scratch gerou APK sem o pacote NetInfo e abriu RedBox; essa tentativa foi descartada. Depois, o scratch curto foi atualizado com a dependência NetInfo local e com configuração de autolinking gerada pelo Expo para esse checkout, preservando o grafo Android real.
- `C:\dz23-mobile-verify\apps\mobile\android\gradlew.bat :app:assembleDebug --no-daemon -PreactNativeArchitectures=x86_64` -> `BUILD SUCCESSFUL`, exit 0; projeto Gradle enumerou `:react-native-community_netinfo`. APK instalado no `emulator-5554`; tela de login abriu sem RedBox. Screenshot: `C:\dz23-mobile-verify\dz23-mobile-clean.png`; árvore UI: `C:\dz23-mobile-verify\dz23-window-clean.xml`.
- Smoke runtime com credencial sintética `qa@example.invalid`: submissão retornou “O servidor do piloto está indisponível. Nenhuma ação foi executada.”, permaneceu na tela de login e não criou sessão. A autenticação real segue indisponível por backend; o smoke comprova somente o fallback fail-closed.
- Resultado: Android `LOCAL_VERIFIED` para build x86_64 no scratch curto, carregamento do NetInfo e smoke visual/funcional básico; build no checkout principal continua `NOT_VERIFIED` devido ao limite de caminho Windows do Ninja. iOS, VoiceOver/TalkBack, Dynamic Type, E2E nativo e fluxos reais de API/MFA continuam pendentes. Nenhuma alegação de Mobile concluído.
- No diagnóstico inicial de autolinking não houve alteração de código de produto. A correção de teclado foi aplicada depois e está registrada na seção de verificação Android abaixo. Alterações Git não relacionadas seguem preservadas.
- Próximo passo exato: validar Android em mais cenários de teclado/viewport e conectividade offline no emulador, adicionar E2E nativo reproduzível e fechar revisão/aceite assistivo; obter ambiente macOS/CI autorizado para o build e E2E iOS. Desktop só começa após fechar Mobile.

## Continuação Mobile — build Android e smoke no emulador (2026-12-21)

- No scratch `C:\dz23-mobile-verify`, a configuração anterior não refletia o NetInfo. A causa de verificação foi a configuração cacheada e resolução do workspace através do junction. A cópia scratch agora mantém o módulo NetInfo local e usa o JSON do `expo-modules-autolinking react-native-config --platform android --json` apontado explicitamente no `settings.gradle` temporário do scratch; nada disso alterou `apps/mobile/android/settings.gradle` no projeto principal.
- EVIDENCE: Gradle `:app:assembleDebug` com arquitetura `x86_64` -> `BUILD SUCCESSFUL`, exit 0; `gradlew projects` listou `:react-native-community_netinfo`; `adb install -r` -> `Success`; tela inicial com NetInfo carregada sem RedBox no Android API 36 emulator.
- EVIDENCE: campos de e-mail, senha e MFA e botão de login apareceram na hierarquia nativa; submissão de conta fictícia retornou indisponibilidade do servidor sem criar sessão. Isso não valida autenticação, MFA, dados jurídicos nem decisões reais.
- Correção de UX verificada em Android: `KeyboardAvoidingView` agora usa `height` no Android e `padding` no iOS. Com teclado aberto, `ScrollView` reduziu de 2400 para 1517 px e o botão permaneceu acessível; com aviso offline presente, gesto de rolagem revelou o botão ainda desabilitado. Capturas/XML locais fora do repositório: `C:\dz23-mobile-verify`.
- EVIDENCE dos gates locais na árvore atual: `npm --workspace apps/mobile test` -> 16/16 PASS (exit 0); `npm --workspace apps/mobile run typecheck` -> PASS (exit 0); `npm --workspace apps/mobile run lint` -> PASS (exit 0). `git diff --check` nos documentos alterados -> exit 0.
- Após o smoke, a sessão Metro iniciada para este teste foi encerrada, os listeners que este teste iniciou nas portas 8081/8083/8084 foram terminados e o emulador temporário foi desligado; `adb devices` não lista emulador ativo.
- Limite: o build usou scratch de caminho curto e configuração nativa equivalente gerada para a mesma árvore de fontes; não supera nem mascara o bloqueio do build no caminho longo do checkout principal. Screenshot e XML do emulador permanecem em `C:\dz23-mobile-verify` fora do repositório.
- Próximo passo: transformar o smoke Android em E2E nativo reproduzível, verificar TalkBack/Dynamic Type, e obter toolchain iOS autorizado. Mobile não fechado; Desktop ainda não iniciado.

## CI do bloco Mobile — 2026-12-21

- EVIDENCE: commit `aac209e3285c73666e1c3b211fab30fd2302d4a8` na branch `fatia/f1-01-api-foundation`; [Frontend gates run 50717918062](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50717918062) e [Backend gates run 50717918044](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50717918044) concluíram `success`.
- Jobs Frontend observados como `success`: Web typecheck/testes/build/E2E público/Axe/teclado/Lighthouse; E2E autenticado MCP tenant A/B; Mobile contrato Expo/typecheck/testes estruturais; Desktop build da casca Web.
- FE-20-59 promovido a `CI_VERIFIED` para gates automatizados deste SHA. Isso não homologa E2E nativo, iOS, TalkBack/VoiceOver, Dynamic Type nem autenticação/MFA real.
- Checagem exploratória de escala de texto 200% não obteve o bundle Metro no segundo setup do emulador; resultado descartado como evidência. O font scale foi restaurado a 1.0 e o emulador/sessão Metro temporários foram encerrados.
- Mobile permanece em andamento; Desktop permanece após Mobile conforme sequência solicitada. Progresso global do projeto não muda por uma linha SHOULD: 25/112 MUST verificados = 22,3%.

## Bundle Expo multiplataforma — 2026-12-21

- EVIDENCE: `npx expo export --platform android --platform ios --output-dir C:\dz23-mobile-verify\expo-export --max-workers 2` em `apps/mobile` -> Android bundled (628 módulos), iOS bundled (630 módulos), asset oficial incluído; exit 0. Bundles Hermes ~1,7 MB por plataforma. Isso verifica transformação/empacotamento JavaScript Expo, não build IPA/APK nem execução iOS.
- `git diff --check` -> exit 0; export e artefatos ficaram fora do repositório.
- iOS continua `NAO_VERIFICADO` para build nativo e simulador; Android mantém o build nativo verificado no scratch e a limitação de caminho no checkout principal.

## E2E nativo Android com Maestro — 2026-12-21

- Escopo da etapa Mobile: tornar reproduzíveis no repositório os cenários nativos de conectividade offline e escala de fonte do sistema. Desktop continua para depois do fechamento de Mobile.
- Adicionados `apps/mobile/e2e/maestro/login-offline.yaml` e `login-font-200-offline.yaml`. Ambos usam exclusivamente `qa@example.invalid` e senha fictícia; não tentam autenticação real nem criam aprovação.
- `apps/mobile/package.json` agora separa `npm test` (testes estruturais) de `npm run test:e2e` (Maestro nativo). `.github/workflows/frontend.yml` tem job Android isolado, emulador API 36, build nativo, Maestro 2.14.0 com SHA-256 verificado e artefatos JUnit/diagnóstico; a action de emulador e setup-java estão fixadas por SHA.
- EVIDENCE local: `npm --workspace apps/mobile run test:e2e -- --test-output-dir C:\dz23-mobile-verify\maestro-repo-e2e` -> `2/2 Flows Passed in 49s`, exit 0. Fluxos: login offline com botão desabilitado; navegação do formulário a 200% com teclado e botão desabilitado. Evidências de screenshot/log em `C:\dz23-mobile-verify\maestro-repo-e2e`, fora do Git.
- EVIDENCE local: `npm --workspace apps/mobile test` -> 16/16 PASS (exit 0); `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> PASS; `git diff --check` -> PASS.
- Limitações: workflow Android novo ainda aguarda execução remota antes de promover requisitos a `CI_VERIFIED`; TalkBack/VoiceOver e iOS nativo não estão homologados. O build local foi executado no scratch de caminho curto, pois o checkout Windows ultrapassa o limite do Ninja. Expo/Gradle emitiu avisos upstream de depreciação nas compilações locais; eles não foram suprimidos.
- Progresso da etapa Mobile: `70%` verificado localmente; CI nativo, revisão assistiva, iOS, Keychain/Keystore em dispositivo real e contrato autenticado/MFA continuam pendentes. Progresso global oficial permanece `25/112 MUST = 22,3%` até atualização dos critérios obrigatórios após CI.
- Próximo passo exato: obter CI Android verde para este commit, corrigir qualquer falha reproduzível; depois fechar validação assistiva/iOS e só então iniciar Desktop.

## Diagnóstico do primeiro E2E Android no CI — 2026-12-21

- Commit `6513bf4`: instalação da CLI/Java/dependências passou; primeiro runner não tinha aceleração de CPU e o emulador foi recusado. O log recomendou explicitamente `ANDROID_I_WANT_MY_TCG=yes`.
- Commit `43de470`: adicionada a variável documentada pelo próprio erro. O runner avançou além da inicialização do emulador; o log então identificou `ENOENT` ao mudar para `apps/mobile/android`.
- Causa do segundo erro: `apps/mobile/android/` é ignorado pelo Git e não existe em checkout limpo; o projeto nativo é gerado localmente pelo Expo. Correção: executar `npx expo prebuild --platform android --no-install` no job antes da action do emulador. O próximo SHA precisa validar esse caminho completo; nenhum gate Android CI está promovido a PASS ainda.
- O workflow também encontrou HTTP 403 ao `apt` consultar `packages.microsoft.com` no job E2E autenticado; é falha de provisionamento externo ao código Mobile. O job será reexecutado após o workflow terminar para verificar transitoriedade.
- Commit `be85780`: CI confirmou Expo prebuild, emulador, `adb install` e `:app:assembleRelease` aprovados. Maestro não iniciou porque, a partir de `apps/mobile/android`, o caminho `../../e2e` resolvia para `apps/e2e`; foi corrigido para `../e2e`. O próximo SHA precisa confirmar os dois fluxos nativos.

## CI Android nativo Mobile — 2026-12-21

- EVIDENCE: SHA `2e536882ae1998594cb71f9ca5fb2eb8fa47dea7`; [Frontend gates push 50744349901](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50744349901) concluiu `success`. O job `Mobile — E2E nativo Android (Maestro)` compilou o APK release e executou os dois fluxos Maestro; `Mobile — contrato Expo, typecheck e testes estruturais` também concluiu `success`. O job desktop verde nessa matriz é apenas o gate incidental de casca e não inicia o bloco Desktop.
- O runner Ubuntu com permissões KVM passou da inicialização do emulador; ambos os comandos Maestro terminaram com exit code 0 e o artefato JUnit/diagnóstico `mobile-android-maestro-evidence` foi enviado.
- [Frontend gates PR 50744355978](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50744355978) também concluiu `success`, incluindo Android nativo, contrato Expo, Web, E2E autenticado MCP e casca desktop.
- FE-20-59 pode ser tratado como `CI_VERIFIED` para os cenários Android cobertos. Isso não comprova iOS nativo, TalkBack/VoiceOver em dispositivo, validação completa de Dynamic Type, autenticação/MFA com backend real, nem prontidão para lojas.
- Progresso da etapa Mobile: `70%` permanece como estimativa registrada anteriormente, não como razão objetiva de requisitos fechados. A execução Android fechou um gate pendente, mas iOS, revisão assistiva e integrações reais continuam sem validação; não recalcular sem revisar a matriz de aceite Mobile.
- Próximo passo do bloco Mobile: consolidar a matriz de aceite restante e verificar se a CI disponível consegue compilar/executar iOS; concluir revisão assistiva aplicável. Desktop continua aguardando fechamento Mobile.

## Mobile — E2E Android e build iOS na CI — 2026-12-21

- EVIDENCE: SHA `aceb279377fdd05f4ead68b4b95f55ddf18b562b`; [Frontend gates push 50747431849](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50747431849). Android nativo Maestro concluiu `success` nos dois fluxos (offline e escala de fonte 200%/teclado); o job macOS `Mobile — build nativo iOS Simulator` passou por `expo prebuild`, `pod install` e `xcodebuild` sem assinatura. Web, Mobile estrutural e Desktop incidental também concluíram success nesse SHA.
- `apps/mobile/README.md` e `docs/frontend/ACEITE.csv` refletem as evidências nativas novas. O Desktop continua não iniciado como bloco funcional; seu smoke de casca na matriz é apenas incidental.
- Estado de aceite Mobile: os 4 requisitos FE-15 MUST possuem implementação e verificação local registradas, mas permanecem `LOCAL_VERIFIED` porque faltam Keychain/Keystore físico, API de autenticação/MFA compatível e revisão assistiva real. Não contar esses itens como requisitos obrigatórios integralmente verificados.
- O iOS foi compilado para Simulator, não executado em E2E. Maestro continua comprovado apenas no Android. VoiceOver/TalkBack e fluxo autenticado de aprovação permanecem sem homologação.
- A percentagem `70%` registrada acima é estimativa histórica da implementação local; não é um percentual formal calculado dos MUST. O denominador formal FE-15 é 4 MUST; `PASS` integral: `0/4` até remover as pendências de integração e dispositivo. Progresso global oficial continua `25/112 MUST = 22,3%` até a atualização completa da matriz.
- O workflow push `50747431849` concluiu `success` em todos os jobs; a execução PR `50747439000` teve Android E2E `failure` apesar de iOS, Web e MCP passarem. A regressão específica e a correção local estão registradas abaixo; o reteste CI da correção continua obrigatório.

## Regressão de rede offline no Android CI — 2026-12-21

- EVIDENCE: artefato `mobile-android-maestro-evidence` do Frontend gates PR `50747439000`: screenshot do passo falho mostra a tela sem painel de conectividade; o fluxo falhou em `Você está offline`. O logcat confirma `airplaneModeOn=true` e perda de Wi-Fi antes de `ReactNativeJS: Running "main"`.
- Causa raiz: `useNetworkStatus` registrava somente um listener depois de o estado nativo já mudar na inicialização; não lia o snapshot atual. O evento de rede que precedeu o listener não era refletido no estado React.
- Correção em `apps/mobile/src/hooks/useNetworkStatus.ts`: buscar `NetInfo.fetch()` antes de instalar o listener; enquanto a busca está pendente, a conexão permanece desconhecida e o login segue bloqueado. O listener é instalado após a leitura inicial. Regressão estrutural cobre a ordem da leitura inicial antes da instalação do listener.
- EVIDENCE local da correção: `npm --workspace apps/mobile test` -> 16/16 PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> exit 0. `adb devices -l` não listou dispositivo local, portanto E2E nativo da correção ainda depende da CI.
- Próximo passo: retestar o caso offline nos runs push e PR da nova revisão; somente depois promover FE-15-02 e a correção a `CI_VERIFIED` no comportamento offline.

## Reteste de conectividade Mobile — 2026-12-21

- EVIDENCE: commit `c1cd4ffd279537726242ae8b72e588c71ae8dd45`; [Frontend gates push 50752459222](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50752459222) e [Frontend gates PR 50752466381](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50752466381) concluíram com todos os jobs `success`. Em ambos, Android Maestro passou `2/2`, iOS Simulator build passou, e Web/MCP passaram.
- Causa e ajuste final: o hook aguarda o snapshot `NetInfo.fetch()` antes de instalar o listener ao vivo. Isso evita a corrida vista no artefato anterior, em que a rede mudava antes de o JS assinar eventos.
- FE-15-02 promovido a `CI_VERIFIED` para os cenários de conectividade cobertos. E2E no iOS, verificação de rede em dispositivo físico e as pendências de autenticação/MFA e acessibilidade dos demais requisitos Mobile continuam abertas.
- O gate `mobile-android-maestro-evidence` contém os relatórios JUnit e diagnósticos; fluxos usam conta fictícia `.invalid`, não enviam credenciais válidas e não acessam dados reais.
- Matriz atual: FE-15 tem `1/4 MUST = 25%` em `CI_VERIFIED`; os outros três MUST mantêm evidência `LOCAL_VERIFIED`. O número oficial do projeto continua `25/112 MUST = 22,3%`. O bloco Mobile ainda está em andamento; Desktop continua sem início funcional.

## Continuação Mobile — MFA ao retornar do segundo plano (2026-12-21)

- Branch/SHA-base: `fatia/f1-01-api-foundation` / `5ead67d2ee6549948aad4e924db31951650e8d9b`; alterações locais ainda sem commit.
- Correção: ao voltar para `active`, o app revalida o prazo MFA usando o relógio atual, remove o evento expirado e bloqueia uma decisão local mesmo se o temporizador do JavaScript ficou suspenso em segundo plano. A tela anuncia o erro MFA para tecnologias assistivas e marca a mensagem como alerta assertivo.
- EVIDENCE local: teste antes da implementação `16/17` (regressão vermelha esperada); depois `npm --workspace apps/mobile test` -> `17/17 PASS`, typecheck -> `PASS`, lint -> exit 0, `git diff --check` -> exit 0.
- Revisão: auto-revisão do diff; tentativa de iniciar revisor independente recusada pelo limite de threads da sessão. Nenhuma homologação TalkBack/VoiceOver foi feita.
- NÃO VERIFICADO: execução em foreground/background no Android/iOS com MFA real; o app não tem API real implementada e não há dispositivo/emulador conectado (`adb devices -l` vazio). O servidor continua autoridade final de toda decisão.
- Próximo passo: commit/push da fatia e CI push/PR; depois validar anúncio e expiração em dispositivos com TalkBack/VoiceOver e contrato de MFA compatível. Desktop continua após o fechamento Mobile.

## Continuação Mobile — corrida entre snapshot e listener de rede (2026-12-21)

- EVIDENCE: o job Android do Frontend gates PR `50758686468`, tentativa `156639200054`, compilou o APK (`BUILD SUCCESSFUL`) e falhou no Maestro porque o estado offline não apareceu após modo avião. Screenshot, hierarquia e logcat do artefato mostram ausência do painel com Wi-Fi/celular desligados.
- Causa corrigida: havia janela entre `NetInfo.fetch()` e o registro do listener; uma transição nessa janela podia ser perdida. O listener agora é registrado primeiro; o snapshot inicial só aplica se nenhum evento mais recente tiver chegado. Falha do snapshot mantém conectividade desconhecida e login bloqueado.
- EVIDENCE local após correção: `npm --workspace apps/mobile test` -> 17/17 PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> exit 0; `git diff --check` -> exit 0.
- O teste Maestro ainda precisa confirmar a correção na CI. Revisão foi auto-revisão; revisor independente não pôde iniciar por limite de threads da sessão.
- Progresso formal permanece 25/112 MUST (22,3%) global e 1/4 MUST CI_VERIFIED em FE-15 (25%). Mobile continua ativo; Desktop ainda aguarda.
- Próximo passo: commit seletivo da correção e refinamento de anúncio assistivo; push e validar push/PR CI, depois fechar os E2E móveis possíveis antes de iniciar Desktop.

## Resultado CI — Mobile conectividade e MFA local (2026-12-21)

- EVIDENCE: commit `b2bebb042b6464df99cf67eb2bd3d15a6990c28b`; [Frontend gates push 50763612585](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50763612585) e [Frontend gates PR 50763621343](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50763621343) concluíram `success`. O primeiro Android PR falhou na asserção offline; o retry específico do job `156655761284` concluiu `success`. Push Android Maestro passou, e ambos os runs compilaram iOS Simulator; gates Web, Desktop incidental, MCP e Backend também passaram.
- A falha Android não foi reproduzida no retry nem no push. FE-15-02 permanece `CI_VERIFIED` para os fluxos Android cobertos; não foi usado o resultado inicial isolado como aprovação.
- EVIDENCE local no diff `b2bebb0`: `npm --workspace apps/mobile test` -> 17/17 PASS; `npm --workspace apps/mobile run typecheck` -> PASS; `npm --workspace apps/mobile run lint` -> exit 0; `git diff --check` -> exit 0.
- Percentuais formais sem alteração: global 25/112 MUST (22,3%); Mobile 1/4 MUST em CI_VERIFIED (25%). API de login/MFA compatível e revisão VoiceOver/TalkBack física permanecem pendentes. E2E iOS ainda não foi implementado.
- Próximo passo: acrescentar smoke E2E iOS no CI macOS sem alegar autenticação real; depois concluir inventário do frontend Mobile antes de iniciar Desktop.

## FE-15 — smoke E2E fail-closed iOS em implementação

- `apps/mobile/e2e/maestro/login-unavailable-ios.yaml` envia somente identidade `.invalid` e senha fictícia; espera o backend indisponível e confirma mensagem segura, sem criar sessão ou afirmar jornada autenticada.
- `.github/workflows/frontend.yml` passa a instalar Maestro 2.14.0 com SHA-256 verificado, iniciar iPhone Simulator, instalar o app iOS construído e executar o fluxo. Artefato JUnit e screenshot são preservados em sucesso ou falha.
- EVIDENCE local: YAML de workflow e Maestro parseados com PyYAML; Mobile 17/17 testes, typecheck e lint PASS; `git diff --check` PASS. E2E iOS ainda não executado localmente (sem Xcode/macOS); CI novo aguarda push.
- O contrato login/MFA real continua indisponível no backend. Este smoke cobre somente interface e recusa segura.
- Próximo passo: push da fatia e inspecionar E2E nativo iOS em CI push e PR; corrigir falhas observadas e então fechar a cobertura frontend Mobile possível.
- Primeiro E2E iOS push/PR falhou antes de iniciar o app: a seleção lexical do primeiro scheme do workspace escolheu `boost` (target de Pods), e o `.app` do produto não foi gerado. Evidência nos jobs `156664997834` e `156665020204`.
- Correção no workflow: derivar scheme do `.xcodeproj` gerado (`DZ23JuridicoIA`) e validar sua presença no workspace antes de compilar; o smoke instala o produto correspondente. Ainda não há reteste da correção.
- O job PR seguinte confirmou scheme correto, mas SwiftPM bloqueou o build: pacote `apple` pede Swift tools 6.2 e macos-15 forneceu Swift 6.1. Runner macOS atualizado para `macos-26`, cuja imagem atual traz Xcode 26 e Swift compatível. Resultado deste ajuste ainda pendente.
- No commit `490f709`, o app iOS compilou no Xcode 26.6, mas o bootstrap XCUITest de Maestro excedeu 180 s (`IOSDriverTimeoutException`) antes de iniciar o flow. `MAESTRO_DRIVER_STARTUP_TIMEOUT` ampliado para 360 s; reteste push/PR pendente.

## Mobile — resultado dos E2E nativos (2026-12-21)

- Commits `ff0b187` e `1ea5b2c` corrigiram espera de estado offline no Maestro Android e uma configuração inválida de arquitetura/destino no xcodebuild. Typecheck e 17/17 testes mobile locais passaram; lint e diff check encerraram com exit code 0.
- Evidência CI no commit `1ea5b2c`: Android Maestro push run `50778070026` e PR run `50778077361` concluíram `success`. Os jobs estruturais mobile e os gates desktop scaffold concluíram `success` nos respectivos workflows.
- iOS build do app passou em push e PR. O passo Maestro falhou em ambos com `IOSDriverTimeoutException` apesar de `MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`; o driver XCUITest não ficou pronto e o flow não começou. Não declarar o E2E iOS aprovado.
- GitHub Actions Frontend push `50778070026` e PR `50778077361` permanecem `failure` por esse job iOS; CI completo não está verde. Android e os demais jobs encerrados passaram.
- Estado de progresso: global permanece `25/112 MUST = 22,3%`; FE-15 tem `1/4 MUST CI_VERIFIED = 25%`. Mobile continua ativo. Desktop funcional ainda não começou.
- Causa raiz do timeout iOS não comprovada. Há relato público semelhante para Maestro em Xcode/macOS 26, mas a versão reportada difere; serve como pista e não como confirmação: https://github.com/mobile-dev-inc/Maestro/issues/2932.
- Próximo passo exato: investigar/reproduzir o bootstrap XCUITest (incluindo compatibilidade Maestro 2.14.0, Xcode 26.6 e runtime do runner) ou escolher estratégia nativa de E2E iOS; manter o smoke marcado `PARTIAL` até uma execução real passar. Depois fechar pendências frontend mobile e só então iniciar Desktop.

## Desktop — validação nativa local e limite de configuração (2026-12-21)

- Sequência atual solicitada: Web → Mobile → Desktop. O bloco Mobile foi levado até onde as ferramentas disponíveis permitiram; Android está aprovado nos fluxos Maestro cobertos e o smoke iOS continua `PARTIAL` porque o driver XCUITest não iniciou na CI. Isso não equivale a homologação integral Mobile.
- Desktop local: `npm --workspace apps/desktop run typecheck` PASS; testes PASS (smoke seguro, 20 arquivos em `dist`, capability sem permissões); lint exit 0; build Vite PASS (3015 módulos, 20 arquivos); `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml --locked` PASS; `cargo run --manifest-path apps/desktop/src-tauri/Cargo.toml --locked` abriu o executável Tauri/Windows e a landing pública renderizou no WebView.
- Inspeção real do login no WebView chegou a `/auth/login` e mostrou erro da aplicação `supabaseUrl is required`. O Vite confirmou `SUPABASE_URL` e chave pública ausentes no ambiente. Portanto navegação do shell e landing foram verificadas; login não foi homologado, e nenhum backend/autenticação foi alterado.
- Limite adicional: uma tentativa posterior de reiniciar Vite para verificar a tela com valores sintéticos terminou com `ERR_CONNECTION_REFUSED`; não contar essa tentativa como validação. A primeira execução comprova apenas o erro de configuração ausente.
- `cargo tauri --version` não disponível; `cargo run` compilou/abriu o binário, com aviso do linker MinGW sobre manifests múltiplos. Empacotamento, assinatura, update, autenticação real, integrações remotas permitidas pela CSP e fluxo interno autenticado não foram homologados. Bundler também reporta ciclo entre chunks e import estático/dinâmico de `api-client.ts`.
- Progresso global formal permanece `25/112 MUST = 22,3%`; não há base de aceite nesta sessão para elevar esse percentual. Não declarar Web/Mobile/Desktop como produto integralmente concluídos por causa de verificações isoladas.
- Próximo passo Desktop: testar o artefato estático com configuração sintética local isolada, sem segredo; revisar CSP contra hosts reais aprovados; validar rotas internas por contrato existente e executar E2E visual nativo. Login só pode ser aceito com ambiente Supabase/API de teste autorizado. Preservar a pendência do driver iOS como limitação Mobile.

## Web — E2E público confirmado em CI (2026-12-21)

- EVIDENCE: [Frontend gates push 50785335077](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50785335077) e [Frontend gates PR 50785342965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50785342965), SHA `8937548`: job Web success em ambos; typecheck, suíte de testes do workflow, lint, build, E2E público Chromium/Firefox/WebKit/mobile-chromium, Axe/teclado e Lighthouse passaram. Verificação local Web `npm --workspace apps/web run test -- --run` -> 118 arquivos/330 testes PASS.
- FE-01-06 (Playwright configurado) e FE-13-01 (site/CTA público) promovidos de `LOCAL_VERIFIED` para `CI_VERIFIED`. Percentuais recalculados pelo estado do CSV: 26/112 MUST = 23,2%; 42/174 totais = 24,1%.
- Web público avançou com evidência de CI. O job E2E autenticado MCP/tenant A/B do workflow ainda estava executando; não se promoveu requisito de sessão/isolamento por esse status parcial.
- Próxima fatia Web: revisar os MUST de telas autenticadas que continuam `LOCAL_VERIFIED` contra cobertura E2E MCP concluída; depois tratar gaps que dependem de API como `BLOQUEADO_POR_BACKEND`, sem preencher o backend nesta missão.
- Qualidade da matriz: removidos seis espaços iniciais nos valores `MUST` que faziam parsers CSV rigorosos contabilizarem apenas 106; agora 174 linhas de dados, 112 MUST e 62 SHOULD são reconhecidos sem normalização implícita.
- O E2E autenticado MCP/tenant A/B também concluiu success nos jobs de push e PR do SHA `8937548`; FE-05-01 e os fluxos de upload FE-06-01/04 foram promovidos a `CI_VERIFIED`. Os fixtures são sintéticos e não comprovam Supabase/OIDC/Storage remoto.

## Mobile — evidência iOS e correção em validação (2026-12-21)

- Artifact do job iOS do PR run `50785342965` mostra o aplicativo abrindo em tela React Native com `No script URL provided` e `unsanitizedScriptURLString = (null)`. O workflow compilava `Debug`, sem bundle JS embutido; o relatório anterior que atribuía essa rodada a timeout do driver estava incorreto.
- Alteração local no workflow compila `Release`, valida `$app_path/main.jsbundle` não vazio antes do Maestro e aguarda até 30 s pelo título da tela. Testes estruturais específicos, suíte mobile (19/19), typecheck, lint e validação YAML passaram localmente; correção nativa ainda `NOT_VERIFIED` até nova CI.
- Android retry do PR run `50785342965`, job `156735092381`, concluiu success. A causa da falha original do cenário offline não foi alterada nem mascarada; a confirmação veio do retry isolado.
- Percentuais atuais calculados da matriz: 31/112 MUST = 27,7%; 47/174 total = 27,0%. Mobile segue `PARTIAL`, e Desktop ainda está fora da sequência de execução funcional até Mobile fechar.

## Mobile — resultado do run 50791046823 e ajuste de asserção

- EVIDENCE iOS: Release Simulator construiu e a verificação não vazia de `main.jsbundle` passou. O app abriu, login respondeu com estado de indisponibilidade esperado; Maestro falhou ao procurar a mensagem inteira num único alvo, apesar de o screenshot exibir título e texto. Ajustado o flow para verificar os textos em elementos acessíveis separados; falta CI dessa correção.
- EVIDENCE Android: job push `156741076304` terminou antes do Maestro porque o Gradle não resolveu `org.gradle.toolchains.foojay-resolver-convention:1.0.0` no build incluído `@react-native/gradle-plugin`. Job PR `156741103361`, mesmo SHA `52a63da`, concluiu success. Os resultados divergentes confirmam flutuação entre runners, sem falha reproduzida do comportamento offline.
- EVIDENCE local após corrigir a asserção: Mobile 20/20 testes, typecheck, lint, YAML e `git diff --check` passaram. Retestar a correção iOS via CI.
- Estado formal da matriz permanece 31/112 MUST = 27,7% e 47/174 total = 27,0%, calculados diretamente do CSV. Nenhum requisito promovido por este run falho.

## iOS — isolamento do driver Maestro em Xcode 26 (tentativa revertida)

- O PR run `50795894054` executou Android success e o iOS compilou Release, mas Maestro 2.14.0 voltou a expirar esperando o XCTest driver (`MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`). O artifact não contém JUnit, coerente com falha anterior à execução do flow.
- Foi tentado `macos-15`, cujo runner atual contém Xcode 16.4; o build falhou porque package `apple` usa Swift tools 6.2.0 e o Xcode instalado oferece Swift 6.1. A alteração foi revertida para `macos-26`.
- EVIDENCE externa usada para a decisão: reports do upstream descrevem timeout/driver sem porta em Xcode 26.x e Maestro 2.4 ([#3137](https://github.com/mobile-dev-inc/Maestro/issues/3137), [#3254](https://github.com/mobile-dev-inc/Maestro/issues/3254)); o issue [#3633](https://github.com/mobile-dev-inc/Maestro/issues/3633) relata `simctl diagnose` demorado após falha do driver. O README atual do runner macOS 15 lista Xcode 16.4 instalado ([runner-images macOS 15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)). O ambiente do nosso runner com Xcode 26.4.1 e Maestro 2.14.0 não prova causalidade igual; esta mudança é isolamento a testar.
- O workflow voltou a `macos-26`, compatível com o Swift package, e segue exigindo Release/bundle. Próxima tentativa precisa retestar o driver nesse runner ou usar uma estratégia E2E nativa compatível. FE-15-02 continua `PARTIAL`; nenhum avanço formal foi somado.

## iOS — resultado macos-15 descartado, 2026-12-21

- Run push `50800959905`: Android nativo passou. iOS parou no build em Xcode 16.4 com erro literal `package 'apple' is using Swift tools version 6.2.0 but the installed version is 6.1.0`.
- Runner macOS 15 revertido localmente para macOS 26. Teste estrutural atualizado para proteger a escolha compatível. Ainda não há CI do rollback; executar 20/20 tests, typecheck/lint/YAML e enviar.
- A inspeção do runner macOS 26 em run `50795894054` mostrou o driver XCTest expirando em `MAESTRO_DRIVER_STARTUP_TIMEOUT=360000`; isso impede considerar iOS homologado. Android E2E PR no run `50800959905` success.

## iOS — Xcode 26.3 como ambiente de validação

- Run push `50804521135` (commit `448944d`): Android Maestro success; iOS compilou em Xcode 26.4.1 com bundle Release, mas XCUITest driver voltou a expirar após 360000 ms. O flow não foi executado nesse job.
- Issues do upstream Maestro incluem driver sem resposta em Xcode 26.4.1 e relatam que aumentar o timeout não resolve ([#3254](https://github.com/mobile-dev-inc/Maestro/issues/3254)); o README atual do runner macOS 26 lista Xcode 26.3 disponível ([runner-images](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)). Isso não comprova mesma causa, mas sustenta testar a versão anterior instalada.
- Alteração local no próximo run seleciona Xcode 26.3 via `xcode-select` antes de gerar o projeto e compilar. Ela preserva Xcode 26/Swift 6.2 e evita o compilador 6.1 que não aceitou package `apple` no runner macOS 15. Teste estrutural cobre o pin; build e Maestro precisam passar em CI.

## iOS — resultado de Xcode 26.3 e próxima toolchain

- PR run `50809310718`, commit `cd4c4ff`: o build iOS falhou em `expo-modules-jsi/apple/Sources/ExpoModulesJSI/Runtime/Values/JavaScriptObject.swift:946` com `sending 'slot' risks causing data races`. O flow Maestro iOS foi ignorado; logo Xcode 26.3 não atende ao SDK móvel atual.
- `apps/mobile/package.json` usa Expo `58.1.4`; a referência oficial do SDK 58 declara Xcode 26.4 como mínimo. O runner macOS 26 lista Xcode 26.5 instalado. Fontes: [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) e [macOS 26 runner image](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md).
- Próxima tentativa seleciona Xcode 26.5. Isso é uma hipótese de compatibilidade baseada no mínimo oficial e na versão disponível, não resultado verificado. Ainda é preciso build Release, Maestro iOS, Android e demais gates CI.
- PR run `50811728661`, commit `fa913c6`: Xcode 26.5 compilou o app iOS e iniciou o Maestro; o parser rejeitou o campo de flow `textRegex`. Android ativou modo avião após launch; SO registrou `NO_CONNECTION`, mas screenshot não mostra banner offline.
- PR run `50815627924`, commit `df8d77b`: Android Maestro passou com airplane mode antes do lançamento. iOS build passou; parser Maestro rejeitou `textRegex` como propriedade desconhecida antes do flow. A documentação oficial usa seletor `text` com regex; YAML iOS ajustado e aguarda novo CI. FE-15-02 continua `PARTIAL`.

## Web — estados de falha da ficha verificados em CI (2026-12-21)

- EVIDENCE: [Frontend gates push 50850894168](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850894168) e [Frontend gates PR 50850901775](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850901775), SHA `7974819`; os jobs de E2E autenticado Chromium, Firefox e WebKit passaram nos dois runs.
- A cobertura da ficha agora verifica loading até resposta, 403, 404, 500, offline e retry. O E2E usa FastAPI/PostgreSQL e sessões tenant A/B sintéticas autorizadas no CI; não comprova OIDC/MFA nem Supabase remoto.
- FE-05-03 promovido de `LOCAL_VERIFIED` para `CI_VERIFIED`. Percentuais recalculados diretamente da matriz: global `32/112 MUST = 28,6%`, `48/174 = 27,6%`; Web piloto `19/59 MUST = 32,2%`.
- A falha original vinha do tour de onboarding que surgia depois do carregamento e interceptava o retry. O teste agora navega após a sessão estar pronta e dispensa o tour explicitamente; os quatro cenários passaram focados localmente em Chromium, e os três projetos passaram na CI.

## Web — inventário sinaliza arquivo ainda não contabilizado (2026-12-21)

- FE-06-03 continua `LOCAL_VERIFIED`; não houve promoção de percentual porque a CI da alteração ainda não rodou.
- A aba Inventário agora mostra `Autos incompletos` quando o contador de arquivos ou páginas do servidor ainda está abaixo do total, inclusive no estado em que o arquivo foi aceito mas ainda não enumerado. O estado “Sem pendências no inventário” exige ambos os contadores completos e nenhuma página pendente, em processamento, falha ou ilegível.
- EVIDENCE local: `apps/web/tests/fe-f2-inventory-frontend.test.ts` `6/6 PASS`; E2E real com FastAPI/PostgreSQL sintéticos, upload multipart e leitura da aba Inventário Chromium `1/1 PASS`; `npm run typecheck` e `npm run lint` concluíram sem erro; `npm run build` exit 0.
- Limitações desta validação: `npm test` completo foi interrompido após vários minutos sem resumo, com workers ativos; a suíte completa permanece não verificada localmente. O build terminou, porém emitiu avisos preexistentes do bundler para imports estáticos/dinâmicos e diretivas `use client` de dependências. Nenhum aviso foi silenciado.
- O E2E revelou que o tour de onboarding tardio interceptava a aba Inventário após a navegação. O teste agora dispensa o tour explicitamente antes da interação. Teste direcionado de inventário passou após o ajuste.
- Estado global permanece `32/112 MUST = 28,6%`; `48/174 = 27,6%`. Próximo passo: validar este bloco em CI e continuar a auditoria dos MUST Web antes de iniciar trabalho Mobile.


## FE-06-03 — inventário incompleto

- Bloco da correção: 100% — código, teste unitário e E2E autenticado verificados; FE-06-03 promovido para CI_VERIFIED.
- EVIDENCE: Frontend gates push [50860286776](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50860286776) e PR [50860296332](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50860296332) success. Chromium, Firefox e WebKit cobriram upload multipart seguido de estado incompleto do inventário.
- Limite: FastAPI/PostgreSQL sintéticos; não homologa storage remoto nem worker OCR. Progresso global MUST: 33/112 = 29,5%; Web piloto: 20/59 = 33,9%.


## FE-07/FE-20 — matriz E2E autenticada em CI

- FE-07-05, FE-20-09 e FE-20-10 promovidos para `CI_VERIFIED` com os runs frontend push `50869046758` e PR `50869055556`; job Web e E2E autenticado Chromium, Firefox e WebKit passaram.
- A matriz abrange as nove telas do piloto nos viewports desktop, tablet e mobile; assertions CI cobrem Axe sem violações, ausência de overflow e erros de runtime. O PR terminou com todos os jobs verdes.
- No evento push, o rerun do job iOS também concluiu success; os oito jobs ficaram verdes. Isso valida o SHA `c96b20e`, sem incluir alterações locais posteriores.
- Limites: backend sintético no CI; OIDC/MFA/Supabase remotos, validação manual com leitor de tela, Lighthouse autenticado e revisão visual independente permanecem não verificados.
- Percentuais recalculados pela matriz: MUST `33/112 = 29,5%` (sem mudança); cobertura total `51/174 = 29,3%`. Web piloto permanece `20/59 MUST = 33,9%`.


## FE-06-03 — extensão E2E de atualização e recarga (em andamento)

- Adicionado ao E2E autenticado: após upload sintético e resposta de inventário incompleto, atualizar a consulta e recarregar a rota; o teste exige que o servidor continue a devolver contadores incompletos e que a UI não declare autos completos.
- Typecheck, ESLint e teste focado `tests/fe-f2-inventory-frontend.test.ts` passaram (`6/6`). `git diff --check` passou.
- E2E local `authenticated-mcp.spec.ts` não concluído: primeira tentativa sem env de CI; tentativas seguintes com FastAPI e PostgreSQL sintéticos acabaram no limite local de 30/60 s. Screenshot de falha preservado em `apps/web/test-results/`; nenhuma aprovação foi inferida.
- O workflow push `50869046758` e o PR `50869055556` terminaram verdes para o SHA anterior `c96b20e`; eles não executaram esta alteração local. O novo cenário segue `NOT_VERIFIED` e não altera percentuais.
- Próximo passo: reproduzir o cenário com um runner/CI que execute o SHA da alteração e investigar o timeout local antes de promover FE-06-03 ou FE-20.


## FE-06-03 — resultado E2E atualizado (2026-12-21)

- A causa reproduzida no Chromium era o tour de onboarding montado após a verificação inicial. A dispensa passou a ocorrer depois do estado de permissões/conteúdo. A recarga agora espera o título da ficha antes da asserção de inventário.
- E2E do upload, atualização e recarga passou localmente em Chromium `1/1` e Firefox `1/1`, contra FastAPI real do repositório e PostgreSQL sintético dedicado; contadores continuam incompletos e a UI não declara autos completos.
- WebKit local ficou `NOT_VERIFIED`: timeout de permissões antes de chegar ao fluxo do teste. Trace mostra módulos `/src/routes/*` sem resposta e nenhum request da API, com app ainda hidratando. Evidência: `apps/web/test-results/authenticated-mcp-Central--62aa3-uxo-multipart-tenant-scoped-webkit/trace.zip`.
- Typecheck, lint e teste focado de inventário `6/6` passaram. A matriz E2E completa em CI verde pertence ao SHA anterior; esta alteração ainda não foi executada na CI.
- Percentual não muda: MUST `33/112 = 29,5%`; cobertura `51/174 = 29,3%`. Não somar a promoção local parcial.
- Próximo passo: obter CI do SHA alterado (Chromium/Firefox/WebKit) e distinguir a limitação de hidratação do runner WebKit Windows.


## Gates locais finais — extensão de completude E2E (2026-12-21)

- `npm --workspace apps/web run typecheck`: PASS.
- `npm --workspace apps/web run lint`: PASS.
- `npm --workspace apps/web run test -- --run tests/fe-f2-inventory-frontend.test.ts`: `6/6 PASS`.
- `npm --workspace apps/web run build`: exit 0; permanecem avisos de imports mistos e diretivas `use client` ignoradas em dependências e do option `platform` do bundler. Nenhum foi silenciado.
- Chromium e Firefox passaram a extensão localmente antes da última sincronização de espera após reload (`1/1` por navegador); a versão final dessa asserção ainda precisa de CI. WebKit não chegou ao cenário: o Vite local deixou módulos `/src/routes/*` pendentes, mantendo `Carregando permissões…`; trace e screenshot preservados.
- O rerun iOS e os demais jobs do push `50869046758` concluíram `success`; o PR `50869055556` está verde. Ambos são do SHA anterior `c96b20e`, não da alteração local.
- Nenhum percentual promovido. A alteração E2E permanece `NOT_VERIFIED` em CI; os itens da matriz já registrados como `CI_VERIFIED` continuam associados à evidência do SHA anterior.

## FE-06-03 — atualização E2E local cross-browser final (2026-12-21)

- EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=webkit --trace=retain-on-failure authenticated-mcp.spec.ts -g 'envia arquivo sintético'` — WebKit `1/1 PASS` (49,9 s), exit 0.
- EVIDENCE: mesma execução focada com Chromium e Firefox — Chromium `1/1 PASS` (38,3 s), Firefox `1/1 PASS` (39,3 s), exit 0. Todos validaram upload multipart, atualização do inventário, resposta incompleta e recarga sem declarar autos completos.
- API FastAPI real e PostgreSQL descartável local com dados sintéticos; container criado para esta verificação foi removido. Isso não homologa OIDC/MFA/Supabase/storage remotos.
- A espera de permissões no teste passou a 30 s por causa da hidratação lenta do WebKit local; continua sendo uma espera por estado observável. `git diff --check` PASS (exit 0).
- A mudança ainda não tem CI no SHA atual. Não houve promoção de requisito nem alteração dos percentuais: global `33/112 MUST = 29,5%`; cobertura total `51/174 = 29,3%`; Web piloto `20/59 MUST = 33,9%`.
- Próximo passo Web: auditar os MUST ainda sem verificação completa e validar a alteração em CI quando o dono integrar/publicar a fatia, conforme a regra de que executores não fazem push/PR/merge.


## FE-04-02 — filtro visível de prioridade (2026-12-21)

- Gap encontrado: `ProcessesListPage` já mantinha `priority` no estado e encaminhava o parâmetro, mas não oferecia controle para o usuário alterar a prioridade.
- Correção: adicionado seletor acessível com urgente, alta, média e baixa; “Todas as prioridades” limpa o filtro. A opção baixa envia `priority=low` à API comum.
- EVIDENCE: E2E autenticado local com FastAPI/PostgreSQL sintéticos — Chromium `1/1 PASS` (14,4 s), Firefox `1/1 PASS` (12,4 s), WebKit `1/1 PASS` (37,0 s). Confirma resposta vazia e mensagem de nenhum resultado. O WebKit exige espera das permissões antes de dispensar o onboarding tardio.
- EVIDENCE local final: lint exit 0; typecheck exit 0; testes dirigidos `tests/fe20-35-process-list-responsive.test.ts` e `tests/process-service.test.ts` `6/6 PASS`; build exit 0 com avisos de bundler não silenciados.
- Não houve promoção a `CI_VERIFIED`: backend é sintético local e não há CI para o diff atual. O seletor de prioridade tem evidência local; FE-04-02 fica `PARTIAL` porque o contrato atual não esclarece origem e semântica do prazo. Progresso formal não muda: global `33/112 MUST = 29,5%`, Web piloto `20/59 MUST = 33,9%`.

- Auditoria adicional do requisito: o filtro de prazo está sem contrato. `GET /api/v1/casos` aceita q, status, priority, responsible_id, court e subject; `CaseItem` não oferece prazo. Não criei filtro local que possa omitir casos fora do limite de 100 itens. FE-04-02 fica `PARTIAL` até decisão de produto e definição da origem/semântica em contrato autorizado. A ausência do parâmetro comprova a lacuna atual, mas não determina sozinha que a solução deva ser do backend.
## FE-09-01 — contrato do serviço de minutas (21/12/2026)

- EVIDENCE: `npm --workspace apps/web run test -- --run tests/legal-draft-service.test.ts` — 1 arquivo, 2/2 testes PASS (exit 0).
- EVIDENCE: `npm --workspace apps/web run typecheck` PASS (exit 0); `npm --workspace apps/web run lint` PASS (exit 0).
- O teste confirma leitura de modelos, minutas e versões pelo cliente comum com schemas Zod, além de criação/edição com `Idempotency-Key` distintas.
- EVIDENCE: Frontend gates PR [50923758655](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50923758655), SHA `2220bca`: job Web `success`, incluindo typecheck, testes unitários/contratuais, lint, build, E2E público, axe/teclado e Lighthouse. FE-09-01 promovido para `CI_VERIFIED`.

## Atualização de aceite Web — 21/12/2026

- FE-09-02 e FE-09-06 foram promovidos de `LOCAL_VERIFIED` para `CI_VERIFIED` com base no job Web do Frontend gates PR [50925358220](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50925358220), SHA `ae44856`.
- EVIDENCE: `tests/fe14-23-legal-drafts-integrity.test.ts` (`3/3 PASS`) cobre a página indisponível sem consulta direta a Supabase/serviços legados; `tests/legal-draft-service.test.ts` (`2/2 PASS`) confirma uso do cliente comum e schemas. `tests/fe16-11-legal-drafts-visual-integrity.test.ts` (`3/3 PASS`) e `tests/pilot-screen-state-matrix.test.ts` (`20/20 PASS`) cobrem o bloqueio de completude do editor/fila. A suíte Web completa passou `120 arquivos / 336 testes`; typecheck, lint, build, E2E público, axe/teclado e Lighthouse também passaram.
- Percentuais recalculados pela matriz: MUST global `53/112 = 47,3%`; Web `46/66 = 69,7%`; cobertura verificada da matriz `71/174 = 40,8%`.
- Limite: os testes verificam o comportamento e a comunicação do frontend. Não homologam FastAPI hospedado, OIDC/Supabase real, MFA, armazenamento remoto ou decisões jurídicas reais. O workflow geral terminou com falha somente no job iOS nativo: o simulador ficou em `Waiting on Data Migration` e o driver Maestro excedeu o timeout de inicialização.

## FE-09-04 — alinhamento dos estados de citação ao contrato compartilhado

- Causa reproduzida: `apps/web/src/modules/legal-process/contracts/evidence-matrix.ts` usava estados transliterados (`NAO_CONFIRMADA`, `SUBSTITUIVEL`), enquanto `@dz23/contracts` define `NÃO CONFIRMADA`, `SUBSTITUÍVEL` e demais valores canônicos. A matriz Web rejeitava respostas válidas do contrato compartilhado com `invalid_enum_value`.
- Correção local: a matriz e o contrato de minutas agora reutilizam `CitationStateSchema`; o componente usa o tipo compartilhado e compara/renderiza os oito estados canônicos. O estado mostrado continua vindo da resposta do validador.
- EVIDENCE local: teste de regressão `tests/evidence-matrix.test.ts` `5/5 PASS` (inclui todos os estados canônicos e rejeição da variante transliterada); typecheck PASS; lint PASS; build PASS (exit 0). O build manteve avisos existentes de importação estática/dinâmica Supabase e diretivas `use client` em dependências.
- Estado: `CI_VERIFIED` para o contrato e o comportamento do frontend. EVIDENCE: Frontend gates PR [50935273822](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50935273822), SHA `79156c2`; job Web `success` com typecheck, testes unitários/contratuais, lint, build, E2E público, axe/teclado e Lighthouse. Localmente, teste focal `5/5 PASS`, typecheck, lint e build PASS. O workflow geral ainda estava em andamento em Android/iOS e E2Es autenticados ao promover o item. Validador jurídico real, MFA e autorização server-side não foram homologados.
- Limite: FastAPI real não foi confrontada; CI verifica o contrato frontend e não homologa backend nem persistência real. O workflow total ainda estava em execução nos jobs autenticados Firefox/WebKit e E2E Android/iOS na última consulta.
- Percentual formal recalculado a partir da matriz: global `51/112 MUST = 45,5%`; Web FE-01–FE-12 `44/66 MUST = 66,7%`.

### FE-05-02 — resposta inválida antes da renderização (2026-12-23)
- `apps/web/tests/process-detail-response-render.test.tsx` exercita apiRequest → processService → useProcess → ProcessDetailsPage com HTTP 200 sem `id`; confirma `ApiClientError.kind=invalid_response`, tela de erro e ausência do título malformado no DOM.
- Evidência local: Vitest focal 1/1; suíte Vitest 123 arquivos/348 testes; ESLint completo e focal; typecheck; build; E2E público recente 92/92 (sem alteração de produção nesta fatia). Revisor independente local confirmou nenhum achado restante.
- Sem promoção `CI_VERIFIED` até a conclusão dos gates remotos deste SHA.

### Correção do smoke iOS acionado pelo CI (2026-12-23)
- No SHA `7c77e18`, Web, Desktop, Android e E2E autenticado Chromium/Firefox/WebKit passaram; o workflow global falhou apenas no smoke iOS porque Maestro não resolveu a asserção do título “Acesso seguro”. O screenshot e a hierarquia de acessibilidade anexados mostram o título visível; o campo “E-mail profissional” também está exposto e é o próximo alvo do fluxo.
- Alterado somente `apps/mobile/e2e/maestro/login-unavailable-ios.yaml` e seu teste estrutural: o gate espera/asserta o campo de e-mail e conserva submissão, mensagem fail-closed e verificação do estado de login. Código do app móvel não alterado.
- EVIDENCE final: Frontend gates [51361048461](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51361048461) e Backend gates [51361048464](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51361048464), SHA `f4d6e1bc036bca09e4583880e6272ea3b6ee2578`, ambos `completed/success`. Jobs Web, testes autenticados Chromium/Firefox/WebKit, Android Maestro, iOS Simulator, Desktop e backend passaram.
- Esta correção é de confiabilidade do smoke; não altera a matriz nem o percentual. Snapshot formal existente: global `61/112 MUST = 54,5%`; Web completo `60/85 MUST = 70,6%`; Web piloto `47/66 MUST = 71,2%`. Nenhum desses percentuais equivale à homologação de serviços remotos, identidade real, leitor de tela manual ou conclusão do objetivo Web.

### FE-10-08 — fila de aprovação depende do contrato de backend (2026-12-23)
- Auditoria da matriz encontrou aceite superestimado: a `LegalDraftsPage` renderiza aviso estático online/offline e não consulta fila. `legalDraftService.getDrafts()` faz GET `/api/v1/minutas` com `DraftListSchema`, mas isso não define nem valida a leitura da fila de aprovação. Em `apps/web/src/contracts/index.ts` não há operação GET de fila; aprovação e exportação são POST com `verifiedAgainstApi: false`, e não foi encontrada rota de minutas/aprovações no FastAPI.
- Corrigi `docs/frontend/ACEITE.csv`: FE-10-08 passa a `BLOCKED_BY_BACKEND`, porque não existe contrato autorizado que permita ao frontend distinguir falha de sessão, permissão, indisponibilidade e resposta inválida. Não criei endpoint nem simulei estados como funcionamento real.
- Percentuais não mudam: global `61/112 MUST = 54,5%`; Web completo `60/85 MUST = 70,6%`; Web piloto `47/66 MUST = 71,2%`. O item já não integrava o numerador verificado.
- Próxima condição de aceite: contrato GET versionado e implementado pelo backend; depois, query tenant-scoped no frontend e E2E das respostas 401/403/5xx/200 inválida contra API de teste, mantendo autorização real pendente até homologação.

### FE-08-03/04 — configuração e controle da sala dependem do contrato (2026-12-23)
- Auditoria da matriz encontrou mais dois estados superestimados: `DebateRoomTab` exibe descrições dos quatro papéis e estado indisponível, mas não apresenta controles para papéis/tetos, pausa, retomada, cancelamento ou intervenção; também não envia `Idempotency-Key`.
- Corrigi `docs/frontend/ACEITE.csv`: FE-08-03 e FE-08-04 passam a `BLOCKED_BY_BACKEND`. A UI não anuncia execução ou custo e não inventei contratos para os controles.
- Percentuais formais permanecem global `61/112 MUST = 54,5%`, Web completo `60/85 MUST = 70,6%` e Web piloto `47/66 MUST = 71,2%`, pois `LOCAL_VERIFIED` não integra o numerador PASS/CI_VERIFIED.
- Desbloqueio: backend deve fornecer configuração/catálogo autorizado e contrato tenant-scoped de sessão com tetos, limite de rodadas, ações idempotentes e estados de intervenção; então implementar e testar a UI e validar os contratos.

### FE-01-07 — scripts raiz e E2E nativos comprovados em CI (2026-12-23)
- Frontend gates [51377758780](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51377758780), SHA `cacc7dc96e43b4078bdb40da3f960715832e6306`, `completed/success`; Backend gates [51377758649](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51377758649), mesmo SHA, `completed/success`.
- `frontend.yml` executou na raiz `npm run typecheck`, `npm test -- --run`, `npm run lint` e `npm run build`. Jobs nativos Android Maestro e iOS Simulator concluíram com sucesso, além dos testes estruturais Mobile, Desktop, Web e E2E autenticado nos três browsers.
- FE-01-07 promovido de `LOCAL_VERIFIED` a `CI_VERIFIED`. Atualização formal: global `62/112 MUST = 55,4%`; cobertura da matriz `80/174 = 46,0%`; Web completo `61/85 = 71,8%`; Web piloto `48/66 = 72,7%`.
## Reconciliação local W-1 — referência atual

- Matriz atual com 121 requisitos MUST de Web, 5 de celular e nenhum de desktop. A contagem formal para esta referência é Web 0/121, celular 0/5 e desktop sem denominador. Há ainda 3 MUST de piloto/fechamento e 5 de escritório, registrados separadamente.
- O percentual histórico de 69/85 refere-se a uma matriz anterior. Não deve ser transferido para a nova referência sem vincular cada evidência ao SHA entregue e ao portão correspondente.
- A preparação de RQ-48 está implementada localmente com o acesso às operações desligado. A habilitação depende de validação do backend e revisão sensível conforme o GOAL.
- Estimativa condicional de 3 a 6 dias úteis para W-1 e 8 a 14 semanas para homologação Web. Risco principal é a disponibilidade das revisões e da integração real do backend.

### Verificações locais adicionais

- Typecheck, lint e build Web passaram. O build verificou oito páginas estáticas. A suíte integral de testes foi interrompida sem resultado final.
- Seis arquivos focados de piloto, PWA e filtro de processos passaram com 42 testes. E2E de PWA passou em desenvolvimento e no build local. Acessibilidade automática das oito páginas públicas passou em 390 e 1440 px.
- O filtro de prazo continua parcial. A proposta de evolução Visual Law está em `docs/concorrencia/IRIS_VISUAL_LAW_PROPOSTA.md` e aguarda revisão para inclusão no plano aprovado.
- Sem novo SHA entregue ou CI verificada. Os indicadores e portões formais permanecem inalterados.
### Reconciliação de processos e site público

- O filtro de prazo confirmado possui contrato proposto com datas civis válidas e limites inclusivos. A interface e o cliente respeitam o estado de homologação da API.
- A recuperação de mutações preserva recibos terminais até reconhecimento explícito no contexto atual. A consulta é manual. O protocolo de idempotência, isolamento e reconciliação segue desligado até implementação e homologação no servidor.
- A terceira medição local de Lighthouse atingiu a meta nas cinco rotas públicas. Ver `docs/frontend/LIGHTHOUSE_W1_LOCAL.md` para resultados e limites.
- A revisão independente local confirmou as correções de reconhecimento e registrou que uma repetição deliberada após reconhecimento ainda exige proteção de negócio no servidor.
- A proposta Visual Law permanece em `docs/concorrencia/IRIS_VISUAL_LAW_PROPOSTA.md`. O Plano Mestre protegido permanece intacto.
- Indicador formal inalterado, Web 0/121, celular 0/5, computador sem denominador e total 0/134 MUST. A referência histórica 69/85 usa outra matriz. Nenhum portão foi aprovado.
- Estimativa condicional de W-1 de 3 a 6 dias úteis e de homologação Web de 8 a 14 semanas. O risco principal é a integração real e a disponibilidade de revisão independente e CI no SHA entregue.
