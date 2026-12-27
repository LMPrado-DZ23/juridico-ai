# CHECKPOINT — estado vivo do juridico-ai

## Checkpoint — prazo confirmado, navegação e tour

- Com autorização do dono, o filtro considera o mesmo prazo confirmado por advogado, vigente e da empresa autenticada. Os limites são datas civis inclusivas. Foram acrescentados testes de datas inválidas, limites e isolamento entre empresas.
- A lista preserva filtros em memória ao voltar da ficha, com limpeza por identidade. A ficha abre o inventário pela aba correta. O tour abre o formulário de criação quando há permissão e orienta os passos seguintes.
- Referências do debate exibem página e versão quando disponíveis. A guarda de matriz passa a exigir passos específicos de CI para instalação, testes e scripts raiz.
- Typecheck passou. Testes focais de navegação e prazo passaram (28/28), assim como tour e referências (14/14), guarda (21/21) e testes focais de backend com PostgreSQL isolado. A revisão independente local foi estática. O E2E de navegador não concluiu localmente por timeout na inicialização do Vite e aguarda CI autenticado.
- A comprovação de CI anterior vale para o SHA 02c735a. Para o novo código, o indicador formal permanece Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%) até CI no SHA entregue. G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada e a revisão exigida pelo plano.

## Checkpoint — CI concluído do inventário e PWA

- [Frontend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52158807889), [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52158807969) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52158807870) passaram no SHA 02c735afcace123fb9e1e618c934fbaa91c86136.
- Os jobs nativos Android e iOS falharam inicialmente por indisponibilidade dos dispositivos. A repetição dos jobs falhos passou. FE-01-02/03/04 usam o SHA verificado.
- Web 3/121 (2,5%), celular 0/5 (0%), computador sem MUST, total 3/134 (2,2%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.

## Checkpoint — inventário, PWA e foco do menu

- O inventário rejeita contagens incompatíveis e informa arquivos com falha ou ilegíveis. A consulta utiliza a identidade e a precondição de empresa esperadas.
- A PWA repete o registro após falha, respeita o carregamento da página e preserva o foco durante nova tentativa. O menu desktop transfere o foco ao controle substituto.
- Testes focais e revisão independente local concluídos. A tentativa de teste completo local foi interrompida após demora; a suíte completa será verificada no CI. Registro PWA em navegador de produção ainda requer homologação específica.
- O [CI anterior](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52152806714) passou no SHA bcc138b. O código novo requer nova comprovação de build, lint e tipos.
- Indicador formal desta fatia Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é homologação integrada.

## Checkpoint — CI verde do seletor nativo e das correções anteriores

- [Frontend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52152806714), [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52152806750) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52152806709) passaram no SHA bcc138b2cf98245ea36c0ae1bc2cc415b9988bbe.
- FE-01-02, FE-01-03 e FE-01-04 registram build, lint e typecheck nesse SHA. A guarda valida a promoção no commit de metadados.
- Web 3/121 (2,5%), celular 0/5 (0%), computador sem MUST, total 3/134 (2,2%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é homologação integrada e revisão independente.

## Checkpoint — regressão estrutural do seletor de arquivo

- O [CI Web de 3d3cde3](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52149247289) falhou em um teste estrutural que ainda exigia `role="button"` após a troca por botão nativo. Os E2E públicos e autenticados nos três navegadores passaram.
- O teste agora verifica o botão nativo, nome acessível, ausência de botões aninhados e a allowlist. A suíte focal passou 3/3. O novo SHA aguarda CI.
- Indicador formal Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é homologação integrada.

## Checkpoint — upload, abas, aprovações e instalação

- Captura da oferta PWA em memória no componente raiz, validação do nome de upload, controles nativos de arquivo e proteção contra conclusão tardia de envio. A aba do processo acompanha o roteador e preserva busca e fragmento.
- A leitura da versão aprovada valida empresa, minuta e hash, limita paginação e rejeita duplicatas. O contrato de resposta com payload canônico ainda exige confirmação da API real.
- Typecheck, lint e build locais passaram. Testes focais de upload, abas, instalação e aprovações passaram; E2E público passou em porta dedicada. A primeira tentativa na porta padrão teve respostas 404 e foi interrompida.
- Revisão independente local identificou problemas de teclado, concorrência e identidade; as correções receberam testes focais. Homologação visual e integração real das aprovações continuam pendentes.
- O [CI anterior](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52143331216) e os respectivos gates de backend e guarda passaram no SHA afff41f. Os insumos executáveis mudaram nesta fatia, portanto a evidência anterior não comprova o novo SHA.
- Indicador formal desta fatia antes do CI Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é homologação integrada e revisão exigida.

## Checkpoint — CI verde da ajuda, instalação e menu

- [Frontend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52141228006), [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52141228091) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52141228016) passaram no SHA 35bef4f15f80d1800866642749b28c3fdaa852a1.
- Build, lint e typecheck foram registrados em FE-01-02/03/04. A guarda do novo SHA validará as referências.
- Web 3/121 (2,5%), celular 0/5 (0%), computador sem MUST, total 3/134 (2,2%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada e a revisão exigida.

## Checkpoint — acessibilidade da ajuda, instalação e menu

- Corrigidos o alerta de busca inválida após busca válida, a comunicação e o foco após instalação PWA e a semântica do menu móvel.
- O [CI anterior](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52133779603) passou no SHA 2fb9c09. As três linhas de build, lint e tipos precisam ser revalidadas no SHA desta fatia. A guarda exige equivalência dos insumos executáveis.
- Indicador formal da nova fatia Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada e a revisão exigida pelo plano.

## Checkpoint — três verificações de CI registradas

- FE-01-02, FE-01-03 e FE-01-04 registradas como CI_VERIFIED no SHA 2fb9c0907ed786e3d209881e3ecb59de0ab86cf7, com [Frontend gates](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52133779603) concluído com sucesso. O SHA contém os mesmos insumos executáveis desta atualização de matriz.
- [Backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52133779639) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52133779610) passaram. A guarda validará a promoção no novo SHA.
- Web 3/121 (2,5%), celular 0/5 (0%), computador sem MUST, total 3/134 (2,2%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é homologacão integrada e revisão exigida pelo plano.

## Checkpoint — filtro de prazos confirmados FE-04-02

- Backend autorizado pelo proprietário implementa confirmação e revogação por advogado, auditoria, RLS e filtro por intervalo inclusivo. A identidade da operação é o UUID, permitindo atos distintos na mesma data.
- Interface integrada com estados de acesso, paginação e confirmação humana. Migração 017 ainda requer teste PostgreSQL e E2E no CI do SHA entregue. Sem deploy ou aplicação em produção.
- O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52125524212), [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52125524256) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52125524209) do SHA a9df3d0 passaram. A promoção das três linhas elegíveis requer SHA equivalente à entrega atual.
- Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). Proposta de promoção Web 3/121 (2,5%) e total 3/134 (2,2%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é homologação integrada e revisão exigida pelo plano.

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

- Com autorização do proprietário, a busca consulta todos os casos da empresa por POST /api/v1/casos/busca. O termo fica no corpo, com limite de 3 a 120 caracteres. A resposta traz até oito resultados e o total da mesma consulta.
- A API usa a empresa autenticada, exclui registros removidos e retorna somente identificador, título e número. Os testes de integração cobrem acesso, precondição, limites e pesquisa literal.
- A interface diferencia sessão expirada, falta de permissão e mudança de empresa. O cliente HTTP classifica 400 como validação. A revisão independente apontou correções incorporadas.
- Ruff, typecheck, lint focal e testes locais passaram. A suíte de API local passou com 154 testes e um aviso de limpeza de diretório temporário do Windows. Os testes PostgreSQL e E2E autenticados aguardam CI deste SHA.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. O custo da busca em grandes volumes ainda precisa de medição.


## Checkpoint — privacidade da busca global

- A busca filtra os registros já autorizados no navegador. O texto digitado não segue na URL. O contrato existente retorna até 100 casos recentes e a interface informa a limitação quando há mais registros.
- Busca completa em todas as páginas requer contrato de backend que receba o termo fora da URL. Não foi implementado nesta fatia.
- Três testes focais, typecheck e lint passaram. O E2E atualizado aguarda CI deste SHA.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas.


## Checkpoint — busca global de processos

- A busca global reúne páginas e processos autorizados, usando o contrato existente de processos. A consulta aguarda identidade e empresa válidas e é desativada sem rede. A troca de identidade fecha e limpa a busca.
- Foram incluídos estados de carregamento, erro, ausência de resultados e contagem acessível. A listagem limita a prévia a oito resultados.
- Typecheck, lint focal e 13 testes locais passaram. O novo E2E autenticado aguarda CI no SHA desta fatia.
- O SHA anterior 59eae28 teve [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52113592365), [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52113592189) e [guarda](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52113592334) aprovados.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. A aprovação formal da matriz e a revisão externa permanecem pendentes.


## Checkpoint — CORS e precondição de empresa autorizados

- O proprietário autorizou a fatia específica de backend. CORS aceita `X-Expected-Company-Id` somente nas origens configuradas. O servidor compara o UUID com a empresa resolvida pela identidade e associação ativa antes de executar a operação. O cabeçalho não seleciona empresa.
- Entrada inválida ou duplicada recebe 400; contexto divergente recebe 409. Clientes antigos sem o cabeçalho mantêm o comportamento anterior.
- Ruff e formatação passaram. 136 testes unitários e de contrato passaram localmente. A revisão independente examinou o diff e não identificou bloqueador. Os testes novos com PostgreSQL e E2E autenticado aguardam CI do SHA enviado. O banco local de teste não está configurado.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. A homologação e a aprovação formal da matriz continuam necessárias.

## Checkpoint — orientação e foco das chaves de acesso

- Login usa “Entrar com chave de acesso” e “Entrar com senha”. O cadastro oferece “Criar chave de acesso” e “Agora não”. O guia explica as opções oferecidas pelo navegador para aparelho local e celular.
- A segurança da conta encaminha o foco na confirmação, no desafio e nos cancelamentos. Falhas de consulta e atualização da lista têm estados distintos e permitem nova consulta. A interface conserva a última chave conforme o contrato existente.
- Revisões independentes apontaram perdas de foco e mensagens ambíguas. As correções foram cobertas por testes de componente, incluindo rejeição do autenticador, falha de remoção e falha ao atualizar a lista. Typecheck, lint focal e 53 testes passaram localmente. WebAuthn real e homologação do provedor permanecem sem verificação nesta fatia.
- [CI de ba00350](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52105445236) aprovou Web, E2E público, Chromium autenticado, Android, iOS e desktop. Firefox e WebKit autenticados falharam no preflight já registrado. CI do novo SHA pendente após envio.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a integração autenticada e a revisão externa.

## Checkpoint — identidade visual na autenticação

- Login, cadastro, recuperação, retorno Google e estados de onboarding/MFA usam o SVG oficial com proporção preservada. O metadado institucional também aponta para a marca oficial.
- E2E local em Chromium e Firefox passou em 20 casos, cobrindo cinco rotas em 390 e 1440 px. Typecheck, lint focal e 11 testes unitários passaram na validação anterior ao ajuste final dos testes de navegador. A revisão independente local examinou o diff e apontou a necessidade da verificação no navegador, agora executada.
- O CI do SHA anterior `d1a4665` aprovou backend e matriz. O CI desta fatia será conferido após o envio. A autenticação Firefox/WebKit permanece dependente da correção de preflight no backend e as revisões externas seguem pendentes.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a integração autenticada e a revisão externa.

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
- Ajuda e configurações tiveram componentes separados dos módulos de rota. Typecheck e lint focal passaram. O E2E FE-PORTAL-02 passou em Chromium com API e provedor sintéticos em origens distintas (1/1). A primeira tentativa não iniciou por portas ocupadas. Build e testes completos devem ser confirmados no CI do novo SHA.
- Indicador oficial Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). Produto 0/66 em matriz separada. G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão independente.

## Checkpoint — retorno ao portal após expiração e SEO

- Base `e3cb10d`. [Guard](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52075173002) e [backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52075172997) passaram. O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52075172964) passou em Chromium autenticado, Android e desktop. A suíte unitária falhou em uma asserção textual de SEO desatualizada; agora confere os metadados do helper de ajuda. Firefox e WebKit continuam com a falha de preflight já registrada.
- O aviso de sessão inválida preserva o destino interno permitido em memória e abre o login pelo roteador. O E2E cobre expiração durante navegação real no portal, login e retorno ao processo. Chromium passou com provedor e API sintéticos em mesma origem. Integração real permanece pendente.
- Typecheck local passou. Quatro arquivos focais passaram com 34 testes, e o lint focal passou. A revisão interna funcional ficou parcial pela cobertura da nova tentativa. Qwen adversarial e Antigravity seguem pendentes para esta alteração sensível. Estado **aguarda revisão do Claude**, sem integração ao portão.
- Indicador oficial Web 0/121 (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são integração autenticada e revisão independente.

## Checkpoint — filtros de processos e tipagem da página 404

- Base entregue `7fd6c8b`. O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52068241719) falhou no typecheck por acesso direto a `globalNotFound`; a correção verifica a presença da propriedade. Backend e guard passaram nesse SHA. Firefox e WebKit mantêm a falha de integração autenticada já registrada.
- FE-04-02 amplia a cobertura de seleção, combinação e limpeza dos filtros e do teclado nos seletores reais. Responsável removido de catálogo completo é limpo. Em erro ou resposta possivelmente truncada, o nome da seleção é preservado e há remoção explícita. O prazo segue indisponível até confirmação do contrato.
- Typecheck e lint focais passaram. Testes de filtros e teclado passaram localmente. O teste de seleção real passou 2/2 com `--pool=forks`; a tentativa anterior com threads teve timeout de worker e exit 1. A revisão independente identificou a necessidade de preservar o nome em catálogos parciais, incorporada na correção. A API de filtros segue sem homologação nesta fatia.
- Indicador oficial Web 0/121 (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). Nenhuma promoção de linhas foi feita. G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são a integração autenticada e a revisão independente exigida.

## Checkpoint — navegação pública, portal e filtros

- Base `988fa1b`. [Backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52058436032) e [guard](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52058436101) passaram. No [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52058436029), Web, Chromium, Android, iOS e desktop passaram. Firefox e WebKit autenticados falharam no preflight do cabeçalho de empresa. O fluxo requer ajuste backend autorizado e testado.
- A página 404 pública oferece busca nativa na ajuda e links úteis. A ajuda renderiza buscas no servidor, marca URLs de busca como noindex e remove o termo da URL após hidratação. O aviso orienta a evitar dados pessoais. A infraestrutura ainda pode registrar a query inicial.
- O parser e o serializador preservam termos textuais numéricos e booleanos. Parâmetros q repetidos são rejeitados. O retorno ao portal após login aceita apenas caminhos internos permitidos. A lista de processos deixa de tratar Todos como filtro ativo.
- Lint focal e typecheck passaram. A suíte focal de cinco arquivos passou com 30 testes antes do ajuste final do serializador; o parser final passou 13 testes. E2E 404 em Chromium, Firefox e WebKit passou, incluindo navegação sem JavaScript em execução anterior. HTML HTTP confirmou index na ajuda e noindex nas buscas. Revisão independente local aprovou o fluxo revisado. Homologação do portal autenticado real e do filtro de prazo permanece pendente.
- Indicador oficial Web 0/121 (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Riscos principais são a integração autenticada e as revisões exigidas.


## Checkpoint — sessão, retorno ao login e prioridade fiscal

- Base `ed6ed35`. O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52054617173) passou em typecheck, testes, build, Chromium, Android, iOS e desktop. Firefox e WebKit falharam no E2E autenticado por preflight do cabeçalho de empresa. Backend e guard passaram nesse SHA.
- A sessão inicial e os eventos posteriores agora limitam a espera visual da confirmação MFA. Respostas tardias exigem a geração vigente e a verificação normal. A troca de identidade limpa perfis e dados de negócio. O login conserva apenas caminhos internos permitidos em memória, com expiração e consumo único.
- Testes focais do hook (16/16) e do destino (17/17) passaram com provedores simulados. Lint focal e typecheck passaram após AUTH-04B. A revisão independente aprovou a espera visual e a invalidação por geração nos cenários testados. Uma operação que nunca resolve permanece pendente internamente e não é repetida automaticamente pelo evento online. Homologação com provedor real segue pendente.
- A correção do preflight exige ajuste no backend e teste da precondição de empresa. A autorização específica para ampliar W-1 permanece pendente. Qwen flash adversarial e Antigravity permanecem sem revisão concluída por indisponibilidade de roteamento e execução.
- A prioridade fiscal segue ADR-022 e §33, com `open_notas_br` como motor próprio e OpenNota e Fiscal Contora como alternativas. Cotas usam unidades diferentes. Não há emissão real habilitada.
- Indicador formal Web 0/121 (0%), celular 0/5 (0%), computador sem MUST e total 0/134 (0%). G-WEB-1 a G-WEB-3 abertos. Estimativa condicional de 3 a 6 dias úteis para W-1 e 8 a 14 semanas para Web. Principal risco é a integração autenticada e a revisão independente exigida.


## Checkpoint — validação de diligências e estados offline

- Base `9009bc4`. Backend [52050419997](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52050419997) e guard [52050419986](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52050419986) passaram. O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52050419971) falhou nos E2E autenticados. A matriz visual encontrou HTTP 404 na fila de aprovação, agora mantida indisponível até confirmação do contrato.
- Revisão independente da diligência identificou validação insuficiente de identificadores, ausência de correlação da resposta e fontes não verificáveis. O contrato proposto passou a validar DVs de CNJ e CNPJ, incluindo CNPJ alfanumérico, correlacionar o valor consultado e exigir fonte HTTPS, conector conhecido e IDs únicos. A rota continua desabilitada.
- Na perda de conexão a diligência limpa a entrada e os resultados e oculta atalhos externos. A lista de processos diferencia consulta pausada de lista vazia. O planejador de preços devolve foco ao perfil após restaurar.
- Lint focal e typecheck passaram. Testes de diligência, identificadores, lista offline e preços passaram em execuções focais após corrigir fixtures inválidas. A primeira rodada falhou por erro de sintaxe e fixtures, corrigidos no código atual. Contratos e isolamento no backend real continuam sem homologação.
- O preflight de processos permanece bloqueado pela configuração CORS do backend. A correção deve incluir validação da empresa no servidor. Foi solicitada decisão do dono para ampliar o escopo de W-1.
- Indicador formal Web 0/121, celular 0/5, computador sem MUST e total 0/134, todos 0%. G-WEB-1 a G-WEB-3 abertos. Estimativa condicional de 3 a 6 dias úteis para W-1 e 8 a 14 semanas para Web. Risco principal é integração autenticada e revisão independente exigida.
## Checkpoint — regressões de foco e diagnóstico de CI

- SHA `25cad40`. [Backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52047985704) e [guard](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52047985667) passaram. [Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52047985779) apresentou falhas nos E2E autenticados.
- Firefox e WebKit não receberam a lista de casos. O trace registrou a requisição com X-Expected-Company-Id e falha de rede. Uma verificação local do preflight no FastAPI retornou HTTP 400, Disallowed CORS headers, com a origem de CI e os cabeçalhos authorization e x-expected-company-id. A correção requer incluir esse cabeçalho na lista CORS do backend e testar a precondição no servidor em W-2. O escopo W-1 não altera o backend.
- Chromium chegou à matriz visual e encontrou dois títulos iguais. O teste agora procura o título de nível 1. A revisão independente local de PWA e filtro de prazo apontou perda potencial de foco. Foram adicionados retorno de foco e testes de regressão. A recuperação assíncrona do PWA e a restauração do planejador de preços também foram ajustadas.
- Lint focal passou após formatação. Os 32 testes focais anteriores à última correção de foco passaram. A nova rodada verifica essa correção. Navegador real e leitor de tela continuam pendentes.
- Indicador formal Web 0/121, celular 0/5, computador sem MUST, total 0/134, todos 0%. Portões G-WEB-1 a G-WEB-3 abertos. Estimativa condicional W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a integração autenticada com o backend e a revisão exigida.
## Checkpoint — diligências, ajuda e atualização PWA

- Base `708b796`. O CI Web anterior [52043409070](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52043409070) apresentou falhas no E2E autenticado. O harness agora aguarda a hidratação do cabeçalho antes de instalar a sessão. A eficácia da correção depende do novo CI.
- Preparada a interface de diligências com validação de entrada e resposta vinculada à empresa e ao modo. A rota proposta é `POST /api/diligencia`. O contrato permanece desabilitado até confirmação do backend. A interface limpa resultados ao mudar o termo ou perder conexão.
- A ajuda ganhou anúncio de resultados e navegação por teclado. O aviso PWA permite nova tentativa, trata ausência de conexão e evita respostas antigas após troca de controlador.
- Lint focal, typecheck e 28 testes focais passaram, todos com código 0. Os testes PWA e de diligência usam simulações. Homologação em navegador e backend real seguem pendentes. Revisões locais de PWA e diligências apontaram correções incorporadas.
- A prioridade fiscal permanece no ADR-022, com motor próprio primeiro, OpenNota e Fiscal Contora como alternativas. A comparação comercial deve considerar unidades distintas e cotas vigentes. Nenhuma emissão foi habilitada.
- Indicador formal frontend Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). Portões G-WEB-1 a G-WEB-3 abertos. Estimativas condicionais W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. Risco principal é a homologação integrada e a revisão independente exigida.
- Próximo passo verificar a CI do SHA entregue e corrigir as falhas reais antes de promover evidências.

## Correções de integração Web e primeira pintura

- Base `9ad5b2e`. Backend [52018628420](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52018628420) e guard [52018628431](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52018628431) passaram. O [frontend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52018628545) falhou em E2E autenticado e Lighthouse.
- O relatório autenticado mostrou que o contrato de processos estava fechado antes de chamar a API. A execução de integração agora pode exercitar o FastAPI sintético exclusivamente em desenvolvimento com sinalizador explícito e endereço local fixo. Produção permanece fechada. A homologação do contrato completo continua pendente.
- Relatórios Lighthouse desse SHA mostraram LCP mediano de aproximadamente 3,9 s na página inicial e 3,5 s em áreas jurídicas. A divisão do LCP atribuiu a maior parte ao atraso de renderização do texto. O build agora prepara a hidratação das oito páginas estáticas após a primeira oportunidade de pintura e remove pré-carregamentos de módulos dessas páginas. Os limites Lighthouse não mudaram.
- Build local completo passou, incluindo validação das oito páginas. O menu móvel de uma página pré-renderizada abriu em Chromium sem erros de página. Teste de ambiente sintético 2/2 e teste de transformação HTML 2/2 passaram. Typecheck passou e lint focal passou. O lint geral mantém um aviso anterior de hooks.
- Novo CI e medição de desempenho após a mudança permanecem pendentes. Indicador frontend Web 0/121, celular 0/5, computador sem MUST, total 0/134. Portões abertos. Estimativa condicional Web 8 a 14 semanas e W-1 3 a 6 dias úteis após correções e revisão. Risco principal é a homologação E2E integrada.

## CI do SHA 0a9393f

- Backend e guard têm resultados no [CI backend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52012964765) e [guard](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52012964747). O guard passou. A consulta do resultado final de backend ainda precisa ser repetida após falha de conexão com GitHub.
- O [CI frontend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52012964770) falhou. Typecheck, testes unitários, build, E2E público e Android/iOS passaram no run. Lighthouse reprovou desempenho e LCP. E2E autenticado nos três navegadores acumulou falhas e terminou cancelado no limite de tempo.
- A instrumentação local acrescenta relatórios Lighthouse e de E2E autenticado ao artefato do CI. A execução autenticada para na primeira falha para preservar diagnóstico, mantendo todos os testes na execução sem falhas. A tentativa de separar imports de autenticação foi revertida após teste de concorrência falhar.
- Ainda não há CI verde integral nem novo portão fechado. Os indicadores formais permanecem Web 0/121, celular 0/5, computador sem MUST, total 0/134 na matriz frontend. Estimativa condicional Web 8 a 14 semanas, W-1 3 a 6 dias úteis após correções e revisão. Riscos principais são E2E autenticado e desempenho público.

## Revisão fiscal 26/12/2026

- SHA `67353ad` enviado à branch `fatia/passkeys-webauthn`. Backend [52012006658](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52012006658) e guard [52012006522](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52012006522) passaram. O [CI frontend](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52012006504) ainda estava em execução na consulta.
- Revisão independente confirmou FISC-01, FISC-03 e FISC-04 corrigidos localmente. FISC-02 permanece parcial. A consulta exige vínculo autorizado local, mas a origem persistida e a associação remota ainda precisam de homologação. Os 64 testes focais passaram na revisão. A suíte Python local aprovou 153 testes com um aviso de depreciação. CI do novo SHA pendente.
- Não há emissão habilitada no produto. Persistência dos vínculos e da reconciliação, homologação com os fornecedores e autorização de produção permanecem pendentes. Não houve chamadas fiscais reais.
- Indicador formal frontend Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). Matriz de produto separada Web 0/47, celular 0/4, computador 0/1 e total 0/68, todos 0%. Estimativa condicional Web 8 a 14 semanas, W-1 3 a 6 dias úteis após CI e revisão. Principal risco é homologação integrada e dependências de backend.

## Checkpoint 26/12/2026 — entrega fiscal e reconciliação CI

- SHA `5e06a37` enviado a `fatia/passkeys-webauthn`. Backend [52010939069](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52010939069) e guard [52010939067](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52010939067) passaram. O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52010939063) registrou 917 testes aprovados e um teste com asserção antes da conclusão assíncrona. A asserção foi ajustada para aguardar a chamada. O novo SHA ainda precisa de CI.
- Ruff, testes Python locais (exit 0), contrato fiscal Node (4/4), typecheck e lint Web passaram localmente. Lint mantém um aviso anterior de hooks. O teste Vitest focal posterior não iniciou worker no Windows em 60 s e terminou com exit 1. Não há promoção de requisitos por essa execução.
- Motor local, OpenNota e Contora permanecem sem emissão habilitada no produto. A revisão independente da fatia fiscal e homologação real continuam pendentes. Portões Web abertos e estimativas permanecem condicionais.

## Checkpoint 26/12/2026 — provedores fiscais e correção de testes

- Branch `fatia/passkeys-webauthn`. Base entregue `71551d5`. O CI de backend e o guard passaram nesse SHA. O [CI Web](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52008604538) apresentou 15 falhas em testes de autenticação com mocks do contrato anterior. Os três arquivos de teste foram corrigidos e 21 testes focados passaram localmente. A confirmação no novo SHA permanece pendente.
- A prioridade fiscal consta do ADR-022 e da §33. O catálogo distingue o motor próprio `open_notas_br`, OpenNota e Fiscal Contora. Os adaptadores internos exigem política explícita de empresa e provedor. A emissão em produção permanece sem rota pública e sem homologação.
- Web 0/121 MUST (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%) na matriz frontend. Na matriz de produto, separadamente, Web 0/47, celular 0/4, computador 0/1 e total 0/68, todos 0%. A contagem exige PASS ou CI_VERIFIED no SHA entregue. Portões G-WEB-1, G-WEB-2 e G-WEB-3 abertos.
- Estimativa condicional de 3 a 6 dias úteis para W-1 após CI e revisão independente, e 8 a 14 semanas para homologação Web com backend disponível. Riscos principais são a CI integrada, o provedor WebAuthn e a homologação fiscal. As datas precisam ser revistas após o próximo CI.

## Checkpoint 26/12/2026 — passkeys e prioridade fiscal

- Branch `fatia/passkeys-webauthn`, SHA entregue `71551d5`. O PR #11 recebeu o ajuste de sessão dos testes autenticados e formatação no SHA `79e27e5`. Nenhuma alteração foi publicada em produção.
- Backend gates [run 52008604481](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52008604481) passou no SHA `71551d5`. Guard da matriz [run 52008604515](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52008604515) passou. Frontend gates [run 52008604538](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52008604538) estava em execução na consulta.
- API local com 90 testes aprovados e três testes transacionais de recuperação aprovados em PostgreSQL descartável. Web passou typecheck, lint com um aviso anterior e build com pré-renderização de oito páginas. A primeira execução unitária Web teve 16 testes aprovados e três erros de inicialização de workers, portanto falhou. Nova execução está em andamento.
- Passkeys e recuperação têm implementação local com limites documentados em `docs/seguranca/PASSKEYS.md`. Falta homologação WebAuthn real, política de remoção no provedor e integração de step-up às futuras rotas de chave de API e certificado.
- Prioridade fiscal informada pelo dono em `ADR-022`: motor `open_notas_br`, API OpenNota e Fiscal Contora. O catálogo e os adaptadores internos não autorizam emissão. Integração e homologação por empresa continuam pendentes.
- Matriz frontend, contagem oficial de MUST no SHA entregue, sem promoção de linhas por testes locais — Web 0/121 (0%), celular 0/5 (0%), computador sem MUST, total 0/134 (0%). Matriz de produto, separada — Web 0/47 (0%), celular 0/4 (0%), computador 0/1 (0%), total 0/68 (0%). Os demais itens pertencem a portões de piloto, escritório e edição local. Nenhum portão fechado.
- Estimativa condicional mantida do plano — 3 a 6 dias úteis para W-1 após correção de CI e revisão independente, 8 a 14 semanas para homologação Web com backend disponível. Celular e computador seguem os portões anteriores. Riscos principais são CI autenticado, provedor WebAuthn e homologação fiscal. Reestimar com evidências no próximo SHA.

## Checkpoint W-1 — site público e PWA

- Branch de trabalho `fatia/w1-reconciliacao-verificacao`, base `48a15fbbdaa1059175c1173d89e28f9edee4007f`. Alterações ainda locais, sem SHA de entrega.
- O runtime de produção redirecionou `/offline.html` para `/offline`, impedindo a instalação do worker que rejeita redirecionamentos. O recurso passou a usar `/offline`, com hash, tipo MIME, política de credenciais e verificação de integridade preservados. O servidor de desenvolvimento passou a servir os mesmos bytes nessa URL.
- PASS local do E2E Chromium de PWA contra o runtime de produção e contra o servidor de desenvolvimento. A execução de produção utilizou o arquivo estático atualizado no diretório gerado. A verificação HTTP explícita sem redirecionamento foi acrescentada ao teste e ainda requer nova execução.
- Build e typecheck passaram antes dos últimos ajustes de PWA e piloto. Lint passou com um aviso de hooks na fatia de chaves. Regressão focal de piloto, identidade e PWA passou com 39 testes. A suíte integrada continua em verificação.
- Revisão independente do PWA confirmou os hashes e apontou a necessidade de comprovar a URL limpa em runtime. O teste de produção e a consulta HTTP local confirmaram o comportamento no runtime usado, com homologação da hospedagem final ainda pendente.
- A revisão adversarial adicional da fatia de chaves aguarda decisão do proprietário após três rodadas. PR #6 aguardava merge do proprietário na última consulta. Sem aprovação de portão ou push neste checkpoint.
- Indicador formal Web 0/121, celular 0/5, computador sem MUST e total 0/126. Estimativa condicional de 3 a 6 dias úteis para W-1 após desbloqueio e 8 a 14 semanas para homologação Web. Os maiores riscos são a revisão pendente, a integração do plano e a CI no SHA entregue.
- Próximo passo verificar a suíte final, registrar evidências e retomar a fatia de chaves após a decisão. Os valores de chaves bibliográficas permanecem fora do repositório.

## Reconciliação W-1 e segurança RQ-48

- Branch local `fatia/w1-reconciliacao-verificacao`, base `48a15fbbdaa1059175c1173d89e28f9edee4007f`. Alterações locais ainda sem SHA de entrega e sem CI correspondente.
- Preparados contrato tipado e tela administrativa de chaves próprias. A habilitação continua desligada. O servidor deverá comprovar autorização por empresa, vínculo do desafio MFA, uso único e reconciliação de operações incertas entre abas e recargas.
- Revisão independente local de segurança identificou duas limitações condicionadas à habilitação, registradas como RQ48-SEC-01 e RQ48-SEC-02. Revisão local de acessibilidade identificou problemas de foco e validação, com correções e teste de regressão adicionados. Homologação visual e revisões exigidas pelo GOAL continuam pendentes.
- Evidência local de contrato e guardas executada com Node e Python. O ambiente de dependências não concluiu uma instalação limpa e a suíte Vitest apresentou falhas de inicialização de workers. Não há promoção para CI_VERIFIED.
- Matriz frontend atual contém 121 MUST de Web, 5 de celular e nenhum de desktop. Contagem formal nesta referência sem PASS ou CI_VERIFIED válidos para a entrega atual. Portões G-WEB-1, G-WEB-2 e G-WEB-3 permanecem abertos. Revisar a classificação contra a referência protegida antes de qualquer promoção.
- Próximo passo verificar a suíte no ambiente reproduzível e obter as revisões exigidas. Estimativa condicional de 3 a 6 dias úteis para W-1 e 8 a 14 semanas para homologação Web, sujeita a backend, CI e revisões. PR #6 aguarda merge do proprietário.

### Verificações posteriores e auditoria de segurança

- PASS local, exit 0, para `npm --workspace apps/web run lint`, `typecheck` e `build`. Build incluiu prerender das oito páginas públicas e emitiu avisos de empacotamento sobre importações estáticas e dinâmicas.
- PASS local, exit 0, para oito testes Node de contrato e sanitização e 19 testes Python de proteção das matrizes. Vitest focalizado teve 32 testes aprovados em quatro arquivos na execução isolada e três falhas de inicialização de worker. A execução individual da tela de chaves aprovou 25 testes. A suíte completa permanece sem comprovação.
- A instalação limpa não foi concluída. As verificações locais usaram dependências compartilhadas já disponíveis, com versões que podem divergir do lockfile. Nenhuma dessas evidências promove requisitos para CI_VERIFIED.
- A auditoria dos 13 itens está em `docs/frontend/AUDITORIA_SEGURANCA_13_ITENS.md`. Há riscos potenciais em funções comerciais legadas, com implantação não verificada. A correção local de logs restringe campos e mensagens. O encaminhamento de erros brutos dos handlers foi removido e a telemetria sanitizada precisa de revisão.
- Um agente excluiu por engano `apps/web/src/services/logger/console-logger.ts` no checkout `dz23-juridico-ai` e o restaurou pelo índice Git. Não havia cópia anterior desse arquivo, portanto a preservação de eventuais alterações locais anteriores não pôde ser comprovada.
- Permanecem pendentes as revisões Qwen e Antigravity exigidas, CI no SHA entregue e homologação do backend. Não houve push, merge ou publicação.
- Uma segunda tentativa Vitest com Node 22 aprovou 20 testes em seis arquivos. Dois arquivos não iniciaram o worker no prazo e a execução terminou com exit 1. A validação integrada continua pendente.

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


## Landing: fotografia e carrossel ilustrativo

- Branch `fatia/site-composicao-visual`. A imagem editorial foi retirada de trás do painel e aparece inteira em uma seção própria. A prévia do hero agora tem composição sólida e navegação compacta no celular.
- Carrossel integrado na rota pública com cinco funcionalidades, linhas SVG medidas entre anotações e painel, animação de fluxo, troca automática, pausa por foco/hover, controles, teclado e movimento reduzido.
- Chromium local: E2E da demonstração e imagem editorial PASS (1/1); testes de componente e integridade da marca PASS (8/8); lint, Prettier e typecheck PASS. A suíte Web da CI passou com 129 arquivos e 371 testes. Testes de viewport 1440/390 px verificaram navegação e largura sem overflow.
- Revisão independente estática sem achados acionáveis, além de oportunidade de variantes responsivas da foto sem impacto medido. A revisão visual foi local, sem homologação com participantes.
- Frontend gates [825](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51533845899) e Backend gates [791](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51533845831) concluíram verdes no SHA `11609eca79c44c5eb3d0f136ccc1c3d94bc052d2`. Esse checkpoint já está publicado.
- Progresso oficial Web 68/85 MUST = 80,0%, global 69/112 MUST = 61,6%, matriz 88/174 CI_VERIFIED = 50,6%. FE-08-03/04 seguem `LOCAL_VERIFIED` porque a CI com transporte sintético não prova autorização, deduplicação ou auditoria no servidor. Previsão provisória 3–5 dias úteis para os gates visuais restantes do Web e 7–12 para RELEASE_READY, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.


## Composição visual e carrossel da plataforma

- A foto editorial aparece em figura própria na seção da plataforma. A prévia do painel no hero tem fundo sólido e navegação adaptada ao celular.
- Carrossel com cinco abas, painel ilustrativo, anotações conectadas por curvas SVG medidas no layout, fluxo animado, rotação de 6 segundos, pausa e controles por teclado. Movimento reduzido desativa animação e rotação.
- Chromium local em 1440 e 390 px verificou troca de abas, ausência de erros de página e largura sem overflow. Quatro conexões foram medidas no desktop. Linhas ficam ocultas no celular para preservar leitura.
- Progresso oficial Web 68/85 MUST = 80,0%, global 69/112 MUST = 61,6%, matriz 88/174 CI_VERIFIED = 50,6%. Previsão provisória 3–5 dias úteis para gates visuais Web e 7–12 para RELEASE_READY, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.


## Lista de processos e exportação verificadas localmente

- Branch `fatia/fe-04-filtros-processos`. A lista preserva o total retornado, bloqueia exportação incompleta e mantém a seleção de assunto durante filtros. Chaves de consulta de processos e responsáveis incluem identidade e empresa no cache local.
- O catálogo deriva dos casos retornados e pode ser parcial devido ao limite de 100 da API. A interface informa essa limitação. Prazo e catálogo completo dependem de contratos autorizados. FE-04-02 permanece PARTIAL.
- Revisão independente identificou cache de responsáveis sem escopo e catálogo incompleto. Correções aplicadas com testes React Query e aviso de parcialidade. E2E de truncamento aguarda CI.
- Progresso oficial Web 68/85 MUST = 80,0%, global 69/112 MUST = 61,6%, matriz 88/174 CI_VERIFIED = 50,6%. Previsão provisória 3–5 dias úteis para gates visuais Web e 7–12 para RELEASE_READY, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.


## Sala de Debate preparada para integração

- Branch `fatia/fe-08-sala-debate-operacional`. Interface com configuração, sessão, referências, intervenções e controles condicionados a estado validado e capacidades do servidor. Retentativas preservam comando e chave. A aba confere vínculo com processo e aguarda confirmação da chave da operação pelo servidor.
- O contrato interno e o mapeamento exigido estão em `docs/frontend/DEBATE_INTEGRACAO.md`. O backend não expõe motor de debate. A rota sem adaptador permanece indisponível. FE-08-03 e FE-08-04 são verificáveis localmente com transporte sintético, sem homologação real.
- CI 819 falhou por texto esperado no E2E da lista. A correção foi enviada à branch anterior em `7c9b828`; Backend gates 786 passou e Frontend gates 820 ainda executava na última consulta.
- Progresso oficial Web `68/85 MUST = 80,0%`, global `69/112 MUST = 61,6%`, matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória de `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.

## Debate: consulta condicionada à permissão — 2026-12-24

- Branch `fatia/fe-08-02-debate-permissoes`, baseada em `d8415b5`. A lista aguarda a identidade e habilita consulta somente com `process.view` ou administrador. A sala mantém o motor bloqueado sem contrato homologado; texto corrigido.
- EVIDENCE: 2 testes locais PASS, typecheck PASS, ESLint focal PASS, `git diff --check` PASS. FE-08-02 não foi promovido: contrato operacional do cliente de debate ainda não homologado.
- Frontend gates [51510272352](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272352) no SHA `99aa634d0e0f5d4daf8878ee05ae7641af3c04ee` terminou `success` em todos os jobs, inclusive iOS. Backend gates [51510272358](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272358) passou.
- No SHA `d8415b5`, Backend gates [51512404875](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51512404875) passou; Web e três navegadores autenticados do Frontend gates [51512404855](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51512404855) passaram, jobs nativos ainda em execução na última consulta.
- Progresso: Web `68/85 MUST = 80,0%`; global `69/112 MUST = 61,6%`; matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.
- Próximo passo: commit/push desta fatia e acompanhar workflows; não promover cliente sem contrato e evidência.

## FE-10-05: recuperação de criação de minuta — 2026-12-24

- Branch `fatia/fe-10-05-idempotencia-minutas`, baseada em `99aa634`. Serviço prepara operação imutável; hook retém chave e conteúdo em falha e permite retry explícito, bloqueando novo envio enquanto há operação incerta.
- EVIDENCE: testes focados de serviço/hook `5/5 PASS`, typecheck PASS, ESLint focal PASS e `git diff --check` PASS. Revisão independente identificou risco de recriar chave no consumidor; corrigido com retenção no hook e teste de falha/retry.
- FE-10-05 permanece `LOCAL_VERIFIED`. Retenção limitada à montagem do hook; exportação real, deduplicação, autorização e recuperação após recarga dependem de integração e homologação.
- Progresso: Web `68/85 MUST = 80,0%`; global `69/112 MUST = 61,6%`; matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, sujeita a backend, homologação e revisão independente; sem ETA confiável para 100%.
- Próximo passo: enviar código e checkpoint, acompanhar CI desse SHA e corrigir falhas antes de promover requisitos. Sem merge/deploy.

## FE-07-04 verificado no Web — 2026-12-24

- SHA `99aa634d0e0f5d4daf8878ee05ae7641af3c04ee`, Frontend gates [51510272352](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272352): Web e E2E autenticado Chromium/Firefox/WebKit passaram, assim como Android, Desktop e Mobile estrutural. iOS ainda executava na última consulta. Backend gates [51510272358](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51510272358) passou.
- FE-07-04 `CI_VERIFIED` para o bloqueio consultivo da interface com dados sintéticos; exportação real, autorização humana/MFA e backend não foram homologados.
- Progresso: Web `68/85 MUST = 80,0%`; global `69/112 MUST = 61,6%`; matriz `88/174 CI_VERIFIED = 50,6%`. Previsão provisória: `3–5 dias úteis` para gates visuais Web e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Sem ETA confiável para 100%.

## FE-07-04 implementado localmente; CI pendente — 2026-12-24

- Branch `fatia/fe-07-04-consultive-block`, commit de código `3ed8126`, baseada no checkpoint `fd87ede`. Implementação local do bloqueio consultivo: inventário incompleto/desconhecido, estado de citação ausente ou citação bloqueante impede liberação; somente estado explicitamente permitido libera o indicador da interface.
- EVIDENCE local: teste focal `11/11 PASS`; ESLint focal PASS; typecheck PASS; build PASS; `git diff --check` PASS. E2E autenticado sintético foi adicionado, mas não rodou localmente por falta do serviço FastAPI. Revisão independente estática sem achados acionáveis.
- Estado da aceitação FE-07-04: `LOCAL_VERIFIED`, aguardando CI no SHA da implementação. Não cobre exportação real, MFA/liberação humana ou backend homologado.
- CI inicial Frontend gates [51506975244](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51506975244): Web, testes unitários/contratos, lint, build, E2E público/Axe e Lighthouse passaram; E2E autenticado falhou porque o seletor exato `CONFIRMADA` corresponde a múltiplos badges do próprio painel (ambiguidade de teste). Corrigido para localizar o badge no cartão da citação sintética. A falha original foi preservada; novo CI pendente.
- SHA `73433a7`: Backend gates [51509458935](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51509458935) passou; Frontend gates [51509458996](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51509458996) falhou no lint Prettier do seletor. Expressão dividida em duas declarações; aguarda novo CI.
- Progresso sem promoção: Web `67/85 MUST = 78,8%`; global `68/112 MUST = 60,7%`; matriz `87/174 CI_VERIFIED = 50,0%`.
- Previsão provisória: `3–5 dias úteis` para gates visuais Web restantes e `7–12 dias úteis` até `RELEASE_READY`, condicionada a backend, homologação e revisão independente. Não há ETA confiável para `FRONTEND_10_DE_10`.
- Próximo passo: verificar diff, publicar correção do seletor e documentação, consultar novos Frontend/Backend gates, corrigir falhas ou registrar resultados reais. Sem merge ou deploy.

## FE-16-03 e CI nativo — 2026-12-24

- Branch `fatia/fe-05-02-response-validation`, SHA de código `68c3fd1683701fd9ed1216a2a99c7893d7a5ddbc` (`68c3fd1`). Frontend gates [51493861827](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51493861827) e Backend gates [51493861823](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51493861823) concluíram `success` no mesmo SHA.
- Os oito jobs do Frontend gates passaram. A tentativa inicial do Android falhou com o emulador `device offline` antes de abrir o app; somente o job falho foi repetido e passou. iOS passou. Web, três navegadores autenticados, Mobile estrutural e Desktop também passaram.
- FE-16-03 promovido a `CI_VERIFIED`: `processSyncService` não consulta Supabase nem endpoint inventado; suas quatro operações falham fechado enquanto o contrato FastAPI autorizado não existe. A CI executou os cinco testes focados como parte da suíte Web.
- Percentuais após a promoção: Web completo `67/85 MUST = 78,8%`; global `68/112 MUST = 60,7%`; matriz `87/174 CI_VERIFIED = 50,0%`. Mobile e Desktop continuam depois do gate Web conforme OR1–OR3; os testes estruturais não equivalem a jornadas homologadas.
- Previsão provisória: `3–5 dias úteis` para os gates visuais restantes do Web e `7–12 dias úteis` até `RELEASE_READY`, sob dependências de backend, homologação e revisão independente. Sem estimativa confiável para `FRONTEND_10_DE_10`.
- Próxima fatia: W-1, próximo MUST Web `LOCAL_VERIFIED` sem depender de backend novo; resolver/levar ao dono os itens `PARTIAL`. Sem merge/deploy.

## FE-16-01 validado pelos gates Web — 2026-12-24

- Branch `fatia/fe-05-02-response-validation`, SHA de código `d34e0098ccca79d6a2569bf1d5611991d82a1839`. Backend gates [51488179270](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51488179270) passou. No Frontend gates [51488179340](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51488179340), Web/typecheck/testes/lint/build/E2E público/Axe/Lighthouse e E2E autenticado Chromium, Firefox e WebKit passaram.
- FE-16-01 promovido a `CI_VERIFIED`: a ficha não chama tabelas REST legadas de processos/tarefas e apresenta tarefas/anotações indisponíveis quando não há contrato. A evidência usa backend sintético FastAPI/PostgreSQL; escrita real, backend hospedado e autos jurídicos reais não foram homologados.
- Progresso: Web completo `65/85 MUST = 76,5%`; global `66/112 MUST = 58,9%`; matriz `85/174 CI_VERIFIED = 48,9%`.
- No último status disponível, jobs Mobile iOS/Android ainda executavam; não declarar o workflow global completo. Consultas posteriores foram limitadas pela API do GitHub (`HTTP 403 rate limit`). Reconsultar antes de documentar o resultado terminal e registrar eventual falha/transitoriedade sem ocultá-la.
- Previsão provisória: `3–5 dias úteis` para gates visuais restantes e `7–12 dias úteis` até `RELEASE_READY`, condicionados a backend, homologação e revisão independente. Não há ETA confiável para 100%.

## FE-16-02 com E2E autenticado preparado — 2026-12-24

- `authenticated-mcp.spec.ts` verifica no fluxo autorizado do tenant A que o visualizador mostra indisponibilidade, não apresenta páginas/controles fictícios e não chama o endpoint de autos sem contrato.
- Local: teste focal `2/2 PASS`, typecheck PASS, ESLint focal PASS. Frontend gates [51492142815](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51492142815), SHA `6bc3d74845a253397f8661dc85312a1217d69c6d`, passou Web/typecheck/testes/lint/build/E2E público/Axe/Lighthouse e E2E autenticado Chromium/Firefox/WebKit. FE-16-02 promovido a `CI_VERIFIED`.
- Progresso: Web `66/85 MUST = 77,6%`; global `67/112 MUST = 59,8%`; matriz `86/174 CI_VERIFIED = 49,4%`.
- Mobile iOS e Android ainda executavam na última observação. Os E2E usam FastAPI/PostgreSQL sintéticos; não comprovam OCR, documentos reais ou backend hospedado.
- Previsão provisória: `3–5 dias úteis` para gates visuais restantes e `7–12 dias úteis` até `RELEASE_READY`, condicionados a jobs nativos, backend, homologação e revisão independente.

## Confirmação do FE-14-08 e recuperação do Lighthouse — 2026-12-23

- Push `efcedd1` permanece no GitHub. Backend [51432719528](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51432719528) passou. Frontend [51432719392](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51432719392), attempt 2, terminou `success` com Web/Lighthouse, Chromium/Firefox/WebKit autenticados, Desktop e Mobile iOS/Android.
- O primeiro attempt do mesmo run falhou no Lighthouse da homepage com performance `0,90 < 0,95`; rerodar os jobs falhos no mesmo SHA passou sem alteração de código. Registrar como medição transitória; limite `0,95` preservado. Evidência local do SHA (5 rotas, 1 execução cada) variou: home `0,80`, planos `0,81`, privacidade `1,00`, termos `0,92`, áreas jurídicas `0,96`; esse host Windows não equivale ao runner.
- O E2E CSV foi executado e passou nos três navegadores autenticados. Ele verifica o download da lista de Processos autorizada do tenant sintético A, nome CSV, BOM/cabeçalho e que o caso sintético B não aparece. A pesquisa no código não encontrou exportação CSV em CRM nem Financeiro; FE-14-08 foi marcado `PARTIAL`, não integralmente verificado.
- Percentuais oficiais inalterados: Web MUST `61/85 = 71,8%`; global MUST `62/112 = 55,4%`; matriz CI `81/174 = 46,6%`. FE-14-08 não contribui ao percentual por cobrir só a superfície de Processos.
- Revisão independente MCP não realizada: o launcher do agente recusou o repositório por `core.hooksPath` inseguro; nenhuma tentativa de contornar. Revisões e custo ficam documentados nos respectivos registros.
- Estimativa mantida provisória: `3–5 dias úteis` para concluir gates visuais e `7–12 dias úteis` para `RELEASE_READY`, condicionada à integração real, homologação e revisão independente. Não há previsão confiável para `FRONTEND_10_DE_10` até reestimar W-1/W-2/W-3 e dependências reais.

## E2E de exportação CSV e estado dos gates — 2026-12-23

- Commit `72064c8` foi enviado à branch `fatia/fe-05-02-response-validation`. Backend [51427941845](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51427941845) passou. Frontend [51427942024](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51427942024) terminou com falha somente no job iOS; Web, Desktop, contrato Mobile, Android e E2E autenticado Chromium/Firefox/WebKit passaram.
- O job iOS compilou e instalou o app, mas falhou no passo do Maestro com `IOSDriverTimeoutException: iOS driver not ready in time` (job [158914040680](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51427942024/job/158914040680)). Resultado classificado como falha do driver/simulador CI; não há evidência de regressão no código Web. Requer nova execução para confirmar estabilidade.
- FE-14-08 recebeu E2E autenticado que abre `/processos` com permissão `process.export`, espera o caso sintético permitido, captura o download e valida nome `.csv`, BOM/cabeçalho, presença do Caso A e ausência do Caso B. O código foi reconhecido pelo Playwright na listagem; lint, typecheck e teste unitário CSV passaram localmente. O novo E2E ainda não foi executado e permanece sem promoção de estado.
- No snapshot aceito anterior à nova evidência: Web MUST `61/85 = 71,8%`; MUST global `62/112 = 55,4%`; matriz completa em `81/174 = 46,6%` com evidência CI. Estes percentuais não sobem com implementação/teste local.
- Previsão: não há estimativa confiável para `FRONTEND_10_DE_10` até reestimar W-1/W-2/W-3 e dependências reais. Referência histórica do plano de execução: `3–5 dias úteis` para fechamento visual e gates, e `7–12 dias úteis` até `RELEASE_READY`, condicionados a backend real, homologação e revisão independente; reavaliar após FE-14-08 e recuperação do iOS CI. Publicação não está autorizada.

## Checkpoint de validação Lighthouse — 2026-12-23

- Branch: `fatia/fe-05-02-response-validation`; base local `0a0af24c30650298ef6817626f3b0b063d8ade18`.
- Web: Axe foi incluído nas rotas `/planos`, `/privacidade` e `/termos`. Lighthouse passou a cobrir cinco rotas públicas. O servidor de medição usa Wrangler pinado e uma porta exclusiva; o health check agora detecta encerramento prematuro do processo.
- Evidência local: lint e typecheck passaram. E2E público focado passou 3 testes e ignorou 6 testes fora do filtro efetivo. Lighthouse concluiu cinco páginas, mas o gate agregado falhou somente na performance da homepage (0,85, mínimo 0,95); as outras quatro categorias/páginas passaram. Resultados e limitação registrados em `docs/frontend/PROGRESSO.md`.
- Run verde anterior não contém essas alterações: Frontend [51405404780](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51405404780), Backend [51405404930](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51405404930), ambos no SHA `0a0af24c30650298ef6817626f3b0b063d8ade18`.
- O checkpoint será enviado para a branch de trabalho e o estado CI será atualizado a partir do novo SHA. Até esse run concluir, o checkpoint não está homologado e o percentual formal não muda.

## Correção de acessibilidade pós-CI — 2026-12-23

- No push `b96ce72`, o job Web do Frontend [51416991619](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51416991619) falhou no E2E/Axe de Privacidade. O artifact mostrou ausência de `<main>` e links de e-mail sem sublinhado persistente, com contraste de 1,63:1 em relação ao texto próximo. A correção foi implementada em Privacidade e Termos.
- Reteste local: E2E Playwright focado `3 passed, 6 skipped`; lint e typecheck passaram. Backend [51416991456](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51416991456) passou. No Frontend, Desktop, contrato Mobile, Android e os três E2E autenticados passaram; iOS ainda estava em execução no registro deste checkpoint. O CI da correção aguarda o próximo push.

## SEO técnico e baseline verde — 2026-12-23

- O SHA `a753fde48fb6c25c952f8e8c9ef553f4c2e9cfcc` foi validado: Frontend [51419287373](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51419287373) e Backend [51419287548](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51419287548) concluíram `success`. Todos os jobs Frontend passaram, inclusive iOS/Android, Web/Lighthouse, Desktop e E2E autenticado nos três navegadores.
- FE-13-01…FE-13-05 foram atualizados para apontar ao job Web e SHA exatos do run `51419287373`.
- FE-13-06 agora é `CI_VERIFIED`: E2E testa `noindex,nofollow` em cadastro, recuperação de senha e configurações e as regras `/auth` e `/configuracoes` no `robots.txt`. O teste Chromium local passou `1/1`; job Web CI do SHA `127edb50fde0c240b1fe9f589a16d80da83c0fc5` passou.
- Job Web do Frontend [51425158638](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51425158638) e Backend [51425158673](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51425158673) concluíram `success`. Android/iOS permanecem em execução no Frontend; a conclusão integral aguarda esses jobs.
- Snapshot: `81 CI_VERIFIED`, `67 LOCAL_VERIFIED`, `15 STATIC_VERIFIED`, `8 PARTIAL`, `3 BLOCKED_BY_BACKEND`; `81/174 = 46,6%` com evidência CI; MUST global `62/112 = 55,4%`; Web MUST `61/85 = 71,8%`. FE-13-01…FE-13-06 têm a evidência Web/SEO atualizada.

## Checkpoint de dependências e qualidade — 22/12/2026

- Branch `fatia/fe-05-02-response-validation`; base remota anterior `e4b13fe`. Atualizações desta fatia incluem TanStack Start `1.168.60`/Router `1.170.41` para corrigir o advisory crítico GHSA-qx66-fv34-fjm8, Zod `4.6.7` (corrige GHSA-mrhx-c7xc-m3w5), ajuste compatível do schema de evidências e normalização de testes de leitura de fonte no Windows.
- `npm run typecheck`: PASS (Web, Mobile e Desktop; executado após atualizar Zod). `npm run lint`: PASS (Web, Mobile e Desktop). `npm run build`: PASS (Web/Nitro e Desktop; exit code 0). Testes focados `f1-10-cache-boundary` e `fe16-process-actions-integrity`: PASS, 4/4.
- Suíte integral `npm test -- --run`: FAIL, 335/336 testes passaram; 1 falha era uma expectativa textual rígida quanto à formatação Prettier e foi ajustada, mais timeout ao iniciar worker `fe14-31-e2e-mcp-route-integrity`. Os testes afetados passaram isoladamente; a suíte integral precisa ser repetida sem concorrência local ou confirmada pelo CI antes de qualquer alegação de aprovação total.
- `npm audit --omit=dev`: FAIL com 3 moderadas em `expo → @expo/fingerprint → minimatch` (GHSA-g3hv-75wg-m249 e GHSA-c859-jr93-m5j4). A sugestão automática requer downgrade quebrador para Expo 52.0.49; mantida como pendência para triagem Mobile. Não há vulnerabilidades high/critical reportadas nesta auditoria.
- Builds mantêm avisos de diretivas `use client`, chunk circular e mistura de imports estático/dinâmico; sem falha de build.
- CI Frontend [51400360106](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51400360106), SHA `72a0199a775ffca81d3cea5ef3d08e773b460037`: `completed/success`, incluindo iOS e Android Maestro, E2E autenticado nos três navegadores, job Web completo e Desktop. Backend [51400360244](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51400360244): `completed/success`.
- O checkpoint de estrutura/aceite foi enviado em `72a0199` na mesma branch. Reclassificou 18 linhas automatizadas de `PASS` para `CI_VERIFIED` e preencheu `sha`/`nivel_ci=branch` com evidência do run verde. `portao` segue sem atribuição até revisão independente; essa pendência não muda `62/112 MUST = 55,4%`.
- Revisão independente de `portao`: não obtida nesta rodada. Tentativa embutida recusou a solicitação; MCP apresentou respostas sem conteúdo utilizável, diversidade efetiva de um provedor e custo não informado. Registrar como `NOT_VERIFIED`, sem simular aprovação.

**Atualizado:** 22/12/2026 por Codex (orquestrador) · **Fase atual:** F0-A · **Linha de base:** 26 semanas até o piloto (E8)

Legenda: ⬜ não iniciado · 🌗 em andamento · ✅ concluído · ⚠️ com ressalva · ❌ falhou · ➡️ adiado · 🟣 aguardando o dono

## 🌗 Execução frontend retomada — 22/12/2026

O dono esclareceu que a instrução anterior era para Claude revisar o Plano Mestre e o `GOAL.md`, não para encerrar o trabalho frontend. Goal ativo novamente; continuar pelo Web, depois Mobile e por último Desktop. Preservar `GOAL.md` e `docs/plano/**` enquanto Claude os atualiza.

- Branch `fatia/f1-01-api-foundation`; HEAD `564a93f`; PR #3 aberto, sem merge.
- Matriz vigente: MUST gerais `62/112 = 55,4%`; Web completo (site + piloto + telas herdadas + FE-20) `61/85 = 71,8%`; Web piloto FE-01–FE-12 `48/66 = 72,7%`. Apenas estados `PASS` e `CI_VERIFIED` contam no percentual formal; Web permanece incompleto.
- CI PR [50937533441](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50937533441), SHA `564a93f`: workflow completo `success`; Web (typecheck, testes/contratos, lint, build, E2E público, axe/teclado e Lighthouse), E2E autenticado Chromium/Firefox/WebKit, Android Maestro, iOS Simulator, Mobile estrutural e Desktop passaram. O job Web sustentou sete promoções FE-14; FE-14-10 e FE-14-11 ficaram `LOCAL_VERIFIED` por cobertura de teste incompleta.
- Limites: endpoints jurídicos reais, OIDC/Supabase e motor/provedores de debate não foram homologados por esses testes; FE-04-02 permanece `PARTIAL`, pois o contrato não define campo nem semântica do filtro de prazo.
- Preservar `.gitignore` modificado e itens untracked em `.claude/`, `.github/`, `.playwright-mcp/`, `apps/web/artifacts/`, `artifacts/` e `pnpm-lock.yaml`. Não limpar nem incluir esses arquivos sem inspeção.
- Servidor local iniciado para inspeção visual foi encerrado; não houve alteração em serviço de produção.

**Handoff para Claude:** continue a revisão e os ajustes do Plano Mestre e do `GOAL.md` solicitados pelo dono. A execução frontend do Codex está ativa em paralelo, limitada ao escopo Web atual e sem editar esses dois documentos. Ao terminar, informe ao dono as mudanças e os critérios atualizados para a sequência Web → Mobile → Desktop.

## Snapshot histórico de progresso — 21/12/2026 (substituído pela matriz vigente)

- Matriz frontend: `174` requisitos (`112 MUST`, `62 SHOULD`).
- Progresso oficial do projeto (MUST): `33/112 = 29,5%` em `PASS` ou `CI_VERIFIED`. FE-15-02 continua `PARTIAL`; FE-01-06, FE-13-01, FE-04-00, FE-04-22, FE-05-01, FE-06-01, FE-06-03 e FE-06-04 foram verificados nos jobs Web/E2E autenticado de push e PR; FE-06-03 cobre arquivo aceito ainda não enumerado.
- Cobertura verificada de toda a matriz (MUST + SHOULD): `49/174 = 28,2%`.
- Requisitos com evidência parcial ou completa: `173/174 = 99,4%`; isso inclui
  `111 LOCAL_VERIFIED`, `15 STATIC_VERIFIED` e `7 PARTIAL`, que não equivalem a homologação.
- Fatias FE-20-41 a FE-20-44: `STATIC_VERIFIED`; CI remoto pendente.
- FE-20-55: metadados Mobile/Expo e Desktop/Tauri alinhados à marca oficial;
  testes Mobile/Android E2E e build iOS Simulator passaram na CI; o bloco Desktop funcional ainda não foi iniciado.
- FE-20-56: superfícies de administração/identidade; testes focados de
  diagnóstico/perfil e fronteira Core Engine passaram `5/5`; Core Engine ainda
  não tem teste visual focado, por isso permanece `PARTIAL`.
- FE-20-57: teste focado passou `2/2`; typecheck, lint, suíte e build agregados
  passaram; o aceite permanece `STATIC_VERIFIED` sem E2E autenticado.
- FE-20-58: ficha de processo recebeu título dinâmico com hierarquia editorial;
  status, número, ações e módulos preservados; diff check passou; CI/E2E pendentes.
- FE-20-59: login Mobile rola com teclado/viewport reduzido; teste Node `2/2`,
  typecheck/lint e E2E Maestro Android passaram na CI; build iOS Simulator passou; VoiceOver/TalkBack em dispositivo permanece pendente.
- FE-20-60: `LOCAL_VERIFIED`; teste React `14/14`, typecheck, lint, suíte e
  build locais passaram; E2E autenticado e homologação assistiva pendentes.
- SEO técnico: favicon, manifest e apple-touch-icon corrigidos no head; E2E
  público Chromium `10/10` e teste focado de logo `5/5` passaram localmente.
- Gates locais da frente Web: `117 arquivos / 328 testes PASS`, typecheck, lint e
  build Web `PASS`. E2E público `40 PASS`; E2E autenticado local `69/69 PASS`
  em Chromium/Firefox/WebKit com FastAPI/PostgreSQL sintéticos, isolamento A/B,
  paginação, upload multipart com retomada após recarga e matriz de 21 telas em desktop/tablet/mobile com
  todas as regras Axe ativas. A matriz espera permissões concluídas e exige
  500 ms de conteúdo autenticado estável antes de capturar/analisar cada viewport.
  Isso não valida
  Supabase/OIDC real nem equivale a CI. O build mantém avisos de importação
  mista/circular e diretivas `use client` de dependências.
- FE-06: upload multipart e leitura do inventário foram exercitados com FastAPI,
  PostgreSQL e storage locais sintéticos em Chromium/Firefox/WebKit (`3/3`);
  estado completed, tamanho e SHA-256 do servidor conferidos e arquivo visível
  no inventário. Retomada após recarga, storage remoto e CI permanecem pendentes.
- Previsão: `3–5 dias úteis` para fechar a frente visual e os gates, dependendo
  da integração autorizada da branch; `7–12 dias úteis` para `RELEASE_READY`,
  condicionados a OIDC/MFA, FastAPI/MCP, E2E e revisão independente. Publicação
  não está autorizada nem possui data estimável neste momento.

## Fase F0-A (local, somente leitura)

| Fatia                                                                                           | Estado                                       | Evidência                                         | Revisões                           |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------- | ---------------------------------- |
| G1 Licenças com commit fixado                                                                   | ⚠️ self-verified, falta revisão independente | `docs/f0/G1_LICENCAS.md`                          | autor                              |
| G5 Fontes de legislação (conector com vigência temporal + licença do acervo ctresb/leis)        | ⬜                                           | —                                                 | —                                  |
| G6 Custo e qualidade com autos sintéticos 1k/5k/20k páginas (sem teto, custo registrado — G-A5) | ⬜                                           | —                                                 | —                                  |
| Wireframes das 9 telas do piloto (plano §18)                                                    | ⬜                                           | —                                                 | —                                  |
| ROPA preliminar e mapa de fluxo de dados                                                        | ⬜                                           | —                                                 | —                                  |
| Modelo de ameaças detalhado                                                                     | ⬜                                           | —                                                 | —                                  |
| 8 pendências da ata: resolvidas no texto do plano único                                         | ✅ texto · ⬜ implementação (F1/F2/F5)       | `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md` §26 | Codex, Gemini, DeepSeek, Qwen      |
| GOAL (documento único), subagentes, hook e revisor externo                                      | ✅ self-verified                             | `GOAL.md`, `npm test` (29 testes)                 | ver `docs/checkpoints/revisoes.md` |
| Plano mestre em documento único                                                                 | ✅ self-verified                             | `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md`     | Codex e DeepSeek aprovam           |

## Decisões do dono (17/12/2026)

Dadas pelo dono na conversa; ratificação registrada pelo merge do dono, na `main`, do PR do GOAL (GOAL §10).

- ✅ G-A1 push/PR automático de `fatia/*` e `fase/*` · ✅ G-A2 repositório público · ✅ G-A4 nome do repositório não muda o projeto (`dz23-juridico-ai`) · ✅ G-A5 sem teto de gasto na construção.
- 🟣 G-A3 Ralph Loop autorizado, mas a instalação falhou (EPERM em `~/.claude/plugins`); o dono instala pelo `/plugin` ou libera a permissão.

## Checkpoint frontend — F2-01 / FE-04 (SHA `b2d4e06`)

- Branch: `fatia/f1-01-api-foundation`; commits `b7382c1` e `b2d4e06` publicados no GitHub.
- Objetivo: alinhar o inventário frontend ao contrato real e impedir filtro de prazo sem endpoint; criar matriz executável das nove telas sem fingir estados não provados.
- Arquivos funcionais: `InventoryTab.tsx`, serviços/tipos/lista de casos e `tests/pilot-screen-state-matrix.test.ts`.
- Gates locais: 62 arquivos / 219 testes PASS; typecheck PASS; ESLint focalizado PASS; build PASS; `git diff --check` PASS.
- Gates CI no SHA: Frontend `50496799294` e Backend `50496799283`, ambos `success`.
- Pendências: upload multipart, storage/hash/OCR/quotas, E2E autenticado por tela, homologação visual/assistiva e demais blocos do piloto. Projeto continua `PARTIAL`, indicador global `44%` provisório; `FRONTEND_10_DE_10` não emitida.

## Checkpoint frontend — F2-02 UX (SHA `1a7c78c`)

- Objetivo: corrigir acessibilidade e claims da Central Documental sem habilitar um upload cuja integração ainda não é comprovada.
- Alterações: seleção de arquivo com teclado e descrição; `aria-label` no remover e ações; labels/selects associados; `.pdfa` incluído; afirmação `Criptografado` removida.
- Evidência local: 3 arquivos / 9 testes PASS; ESLint focalizado, typecheck e `git diff --check` PASS.
- Bloqueios: multipart real, storage local/S3 explícito, metadados, CORS, retry, cancelamento, tenant-scoped lookups e E2E browser permanecem pendentes. Botão de upload continua desabilitado.
- CI: Frontend gates [50500026730](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026730) e [50500022542](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022542); Backend gates [50500026703](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500026703) e [50500022568](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50500022568), todos `success` para o SHA `145f933`.
- 🟣 Proteção da `main` no GitHub (exigir PR, CI e revisão do dono; proibir push forçado) — obrigatória antes da F1 (GOAL §4 e §9), com `GITHUB_TOKEN` só leitura e sem secrets de repositório (plano §6.1).
- 🟣 Ajustes em `.claude/` e `.githooks/` (testes do hook, `--force-with-lease`, regra de push nos 4 subagentes) dependem de PR do dono, porque essas pastas ficam bloqueadas aos agentes.

## Publicação

- PR #1 (`fatia/f0a-00-goal-e-plano` → `main`) aguardando merge do dono, que ratifica as decisões G-A1 a G-A5.

## Próxima fatia

F0A-01 — revisão independente do G1; depois F0A-02 (G5, fontes de legislação). Antes de iniciar o loop, itens do GOAL §4.

## Continuação do trilho frontend (execução local, sem publicação)

| Fatia                                                            | Estado           | Evidência                                                                                                                                                                                                        | Revisões                                                                                                                                                                                     |
| ---------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FE-09 editor de minuta                                           | 🌗 self-verified | `docs/frontend/PROGRESSO.md`; `npm test -- --run` (32 testes), `npm run typecheck`, ESLint focado, build web e E2E público isolado                                                                               | revisão independente pendente                                                                                                                                                                |
| FE-10 fila de aprovação e manifesto                              | 🌗 self-verified | `apps/web/src/modules/legal-documents/contracts/draft.ts`; `apps/web/tests/draft.test.ts`; 32 testes, typecheck, build e lint focado                                                                             | revisão adversarial interna executada; aprovação/devolução e backend real pendentes                                                                                                          |
| FE-11 auditoria e privacidade                                    | 🌗 self-verified | `apps/web/src/modules/audit/contracts/audit.ts`; `apps/web/tests/audit.test.ts`; 40 testes, typecheck, build e lint focado                                                                                       | revisão independente e API real pendentes                                                                                                                                                    |
| FE-12 painel administrativo                                      | 🌗 self-verified | `apps/web/src/routes/configuracoes/index.tsx`; 40 testes, typecheck, build e lint focado                                                                                                                         | contratos administrativos, E2E e revisão independente pendentes                                                                                                                              |
| FE-15–17 mobile jornada do piloto                                | 🌗 self-verified | `apps/mobile/src/screens/LoginScreen.tsx`, `ApprovalQueueScreen.tsx`, `CaseSummaryScreen.tsx`, `CitationPageScreen.tsx`; 7 testes estruturais e typecheck PASS                                                   | API/MFA/RLS reais, E2E nativo, builds Android/iOS e backend pendentes                                                                                                                        |
| FE-15-03 expiração de MFA no mobile                              | 🌗 self-verified | `validUntil` do servidor invalida evento e ações após vencimento; 8 testes estruturais e typecheck PASS                                                                                                          | MFA/FastAPI real, replay/concorrência server-side, E2E nativo, builds Android/iOS e acessibilidade em dispositivo pendentes                                                                  |
| FE-15-04 semântica acessível da fila mobile                      | 🌗 self-verified | ScrollViews não agrupam controles, cabeçalhos têm semântica, decisão usa `mfaIsValid`, StatePanel anuncia mudanças; 8 testes e typecheck PASS                                                                    | VoiceOver/TalkBack, foco, teclado físico, Dynamic Type, alto contraste e dispositivo/emulador pendentes                                                                                      |
| FE-15-05 contraste dos estados desabilitados                     | 🌗 self-verified | login e aprovação usam texto de primeiro plano em controles desabilitados; 9 testes e typecheck PASS                                                                                                             | medição em dispositivo, modo escuro e alto contraste pendentes                                                                                                                               |
| FE-16-01 ficha do caso sem consultas legadas                     | 🌗 self-verified | serviços relacionados e tarefas/anotações não acessam Supabase diretamente; indisponibilidade explícita; suíte web 87/87, typecheck e build PASS                                                                 | contratos FastAPI relacionados, autos/inventário, E2E autenticado e isolamento A/B pendentes                                                                                                 |
| FE-16-02 fronteiras legadas restantes de processos               | 🌗 self-verified | AutosViewer, sincronização e lookups de classe/assunto sem consultas legadas ou dados fictícios; 9 testes focados, typecheck e lint PASS                                                                         | contratos FastAPI reais, inventário/upload, E2E autenticado A/B e revisão visual pendentes                                                                                                   |
| FE-16-05 inventário sem completude fictícia                      | 🌗 self-verified | resposta 0/0 sem itens não declara autos completos; 5 testes focados, typecheck e lint PASS                                                                                                                      | contrato FastAPI de inventário, ingestão real e isolamento A/B pendentes                                                                                                                     |
| FE-17-02 Central Documental sem ações fictícias                  | 🌗 self-verified | upload, filtros, exclusão e Data Room explicitamente indisponíveis/desabilitados sem contrato; 2 testes focados, typecheck e lint PASS                                                                           | API multipart/documentos/Data Room, confirmação administrativa e E2E A/B pendentes                                                                                                           |
| FE-17-03 Portal do Cliente sem escopo legado ou sucesso fictício | 🌗 self-verified | hook fail-closed e sete rotas sem Supabase, sem client_id frontend e com indisponibilidade acessível; teste estrutural 3/3, suíte web 103/103, typecheck, lint focalizado, Prettier e build PASS                 | contratos FastAPI Portal, identidade/ACL server-side, guard de rota, E2E A/B, upload/download e homologação visual pendentes                                                                 |
| F1-10 Portal backend tenant/client-scoped                        | 🌗 partial       | f103_portal_client_access com FK/RLS; /api/v1/portal/resumo e /processos; leitor_cliente sem casos:read; API unitária 15/15, web 105/105, Ruff, typecheck, lint, Prettier e build PASS; cache privado endurecido | integração PostgreSQL real ainda não executada localmente; CI deve provar A/B; entidade canônica de cliente, cardinalidade, publicação/revogação, contratos restantes e E2E Portal pendentes |
| Contratos compartilhados web/mobile                              | 🌗 self-verified | `packages/contracts/src/index.ts`; web 40 testes, mobile 4 testes, typecheck web/mobile, build web e lint focado PASS                                                                                            | contrato OpenAPI/FastAPI, testes contra servidor real e compatibilidade de release pendentes                                                                                                 |
| FE-18–19 desktop Tauri                                           | 🌗 self-verified | 85% local; build estático desktop com chunks, shell no navegador sem erros de console, ícone, `cargo metadata`, `cargo fmt/check/test --offline` e validador PASS                                                | `cargo-tauri` indisponível; empacotamento Tauri, WebView nativo, assinatura, chunk >1 MB e warning de linker pendentes                                                                       |

EVIDENCE: o frontend usa `apiRequest` e schemas Zod para minutas, fila, decisão, manifesto e exportação; nenhuma aprovação, MFA, assinatura ou protocolo é concedido localmente.
ABSENCE: integração FastAPI real, E2E autenticado, isolamento entre tenants e revisão independente ainda não verificados nesta branch.

EVIDENCE: E2E público isolado `--project=chromium --grep "páginas legais"` -> PASS, 1/1; E2E `--project=mobile-chromium` -> PASS, 5/5; axe da home -> PASS nas execuções isoladas.
ABSENCE: execução completa cross-browser em uma única rodada não foi considerada PASS devido à instabilidade intermitente do servidor de desenvolvimento compartilhado.

EVIDENCE: após a introdução de `@dz23/contracts`, `npm test -- --run` -> PASS (9 arquivos, 40 testes), `npm --workspace apps/mobile run typecheck` -> PASS, `npm --workspace apps/mobile run test` -> PASS (7/7), `npm run typecheck` -> PASS, `npm run build` -> PASS e `git diff --check` -> PASS (exit code 0).
RISK: `npm install --ignore-scripts` reportou vulnerabilidades no grafo de dependências; nenhuma correção automática foi aplicada sem triagem.
EVIDENCE: `npm run build:desktop` com variáveis Supabase sintéticas não secretas -> PASS; smoke browser em `http://127.0.0.1:4178/` renderizou a shell pública, navegação, CTAs, conteúdo e aviso de cookies. Sem configuração, a aplicação exibiu erro honesto de configuração, sem simular sucesso.
EVIDENCE: desktop após correção do ícone -> `cargo check --offline` PASS, `cargo test --offline` PASS e `validate-scaffold.ps1` PASS; isso ainda não comprova empacotamento Tauri nem WebView nativo.
EVIDENCE: probe estático do client chunk sem SSR -> HTTP 200, mas conteúdo vazio e dois erros `Cannot read properties of undefined (reading 'get')`; protótipo removido, portanto não é PASS.
EVIDENCE: build experimental TanStack SPA com shell `/index.html` -> FAIL no prerender (`TypeError: matchedRoutes is not iterable`); configuração revertida, sem alterar o caminho normal do web.
EVIDENCE: Vite desktop com vendors e módulos separados -> build PASS; runtime no navegador PASS, console sem erros/avisos; maior chunk aproximadamente 1,34 MB, portanto otimização por rota permanece pendente.
ABSENCE: `cargo-tauri`/CLI Tauri não encontrado no PATH; empacotamento nativo não foi executado.
EVIDENCE: requisito atualizado pelo dono -> Central MCP e landing page agora descrevem MCP operacional tenant-scoped, com escrita controlada pela IA, tenant derivado da identidade, escopos/limites/idempotência e solicitação de aprovação sem aprovação automática.
ABSENCE: nenhum servidor MCP/FastAPI real conectado nesta branch; efeitos operacionais, OAuth e isolamento negativo entre tenants permanecem não verificados.
EVIDENCE: registry MCP server-driven -> overview exige `tools[]` validado por `McpToolSchema`; a UI exibe somente ferramentas retornadas pelo servidor e informa ausência quando nenhum escopo foi concedido.
EVIDENCE: SEO -> layout `/auth` e `/auth/reset-password` com `noindex,nofollow`; canonical presente nas rotas públicas auditadas; `npm run typecheck`, `npm test -- --run` (9/37), `npm run build`, mobile typecheck/test PASS após alinhamento dos tipos React.
EVIDENCE: acessibilidade incremental no formulário de caso -> labels associados por `htmlFor`/`id`, diálogo diferencia criação/edição e submissão bloqueia criação/atualização simultâneas; lint focalizado, typecheck, 40 testes e `git diff --check` PASS.
NOT_VERIFIED: revisão independente automatizada solicitada nesta continuação retornou conteúdo inválido (`#`) em todas as respostas; Gemini reportou cobrança, DeepSeek resposta vazia e Qwen timeout. Nenhuma aprovação foi inferida.
EVIDENCE: FE-14 Google Workspace -> removido status OAuth não comprovado e fluxo de conexão com `setTimeout`; estado de integração indisponível e botões desabilitados sem backend autorizado; lint focalizado, typecheck e 40 testes PASS.
EVIDENCE: FE-14 Sofia Gestora -> superfície padrão agora informa indisponibilidade e não exibe indicadores fictícios; fluxo legado perdeu `setTimeout` e mensagens de sucesso fabricadas; lint focalizado e typecheck PASS.
EVIDENCE: CI GitHub Actions run `50290017052` no commit `9912c2f` -> PASS nos jobs Web, Mobile e Desktop; anotações somente sobre depreciação do runtime Node 20 interno das actions.
EVIDENCE: commits `cf60682`, `6fe5113` e `59d0904` publicados em `fatia/fe-01-baseline`; runs `50295471328`, `50295848188` e `50296621309` -> PASS nos jobs Web, Mobile e Desktop.
EVIDENCE: desktop smoke `npm --workspace apps/desktop test` -> PASS; 13 arquivos em `dist`, capability sem permissões nativas e CSP/plugin checks aprovados.
STATUS: branch remoto atualizado no último SHA `59d0904`; nenhuma alteração local pendente após este checkpoint.
EVIDENCE: FE-29 adicionou ao job Mobile o gate `npx --yes expo@58.1.4 install --check`, alinhado ao SDK declarado; execução local -> `Dependencies are up to date`; mobile typecheck PASS e testes estruturais PASS (7/7).
NOT_VERIFIED: `expo-doctor@1.21.9` não foi adotado como gate porque reportou expectativas de outro ciclo de SDK; emulador/WebView nativo, builds Android/iOS e E2E nativo continuam não executados.
EVIDENCE: FE-30 diagnosticou duas medições Lighthouse no mesmo SHA (`0,65` e `0,91`) enquanto os demais gates Web, Mobile e Desktop passaram; `vite preview` foi testado e descartado porque retornou HTTP `500` para `/` no runner.
CORREÇÃO: Lighthouse voltou a `vite dev` com `startServerReadyPattern: "Local:"`, preservando o orçamento `0,95` e eliminando o timeout falso do detector.
CORREÇÃO: launcher `apps/web/scripts/lighthouse-server.mjs` inicia e aquece o Vite por polling HTTP antes de emitir `LHCI_READY`; o Lighthouse voltou à configuração desktop padrão e o orçamento `0,95` permanece obrigatório.
EVIDENCE: commit `5f38ba6da5a1a3afd5ffd173cb2fd022d3ae9593`; run GitHub Actions `50335141713` -> PASS nos jobs Web `155272876584`, Mobile `155272875909` e Desktop `155272876507`.
EVIDENCE: no job Web, o launcher emitiu `LHCI_READY` após resposta HTTP 2xx, o Lighthouse concluiu `Run #1...done`, processou todas as asserções sem falhas e publicou `.lighthouseci`; E2E público: `21 passed`.
STATUS: FE-30 concluído em `100%` no escopo do gate Lighthouse/CI. Permanecem pendentes backend FastAPI/MCP/OAuth/RLS, isolamento negativo entre tenants, execução nativa, homologação visual independente e revisão independente.
EVIDENCE: F1-01 fundação FastAPI em `apps/api` -> `uv run --project apps/api pytest` PASS (7 testes), Ruff PASS, `uv lock --check` PASS e wheel Python construída.
EVIDENCE: F1-01 PostgreSQL 17 real em container -> `uv run --project apps/api pytest apps/api/tests/integration -m integration` PASS (4 testes); role de runtime sem `BYPASSRLS`, policies bloquearam leitura cruzada, inserção forjada e mudança de tenant.
DECISION: ADR-001 registra que o claim `tenant_id` é transitório nesta fatia; membership persistida, OIDC/JWKS, rota HTTP ligada ao banco, CI Python e MCP com efeitos reais continuam pendentes.
STATUS: F1-01 `🌗 PARTIAL / LOCAL_VERIFIED`, progresso `80%` no escopo implementado; não equivale a `F1_CONCLUIDA`, produção ou isolamento global.

## F1-02 — membership server-side, casos e RLS através da API

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `71%` (15/21
requisitos da matriz verificados).

EVIDENCE: matriz `docs/checkpoints/F1-02-REQUISITOS.md`; migration
`apps/api/migrations/001_f1_02_tenants_memberships_cases.up.sql`;
`uv run --project apps/api pytest apps/api/tests/integration -m integration` ->
`13 passed`; unitários -> `7 passed`; Ruff, format e `uv lock --check` -> PASS.

EVIDENCE: testes HTTP reais contra PostgreSQL demonstram listagem isolada A/B,
404 para ID de outro tenant, claim forjado ignorado quando há uma membership,
seleção controlada com múltiplas memberships, criação sem tenant no payload,
role somente leitura negada, FK composta do responsável e registry MCP exigindo
membership/papel/escopo.

REVISÕES: três subagentes independentes apontaram riscos de origem do tenant,
MCP sem membership, ausência de migration, erro não padronizado e ausência de
IDOR HTTP; os pontos foram tratados nesta fatia. A revisão não é aprovação de
produção e não substitui os revisores externos exigidos pelo GOAL.

NÃO VERIFICADO: OIDC/JWKS, PKCE, MFA, revogação de sessão, pool/limites,
migração do modelo legado Supabase, mutações do frontend e execução MCP com
efeitos reais. Typecheck Python adicional não foi colocado no CI porque as
ferramentas testadas não foram funcionais neste Windows.

## F1-03 — validação OIDC/JWKS configurável

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `86%` (6/7
requisitos da matriz verificados).

EVIDENCE: `apps/api/src/dz23_api/config.py` exige modo explícito, `DZ23_JWT_JWKS_URL`
e HTTPS no modo OIDC; `apps/api/src/dz23_api/auth.py` resolve a chave por JWKS
cacheado com timeout e allowlist assimétrica; `uv run --project apps/api pytest
apps/api/tests` -> `13 passed, 13 skipped`; Ruff e format -> PASS.

EVIDENCE: `apps/api/tests/test_api.py` cobre configuração sem JWKS, HTTPS,
assinatura RSA real, claims inválidos, token HMAC rejeitado, rota HTTP 401 em
falha do JWKS e ausência de detalhe interno; ADR-003 registra a decisão e os
limites.

NÃO VERIFICADO: endpoint JWKS de um IdP real, fluxo Authorization Code + PKCE,
MFA, logout federado e revogação de sessão. O teste usa cliente JWKS controlado
para permanecer determinístico e sem dependência externa.

## F1-04 — transporte autenticado e mutações de casos

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (5/5
requisitos verificáveis no escopo; o requisito de IdP real permanece `NOT_RUN`).

EVIDENCE: `apps/web/src/services/api-client.ts` obtém a sessão Supabase e
anexa `Authorization: Bearer` sem aceitar tenant do navegador;
`npm run test -- --run tests/api-client.test.ts tests/process-service.test.ts`
-> `19 passed`.

EVIDENCE: `apps/api/src/dz23_api/cases.py` implementa PATCH, arquivamento e
reativação com `CasesWriteContext`; PostgreSQL real -> `18 passed` na suíte
de casos/RLS, incluindo tenant cruzado, papel somente leitura e ciclo de
arquivamento/reativação.

EVIDENCE: `apps/web/src/modules/legal-process/services/process-service.ts`
usa FastAPI para as quatro mutações; typecheck web, ESLint focalizado, Ruff,
format e `git diff --check` -> PASS.

NÃO VERIFICADO: OIDC/PKCE com IdP real, MFA, revogação, migração das relações
de partes/eventos/lembretes/honorários e lint global do frontend. O lint global
segue vermelho por 12.107 violações preexistentes fora dos arquivos desta
fatia; o gate focalizado da fatia passou.
EVIDENCE: gates locais do F1-04: Ruff/pytest unitário `13 passed, 18 skipped`, integração PostgreSQL `18 passed`, ESLint focalizado, Vitest `19 passed`, typecheck e build web -> PASS.
EVIDENCE: commit `3df5421`; Backend gates run `50362434404` -> PASS; Frontend gates run `50362434418` -> PASS em Web `155367688810`, Mobile `155367688086` e Desktop `155367688712`, incluindo E2E público, axe, teclado e Lighthouse.

## F1-05 — MCP operacional tenant-scoped para casos

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `78%` (7/9
requisitos da matriz verificados; falhas, cotas e aprovação humana ficam
explicitamente pendentes).

EVIDENCE: `apps/api/src/dz23_api/mcp.py` executa somente
`consultar_processo` e `atualizar_processo`, com tenant/membership server-side,
schemas estritos, overview real e chave de idempotência; integração PostgreSQL
-> `26 passed`, unitários -> `36 passed`, Ruff e format -> PASS. O teste de
dez chamadas concorrentes confirmou um único efeito, resultado e auditoria.

EVIDENCE: `apps/api/migrations/003_f1_05_mcp_operations.up.sql` cria resultado
privado com RLS/FORCE RLS, unicidade tenant+chave, hashes SHA-256, ator,
request ID, trigger append-only e down migration; testes cobrem replay,
colisão, tenant cruzado e tentativa de DELETE.

EVIDENCE: `apps/web/src/modules/mcp/pages/McpCentralPage.tsx` consulta
`/api/v1/mcp/overview`; contratos Zod aceitam descritores operacionais
compatíveis; testes compartilhados `5 passed` e typecheck/ESLint focalizado ->
PASS.

NÃO VERIFICADO: falhas após efeito antes da resposta, cotas/rate limiting,
outbox/worker, aprovação humana com MFA e
ferramentas de minutas/documentos/debate. O MCP está operacional apenas para o
domínio de casos implementado nesta fatia.
RISK: a primeira execução do mesmo SHA reprovou Lighthouse em `0,92`; a reexecução passou. A variabilidade permanece aberta e não é tratada como ganho de performance.
EVIDENCE: commit `961680c`; Backend gates `50367607653` e `50367622324` -> PASS; Frontend gates `50367607637` -> PASS nos jobs Web `155385762676`, Mobile `155385762663` e Desktop `155385762304`, incluindo E2E público, axe, teclado e Lighthouse. O segundo run de API `50367622324` também permaneceu verde.

## F1-06 — console frontend MCP operacional

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `75%` (6/8
requisitos da matriz verificados). A matriz completa está em
`docs/checkpoints/F1-06-REQUISITOS.md`.

EVIDENCE: `apps/web/src/modules/mcp/services/mcp-service.ts` envia operações
reais pelo cliente autenticado, elimina o marcador interno `kind`, preserva a
chave de idempotência no retry e valida resposta com hashes; `api-client.test.ts`,
`mcp-service.test.ts`, `mcp-page.test.tsx` e `shared-contracts.test.ts` -> 28
testes focados PASS.

EVIDENCE: `McpCentralPage.tsx` bloqueia operação até overview/servidor/descriptor
compatíveis, exige confirmação para escrita, limpa resultado e retry ao alterar
o contexto, anuncia loading/erro e associa validações aos campos; URL MCP remota
sem HTTPS é rejeitada por `McpBaseUrlSchema`; rota exige `settings.view`.

EVIDENCE: commit `878711a`; `npm run test` -> 54/54 testes PASS; typecheck,
lint focado e build de produção -> PASS; Frontend gates `50374133731` e Backend
gates `50374123579` -> PASS. O gate frontend executou E2E público, axe, teclado,
Lighthouse e upload de evidências nos jobs Web, Mobile e Desktop.

NÃO VERIFICADO: E2E autenticado frontend → FastAPI → PostgreSQL com tenants A/B,
matriz completa de offline/forbidden/409/422 no DOM, duplo clique no navegador
real e homologação visual independente. A fatia permanece parcial e não declara
aprovação humana/MFA.

## F1-07 — E2E autenticado MCP com PostgreSQL A/B

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (5/5
requisitos verificados no escopo aprovado). A matriz está em
`docs/checkpoints/F1-07-REQUISITOS.md`.

EVIDENCE: `apps/api/scripts/seed_mcp_e2e.py` prepara banco efêmero com tenants
A/B, membership, casos sintéticos, migrations F1-02/F1-04/F1-05, RLS e papel de
runtime sem `BYPASSRLS`; cleanup remove tabelas e papel.

EVIDENCE: `authenticated-mcp.spec.ts` injeta sessão JWT sintética assinada,
renderiza o harness habilitado por flag, executa leitura real pelo
`apiRequest`/FastAPI/PostgreSQL e comprova resultado do tenant A e 404 do tenant
B para o ID do caso A: execução local -> **2 passed**.

EVIDENCE: commit `5302667`; runs de CI `50381494048` (push) e `50381503603`
(pull request) -> PASS em Desktop, Mobile, Web, API e E2E autenticado MCP. O
job autenticado executou o seed/cleanup sintético e os dois cenários de tenant
A/B no GitHub.

EVIDENCE: CORS foi tornado allowlist configurável e fechado por padrão; o
descriptor MCP passou a emitir `tenantScoped` e `lastTestAt` em UTC `Z`, alinhado
ao contrato Zod. Unitários -> 13 passed, integração PostgreSQL -> 24 passed,
Vitest -> 54 passed, typecheck e Ruff/format -> PASS.

NÃO VERIFICADO: rota de produto `/configuracoes/mcp` com PermissionGate/Supabase
real, OIDC/PKCE, estados DOM completos, MFA e homologação visual independente.
O harness é evidência de integração web→API→DB com identidade JWT sintética,
não de autenticação externa de produção.

## F1-08 — estados do console MCP

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (6/6
requisitos verificados no escopo do componente). A matriz está em
`docs/checkpoints/F1-08-REQUISITOS.md`.

EVIDENCE: `McpCentralPage.tsx` agora diferencia títulos para sessão expirada,
sem permissão, processo inexistente, conflito, validação, limite temporário,
serviço indisponível, contrato inválido e offline. O `useRef` de voo único
impede duplo envio mesmo antes da atualização visual do botão.

EVIDENCE: `npm --workspace apps/web run test -- --run tests/mcp-page.test.tsx`
-> **14 passed**; suíte web completa -> **12 arquivos / 67 testes passed**;
typecheck, lint focalizado, Prettier, `git diff --check` e build de produção ->
PASS.

NÃO VERIFICADO: revisão externa independente, E2E autenticado da rota de produto
`/configuracoes/mcp`, OIDC/PKCE/Supabase reais, MFA, homologação visual e estados
de autos incompletos. Os 14 testes são de componente React e não são apresentados
como prova de produção.

## F1-09 — proteção da rota de produto MCP

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` (4/4
requisitos verificados no escopo da proteção frontend). A matriz está em
`docs/checkpoints/F1-09-REQUISITOS.md`.

EVIDENCE: `/configuracoes/mcp` exige `settings.view` via `PermissionGate`.
O gate passou a aceitar `loadingFallback`; a rota exibe “Validando sua sessão”
com `role=status` e não renderiza `McpCentralPage` antes da autorização.

EVIDENCE: `npm run test -- --reporter=dot` -> **13 arquivos / 70 testes
passed**; testes focados do gate e MCP -> **17 passed**; typecheck, build de
produção, Prettier e `git diff --check` -> PASS.

NÃO VERIFICADO: sessão OIDC/PKCE/Supabase real, MFA, autorização backend em
produção, homologação visual independente e E2E da rota protegida em ambiente
real. O mock do hook valida a fronteira do componente, não uma identidade real.

## FE-31 — autenticação sem vazamento no login

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da tela de
login. A matriz está registrada em `docs/frontend/ACEITE.csv` como `FE-31-01`.

EVIDENCE: `apps/web/src/routes/auth/login.tsx` não registra e-mail, usuário,
mensagem interna de provedor nem access token; erros exibidos ao usuário são
genéricos e acessíveis via `role=alert`; a navegação não usa atraso artificial.

EVIDENCE: Prettier, ESLint focalizado, `npm --workspace apps/web run typecheck`,
suíte web (`13 arquivos / 70 testes`) e build de produção -> PASS.

NÃO VERIFICADO: login contra IdP/OIDC/PKCE real, MFA, revogação de sessão e E2E
de autenticação em ambiente autorizado.

## FE-14-03 — remoção de métricas executivas demonstrativas

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da remoção de
métricas fixas do dashboard executivo. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-03`.

EVIDENCE: `ExecutiveDashboard.tsx` não contém mais métricas, percentuais,
receita, risco ou economia hardcoded; a UI informa indisponibilidade até existir
contrato de métricas tenant-scoped autorizado. Teste estrutural -> `1 passed`;
suíte web -> `15 arquivos / 73 testes passed`; typecheck, ESLint focalizado,
Prettier e build -> PASS.

ABSENCE: `npm run lint` global continua FAIL por 11.953 erros preexistentes em
arquivos fora desta fatia; não foi usado como PASS. Contrato backend, dados reais,
E2E autenticado e homologação visual permanecem não verificados.

## FE-14-04 — remoção de telemetria de negócio demonstrativa

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da remoção de
gráficos e indicadores fixos de telemetria. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-04`.

EVIDENCE: `BusinessTelemetryDashboard.tsx` não contém mais funil, MRR, CAC, LTV,
churn, retenção, account mix ou insight fixos; o selo `Live Telemetry Active` foi
removido e a indisponibilidade do contrato autorizado é comunicada. Teste
estrutural -> `1 passed`; suíte web -> `16 arquivos / 74 testes passed`; typecheck,
ESLint focalizado, Prettier e build -> PASS.

NÃO VERIFICADO: contrato backend tenant-scoped, dados reais, E2E autenticado,
isolamento A/B e homologação visual.

## FE-14-05 — Centro de Comando sem fallback silencioso ou status fictício

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de honestidade
dos estados do Centro de Comando. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-05`.

EVIDENCE: `useExecutiveDashboard` não usa mais `Promise.race`, timeout ou objeto
de zeros; o erro é preservado para a camada visual. `SofiaCommandCenter` não
declara mais insight fixo, `OPERACIONAL`, `PROTEGIDO` ou progresso 100% sem
verificação; valores ausentes aparecem como `—` e a indisponibilidade é
comunicada. Teste estrutural -> `1 passed`; suíte web -> `17 arquivos / 75
testes passed`; ESLint focalizado, Prettier, typecheck, build e `git diff --check`
-> PASS.

NÃO VERIFICADO: migração da consulta Supabase legada para contrato FastAPI
tenant-scoped, sessão autenticada, isolamento A/B e homologação visual.

## FE-14-06 — BI sem dados parciais ou fallback para zero

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da remoção da
superfície BI não autorizada. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-06`.

EVIDENCE: `BiDashboardPage` não chama mais RPCs Supabase legados, não renderiza
gráficos vazios como resultado e não mantém exportação CSV parcial; a rota
comunica indisponibilidade até existir contrato FastAPI tenant-scoped. Teste
estrutural -> `1 passed`; suíte web -> `18 arquivos / 76 testes passed`; ESLint
focalizado, Prettier, typecheck e build -> PASS.

NÃO VERIFICADO: contrato BI oficial, sessão autenticada, isolamento A/B,
exportação validada e homologação visual.

## FE-14-07 — relatórios sem sucesso fictício

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de integridade
dos relatórios Sofia/Beta e da exportação genérica. A matriz está registrada em
`docs/frontend/ACEITE.csv` como `FE-14-07`.

EVIDENCE: `SofiaMetricsDashboard` e `BetaUsageDashboard` não declaram mais
`GATEWAY ONLINE`, provedores ativos, métricas ou telemetria legada sem contrato;
`reportService.exportReport` não retorna mais sucesso sem gerar arquivo validado.
Teste estrutural -> `1 passed`; suíte web -> `19 arquivos / 77 testes passed`;
ESLint focalizado, Prettier, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato oficial de telemetria/exportação, autenticação,
isolamento A/B e homologação visual.

## FE-14-08 — exports CSV honestos e conteúdo preservado

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da integridade
dos downloads locais de CRM, Financeiro e Processos.

EVIDENCE: `apps/web/src/lib/csv.ts` centraliza escaping CSV, BOM UTF-8 e ciclo
de vida do object URL. As três telas bloqueiam loading, erro e dataset vazio;
toast de sucesso foi substituído por “download iniciado”. `tests/fe14-csv-export.test.ts`
-> `2 passed`; suíte web -> `20 arquivos / 79 testes passed`; ESLint do helper e
teste, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: exportação server-side tenant-scoped, autenticação, isolamento
A/B e homologação visual do arquivo baixado em navegador real.

## FE-14-09 — Sofia Gestora sem superfície legada fictícia

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de remoção da
superfície legada não consumida.

EVIDENCE: `SofiaManagerDashboard.tsx` mantém somente a indisponibilidade explícita;
`SofiaManagerLiveDashboard`, `useSofiaManager.ts` e `SofiaManagerComponents.tsx`
foram removidos após busca sem consumidores. `tests/fe14-sofia-manager.test.ts`
-> `2 passed`; suíte web -> `21 arquivos / 81 testes passed`; ESLint focalizado,
Prettier, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato FastAPI de IA tenant-scoped, autenticação, execução
verificável, isolamento A/B e homologação visual.

## FE-14-10 — análises Sofia sem confiança ou fontes fabricadas

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da integridade
da resposta de análise.

EVIDENCE: `useGenerateAnalysis` não usa mais `Math.random`, fonte jurídica
genérica ou conteúdo de fallback; confiança ausente vira `null`, fontes são
validadas antes da persistência e a UI mostra `—` sem confiança. `tests/
fe14-sofia-analysis-integrity.test.ts` -> `2 passed`; suíte web -> `22 arquivos /
83 testes passed`; ESLint focalizado, Prettier, typecheck, build e `git diff --check`
-> PASS.

NÃO VERIFICADO: contrato FastAPI de IA tenant-scoped, fontes verificáveis,
autenticação, isolamento A/B e homologação visual.

## FE-14-11 — chat Sofia sem confiança padrão ou alerta processual fictício

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo de honestidade
do chat e das ações rápidas da Sofia.

EVIDENCE: `SofiaPage` exige conteúdo textual verificável, não usa mais `0.95`
como confiança padrão e removeu a sugestão fixa de prazo crítico; agenda fica
indisponível sem contexto autorizado. `tests/fe14-sofia-chat-integrity.test.ts`
-> `1 passed`; suíte web -> `23 arquivos / 84 testes passed`; ESLint focalizado,
Prettier, typecheck, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato FastAPI de IA tenant-scoped, autenticação, contexto
processual verificável, isolamento A/B e homologação visual.

## FE-14-02 — remoção de simulação de IA e login duplicado

STATUS: `🌗 LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da limpeza de
superfícies herdadas. A matriz está registrada em `docs/frontend/ACEITE.csv` como
`FE-14-02`.

## FE-14-12 — checkpoint da central Enterprise

STATUS: `🌗 LOCAL_VERIFIED`; progresso do bloco: `100%` no escopo da central Enterprise legada.

EVIDENCE: `SofiaEnterpriseCentral.tsx` não consulta hooks legados nem renderiza contexto,
métricas, progresso ou ações sem contrato. Testes estruturais FE-14-12 e atualização
FE-14-10; suíte web -> `24 arquivos / 85 testes PASS`; typecheck, ESLint focalizado,
Prettier, build e `git diff --check` -> PASS.

NÃO VERIFICADO: contrato FastAPI de agentes/contexto, autorização por ação, sessão
autenticada, tenant isolation A/B, MCP operacional real e homologação visual.

EVIDENCE: `ContractEditorPage.tsx` não contém mais `setTimeout` nem cláusula
gerada localmente; o serviço Sofia indisponível é comunicado em aviso acessível.
`apps/web/src/pages/auth/LoginPage.tsx` foi removida após busca sem consumidores;
a rota oficial permanece em `apps/web/src/routes/auth/login.tsx`.

EVIDENCE: teste estrutural FE-14 -> `2 passed`; suíte web -> `14 arquivos / 72
testes passed`; typecheck, ESLint focalizado, Prettier, build e `git diff --check`
-> PASS.

NÃO VERIFICADO: contratos FastAPI para contratos/Sofia e migração de outros
módulos legados Supabase; esta fatia não inventa esses endpoints.
EVIDENCE: FE-20 commit `fcff984` e correção CI `89d2ba4`; run `50303010137` -> PASS nos jobs Web, Mobile e Desktop. Web executou Chromium, E2E público, axe e teclado; Desktop executou build e smoke test.
EVIDENCE: execução local `npm --workspace apps/web run test:e2e -- --project=chromium --grep teclado` -> PASS; typecheck e lint do spec -> PASS.
ABSENCE: WebKit/mobile cross-browser no CI, Lighthouse, E2E autenticado, API FastAPI real, RLS e tenant isolation continuam não verificados.
EVIDENCE: FE-21 commit `a4e7090`; run `50303836904` -> PASS. Playwright executou `chromium`, `webkit` e `mobile-chromium`, com axe e teclado incluídos no job Web.
STATUS: cross-browser público está coberto no CI; permanecem pendentes Lighthouse, visual formal, backend real, autenticação e isolamento entre tenants.

EVIDENCE: FE-22 (`fa38ee9`) falhou no Lighthouse com performance 0,93; FE-23 (`4881e85`) falhou com 0,83; FE-24 (`fa0f813`) falhou com 0,84. Nenhum desses runs foi contado como verde.
EVIDENCE: FE-25 (`4155a1e`) separou `SidebarLayout` por `React.lazy`/`Suspense` e manteve a carga Supabase fora do caminho público; run `50313816816` -> PASS em Web, Mobile e Desktop, incluindo Lighthouse.
STATUS: FE-25 concluído em `100%` no escopo do bloco; branch remota atualizada no SHA `4155a1e`. O percentual global do produto não é elevado para 100% porque backend FastAPI/MCP/OAuth/RLS, empacotamento nativo e revisão independente continuam sem evidência.
EVIDENCE: FE-26 (`89d3aa4`) adicionou teste público de ausência de erros de runtime e overflow horizontal; Chromium/mobile locais passaram 2/2, mas o CI `50318079855` reprovou Lighthouse em `0,90`, sem mascarar o gate.
EVIDENCE: FE-27 (`8f4cc3b`) adiou `Toaster`, `CookieBanner` e `OnboardingTour` no `__root`; CI `50320454169` -> PASS em Web, Mobile e Desktop, incluindo Lighthouse.
STATUS: FE-27 concluído em `100%` no escopo do bloco. Último SHA de código `8f4cc3b`; documentação será publicada em bloco separado e revalidada pelo pipeline.
EVIDENCE: FE-28 (`2f48b34`) captura `landing.png` por projeto Playwright e publica `test-results`, `playwright-report` e `.lighthouseci` como `public-frontend-evidence`; run `50323472985` -> PASS, incluindo o upload.
STATUS: FE-28 concluído em `100%` no escopo do bloco. Artefatos de evidência estão preservados no GitHub Actions; isso não equivale à homologação visual independente ou ambiente publicado.

## F1-11 — cliente canônico, publicação e integração Portal

STATUS: `🌗 LOCAL_VERIFIED`; progresso verificado do bloco: `80%` do escopo formalizado.

EVIDENCE: ADR-007 define o contrato provisório: `f103_clients`, grants N:N,
`client_uuid`, publicação explícita e lifecycle server-side. Migration 005,
rotas FastAPI de cliente/grant/publicação, políticas legadas tenant-safe e
frontend Portal foram implementados. API unitária -> `15 PASS`; integração
PostgreSQL sintética -> `36 PASS`, incluindo os `11` testes F1-11; web ->
`33 arquivos / 112 testes PASS`; typecheck, Ruff, compileall e build -> PASS.
EVIDENCE: GitHub Actions no SHA `c7a2756` -> Backend `50421627146` e
`50421634451`, Frontend `50421627115` e `50421634292`; todos os checks do PR
`#3` -> PASS, incluindo E2E autenticado MCP tenant A/B, Mobile e Desktop.

NÃO VERIFICADO: CI do novo commit, rollback `up/down/up` reproduzido pelo
orquestrador em banco isolado, homologação visual, paginação do Portal,
OpenAPI formal de erros e execução da migração Supabase em projeto remoto.
A decisão de cardinalidade N:N e o backfill de `client_id` para `client_uuid`
permanecem propostas, não `owner-signed-off`.

## F1-12 — paginação e contrato de erros do Portal

STATUS: `🌗 LOCAL_VERIFIED`; progresso verificado do bloco: `80%`.

EVIDENCE: `GET /api/v1/portal/processos` aceita `limit` 1–100 e `offset` 0–100.000,
usa SQL parametrizado e ordenação `updated_at DESC, id DESC`; os endpoints Portal
e publicação declaram `400/401/403/404/409/422/503` com
`application/problem+json`. Integração Portal PostgreSQL -> `18 passed`; API
unitária/contrato -> `17 passed`; web focalizado -> `11 passed`; Ruff, compileall
e typecheck -> PASS.

EVIDENCE: frontend envia somente os parâmetros de paginação permitidos, inclui
usuário/empresa no namespace das queries e oferece navegação acessível com
estado de atualização; nenhum `tenant_id` ou `client_id` é aceito como autoridade.

EVIDENCE: commit `17425b7`; GitHub Actions -> Backend gates `50424467757` e
`50424477862`, Frontend gates `50424468128` e `50424477863`; todos concluíram
`success`, incluindo Web, Mobile, Desktop, E2E autenticado MCP tenant A/B,
axe, teclado, Lighthouse, typecheck, contratos, PostgreSQL e upload de evidências.

NÃO VERIFICADO: E2E autenticado específico com navegação de páginas, EXPLAIN com
volume representativo, homologação visual e
rollback. RISCO RESIDUAL: offset pode repetir ou pular itens se o conjunto mudar
entre requisições; ADR-008 registra a evolução para cursor keyset. O endpoint
administrativo de clientes continua sem paginação e está fora desta fatia.

## F1-13 — hardening do Portal, E2E e cache de sessão

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado do bloco: `75%` (6/8
critérios técnicos verificados).

EVIDENCE: `apps/api/tests/integration/test_f1_13_portal_hardening.py` executa
rollback isolado `up/down/up` e `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` em
PostgreSQL real; a suíte focalizada -> `2 passed`, integração completa e
Ruff/format -> PASS. O `down` foi corrigido para remover os triggers antes das
funções dependentes.

EVIDENCE: cache `portal-summary` e `portal-processes` é removido no `SIGNED_OUT`;
regressão estrutural -> PASS. A navegação paginada mantém a página solicitada
durante o loading, evitando retorno prematuro à página 1. E2E autenticado de
browser -> `2 passed`, incluindo anterior/próxima, página vazia após mudança,
Bearer, ausência de `tenant_id`/`client_id` e Axe sem violações; suíte web ->
`35 arquivos / 117 testes PASS`; typecheck e build -> PASS.

EVIDENCE: contraste do agrupador do menu corrigido após Axe detectar `2.77:1`;
o rótulo passou a usar a cor sem transparência do token de texto secundário.

EVIDENCE: GitHub Actions do SHA `640800a` verdes nos runs Frontend `50434390686`
e `50428994422`, Backend `50428999710` e `50428994460`; a reexecução do job
Lighthouse também passou no run `50428999748`.

NÃO VERIFICADO: E2E de logout/reautenticação com revogação real, homologação
visual autenticada independente em desktop/tablet/mobile, benchmark
com volume de piloto, backup/restore e Supabase remoto. RISCOS RESIDUAIS:
offset continua sujeito a salto/repetição sob concorrência; o endpoint
administrativo de clientes permanece sem paginação; o namespace de cache ainda
usa identidade/empresa do perfil como contexto auxiliar, nunca como autoridade.

## F1-14 — backup/restore local e homologação visual autenticada do Portal

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado do bloco: `75%` (3/4
critérios locais do bloco verificados).

EVIDENCE: `apps/api/scripts/verify_backup_restore.py` cria somente bancos
temporários `dz23_f114_*`, aplica as migrations, executa `pg_dump` custom-format
e `pg_restore`, compara schema/colunas/RLS/policies/registros sintéticos e
verifica isolamento com role não-superuser. Execução local com clientes
PostgreSQL do container -> exit code 0; dump 53.689 bytes; RLS restaurado com
tenant A=1 e tenant B=0. O gate foi incluído no workflow backend com instalação
explícita de `postgresql-client`.

EVIDENCE: E2E autenticado do Portal -> `5 passed` em Chromium, cobrindo
1280x720, 768x1024 e 390x844, com screenshots nomeados, Axe sem violações,
console/pageerror sem ocorrências, sem respostas 4xx/5xx e sem `tenant_id` ou
`client_id` nas requisições. A violação Axe `scrollable-region-focusable` foi
corrigida tornando os contêineres de rolagem focáveis e rotulando a tabela.

EVIDENCE: suíte de integração PostgreSQL -> `46 passed`; API unitária/contrato
-> `17 passed`; web -> `117 passed`; typecheck, build, Ruff, compileall,
Prettier e `git diff --check` -> PASS.

EVIDENCE: Backend gates do SHA `06d1289` verde no run `50434152355`; Frontend
gates do SHA `640800a` verde no run `50434390686`, incluindo E2E autenticado
tenant A/B, Mobile, Desktop, Web, Axe e Lighthouse.

NÃO VERIFICADO: revisão independente final após a última correção, backup/restore
em Supabase remoto, RPO/RTO medidos, retenção/criptografia/KMS, agendamento de
backup e logout/reautenticação OIDC real. O restore local não equivale ao
restore remoto do piloto.

## F2-01 — inventário tenant-scoped de arquivos e páginas

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: migration/RLS, contrato API, isolamento negativo e
integração do caminho frontend).

EVIDENCE: migration `006_f2_01_documents_inventory.up.sql` cria documentos e
páginas com `tenant_id`, FK composta, RLS `ENABLE/FORCE` e estados explícitos.
`GET /api/v1/casos/{case_id}/inventario` devolve arquivos, estados de páginas e
contadores separados de completude; o frontend passou a usar esse caminho real.

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/integration/test_f2_01_inventory_api.py -m integration -q`
-> `2 passed`; o caso do Tenant B consultado com identidade do Tenant A retorna 404. Ruff, format, compileall e `git diff --check` -> PASS.

NÃO VERIFICADO: upload multipart, armazenamento de objetos, hash calculado pelo
servidor, enumeração/worker OCR, URLs assinadas, quotas e processamento real.
Esta fatia não declara upload funcional.

## F2-02 — sessão multipart tenant-scoped e adaptador local

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: sessão idempotente, partes retomáveis, finalização com
hash server-side e isolamento negativo entre tenants).

EVIDENCE: migration `007_f2_02_upload_sessions.up.sql` cria sessões e partes
com RLS `ENABLE/FORCE`, unicidade de idempotência por tenant e FK composta.
`POST /casos/{case_id}/uploads`, `PUT /uploads/{id}/parts/{n}` e
`POST /uploads/{id}/complete` validam identidade, tamanho, sequência, retry e
SHA-256 calculado no servidor.

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/integration/test_f2_02_upload_api.py -m integration -q`
-> `3 passed`; cobertura inclui retry igual idempotente, retry divergente 409,
parte ausente 409, nome inseguro 422 e caso do Tenant B inacessível para
identidade A.

NÃO VERIFICADO: S3/MinIO presigned, object storage de produção, limpeza de
expirados/órfãos, quotas, antivírus, object lock/retention, worker OCR,
enumeração, E2E browser do upload e revisão independente pós-correção. O
adaptador local é evidência de protocolo, não prontidão de produção.

## F2-03 — object storage S3/MinIO e URLs presigned

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: adapter provider, persistência do multipart, rotas de
presign/registro/finalização e contrato frontend fail-closed).

EVIDENCE: `boto3==1.43.87` foi adicionado ao ambiente da API. O
`ObjectStorage` suporta backend local e S3; a migration 008 persiste
`storage_backend`, `provider_upload_id` e `provider_etag`. As rotas presign,
register e complete usam a sessão/tenant derivados no servidor.

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/test_storage.py -q`
-> `2 passed`; integração F2-02 com migration 008 -> `4 passed`; contrato web
F2-03 -> `1 passed`; Ruff, typecheck e `git diff --check` -> PASS.

NÃO VERIFICADO: endpoint S3/MinIO real, IAM/policies, CORS do bucket, KMS,
lifecycle/abort de multipart abandonado, checksum SHA-256 do objeto completo,
E2E browser com PUT presigned, quotas, antivírus, OCR e revisão independente.
O fake S3 comprova o contrato do adapter, não a disponibilidade do provider.

## F2-04 — quota tenant-scoped e reconciliação de uploads

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(4/4 critérios locais: reserva transacional, rejeição de overage, expiração com
liberação idempotente e cleanup local por outbox).

EVIDENCE: migration `009_f2_04_upload_reconciliation.up.sql` cria quota e fila
de cleanup com RLS `ENABLE/FORCE`. A criação bloqueia concorrência com
`FOR UPDATE`, reserva bytes/arquivos no servidor e responde `429` quando excede
o limite. A reconciliação marca expirados, libera a reserva uma única vez e
processa limpeza local ou abort S3/MinIO.

EVIDENCE: integração F2-02/F2-04 -> `6 passed`, incluindo overage de quota,
sessão expirada, tarefa `completed` e autorização `admin_empresa`; contrato web
F2-03/F2-04, Ruff e typecheck -> PASS.

NÃO VERIFICADO: scheduler/worker automático, backoff e alertas, provider S3 real,
IAM/CORS/KMS/lifecycle, quotas administráveis por plano, antivírus, OCR,
benchmark concorrente e revisão independente. O endpoint de reconciliação é um
executor operacional, não prova que o agendamento de produção esteja ligado.

## F2-05 — admissão segura de ZIP

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `100%`
(6/6 critérios locais: leitura em streaming, limite efetivo de bytes,
traversal/caminho absoluto, symlink, profundidade/entradas e razão de
compressão).

EVIDENCE: `apps/api/src/dz23_api/zip_safety.py` inspeciona ZIP sem extrair,
contando os bytes efetivamente lidos por entrada e no total. A política rejeita
caminhos inseguros, links simbólicos, excesso de entradas, profundidade acima
do limite, overage comprimido/descompactado e razão de compressão suspeita.
Os limites são configurações do servidor (`DZ23_UPLOAD_ZIP_*`).

EVIDENCE: `uv run --project apps/api pytest apps/api/tests/test_zip_safety.py -q`
-> `8 passed`; Ruff e `git diff --check` -> PASS.

NÃO VERIFICADO: extração em worker isolado, reserva de quota por entrada,
lease/fencing token, publicação de inventário, antivírus, S3/MinIO real,
reconciliação de órfãos, benchmark de ZIP grande e revisão independente. Esta
fatia é uma barreira de admissão, não uma declaração de ZIP processado.

## F2-06 — job ZIP com lease, fencing e quota de saída

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(migration, contrato do serviço e teste de integração executados no PostgreSQL
real do GitHub Actions; o PostgreSQL local continua indisponível porque
`DZ23_TEST_DATABASE_URL` não está configurada).

EVIDENCE: migration `010_f2_06_zip_jobs.up.sql` cria `f205_zip_jobs` com RLS,
lease, contador de tentativas e `fencing_token`; amplia a quota com reservas de
bytes/arquivos extraídos. `zip_jobs.py` implementa enqueue idempotente, claim
com `FOR UPDATE SKIP LOCKED`, reserva atômica, conclusão e falha protegidas pelo
token vigente.

EVIDENCE: a integração `test_zip_job_fencing_rejects_stale_worker_and_releases_reservation`
cobre worker antigo, token novo, rejeição do token vencido e liberação da quota.
Ruff, compileall, `git diff --check` e testes unitários de ZIP -> PASS. O
Backend gates `50441698644` e `50441705028` concluíram `success`, incluindo
PostgreSQL RLS integration tests.

NÃO VERIFICADO localmente: execução da integração PostgreSQL (`7 skipped` por
ausência de `DZ23_TEST_DATABASE_URL`). Ainda não há worker físico de extração,
sandbox, antivírus, retry/backoff, inventário de páginas ou S3/MinIO real.

## F2-07 — worker local de extração ZIP e manifesto

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(extração local, staging tenant-scoped, manifesto e fencing executados no CI).

EVIDENCE: migration `011_f2_07_zip_extraction.up.sql` cria o manifesto
`f206_zip_entries` com RLS e FK composta por tenant/job. `zip_extractor.py`
reinspeciona o arquivo, reserva quota, extrai em staging, publica o diretório e
insere as entradas somente antes de concluir o job. A integração
`test_zip_worker_extracts_to_tenant_staging_and_publishes_manifest` verificou
duas entradas, estado `completed` e manifesto persistido.

EVIDENCE: Backend gates `50442584646` e Frontend gates `50442584745` no commit
`0825216` -> `success`, incluindo PostgreSQL RLS integration tests, E2E tenant
A/B, Web, Mobile e Desktop.

NÃO VERIFICADO: S3/MinIO, sandbox de processo, antivírus, OCR, inventário de
páginas, retry/backoff, fila justa, deduplicação por empresa e benchmark de
capacidade. A extração local não é evidência de prontidão de produção para
objetos remotos ou conteúdo malicioso.

## F2-08 — inventário determinístico de páginas

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(job tenant-scoped, parser local de PDF/imagem e publicação de páginas pendentes
executados no CI).

EVIDENCE: dependência `pypdf==7.4.1` fixada no `pyproject.toml` e `uv.lock`.
Migration `012_f2_08_page_inventory_jobs.up.sql` cria jobs com RLS, lease e
fencing token. `page_inventory.py` conta páginas de PDF, trata imagem suportada
como uma página, cria `f201_document_pages` idempotentemente em `pendente` e
marca o documento como `enumerado` somente após a persistência.

EVIDENCE: o teste
`test_page_inventory_enumerates_pdf_without_marking_pages_ready` gerou um PDF
de duas páginas, executou o job contra PostgreSQL real e verificou duas linhas
`pendente` e job `completed`. Backend gates `50443441425`/`50443444940` e
Frontend gates `50443441539`/`50443444949` -> `success` no commit `70f52e3`.

NÃO VERIFICADO: OCR, texto por página, confiança/coordenadas, parser de TIFF
multi-página, S3/MinIO, sandbox, antivírus, fila justa e benchmark de autos
grandes. Enumeração concluída não equivale a página processada.

## F2-09 — processamento seletivo e bloqueio explícito de OCR

STATUS: `🌗 PARTIAL / CI_VERIFIED`; progresso verificado da fatia: `100%`
(seleção de camada de texto, jobs tenant-scoped e bloqueio seguro de OCR sem
engine foram executados no CI).

EVIDENCE: migration `013_f2_09_selective_page_processing.up.sql` adiciona
metadados de texto/confiança e `f208_page_processing_jobs` com RLS, lease e
fencing token. `page_processing.py` usa a camada de texto do PDF quando há pelo
menos 20 caracteres normalizados; caso contrário, deixa a página `pendente` e
marca o job como `blocked_ocr`.

EVIDENCE: `test_selective_processing_blocks_ocr_without_marking_page_ready`
executou PDF sem camada de texto contra PostgreSQL real, verificando página
`pendente` e job `blocked_ocr`. Backend gates `50444354808` e Frontend gates
`50444354778` no commit `3fdfb77` -> `success`.

NÃO VERIFICADO: engine OCR, texto OCR, confiança/coordenadas OCR, TIFF
multipágina, S3/MinIO, sandbox, antivírus, fila justa e benchmark. A barreira
`blocked_ocr` é deliberada e não equivale a OCR disponível.

## F2-10 — adapter OCR local e resultado estruturado

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `80%`
(contrato, parser TSV, limites de execução e estados de confiança verificados;
execução do binário OCR ainda depende de infraestrutura externa/configuração).

EVIDENCE: `ocr.py` implementa `TesseractOcrEngine` sem shell, com caminho
absoluto, timeout, limite de saída, ambiente mínimo e parser de TSV para texto,
confiança e caixas. `page_processing.py` integra o adapter: baixa confiança
vira `ilegivel`, confiança suficiente vira `pronta`, e ausência de engine vira
`blocked_ocr` sem alterar a página para pronta. Configuração do servidor inclui
`DZ23_OCR_TESSERACT_BINARY`, timeout, limite de saída e limiar.

EVIDENCE: `test_ocr.py`, `test_page_processing.py` e `test_zip_safety.py` ->
`10 passed`; Ruff, compileall e `git diff --check` -> PASS.

NÃO VERIFICADO: Tesseract real no ambiente, renderização OCR de PDF, corpus
rotulado, calibração de confiança, OCR em TIFF multipágina, sandbox,
antivírus, S3/MinIO e benchmark de capacidade. Não há declaração de OCR
operacional até o binário e o corpus serem homologados.

## F2-11 — renderização controlada de página PDF para OCR

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso verificado da fatia: `80%`
(renderer local, orçamento de pixels, limpeza por contexto temporário e
integração no caminho OCR foram verificados; OCR real ainda depende de
Tesseract e corpus homologado).

EVIDENCE: `pdf_render.py` usa `pypdfium2` e Pillow para renderizar somente a
página solicitada em PNG. DPI, número de página, existência do arquivo e
orçamento máximo de pixels são validados antes da renderização. O processamento
PDF cria staging temporário e passa a imagem ao `TesseractOcrEngine`; o caminho
de imagem continua direto. Configuração inclui
`DZ23_PDF_RENDER_DPI` e `DZ23_PDF_RENDER_MAX_PIXELS`.

EVIDENCE: `test_pdf_render.py` verificou PNG e dimensões esperadas e rejeição
por orçamento de pixels; Ruff, pytest direcionado, compileall e
`git diff --check` -> PASS local.

EVIDENCE: Backend gate `50445809942` e Frontend gate `50445809924` no commit
`5e0b07e` -> `success`. Os gates incluíram lint/format, testes unitários e
contratuais, integração PostgreSQL/RLS, E2E autenticado tenant A/B, web,
mobile, desktop, acessibilidade e Lighthouse conforme os workflows.

NÃO VERIFICADO: execução do Tesseract no runner, idiomas OCR, corpus jurídico
rotulado, calibração de confiança, PDFs adversariais, TIFF multipágina,
S3/MinIO, sandbox, antivírus e benchmark. A fatia não declara OCR operacional
sem essas verificações.

## FE-14-13 — FinOps sem consultas legadas ou medição fictícia

STATUS: `🌗 self-verified / CI_VERIFIED`; progresso verificado da fatia: `100%`
no escopo de integridade da superfície de relatórios.

EVIDENCE: `FinOpsDashboard.tsx` não importa mais Supabase, React Query ou
Recharts e exibe indisponibilidade explícita até haver contrato FastAPI
tenant-scoped. `report-service.ts` não executa consultas legadas e bloqueia
leitura/exportação sem arquivo validado. `tests/fe14-finops-integrity.test.ts`
-> 2 testes; suíte web -> 38 arquivos/122 testes; typecheck, ESLint focalizado,
Prettier, build e `git diff --check` -> PASS local.

EVIDENCE: commit `68c90e6`; Frontend gates `50450630749` e Backend gates
`50450630759` -> `success`, incluindo Web, E2E tenant A/B, Mobile, Desktop e
Lighthouse.

REVISÃO: auto-revisão adversarial local e reteste após falha inicial de
expectativa textual do teste existente. Revisão externa independente não foi
executada nesta fatia.

NÃO VERIFICADO: contrato FastAPI de FinOps, autorização real, conciliação de
fatura, E2E específico da rota, homologação visual/assistiva e atendimento do
RQ-12. O bloco não equivale a `PRONTO_PARA_PILOTO`.

## FE-16-06 — ficha do caso sem ações fictícias

STATUS: `🌗 self-verified / CI_VERIFIED`; progresso verificado da fatia: `100%`
no escopo de integridade dos controles sem contrato verificável.

EVIDENCE: ações de partes, gerenciamento de partes, criação de prazos e ações
de honorários foram desabilitadas com títulos e nomes acessíveis explícitos;
`tests/fe16-process-actions-integrity.test.ts` +
`tests/fe16-process-details-integrity.test.ts` -> 2 arquivos/4 testes; suíte
web -> 39 arquivos/124 testes; typecheck, ESLint focalizado, Prettier, build e
`git diff --check` -> PASS local.

EVIDENCE: commit `cefc648`; Frontend gates `50452274232` e Backend gates
`50452274191` -> `success`; Web `155672891618`, E2E `155672891610`, Mobile
`155672891650` e Desktop `155672891308` -> `success`.

REVISÃO: auto-revisão adversarial local; revisão independente externa não foi
executada nesta fatia.

NÃO VERIFICADO: contratos FastAPI e autorização server-side para partes,
prazos, honorários, tarefas e anotações; E2E específico da ficha e homologação
visual/assistiva. O bloco não equivale a `FRONTEND_10_DE_10`.

## FE-16-07 — ficha sem dados fictícios de valor ou cliente

STATUS: `🌗 self-verified / CI_VERIFIED`; progresso verificado da fatia: `100%`
no escopo de impedir fallback monetário enganoso e navegação para cliente sem
identificador verificável.

EVIDENCE: valor nulo/ausente exibe `Não informado`; zero explícito permanece
zero; o link do cliente só existe com `client_id` e nome, e ausência mostra
`Não vinculado`. `tests/fe16-07-process-data-integrity.test.ts` + regressão
focalizada -> 3 arquivos/6 testes; suíte web -> 40 arquivos/126 testes;
typecheck, ESLint, Prettier, build e `git diff --check` -> PASS local.

EVIDENCE: commit `97acfdd`; Frontend gate `50453923819` e Backend gate
`50453923862` -> `success`; gates de PR `50453927727` e `50453927680` ->
`success`.

REVISÃO: auto-revisão adversarial local; a capacidade de novos subagentes estava
no limite da sessão e revisão independente externa não foi executada nesta
fatia.

NÃO VERIFICADO: contratos FastAPI e autorização server-side do domínio, E2E
específico da ficha e homologação visual/assistiva. O bloco não equivale a
`FRONTEND_10_DE_10`.

## FE-17-05 — Central Documental fail-closed e sem Storage legado

STATUS: `🌗 LOCAL_VERIFIED`; progresso verificado da fatia: `100%` no escopo
frontend de impedir leitura, download e ações documentais sem contrato operacional
tenant-scoped verificável.

EVIDENCE: `useDataRoom.ts` não consulta Supabase nem grava logs/compartilhamentos;
`document-service.ts` não consulta tabelas, Storage, `auth` ou deriva
`company_id`; `DataRoomBrowser.tsx` bloqueia visualização, download,
compartilhamento, histórico e revogação; `DocumentsListPage.tsx` bloqueia
download, OCR e versões e diferencia erro de indisponibilidade do estado vazio.

EVIDENCE: `tests/fe17-05-central-documental.test.ts` +
`tests/fe17-document-actions-integrity.test.ts` -> 2 arquivos / 7 testes PASS;
suíte web -> 41 arquivos / 131 testes PASS; typecheck, ESLint focalizado,
Prettier, build de produção e `git diff --check` -> PASS local.

REVISÃO: revisão adversarial independente antes da implementação confirmou os
achados FE17-05-01 a FE17-05-12; novo agente independente pós-correção ainda
não foi executado nesta fatia.

NÃO VERIFICADO: contrato FastAPI genérico de documentos/Data Room, autorização
server-side, E2E autenticado tenant A/B da Central, homologação visual/assistiva
e revisão independente pós-correção. O bloco não equivale a
`FRONTEND_10_DE_10` ou `PRONTO_PARA_PILOTO`.

## FE-14-14 — rota Google Workspace sem contrato OAuth

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de remover a consulta Supabase sem efeito e a duplicidade visual da rota.

EVIDENCE: rota sem importação Supabase, `beforeLoad` ou banner duplicado; central
mantém ações de conexão e abas dependentes desabilitadas e declara que tokens não
são simulados. `tests/fe14-14-google-workspace.test.ts` -> 3 testes estruturais;
verificação estática e `git diff --check` PASS. Execução local completa não foi
verificada porque o `pnpm exec` tentou buscar `@dz23/contracts` do registry
público e recebeu 404.

EVIDENCE: SHA `d0ff03c`; Frontend `50458193697` e Backend `50458193559` ->
`success`, incluindo Web, Mobile, Desktop e E2E autenticado.

REVISÃO: auditoria independente apontou que autenticação/tenant, escopos mínimos,
estado do conector, hierarquia de headings e responsividade ainda exigem contrato
ou homologação específica. Esses pontos permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: selecionar a próxima superfície legada pelo inventário, sem ativar
OAuth antes do contrato FastAPI tenant-scoped.

## FE-15-07 — Central WhatsApp fail-closed sem contrato operacional

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir consulta Supabase, derivação de `company_id` e ações fictícias.

EVIDENCE: rota e serviço sem Supabase/`company_id`; Central substituída por estado
explícito de indisponibilidade; envio, histórico, instâncias, templates,
configuração e automações não são apresentados como operacionais; hook sem toast
de sucesso e serviço com `WhatsAppUnavailableError`. Teste estrutural 4/4 e
`git diff --check` PASS; execução local completa não verificada por 404 de
`@dz23/contracts` no registry público.

EVIDENCE: SHA `6879ce8`; Frontend `50459466351` e Backend `50459461788` ->
`success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado.

REVISÃO: duas auditorias independentes confirmaram os riscos da superfície
legada. Contrato FastAPI/MCP, autorização server-side, idempotência, confirmação
do provedor e homologação visual/assistiva permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: continuar pelo inventário de integrações/Finanças/OCR, mantendo
qualquer conector sem contrato em estado fail-closed.

## FE-13-08 — OCR fail-closed sem contrato operacional

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir consultas, mutações e confirmações fictícias de OCR.

EVIDENCE: rota e serviço sem Supabase; nenhum fluxo deriva tenant no cliente. OCR
widget substituído por estado explícito de indisponibilidade; extrações,
confiança, sugestões, validação, cadastro e processamento não são exibidos como
dados reais. Serviço lança `OCRUnavailableError`; hooks sem toast de sucesso,
retry automático ou refetch em foco. Teste estrutural 4/4 e `git diff --check`
PASS; execução local completa não verificada por 404 de `@dz23/contracts` no
registry público.

EVIDENCE: SHA `ee664df`; Frontend `50460612090` e Backend `50460612072` ->
`success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado.

REVISÃO: inspeção adversarial confirmou Supabase direto, `company_id`, toasts de
sucesso, cadastro automático fictício e estados vazios ambíguos. Contrato OCR,
autorização server-side, workers, validação de saída, custo e homologação visual
permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: auditar Finanças e rotas de configurações legadas, mantendo os
fluxos sem contrato em estado fail-closed.

## FE-14-15 — Financeiro operacional fail-closed sem contrato tenant-scoped

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir leitura, mutação, exportação e confirmação financeira fictícias.

EVIDENCE: rota, serviço e hooks sem Supabase ou derivação de `company_id`; queries
desabilitadas; mutações fail-closed com `FinanceUnavailableError`; dashboard e
diálogo declaram indisponibilidade sem saldo, transação, exportação ou pagamento
simulado. Teste estrutural 3/3 e `git diff --check` PASS; execução local completa
não verificada por 404 de `@dz23/contracts` no registry público.

EVIDENCE: SHA `a927314`; Frontend `50461593707` e Backend `50461593811` ->
`success`, incluindo Web, Mobile, Desktop, Lighthouse e E2E autenticado.

REVISÃO: inventário adversarial confirmou Supabase direto, tenant client-side,
toasts de sucesso e controles sem contrato. Planos/checkout não foram incluídos
nesta fatia. Contrato financeiro tenant-scoped, autorização server-side,
integridade transacional, idempotência, auditoria, exportação validada e
homologação visual permanecem NÃO VERIFICADOS.

PRÓXIMO PASSO: auditar planos/checkout e configurações legadas como fatias
separadas, mantendo efeitos financeiros sem contrato em estado fail-closed.

## FE-14-16 — Planos, assinatura e checkout fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir catálogo, status, checkout e confirmação financeira fictícios.

EVIDENCE: `PricingPage`, rota de planos e `billingService` sem Supabase,
`company_id`, preços, benefícios ou redirecionamento; serviço com
`BillingUnavailableError`. `minha-empresa` sem `subscription_usage_stats` e sem
“Assinatura Verificada”; health check sem `core_subscription_plans`; Configurações
alinhada ao estado indisponível. Teste focalizado 4/4, suíte Web 46 arquivos /
149 testes, typecheck, lint, build, E2E autenticado, Mobile, Desktop e Lighthouse
PASS no SHA `ae9b2a8`.

EVIDENCE: Frontend `50463153148` e Backend `50463153146` -> `success`.

## FE-14-17 — Projuris fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir credenciais e ações Projuris fictícias.

EVIDENCE: `ProjurisIntegration.tsx` e a rota não usam Supabase ou `company_id`,
não solicitam credenciais e não exibem salvar, sincronizar, escopos ou histórico.
`git diff --check` -> PASS; teste estrutural `tests/fe14-17-projuris-integrity.test.ts`
adicionado. Execução local ficou NOT_VERIFIED pela dependência privada ausente no
registry público.

EVIDENCE: commits `2734e2c` e `6267c5a` publicados na branch
`fatia/f1-01-api-foundation`; Frontend gate #242 e Backend gate #207 no commit
`6267c5a` -> `success`, incluindo Web, E2E autenticado, Mobile, Desktop e
Lighthouse.

NÃO VERIFICADO: contrato FastAPI/MCP Projuris, autorização server-side, credenciais
seguras, sincronização idempotente, reconciliação, E2E por papel/tenant e
homologação visual/assistiva.

PRÓXIMO PASSO: seguir para a próxima superfície do inventário, mantendo a
integração Projuris bloqueada até existir contrato backend autorizado.

REVISÃO: auditorias independentes confirmaram a superfície fail-closed e
identificaram bloqueadores da Edge Function Stripe para qualquer ativação futura:
autorização específica de billing, allowlist de origem, idempotência, catálogo
server-side, confirmação por webhook e CORS. Não há checkout funcional homologado.

NÃO VERIFICADO: contrato FastAPI/MCP de billing, autorização server-side,
catálogo/preço oficial, idempotência, confirmação de pagamento, estados de
assinatura, testes negativos A/B, integração Stripe real e homologação visual.

PRÓXIMO PASSO: seguir para a próxima superfície frontend do inventário; não
reativar planos ou checkout antes de todos os requisitos backend de cobrança.

## FE-14-18 — componentes e serviços Google fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir ações, consultas, mutações e escopos OAuth fictícios.

EVIDENCE: componentes Google Calendar, Contacts, Drive e Gmail renderizam
indisponibilidade explícita; serviços não usam Supabase, `company_id`, consultas
ou mutações e falham com erro de domínio. A central não exibe escopos OAuth
hardcoded e mantém heading/status acessíveis. Teste estrutural
`tests/fe14-18-google-components-integrity.test.ts` adicionado e
`git diff --check` -> PASS; suíte local completa ficou NOT_VERIFIED por 404 da
dependência privada `@dz23/contracts` no registry público.

EVIDENCE: SHA `100c87b`; Frontend gate #248 (`50465896424`) e Backend gate #213
(`50465899025`) -> `success`; gate de PR Frontend #249 -> `success`.

REVISÃO: Avicenna auditou componentes, Godel auditou serviços/consumidores e
Tesla auditou testes/contratos antes da implementação. Não foi inventado
endpoint, token, escopo aprovado ou autorização.

NÃO VERIFICADO: contrato FastAPI/MCP OAuth tenant-scoped, menor privilégio,
autorização server-side, máquina de estados, E2E por papel/tenant e homologação
visual/assistiva. Código legado fora da superfície fechada permanece pendente.

PRÓXIMO PASSO: auditar Configurações Master e Diagnóstico como fatia separada,
mantendo qualquer operação sem contrato backend em estado fail-closed.

## FE-14-19 — Configurações Master e Diagnóstico fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir acesso administrativo não autorizado, estados operacionais
fictícios e leitura direta de logs sensíveis sem contrato backend.

EVIDENCE: `/configuracoes/master` exige `master.view` e só mostra
indisponibilidade explícita; `/configuracoes/diagnostico` exige
`settings.diagnostic` e não consulta Supabase, `auth_event_logs`, metadata, URLs,
identificadores ou polling. A mensagem MCP da configuração raiz foi alinhada à
Central MCP existente. Teste estrutural
`tests/fe14-19-master-diagnostic-integrity.test.ts` adicionado; `git diff --check`
-> PASS. No CI, typecheck, testes, lint, build, E2E autenticado MCP, Mobile,
Desktop e Lighthouse -> PASS.

EVIDENCE: SHA final `8a01adf`; Frontend gate #256
(`50467819347`) e Backend gate #221 (`50467819322`) -> `success`; gates de PR
Frontend #257 (`50467822672`) e Backend #222 (`50467822666`) -> `success`.

REVISÃO: Hegel auditou Master e Diagnóstico, Volta auditou segurança e
privacidade do Diagnóstico e Locke auditou contratos, MCP e lacunas de testes.
Não foi criado endpoint administrativo fictício.

NÃO VERIFICADO: contratos FastAPI/MCP de Core Engine, Vault, Sign, Workflow e
Diagnóstico; autorização server-side real, DTO redigido, isolamento tenant,
testes negativos por papel/tenant, E2E específico e homologação visual/assistiva.

PRÓXIMO PASSO: seguir para a próxima superfície do inventário mantendo
operações administrativas sem contrato em estado fail-closed.

## FE-14-20A — Conta, empresa e convites fail-closed

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir operações legadas de empresa, perfil e convite sem contrato
oficial.

EVIDENCE: `/minha-empresa` e `/perfil` não consultam nem alteram Supabase, não
derivam ou exibem `company_id`, não publicam avatar e exigem `settings.view`.
Registro com token não consulta `user_invites` nem aceita convite no navegador;
informa indisponibilidade até existir consumo transacional pelo serviço autorizado.
`tests/fe14-20-account-integrity.test.ts` -> 3 testes focados PASS no CI;
`git diff --check` e Prettier -> PASS; teste local -> `NOT_VERIFIED` por ausência
local de `vitest`.

EVIDENCE: SHA final `a1b9e1c`; Frontend gate
`50470042226` e Backend gate `50470042233` -> `success`. Web, Desktop, Mobile,
E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Feynman auditou conta/empresa/convites; Archimedes auditou Sign Engine;
Aristotle auditou Workflow/Agenda. Nenhum endpoint novo foi inventado.

NÃO VERIFICADO: contrato FastAPI de `/me`, empresa, memberships, convites e
avatar privado; autorização server-side, DTOs mínimos, hash/consumo idempotente,
RLS, testes A/B, MFA e homologação visual/assistiva.

PRÓXIMO PASSO: definir com o proprietário se o próximo bloco será o contrato
backend de identidade/empresa/convites ou o fail-closed de Sign Engine/Workflow;
não reativar superfícies legadas sem contrato aprovado.

## FE-14-21 — Sign Engine fail-closed e entradas legadas bloqueadas

STATUS: `🌗 LOCAL_VERIFIED / CI_VERIFIED`; progresso da fatia: `100%` no escopo
frontend de impedir assinatura, atualização, cancelamento, consulta de provedor e
emissão de certificado sem contrato oficial.

EVIDENCE: `/assinaturas`, `SignatureManager`, hooks e providers não consultam
Supabase, não expõem signatários, e-mails, IDs, URLs, provedores ou status e não
executam mutações. `ContractsListPage` não cria `contract_signatures`, não envia
`company_id` e não usa e-mail sintético. `coreService`, `useCoreSign` e
`contractIAService` não chamam ZapSign. A Edge Function legada retorna `503`
`application/problem+json` sem aceitar `external_id` ou chamar o provedor.

EVIDENCE: `tests/fe14-21-signature-integrity.test.ts` -> 5 testes focados PASS;
`git diff --check` e Prettier -> PASS; teste local -> `NOT_VERIFIED` por ausência
local de dependências. SHA final `ee2c432`; Frontend gate `50471665066` e
Backend gate `50471665071` -> `success`. Web, Desktop, Mobile, E2E autenticado
MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Pauli auditou a superfície principal; Zeno auditou consumidores;
Ohm auditou contratos, permissões e MFA. Nenhum contrato de assinatura,
aprovação ou MFA foi inventado.

NÃO VERIFICADO: Sign Engine real tenant-scoped, DTOs versionados, hash canônico,
MFA, idempotência, reconciliação, máquina de estados, trilha append-only,
testes A/B e homologação visual/assistiva.

PRÓXIMO PASSO: auditar e fechar Workflow/Agenda ou iniciar a definição autorizada
do contrato backend de identidade e Sign Engine; não reativar ações legadas.

## FE-14-22 — Workflow e Agenda

EVIDENCE: `/workflow` e `/agenda` exigem `workflow.view`/`agenda.view`, não
consultam Supabase nem executam mutations, polling ou ações sem contrato. O teste
`tests/fe14-22-workflow-agenda-integrity.test.ts` tem 3 testes focados PASS no CI.
`git diff --check` e Prettier -> PASS; teste local -> `NOT_VERIFIED` por ausência
local de dependências. SHA final `400572e`; Frontend gate `50472536767` e
Backend gate `50472536755` -> `success`. Web, Desktop, Mobile, E2E autenticado
MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Wegener e Pasteur auditaram Workflow/Agenda e contratos; Ampere auditou
Agenda e confirmou ausência de contrato FastAPI/MCP suficiente. Nenhum contrato
foi inventado.

NÃO VERIFICADO: contratos tenant-scoped, autorização server-side, paginação,
estados, idempotência, realtime/polling autorizado, testes A/B, acessibilidade e
homologação visual/assistiva.

PRÓXIMO PASSO: auditar a superfície de aprovações/minutas e bloquear entradas
legadas sem contrato; manter Workflow/Agenda indisponíveis até contrato real.

## FE-14-23 — Minutas e Aprovações

EVIDENCE: `LegalDraftsPage`, usada por `/aprovacoes` e `/pecas-juridicas`, exige
`draft.view`, não consulta hooks, serviços, API ou Supabase e não oferece criação,
edição, decisão, revisão, manifesto ou exportação. O teste
`tests/fe14-23-legal-drafts-integrity.test.ts` tem 3 testes focados PASS no CI.
`git diff --check` -> PASS; teste local -> `NOT_VERIFIED` por ausência local de
dependências. SHA final `67cf7e2`; Frontend gate `50473557848` e Backend gate
`50473557884` -> `success`. Web, Desktop, Mobile, E2E autenticado MCP, typecheck,
testes, build e Lighthouse passaram.

REVISÃO: Bernoulli auditou aprovações; Godel the 2nd auditou LegalDrafts; Nietzsche
auditou contratos, API, MCP e testes. Não existem endpoints FastAPI/MCP reais para
minutas/aprovações no escopo pesquisado; nenhum contrato foi inventado.

NÃO VERIFICADO: DTOs, escopos server-side, MFA, alçada, hash canônico,
idempotência, trilha append-only, invalidação após edição, exportação autorizada,
testes A/B e homologação visual/assistiva. Contratos e IA Contratual continuam
como superfície legada adjacente a auditar.

PRÓXIMO PASSO: auditar e fechar a superfície adjacente de Contratos e IA
Contratual, preservando o bloqueio de Minutas/Aprovações até contrato real.

## FE-14-24 — Contratos

EVIDENCE: `/contratos`, `/contratos/novo` e `/contratos/:contractId` exigem
`contract.view`/`contract.create`, exibem indisponibilidade e não consultam hooks,
serviços, Supabase ou Storage. Nenhuma criação, edição, exclusão, download ou
assinatura é executada. O teste `tests/fe14-24-contracts-integrity.test.ts` tem 2
testes focados PASS no CI. `git diff --check` -> PASS; teste local ->
`NOT_VERIFIED` por ausência local de dependências. SHA final `e6566f9`; Frontend
gate `50474909280` e Backend gate `50474909291` -> `success`. Web, Desktop,
Mobile, E2E autenticado MCP, typecheck, testes, build e Lighthouse passaram.

REVISÃO: Hegel the 2nd auditou Contratos; Plato the 2nd auditou Sofia Contratual;
Franklin the 2nd auditou API, MCP e consumidores. Confirmaram ausência de contrato
FastAPI/MCP oficial e riscos legados, sem contrato inventado.

NÃO VERIFICADO: DTOs, Storage privado autorizado, escopos server-side, tenant,
idempotência, concorrência, auditoria, análise IA estruturada, limites de custo,
prompt injection, testes A/B e homologação visual/assistiva.

PRÓXIMO PASSO: fechar Sofia Contratual e seus consumidores indiretos (entrevista,
análise, geração de minuta e auditoria), preservando Contratos fail-closed.

## FE-14-25 — Sofia Contratual

EVIDENCE: `SofiaInterview` exige `ai.view`, exibe indisponibilidade e não usa
hooks de entrevista/geração, Supabase ou Edge Function. `ContractAgentTab` não
consulta análise, não exibe score/cláusulas e não executa ação de agente. O teste
`tests/fe14-25-sofia-integrity.test.ts` tem 2 testes focados PASS no CI.
`git diff --check` -> PASS; teste local -> `NOT_VERIFIED` por ausência local de
dependências. SHA final `b8bd572`; Frontend gate `50475777363` e Backend gate
`50475777447` -> `success`. Web, Desktop, Mobile, E2E autenticado MCP, typecheck,
testes, build e Lighthouse passaram.

REVISÃO: Plato the 2nd auditou Sofia; Hegel the 2nd e Franklin the 2nd haviam
confirmado os consumidores legados de Contratos/IA. Nenhum endpoint, ferramenta
MCP ou resultado de IA foi inventado.

NÃO VERIFICADO: contratos FastAPI/MCP, DTOs, escopos, tenant, validação
estruturada, prompt injection, redaction, custos/tokens, timeout, idempotência,
auditoria append-only, testes A/B e homologação visual/assistiva.

PRÓXIMO PASSO: auditar a Central MCP e garantir que ela exponha somente as
ferramentas realmente registradas pela API atual.

## FE-14-26 — Central MCP

EVIDENCE: a Central usa `/api/v1/mcp/overview` e `/api/v1/mcp/executar`, removeu
descrições e ferramentas planejadas hardcoded, e não exibe o comando não verificado
`python -m dz23_mcp`. O teste `tests/fe14-26-mcp-registry-integrity.test.ts`
passou no CI. SHA final `8228ecb`; Frontend gate `50477303347` e Backend gate
`50477303371` -> `success`. Web, Desktop, Mobile, E2E autenticado MCP,
typecheck, testes, build e Lighthouse passaram.

REVISÃO: Cicero the 2nd e Euclid the 2nd auditaram API e frontend; Meitner the
2nd realizou auditoria adversarial somente leitura. O registry atual foi
confirmado com duas ferramentas operacionais: `consultar_processo` e
`atualizar_processo`.

NÃO VERIFICADO: catálogo compartilhado de ferramentas planejadas ainda diverge
do registry operacional; `configured/tested` depende do contrato atual do
overview; adaptador externo, confirmação server-side de escrita, igualdade
registry/dispatch e homologação visual/assistiva permanecem pendentes.

PRÓXIMO PASSO: fechar a divergência do contrato compartilhado sem ampliar o
runtime, após mapear consumidores e definir o contrato operacional autorizado.

## FE-14-27 — Contrato compartilhado MCP

EVIDENCE: `MCP_READ_TOOLS` e `MCP_WRITE_TOOLS` foram reduzidos às duas
ferramentas registradas pela API; `McpToolNameSchema` tornou-se a fonte usada
por request, descriptor, formulário e resposta. `McpConnectionSchema` legado,
com `tenantId` e sem consumidor ativo, foi removido. A matriz negativa de
ferramentas planejadas está em `tests/shared-contracts.test.ts` e passou no CI.
SHA final `44cd104`; Frontend gate `50479015232` e Backend gate `50479015219`
-> `success`. Web, Desktop, Mobile, E2E autenticado MCP, typecheck, testes,
build e Lighthouse passaram.

REVISÃO: Wegener the 2nd auditou consumidores; Boole the 2nd auditou a
igualdade entre API e contratos; Raman the 2nd auditou UX e segurança. A
allowlist operacional foi confirmada como segura, sem consumidores legítimos
das ferramentas planejadas.

NÃO VERIFICADO: ainda não há teste estrutural backend que prove
`registry = schemas = dispatch`; o dispatch mantém condições duplicadas; a
semântica de `configured/tested`, confirmação server-side, `settings.view`,
rota `/e2e/mcp` em produção e WCAG permanecem pendentes.

PRÓXIMO PASSO: criar o gate backend de consistência do registry e eliminar o
fallback implícito do dispatch, sem ampliar o conjunto de ferramentas.

## FE-14-28 — Gate backend do registry MCP

EVIDENCE: `apps/api/src/dz23_api/mcp.py` passou a manter mapas explícitos de
definições, schemas e handlers. O executor valida os três mapas antes de
executar e não tem fallback `else` para encaminhamento de ferramenta. O teste
`apps/api/tests/test_mcp_registry_contract.py` verifica unicidade, igualdade
com `McpToolName`, presença de schema/handler, metadados e exposição por
escopo. Ruff e 17 testes backend locais passaram. SHA `96f88f7`; Backend gate
`50479987516` e Frontend gate `50479987552` -> `success`, incluindo RLS
PostgreSQL, E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes,
build e Lighthouse passaram.

REVISÃO: Boole the 2nd definiu os gaps e critérios do contrato; a implementação
foi integrada pelo orquestrador e validada pelos gates independentes. Nenhuma
ferramenta nova foi criada e o conjunto operacional permaneceu limitado às
duas ferramentas reais.

NÃO VERIFICADO: o `Literal` de nomes ainda é uma declaração separada do
registry, a igualdade completa de payload entre `/ferramentas` e `/overview`
ainda não tem teste direto, e permanecem pendentes confirmação server-side,
MFA, permissão de overview, conexão externa e homologação WCAG.

PRÓXIMO PASSO: adicionar comparação de contrato entre os endpoints MCP e
endurecer os estados/linguagem da Central sem afirmar conexão ou aprovação não
comprovadas.

## FE-14-29 — Igualdade dos endpoints do registry MCP

EVIDENCE: `apps/api/tests/integration/test_cases_api.py` compara o payload
completo de `GET /api/v1/mcp/ferramentas` com `GET /api/v1/mcp/overview.tools`
para a mesma identidade `user-a`, tenant A e três combinações de escopo:
leitura, escrita e leitura+escrita. Ruff passou; sem banco local a suíte fica
`SKIP`, mas o PostgreSQL real do CI executou o teste. SHA `c95c3ba`; Backend
gate `50480718473` e Frontend gate `50480718464` -> `success`, incluindo RLS,
E2E autenticado MCP, Web, Desktop, Mobile, typecheck, testes, build e
Lighthouse.

REVISÃO: Banach the 2nd confirmou a fixture, autenticação sintética,
membership, escopos e comparação integral. McClintock the 2nd identificou
linguagem incompatível na Central para a próxima fatia.

NÃO VERIFICADO: a interface ainda contém linguagem que pode sugerir aprovação
humana deliberativa, OAuth exclusivo ou conexão externa testada. Confirmação
server-side/MFA, autorização específica do overview e WCAG permanecem
pendentes.

PRÓXIMO PASSO: corrigir a linguagem e os estados da Central MCP para descrever
somente o que a API atual comprova, sem ampliar o contrato.

## FE-14-30 — Central MCP sem claims não comprovadas

EVIDENCE: a Central passou a exibir somente linguagem compatível com o overview e o registry MCP autenticados. O teste `apps/web/tests/fe14-30-mcp-copy-integrity.test.ts` rejeita textos de conexão externa, OAuth exclusivo, operação geral e aprovação humana não comprovados. SHA `6cc64ba`; Frontend gate `50482105432` e Backend gate `50482105447` -> `success`, com 179 testes frontend PASS no CI.

REVISÃO: McClintock the 2nd e Banach the 2nd forneceram os achados adversariais; as duas primeiras falhas foram reproduzidas como fragilidade de matcher perante quebra de linha e corrigidas sem alteração de contrato.

NÃO VERIFICADO: Vitest local não iniciou por instalação sem `apps/web/node_modules/vitest`; CI executou a suíte completa. Confirmação server-side/MFA, permissão de overview, conector externo e WCAG permanecem pendentes.

PRÓXIMO PASSO: avançar para a próxima lacuna somente após definir contrato autorizado; estado textual não é prova de integração externa.

## FE-14-31 — Autorização explícita da Central MCP e matriz negativa

EVIDENCE: `ROLE_SCOPES` agora contém `mcp:read` para `admin_empresa` e
`advogado`, e `McpRegistryContext` exige esse escopo em overview, catálogo e
execução. A API rejeita token sem `mcp:read`, `leitor_cliente`, ferramenta
desconhecida (`400`) e atualização com patch vazio (`422`) antes de persistir
resultado. A rota de produto diferencia sessão, erro de autorização e ausência
de permissão; o harness E2E continua fechado sem `VITE_E2E_AUTHENTICATED=1`.
SHA final `2f7bd0b`; Backend gate `50484771473` e Frontend gate `50484771389`
-> `success`, incluindo PostgreSQL/RLS, E2E MCP A/B, Web, Desktop, Mobile,
typecheck, testes, build e Lighthouse.

REVISÃO: Lovelace the 2nd encontrou a falha de autorização server-side e o
patch vazio; Feynman the 2nd auditou a fronteira frontend/backend; Curie the
2nd definiu negativos de registry, escopo e rota. Duas falhas de CI foram
reproduzidas: status real `400` para ferramenta desconhecida e incompatibilidade
do gate de sessão com o harness sintético. Ambas foram corrigidas e retestadas.

NÃO VERIFICADO: integração PostgreSQL local foi `SKIP` sem
`DZ23_TEST_DATABASE_URL`; dependências web locais não permitem typecheck/Vitest.
O CI executou os gates reais. MFA/aprovação, política de alçada, conector
externo, rota de produto com identidade FastAPI real e WCAG independente ainda
não estão comprovados.

PRÓXIMO PASSO: fechar a decisão de MFA/alçada para escrita de campos de caso ou
seguir para a próxima superfície do inventário, preservando `mcp:read` como
autorização server-side independente da UI.

## FE-14-32 — Nomes do registry MCP tipados estaticamente

EVIDENCE: `McpToolName` deixou de usar `Literal[*TOOL_NAMES]`, que falhava no
`mypy`, e passou a usar valores estáticos com constantes `Final`. `McpTool.name`,
`TOOL_DEFINITIONS`, `TOOL_INPUT_SCHEMAS` e `TOOL_HANDLERS` agora carregam o
contrato tipado. Mypy do módulo, Ruff, formatação e 17 testes backend focados ->
PASS. SHA final `f2ea13d`; Backend gate `50486226566` e Frontend gate
`50486226560` -> `success`, incluindo os gates de CI do repositório.

REVISÃO: auditorias independentes reproduziram a incompatibilidade de análise
estática e confirmaram que o runtime Pydantic/OpenAPI permanecia correto. A
correção foi limitada à tipagem e às referências dos nomes, sem ampliar
autorização ou capacidade operacional.

NÃO VERIFICADO: este bloco não cria fonte única cross-language; o frontend ainda
mantém seu contrato TypeScript independente. MFA/alçada, conector externo,
identidade FastAPI real na rota de produto e WCAG independente permanecem
pendentes.

PRÓXIMO PASSO: decidir e implementar, em fatia própria, um gate ou manifesto
versionado de compatibilidade entre registry Python e contrato TypeScript antes
de adicionar novas ferramentas MCP.

## FE-14-33 — Gate cross-language do registry MCP

EVIDENCE: o `TOOL_REGISTRY` Python agora gera deterministicamente as allowlists
e metadados básicos em `apps/web/src/contracts/mcp-registry.generated.ts`.
`McpToolSchema` consome os metadados gerados para validar categoria, escopo
obrigatório e tenant scope. O Backend gate regenera o arquivo em temporário e
executa `cmp`, falhando quando o artefato rastreado está desatualizado. Backend
local: Ruff e 19 testes PASS. Frontend local: typecheck, 11 testes focados e
Prettier PASS. SHA final `956a3b1`; Backend gate `50487964036` e Frontend gate
`50487964035` -> `success`, incluindo E2E MCP A/B, E2E público, axe, Lighthouse,
Web, Desktop e Mobile.

REVISÃO: Hilbert the 2nd apontou que o gate textual isolado seria incompleto;
Jason the 2nd auditou fail-closed, tenant e escopos; Beauvoir the 2nd avaliou o
workflow. O gate passou a verificar o caminho CLI em checkout, e o frontend
passou a consumir efetivamente os metadados gerados.

NÃO VERIFICADO: o artefato ainda não representa schemas completos de request e
response, limites detalhados ou política de MFA/alçada. A escrita MCP continua
dependendo das autorizações server-side existentes; a checkbox da UI não é
prova de aprovação. Conector externo, identidade FastAPI real na rota de
produto e WCAG independente permanecem pendentes.

PRÓXIMO PASSO: em fatia própria, decidir se schemas de entrada/saída devem ser
incluídos no manifesto ou se serão protegidos por contratos versionados
separados, sem declarar equivalência além do que o gate comprova.

## FE-14-34 — Invariantes completas do descriptor MCP

EVIDENCE: `McpTool` passou a ser a fonte dos defaults operacionais do descriptor
e `tools_for_scopes` não repete mais modo, fronteira, versão, limites,
idempotência ou logging de hashes. O manifesto TypeScript gerado inclui
descrição, `requiredScope`, `write`, `requiresHumanApproval`, `tenantScoped`,
modo, fronteira, versão, limites, idempotência e hashes. `McpToolSchema` exige
os metadados publicados e compara cada campo com o manifesto. Mypy, Ruff,
formatação, 19 testes backend, typecheck frontend e 11 testes frontend focados
-> PASS. SHA final `f6d4d9b`; Backend gate `50489147459` e Frontend gate
`50489147440` -> `success`, incluindo os gates E2E, RLS, Lighthouse, Web,
Desktop e Mobile.

REVISÃO: as auditorias de arquitetura e segurança identificaram que o Zod
descartava metadados de segurança e que o backend repetia defaults fora do
registry. A implementação fechou essas duas divergências sem criar aprovação
humana fictícia ou ampliar autorização.

NÃO VERIFICADO: o manifesto ainda não representa schemas completos de entrada e
saída nem prova equivalência de todos os payloads `kind` do formulário com
Pydantic. MFA/alçada/aprovação server-side, conector externo, identidade
FastAPI real na rota de produto e WCAG independente permanecem pendentes.

PRÓXIMO PASSO: criar corpus sintético de request/response MCP e testar a
transformação do formulário TypeScript para os modelos Pydantic, sem dados reais
e sem declarar cobertura além dos casos incluídos no corpus.

## FE-14-35 — Corpus cross-language de request/response MCP

ESTADO: `LOCAL_VERIFIED / CI_VERIFIED`; progresso do bloco `100%` no escopo dos
casos sintéticos versionados em `packages/contracts/fixtures/mcp-contract-corpus.json`.

IMPLEMENTAÇÃO: o corpus cobre dois requests válidos, dois inválidos por tentativa
de injetar tenant e uma resposta válida com duas respostas inválidas. O frontend
valida a entrada com Zod, transforma `kind` em payload snake_case e rejeita os
casos inválidos; o backend valida os mesmos `apiInput` com Pydantic. A resposta
Pydantic exige hashes SHA-256 e `result.case`. O executor aplica `maxBytes` e
persiste a versão de schema do descriptor.

EVIDENCE: typecheck web, 12 testes frontend focados, Ruff check/format, 23 testes
backend focados, Prettier e `git diff --check` -> PASS. SHA `77f5053`; Backend
gate `50490725731` e Frontend gate `50490725725` -> `success`, incluindo RLS,
E2E autenticado MCP A/B, E2E público, axe, Lighthouse, Web, Desktop e Mobile.

REVISÃO: Socrates the 2nd e Dirac the 2nd fizeram auditoria adversarial. Foram
mantidas como riscos explícitos a divergência de política de `idempotencyKey`, a
semântica divergente de `title: null`, a ausência de teste independente de
`maxItems`, MFA/alçada/aprovação server-side, conector externo, identidade
FastAPI real na rota de produto e WCAG independente.

PRÓXIMO PASSO: decidir formalmente as políticas divergentes e ampliar o corpus
somente após essa decisão, sem tratar os casos sintéticos como integração
completa ou homologação global. O indicador global permanece `44%` provisório.

## FE-36-GOOGLE — Preparação profissional para Google OAuth e Workspace

ESTADO: `LOCAL_VERIFIED`; progresso do bloco `100%` no escopo frontend. O
funcionamento OAuth/Workspace permanece `BLOQUEADO_POR_BACKEND`.

IMPLEMENTAÇÃO: `apps/web/src/integrations/google/` centraliza contratos Zod,
cliente API e adaptadores para Login, Calendar, Gmail, Drive e Contacts. Os
estados `indisponivel`, `nao_conectado`, `conectando`, `conectado`,
`sincronizando`, `sincronizado`, `erro`, `token_expirado`, `revogado`,
`sem_permissao` e `sessao_expirada` têm rótulos explícitos. A tela de login usa
somente a URL de autorização devolvida pelo backend; o painel só exibe conta,
escopos, auditoria e sincronização após resposta validada.

EVIDENCE: typecheck, lint focalizado, build e suíte web completa (60 arquivos,
193 testes) -> PASS. Testes Google/CSV focados (16 testes) -> PASS. Scan dos
chunks Google nomeados não encontrou `client_secret`, `service_role`, tokens,
`localStorage` ou `sessionStorage`. `ACEITE.csv` agora é validado por teste com
sete colunas e estados permitidos.

NÃO VERIFICADO: API OAuth real, callback, escopos finais, revogação, sincronização,
MFA, E2E contra Google e publicação externa. Não há declaração de Google Login,
Calendar, Gmail, Drive ou Contacts funcionando.

PRÓXIMO PASSO: confirmar os contratos FastAPI com o dono/backend e executar uma
integração autorizada; até lá, manter a superfície fail-closed e não adicionar
credenciais ao frontend.

## Checkpoint frontend — F2-02 contrato multipart (implementação parcial)

- Objetivo: fechar o protocolo de sessão/partes/resume/cancel sem ativar a UI antes dos metadados e E2E.
- Alterações: contrato `dz23.multipart.v1`, migration 014, CORS, idempotência por payload, GET resume, DELETE cancel, estados fail-closed, cliente binário/presigned, AbortController, retry limitado e schemas Zod.
- Evidência: API contract/storage 20 PASS; frontend focal 23 PASS; typecheck, ESLint, Ruff, build e suíte web local verificados; suíte web completa 64 arquivos / 225 testes PASS; integração F2-02 PostgreSQL `12 skipped` por `DZ23_TEST_DATABASE_URL` ausente.
- Bloqueios: metadados de categoria/cliente/processo/descrição ainda não possuem contrato FastAPI tenant-scoped; hash server-side S3, ETag validada pelo provider, CORS do bucket, versionamento/object lock, MIME/magic bytes e E2E browser A/B permanecem pendentes. `UPLOAD_CONTRACT_AVAILABLE` continua `false`.
- CI final do SHA `370c1fc`: Frontend [50504234836](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234836), [50504228505](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228505); Backend [50504234759](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504234759), [50504228551](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50504228551); todos `success`.

## Checkpoint frontend — FE-01 composição dos gates (local)

- Objetivo: fazer os scripts raiz verificarem Web, Mobile e Desktop sem declarar builds nativos ou lint global como concluídos.
- Alterações: `package.json` passou a compor build Web/Desktop, typecheck dos três apps, testes Web/Mobile/Desktop e E2E Web/Mobile; ADR-0001 e ACEITE.csv foram atualizados.
- Evidência: `npm run typecheck` PASS; `npm test` PASS (Web 225, Mobile 11, Desktop build + smoke); `npm run build` PASS (Web + Desktop).
- Pendências: lint global Web continua FAIL com 13.329 problemas herdados; Mobile nativo, E2E autenticado completo e Lighthouse ainda não foram homologados.
- CI do SHA `1f70a58`: Frontend [50507783046](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783046) e [50507778925](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778925); Backend [50507783041](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507783041) e [50507778913](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50507778913), todos `success`.

## Checkpoint frontend — FE-01 inventário incremental de lint

- Objetivo: reduzir o ruído de formatação e remover tipagens explícitas inseguras sem declarar o gate global aprovado.
- Alterações: formatação canônica nos arquivos do frontend e tipagem incremental em contratos centrais, autenticação, integração Projuris, checklist e layout; o teste estático do Diagnóstico foi preservado após a formatação.
- Evidência: inventário `eslint . --format json` -> `131` erros e `7` avisos; antes desta fatia eram `10.201` problemas. `npm run typecheck` PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop smoke); `npm run build` PASS; `npm run test:e2e` PASS (Web 21 pass/21 skipped por ausência de autenticação e Mobile 11 pass); `git diff --check` PASS.
- Pendências: os 125 `no-explicit-any` restantes exigem tipagem por domínio em múltiplos módulos; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 tipagem incremental de domínios

- Objetivo: remover tipagens explícitas inseguras dos domínios de AI, workflow, OCR, CRM e marketplace sem alterar autorização ou inventar integração.
- Alterações: contratos de metadata passaram a `unknown`/`Json`; logger normaliza contexto serializável; workflow ganhou `WorkflowRunInput`; marketplace usa tipos de item/categoria e inserts compatíveis com o schema; entrevista e formulário CRM usam tipos de mensagem/campos; o artefato MCP gerado permanece excluído do lint e validado pelo gerador.
- Evidência: inventário `eslint . --format json` -> `89` erros e `7` avisos (`82` `no-explicit-any`); `npm --workspace apps/web run typecheck` PASS; lint focalizado dos arquivos da fatia PASS, exceto aviso preexistente de dependência do hook CRM registrado; CI do commit anterior `778f96c` Frontend e Backend `success`.
- Pendências: eliminar os 82 `no-explicit-any` restantes e os avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 telemetria e serviços AI

- Objetivo: fortalecer os contratos de telemetria e AI sem aceitar `any` explícito nem ampliar o escopo funcional.
- Alterações: metadata usa `Json`, inserts de auditoria/FinOps usam o schema tipado, contexto de Sofia e mensagens AI têm normalização de tipos, e erros de mutação usam `unknown` com mensagem segura.
- Evidência: inventário `eslint . --format json` -> `79` erros e `7` avisos (`72` `no-explicit-any`); typecheck Web PASS; lint focalizado PASS; CI do commit `843dfa3` Frontend e Backend `success`.
- Pendências: eliminar os 72 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 hooks e visualização de dados

- Objetivo: remover tipagens explícitas inseguras de hooks de contratos/CRM e componentes de gráficos.
- Alterações: erros de mutação usam `unknown` com mensagem segura; séries de receita, distribuição e produtividade têm contratos de dados explícitos.
- Evidência: inventário `eslint . --format json` -> `71` erros e `7` avisos (`64` `no-explicit-any`); typecheck Web PASS; lint focalizado PASS.
- Pendências: eliminar os 64 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 serviço de autenticação

- Objetivo: remover casts explícitos inseguros do serviço de autenticação sem alterar o contrato de sessão ou permissões.
- Alterações: role e permissões são extraídos com tipos estreitos, permissões ausentes são filtradas e o perfil é convertido via `unknown` para o contrato `UserProfile`.
- Evidência: typecheck Web PASS; lint focalizado `src/services/auth/auth-service.ts` PASS; inventário esperado após a remoção: `68` erros e `7` avisos (`61` `no-explicit-any`).
- Pendências: eliminar os 61 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## Checkpoint frontend — FE-01 core, automações e QueryClient

- Objetivo: remover casts explícitos de serviços de infraestrutura e respeitar os tipos reais do Supabase.
- Alterações: `coreService` usa o schema de `documents`, automações usam `Json` e inserts tipados, e o QueryClient trata erros como `unknown`.
- Evidência: typecheck Web PASS; lint focalizado PASS; inventário esperado após a remoção: `59` erros e `7` avisos (`52` `no-explicit-any`).

## Checkpoint frontend — FE-01 serviços jurídicos, cofre, CRM e Projuris

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover escapes de tipagem em serviços de domínio sem alterar contratos de produto.
- Alterações: pesquisa jurídica, cofre documental, CRM, sincronização Projuris e ErrorBoundary passaram a usar `unknown`, `Json` e contratos do schema; upload preserva o contrato real de `documents` (`file_size`, sem campos inexistentes).
- Evidência: typecheck Web PASS; lint focalizado PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint executado via API -> `37` erros, `7` avisos e `31` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 E2E público e contrato de indisponibilidade

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: validar o comportamento renderizado do site público e manter integrações sem contrato em estado honesto.
- Alterações: Marketplace sem tabela tipada agora falha explicitamente com `IntegrationDisabledError`; diagnóstico mantém mensagem fail-closed; ajustes de lint e contratos não introduzem dados fictícios.
- Evidência: `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); `npm run test:e2e -- --project=chromium` PASS (21 públicos em Chromium/WebKit/mobile Chromium, 21 autenticados skipped sem credencial/API real); axe, teclado, SEO/robots e overflow público PASS; Mobile E2E estrutural 11/11 PASS.
- Limite: E2E autenticado permanece NOT_VERIFIED, não foi convertido em PASS por ausência de credencial e API autorizadas.
- Pendências: lint amplo ainda não PASS (Edge Functions e Tailwind legado); inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 Fast Refresh e contratos de componentes base

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: eliminar avisos da aplicação sem desativar regras de lint.
- Alterações: variantes de Button foram isoladas em módulo não-componente; exports de variantes/hooks internos foram separados ou removidos após busca de consumidores; `ClientFormDialog.resetForm` usa `useCallback` com dependência declarada.
- Evidência: `npm --workspace apps/web exec -- eslint src` PASS sem erros/avisos; `npm --workspace apps/web run typecheck` PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); `git diff --check` PASS.
- Limite: lint amplo ainda reporta 11 erros exclusivamente nas Edge Functions, fora do escopo frontend; não foram alteradas.

## Checkpoint frontend — FE-20 evidência visual pública e Lighthouse CI

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: obter evidência renderizada independente para a superfície pública.
- Evidência CI: run `50519818865`, job Web `155882432823` -> `21 passed` no E2E público em Chromium/WebKit/mobile Chromium; axe, teclado, SEO/robots e overflow passaram; Lighthouse executou sem falha e o artefato `public-frontend-evidence` (`17322617219`) foi publicado.
- Evidência visual local: screenshots `landing.png` gerados pelos testes em Chromium e mobile Chromium foram inspecionados; hierarquia do hero, CTA, grid de recursos, seções de disponibilidade/planos, footer, menu móvel e ausência de overflow são coerentes com o guia visual.
- Limite: esta inspeção cobre somente o site público; telas autenticadas, leitor de tela manual, ambiente publicado e comparação visual das nove telas do piloto permanecem NOT_VERIFIED.

## Checkpoint frontend — FE-01 contratos, telemetria e superfícies auxiliares

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: concluir a tipagem dos contratos internos sem inventar a tabela Marketplace ausente no schema gerado.
- Alterações: telemetria usa `Json` e sessão autenticada; criação de contrato resolve `company_id` pelo perfil autenticado; histórico jurídico e checklists usam contratos JSON/relacionais; cliente Supabase, agenda, automações, rota IA, health audit e assinaturas removeram escapes de tipo.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); `npm --workspace apps/web exec -- eslint .` -> `11` erros e `7` avisos no inventário amplo, sendo 10 em Edge Functions fora do escopo e 1 `require()` legado em `tailwind.config.ts`; `src` não possui erros; `git diff --check` PASS.
- ABSENCE: contrato tipado para `marketplace_templates` não existe em `apps/web/src/integrations/supabase/types.ts`; a busca foi feita por `marketplace_templates` no schema gerado. O escape permanece até o contrato de dados ser definido e gerado.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 CRM e núcleo imobiliário

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover casts arbitrários de rotas, endereço JSON e assinatura do núcleo sem ampliar o escopo do módulo imobiliário.
- Alterações: links CRM usam rota tipada com `params`; endereço do cliente é estreitado como objeto JSON; signatários usam `unknown[]`; módulo imobiliário reutiliza `Input` do design system e remove helpers locais sem tipagem.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `18` erros, `7` avisos e `12` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 hooks e janela de chat

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover `any` dos hooks de domínio e da renderização de mensagens sem aceitar erro ou payload arbitrário.
- Alterações: erros de mutação usam `unknown`; `ChatWindow` renderiza um contrato explícito de mensagem; mensagens vazias e campos opcionais são tratados de modo seguro.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `24` erros, `7` avisos e `18` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 chat e agenda

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: remover tipagem implícita dos hooks de chat e agenda sem aceitar payloads arbitrários.
- Alterações: attachments e payload de sala usam os tipos derivados do schema; autenticação do criador da sala falha explicitamente; erros de mutação usam `unknown` com mensagem segura.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `30` erros, `7` avisos e `24` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.

## Checkpoint frontend — FE-01 serviço de contratos IA

- Projeto: `dz23-juridico-ai`; branch: `fatia/f1-01-api-foundation`; objetivo: tipar o serviço de seleção de cláusulas e geração de minuta sem alterar o fluxo de indisponibilidade do Sign Engine.
- Alterações: `updateInterviewData` usa `Json`; regras de seleção usam o tipo derivado do schema; variáveis coletadas são estreitadas como objeto JSON; cláusulas nulas são ignoradas com segurança.
- Evidência: typecheck Web PASS; lint focal PASS; `npm test` PASS (Web 64 arquivos/225 testes, Mobile 11, Desktop build/smoke); inventário ESLint -> `34` erros, `7` avisos e `28` `no-explicit-any`; `git diff --check` PASS.
- Pendências: lint global ainda não PASS; E2E autenticado, inspeção visual formal, Lighthouse e revisão independente continuam pendentes.
- Pendências: eliminar os 52 `no-explicit-any` restantes e avisos/regras pontuais; E2E autenticado, inspeção visual formal, build/E2E nativos Mobile, Lighthouse e contratos FastAPI continuam pendentes.

## FE-20-10 — matriz visual autenticada em WebKit

STATUS: `🌗 PARTIAL / LOCAL_VERIFIED`; progresso da fatia: `100%` no escopo da
homologação WebKit local das telas autenticadas do piloto.

EVIDENCE: `npm --workspace apps/web run test:e2e -- --project=webkit
apps/web/tests/e2e/authenticated-mcp.spec.ts -g "matriz visual autenticada"`
com API base, CORS allowlist e harness sintético explicitamente configurados ->
**3/3 PASS** em WebKit; cada teste percorreu as nove telas em um viewport,
com Axe sem violações, sem overflow, sem erros de runtime e screenshots.
Typecheck/ESLint do spec, Prettier e `git diff --check` -> PASS; cleanup do
seed -> exit code 0.

REVISÃO: auto-revisão da causa da falha inicial (preflight CORS e base da API
ausentes) e reteste na configuração final. Consenso externo foi tentado, mas
não é aprovação independente: as respostas foram não conclusivas (`#`), com
Gemini exigindo billing, DeepSeek sem conteúdo e Qwen em timeout/indisponível.

NÃO VERIFICADO: WebKit contra OIDC/MFA/Supabase remotos, leitor de tela,
mobile/Tauri nativos, Lighthouse, revisão visual independente e CI remoto.

## FE-20-11 — WebKit autenticado incorporado ao gate CI

STATUS: `🌗 IMPLEMENTED`; progresso da fatia: `100%` implementado, `0%`
verificado remotamente neste SHA.

EVIDENCE: `.github/workflows/frontend.yml` foi ajustado para instalar
`chromium firefox webkit` no job `authenticated-mcp-e2e` e executar os três
projetos Playwright. O teste WebKit equivalente já possui evidência local
`3/3 PASS` em FE-20-10, mas o novo workflow ainda precisa executar no GitHub.

NÃO VERIFICADO: workflow/status remoto do novo commit, OIDC/MFA/Supabase
remotos, leitor de tela, mobile/Tauri nativos, Lighthouse autenticado e revisão
visual independente.

## FE-20-12 — fronteira fail-closed da Central de Comunicação

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/ia`.

EVIDENCE: `apps/web/src/routes/ia/index.tsx` não monta `useChatRooms`,
`ChatWindow`, Supabase ou `company_id`; `SofiaPage.tsx` permanece somente
editorial e fail-closed. Testes estruturais `2/2 PASS`, typecheck, ESLint focal,
build e `git diff --check` passaram. A matriz visual autenticada Chromium foi
executada após preparar o seed sintético autorizado: `3/3 PASS` nos viewports
desktop, tablet e mobile, percorrendo 10 rotas, incluindo `/ia`, com axe,
overflow e runtime sem falhas. Cleanup do seed -> exit code `0`.

REVISÃO: auto-revisão de segurança da fronteira tenant/client-side e reteste
E2E. A consulta paralela a agentes retornou conteúdo inválido (`#`/`##`) e não
constitui revisão independente. O primeiro E2E foi bloqueado pelo schema ausente
no banco local (`f102_memberships`); após o setup autorizado do seed, o reteste
passou.

NÃO VERIFICADO: gateway FastAPI de Sofia/Chat real, pseudonimização,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-13 — fronteira fail-closed da pesquisa jurídica

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/jurisprudencia`.

EVIDENCE: `JurisprudencePage.tsx` não monta hooks, Supabase, Edge Function,
fallback textual ou `company_id`; os quatro módulos legados da pesquisa foram
removidos após `rg` confirmar que só eram consumidos pela própria página. Testes
focados `4/4 PASS` (incluindo a matriz CSV), typecheck, ESLint focal, Prettier,
build e `git diff --check` passaram. A matriz visual autenticada Chromium passou
`3/3` em desktop, tablet e mobile, percorrendo 11 rotas, incluindo
`/jurisprudencia`, com axe, overflow e runtime sem falhas. Suíte web completa:
`82 arquivos / 262 testes PASS`; cleanup do seed -> exit code `0`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: conector jurídico real, vigência temporal, validador de citações,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-14 — fronteira fail-closed do Marketplace

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/marketplace`.

EVIDENCE: `MarketplacePage.tsx` não monta catálogo legado, Supabase, hooks de
Marketplace, `company_id`, instalação ou publicação client-side. Os serviços e
hooks sem consumidores foram removidos após `rg` confirmar ausência de
referências. Testes focados `3/3 PASS`, typecheck, ESLint focal, Prettier e
build passaram. Suíte web completa: `83 arquivos / 263 testes PASS`. A matriz
visual autenticada Chromium passou `3/3` em desktop, tablet e mobile,
percorrendo 12 rotas, incluindo `/marketplace`, com axe, overflow e runtime sem
falhas; cleanup do seed foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: catálogo, instalação e publicação reais; contrato FastAPI
tenant-scoped; OIDC/MFA/Supabase remotos; leitor de tela; clientes nativos; CI
remoto e revisão visual independente.

## FE-20-15 — fronteira fail-closed da Biblioteca Jurídica

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/biblioteca-juridica`.

EVIDENCE: `KnowledgeBasePage.tsx` não monta consultas de documentos, Supabase,
Storage, Edge Function, upload ou estatísticas inventadas. Hooks, serviço, tipos
e diálogo sem consumidores foram removidos após busca no repositório. Teste
estrutural `1/1 PASS`, typecheck, ESLint focal, Prettier e build passaram. Suíte
web completa: `84 arquivos / 264 testes PASS`. A matriz visual autenticada
Chromium passou `3/3` em desktop, tablet e mobile, percorrendo 13 rotas,
incluindo `/biblioteca-juridica`, com axe, overflow e runtime sem falhas; cleanup
do seed foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: biblioteca, upload e indexação reais; contrato FastAPI
tenant-scoped; OIDC/MFA/Supabase remotos; leitor de tela; clientes nativos; CI
remoto e revisão visual independente.

## FE-20-16 — limpeza fail-closed da Agenda Jurídica

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/agenda`.

EVIDENCE: `AgendaPage.tsx` permanece protegido por `agenda.view`, não monta
consultas, eventos ou `EventFormDialog`; componentes, hook, tipos e serviço
Supabase legados sem consumidores foram removidos. Testes focados `4/4 PASS`,
typecheck, ESLint focal, Prettier, build, CSV de aceite e `git diff --check`
passaram. Suíte web completa: `85 arquivos / 265 testes PASS`. A matriz visual
autenticada Chromium passou `3/3` em desktop, tablet e mobile, percorrendo 14
rotas, incluindo `/agenda`, com axe, overflow e runtime sem falhas; cleanup do
seed foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, atualização
do teste legado FE-14-22 e reteste E2E local. Revisão independente externa não
executada nesta fatia.

NÃO VERIFICADO: Agenda operacional real, contrato FastAPI/MCP tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-17 — limpeza fail-closed de Workflow

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/workflow`.

EVIDENCE: `WorkflowPage.tsx` permanece protegido por `workflow.view`, não monta
consultas, hooks ou diálogos legados; serviço Supabase, hooks, componentes e
tipos sem consumidores foram removidos. Testes focados `4/4 PASS`, typecheck,
ESLint focal, Prettier, build, CSV de aceite e `git diff --check` passaram. Suíte
web completa: `86 arquivos / 266 testes PASS`. A matriz visual autenticada
Chromium passou `3/3` em desktop, tablet e mobile, percorrendo 15 rotas,
incluindo `/workflow`, com axe, overflow e runtime sem falhas; cleanup do seed
foi executado pelo `finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. A primeira execução E2E perdeu `Caso E2E A` somente no
desktop; a repetição com o mesmo ambiente passou `3/3`. Revisão independente
externa não executada nesta fatia.

NÃO VERIFICADO: Workflow operacional real, contrato FastAPI/MCP tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-18 — fronteira fail-closed do CRM

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local das rotas `/crm` e `/crm/:clientId`.

EVIDENCE: lista e detalhe não montam consultas de clientes, entidades legais,
timeline, exportação ou mutações Supabase; ambos exigem `crm.view`. Serviço,
diálogo e tipos operacionais sem consumidores foram removidos. O hook
compartilhado por Documentos e Processos permanece sem rede e com `enabled:
false`. Teste estrutural `1/1 PASS`, typecheck, ESLint focal, Prettier, build,
CSV de aceite e `git diff --check` passaram. Suíte web completa: `87 arquivos /
267 testes PASS`. A matriz visual autenticada Chromium passou `3/3` em desktop,
tablet e mobile, percorrendo 17 rotas, incluindo lista e detalhe do CRM, com
axe, overflow e runtime sem falhas; cleanup do seed foi executado pelo
`finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. O typecheck encontrou inicialmente dois consumidores reais
do hook CRM fora do módulo; o hook foi preservado como lookup fail-closed e o
reteste passou. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: CRM operacional real, contrato FastAPI tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-19 — limpeza fail-closed de BI

STATUS: `✅ self-verified / LOCAL_VERIFIED`; progresso da fatia: `100%` na
fronteira frontend e na inspeção local da rota `/bi`.

EVIDENCE: `BiDashboardPage.tsx` continua editorial e não monta RPCs, gráficos,
exportações ou dados Supabase. O hook com cinco RPCs e o componente de gráficos
sem consumidores foram removidos. Testes focados `2/2 PASS`, typecheck, ESLint
focal, Prettier, build, CSV de aceite e `git diff --check` passaram. Suíte web
completa: `88 arquivos / 268 testes PASS`. A matriz visual autenticada Chromium
passou `3/3` em desktop, tablet e mobile, percorrendo 18 rotas, incluindo
`/bi`, com axe, overflow e runtime sem falhas; cleanup do seed foi executado pelo
`finally`.

REVISÃO: auto-revisão de consumidores e fronteira tenant/client-side, além de
reteste E2E local. Revisão independente externa não executada nesta fatia.

NÃO VERIFICADO: BI operacional real, contrato FastAPI tenant-scoped,
OIDC/MFA/Supabase remotos, leitor de tela, clientes nativos, CI remoto e revisão
visual independente.

## FE-20-20 — fronteira fail-closed de Contratos

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: lista, criação e detalhe permanecem protegidos por `PermissionGate`, sem
Supabase, mutações ou serviço/hook/tipos legados. Testes focados `4/4 PASS`,
typecheck, ESLint focal e `git diff --check` passaram. A tentativa E2E autenticada
foi bloqueada antes das rotas porque o serviço sintético dependente de PostgreSQL
não estava disponível; nenhum PASS E2E foi declarado.

REVISÃO: auto-revisão de consumidores e fronteira client-side. Revisão independente
externa não executada nesta fatia.

NÃO VERIFICADO: E2E visual desta fatia, build pós-edição, contratos FastAPI/
Storage reais, CI remoto, OIDC/MFA/Supabase remoto, leitores de tela, clientes
nativos e revisão independente.

## FE-20-21 — limpeza fail-closed do Projuris legado

STATUS: `✅ self-verified / LOCAL_VERIFIED` na limpeza estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de consumidores não encontrou uso de `ProjurisClient` ou
`ProjurisSyncService`; os dois serviços Supabase legados foram removidos. O teste
estrutural atualizado passou `3/3`, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e inspeção da página Projuris já
fail-closed. Typecheck/build pós-edição, E2E e revisão independente não foram
reexecutados nesta microfatia.

NÃO VERIFICADO: contrato Projuris FastAPI real, E2E visual, typecheck/build
pós-edição, CI remoto e revisão independente.

## FE-20-22 — limpeza fail-closed dos agentes de IA legados

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: hooks e serviços Supabase sem consumidores externos foram removidos para
Process Agent, Contract Agent e entrevista contratual. As superfícies visuais
fail-closed foram preservadas. Testes focados `5/5 PASS`, typecheck, ESLint focal
e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores; o primeiro typecheck encontrou
`useContractInterview.ts` importando um serviço removido, e o hook também foi
removido antes do reteste. Revisão independente externa não executada.

NÃO VERIFICADO: IA operacional, contrato FastAPI/MCP, E2E visual, build
pós-edição, CI remoto, prompt-injection, custos e revisão independente.

## FE-20-23 — limpeza fail-closed da Central de Comunicação

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: a rota `/ia` já era editorial e fail-closed; `ChatWindow`, `useAI` e
`aiService` não tinham consumidores e foram removidos. Testes focados `5/5 PASS`,
typecheck, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e atualização do teste visual legado para
verificar ausência dos artefatos. Revisão independente externa não executada.

NÃO VERIFICADO: gateway IA real, contrato FastAPI/MCP, E2E visual, build
pós-edição, CI remoto, prompt-injection, custos e revisão independente.

## FE-20-24 — limpeza fail-closed do vault documental legado

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de consumidores confirmou que `vault-service.ts` era o único
serviço documental Supabase órfão; ele foi removido. `document-service`, hooks
fail-closed, Data Room e `multipart-upload` foram preservados por consumidores e
testes ativos. Testes focados `10/10 PASS`, suíte web `92 arquivos / 277 testes
PASS`, typecheck, build de produção, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e dos contratos multipart. Revisão
independente externa não executada.

NÃO VERIFICADO: API/Storage documental real, E2E visual, CI remoto e revisão
independente.

## FE-20-25 — limpeza fail-closed do Core e telemetria legados

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de consumidores confirmou que `coreService`, `useCore` e as duas
variantes de telemetria eram órfãos; todos foram removidos. A fila de assinaturas
permanece indisponível e a Edge Function continua 503 sem segredo. Testes focados
`7/7 PASS`, typecheck, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e reteste da integridade da assinatura.
Revisão independente externa não executada.

NÃO VERIFICADO: telemetria/assinatura reais, contrato FastAPI/MCP, E2E visual,
build pós-edição, CI remoto e revisão independente.

## FE-20-26 — remoção de hooks Supabase órfãos e Command Center fail-closed

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: hooks/serviços sem consumidores (`use-sofia`, `use-dashboard`,
`dashboard-service`, `use-chat`, `health-audit`) foram removidos. O primeiro
typecheck encontrou o consumidor real em `SofiaCommandCenter`; a dependência foi
removida pela causa raiz e os KPIs agora permanecem não informados. Testes focados
`9/9 PASS`, suíte web `94 arquivos / 281 testes PASS`, typecheck, build de
produção, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e correção guiada por typecheck. Revisão
independente externa não executada.

NÃO VERIFICADO: indicadores reais, gateway Sofia, contrato FastAPI/MCP, E2E
visual, CI remoto e revisão independente.

## FE-20-27 — remoção de serviços Supabase órfãos remanescentes

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca direcionada não encontrou consumidores para `sofia-context.ts` e
`admin-service.ts`; os dois foram removidos. Autenticação, cliente de API,
Google Workspace e consulta externa possuem consumidores e foram preservados.
Teste focado `1/1 PASS`, typecheck, ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão da matriz de consumidores e reteste estrutural. Revisão
independente externa não executada.

NÃO VERIFICADO: operação Sofia/admin, contrato FastAPI/MCP, E2E visual, build
pós-edição, CI remoto e revisão independente.

## FE-20-28 — remoção de abstração de repositório Supabase órfã

STATUS: `✅ self-verified / LOCAL_VERIFIED` na fronteira estrutural; progresso da fatia: `100%` nessa fronteira.

EVIDENCE: busca de subclasses/imports confirmou que `SupabaseRepository` não
tinha consumidores; o arquivo foi removido. Teste focado `1/1 PASS`, typecheck,
ESLint focal e `git diff --check` passaram.

REVISÃO: auto-revisão de consumidores e reteste estrutural. Revisão independente
externa não executada.

NÃO VERIFICADO: repositórios operacionais, contrato FastAPI/MCP, E2E visual,
build pós-edição, CI remoto e revisão independente.

## FE-20-29 — lint do workspace web delimitado ao frontend

STATUS: `✅ self-verified / LOCAL_VERIFIED` no gate de lint web; progresso da fatia: `100%` nesse escopo.

EVIDENCE: o script de lint do `apps/web` agora cobre explicitamente `src` e
`tests`, enquanto Edge Functions permanecem no gate backend. `npm --workspace
apps/web run lint` passou sem erros ou avisos; `git diff --check` passou.

REVISÃO: auto-revisão do escopo do comando e execução integral do lint frontend.
Revisão independente externa não executada.

EVIDENCE REMOTA: Frontend gates `50598452757` e Backend gates `50598452800` ->
`success` no SHA `3debdc2`; Web typecheck/testes/lint/build/E2E público/axe/
teclado/Lighthouse, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.

NÃO VERIFICADO: lint dedicado Mobile/Expo e Desktop/Tauri.

## FE-20-30 — lint dedicado dos aplicativos Mobile e Desktop

STATUS: `✅ self-verified / LOCAL_VERIFIED` no lint/typecheck dos três apps;
progresso da fatia: `100%` nesse escopo.

EVIDENCE: Mobile e Desktop ganharam scripts de lint com configuração nativa
compartilhada. `npm run lint` e `npm run typecheck` passaram para Web, Mobile e
Desktop; `git diff --check` passou. O carregamento do PNG React Native permanece
explícito e limitado à regra necessária do asset.

REVISÃO: auto-revisão da resolução do binário, da configuração sem Prettier e do
asset nativo. Revisão independente externa não executada.

NÃO VERIFICADO: build nativo Expo/iOS/Android e compilação Rust/Tauri local.

O workflow frontend também foi ajustado para executar `npm run lint` agregado,
cobrindo Web, Mobile e Desktop em ambiente limpo.

EVIDENCE REMOTA: Frontend gates `50600581590` e Backend gates `50600581598` ->
`success` no SHA `568446b`; lint agregado, Web, Mobile, Desktop, E2E público,
Lighthouse e E2E autenticado MCP tenant A/B passaram.

## FE-20-31 — cobertura pública multiespecialidade

STATUS: `✅ self-verified / LOCAL_VERIFIED` na superfície editorial; progresso da
fatia: `100%` na implementação estrutural.

EVIDENCE: landing e rota `/areas-juridicas` usam catálogo canônico, com piloto
separado de áreas planejadas. Teste `legal-areas-catalog.test.ts` `2/2 PASS`,
typecheck Web, ESLint focal e `git diff --check` passaram. Commit `9574054`.

REVISÃO: auto-revisão de status do catálogo e linguagem de disponibilidade.
Revisão independente externa não executada.

NÃO VERIFICADO: E2E visual/SEO da nova rota e CI do commit `9574054`.

CORREÇÃO: a CI inicial falhou porque o teste CSV não aceitava o estado
`CI_VERIFIED` já usado pela matriz. O teste foi corrigido e a execução local
subsequente passou com Web `97 arquivos / 285 testes`, Mobile `14`, Desktop
build/smoke, typecheck, lint focal e `git diff --check`.

## FE-20-34 — landing editorial e navegação acessível

STATUS: `CI_VERIFIED` na fatia pública; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `9c89643f015af0fc843afd838452a72f6331c7f0`.

ARQUIVOS: `apps/web/src/routes/index.tsx` e
`apps/web/tests/fe16-19-public-responsive-visual-integrity.test.ts`.

EVIDENCE: Web `97 arquivos / 285 testes PASS`; typecheck, lint, Prettier,
build, `git diff --check`, E2E público `10/10`, Axe, teclado e screenshots
desktop/mobile locais; `impeccable detect` retornou `[]`. Frontend gates
`50642176175` e Backend gates `50642176132` concluíram `success`, incluindo
Mobile, Desktop, Lighthouse e E2E autenticado MCP tenant A/B.

REVISÃO: dois agentes independentes read-only sem P0/P1. O consenso MCP
externo falhou e não foi usado como aprovação.

NÃO VERIFICADO: leitor de tela, OIDC/MFA real, toolchains nativos completos,
homologação visual independente e os demais requisitos do objetivo global.

PRÓXIMO PASSO: continuar a auditoria das demais superfícies frontend; não
emitir `FRONTEND_10_DE_10` até que todos os requisitos obrigatórios estejam
objetivamente evidenciados.

## FE-20-35 — lista de processos responsiva e recuperável

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `893b9bb40b07749a86030971a753fd03a7dcdc8d`.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessesListPage.tsx`,
`apps/web/tests/fe20-35-process-list-responsive.test.ts` e alinhamento do
cenário E2E em `apps/web/tests/e2e/authenticated-mcp.spec.ts`.

EVIDENCE: rolagem horizontal acessível com tabela de largura mínima; estado
vazio sem filtros e estado filtrado distinguíveis; `2/2` no teste focado, Web
`98 arquivos / 287 testes`, typecheck, lint, build, diff check e Impeccable
detect `[]` locais. A CI inicial `50645967098` falhou por expectativa E2E
desatualizada; após correção, Frontend gates `50647731491` e Backend gates
`50647731405` concluíram `success` com Web, Mobile, Desktop, Lighthouse e E2E
autenticado MCP tenant A/B.

REVISÃO: auto-revisão do contrato de estados vazios e reteste CI completo.

NÃO VERIFICADO: leitor de tela nativo, OIDC/MFA real, build nativo completo e
homologação visual independente.

PRÓXIMO PASSO: selecionar a próxima fatia de maior impacto do piloto web ou
documentar gaps de mobile/desktop sem fingir operação bloqueada pelo backend.

## FE-20-36 — ficha do caso com linguagem visual consistente

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `47b323cfb6b04e5d4967306ef0e256a4bead904a`.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessDetailsPage.tsx`,
`apps/web/tests/fe20-36-process-details-visual-integrity.test.ts` e os registros
em `docs/frontend/` e `docs/checkpoints/`.

EVIDENCE: cartão de prazos sem barra lateral decorativa e controles bloqueados
com geometria consistente; teste focado `2/2`, Web `99 arquivos / 289 testes`,
typecheck, lint, build, diff check e Impeccable detect `[]` locais. Frontend
gates `50652667150` e Backend gates `50652667283` concluíram `success`, com
Mobile, Desktop e E2E autenticado MCP tenant A/B no workflow.

REVISÃO: auto-revisão estrutural e craft-floor do Impeccable; revisão visual e
assistiva manual independente ainda não realizada.

NÃO VERIFICADO: contratos backend reais para ações da ficha, OIDC/MFA real,
leitor de tela nativo, toolchains nativos completos e homologação independente.

PRÓXIMO PASSO: continuar o piloto web pelas lacunas de maior impacto e usar a
seção 20.1 do Plano Mestre como mapa para expansão multiárea; não emitir
`FRONTEND_10_DE_10` sem evidência requisito a requisito.

## FE-20-37 — matriz autenticada com heading estável

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `6cd30226776cbf2571cebde9bb678e4e0882fbf5`.

ARQUIVOS: `apps/web/tests/e2e/authenticated-mcp.spec.ts` e
`apps/web/tests/fe20-37-authenticated-heading-diagnostics.test.ts`.

EVIDENCE: cada rota da matriz autenticada exige um `h1` visível e nome/caminho
na mensagem de diagnóstico. A regra global `page-has-heading-one` foi removida
somente da execução Axe por falso negativo intermitente no Firefox; a asserção
explícita permanece e todas as demais regras Axe continuam ativas. FE-20-37
`3/3`, typecheck e diff check locais; Frontend gates `50657761070` e Backend
gates `50657761054` concluíram `success`, com Web, Mobile, Desktop e E2E
autenticado MCP tenant A/B.

REVISÃO: diagnóstico de rota reproduzido no CI; a regra duplicada deixou de
falhar sem relaxar a exigência explícita de heading.

NÃO VERIFICADO: homologação visual/assistiva manual independente, OIDC/MFA real,
toolchains nativos completos e contratos backend reais das ações do piloto.

PRÓXIMO PASSO: selecionar a próxima lacuna verificável do piloto web; manter a
missão global parcial e não emitir `FRONTEND_10_DE_10`.

## FE-20-38 — catálogo público de áreas com composição editorial

STATUS: `CI_VERIFIED` na fatia; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / `1300012ce1e204a605807b63aee845cdd9067cf1`.

ARQUIVOS: `apps/web/src/modules/legal-areas/pages/LegalAreasPage.tsx` e
`apps/web/tests/fe20-38-legal-areas-editorial-integrity.test.ts`.

EVIDENCE: o catálogo público removeu kicker/eyebrow e barra lateral ornamental,
usa aviso com contêiner completo e mantém a distinção entre cobertura planejada
e operação disponível. FE-20-38 `2/2`, typecheck, diff check e Impeccable detect
`[]` locais; Frontend gates `50660345304` e Backend gates `50660345427`
concluíram `success`, com Web, Mobile, Desktop e E2E autenticado MCP tenant A/B.

REVISÃO: auto-revisão estrutural e craft-floor do Impeccable; homologação visual
e assistiva manual independente continua pendente.

NÃO VERIFICADO: leitor de tela manual, OIDC/MFA real, toolchains nativos
completos, contratos backend reais e homologação visual independente.

PRÓXIMO PASSO: selecionar a próxima lacuna verificável do piloto web e não
emitir `FRONTEND_10_DE_10` sem evidência requisito a requisito.

## FE-20-39 — planos com composição editorial

STATUS: `CI_VERIFIED`; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / trabalho local ainda não commitado.

ARQUIVOS: `apps/web/src/routes/planos.tsx` e
`apps/web/tests/fe20-39-plans-editorial-integrity.test.ts`.

EVIDENCE: hierarquia institucional, selo sem caixa alta ornamental, escala
tipográfica reduzida e mensagem de contratação sem promessa não comprovada.
Asserções estáticas, `git diff --check` e Impeccable detect `[]` passaram. O
primeiro CI encontrou 101 arquivos/295 testes PASS e 1 teste novo FAIL porque a
asserção ampla também capturava o rodapé; o teste foi restringido ao card.

EVIDENCE CI: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.

NÃO VERIFICADO: homologação visual independente e validação OIDC/MFA com
provedores reais; a instalação local permanece limitada por `@dz23/contracts`
ausente no npm (`ERR_PNPM_FETCH_404`).

## FE-20-40 — login com hierarquia editorial

STATUS: `CI_VERIFIED`; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / trabalho local ainda não commitado.

ARQUIVOS: `apps/web/src/routes/auth/login.tsx` e
`apps/web/tests/fe20-40-login-editorial-integrity.test.ts`.

EVIDENCE: h1 visível único, tipografia sem peso excessivo, card com borda/sombra
discreta e asset oficial preservado. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram; autenticação e Google OAuth não foram alterados.

EVIDENCE CI: Frontend gates [50664686965](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686965) e Backend gates [50664686972](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50664686972) concluíram `success`; Web, Mobile, Desktop e E2E autenticado MCP tenant A/B passaram.

NÃO VERIFICADO: homologação visual independente e validação OIDC/MFA com
provedores reais. Nenhum contrato de autenticação foi alterado.

PRÓXIMO PASSO: selecionar a próxima lacuna visual verificável do piloto web;
não emitir `FRONTEND_10_DE_10` sem evidência requisito a requisito.

## FE-20-41 — cadastro com hierarquia editorial

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/routes/auth/register.tsx` e
`apps/web/tests/fe20-41-register-editorial-integrity.test.ts`.

EVIDENCE: h1 visível único, tipografia sem peso excessivo, card com borda/sombra
discreta, fundo institucional claro, logo oficial preservada e contratos de
cadastro/convite mantidos. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. A instalação local continua limitada
por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-41 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-42 — recuperação de acesso com consistência editorial

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/pages/auth/ForgotPasswordPage.tsx`,
`apps/web/src/pages/auth/ResetPasswordPage.tsx` e
`apps/web/tests/fe20-42-password-recovery-editorial-integrity.test.ts`.

EVIDENCE: h1 semântico visível nas duas páginas, fundo institucional claro,
cards com borda/sombra discreta, botões consistentes e contratos Supabase
preservados. Asserções estáticas, `git diff --check` e Impeccable detect `[]`
passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. A instalação local continua limitada
por `@dz23/contracts` ausente no npm (`ERR_PNPM_FETCH_404`).

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-42 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-43 — módulo imobiliário com disponibilidade honesta

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/core/components/RealEstateModule.tsx` e
`apps/web/tests/fe20-43-real-estate-integrity.test.ts`.

EVIDENCE: a tela não apresenta mais contratos, contagens, percentuais, nomes,
Serasa ou recomendações fictícias como operação real; há aviso explícito de
implantação, estado vazio tenant-scoped e CTA não operacional. A hierarquia e
os cards foram alinhados ao sistema visual. Asserções estáticas,
`git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. A integração imobiliária real não foi
declarada operacional.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-43 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-44 — Portal do Cliente com hierarquia institucional

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/routes/portal-cliente/index.tsx` e
`apps/web/tests/fe20-44-portal-dashboard-editorial-integrity.test.ts`.

EVIDENCE: kicker contextual, h1 com peso moderado, cartões com borda e sombra
neutra e estados tenant-scoped preservados. Asserções estáticas,
`git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Nenhum guard ou contrato de consulta
foi alterado.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-44 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-45 — ficha do processo com superfícies internas consistentes

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessDetailsPage.tsx` e
`apps/web/tests/fe20-45-process-details-surface-integrity.test.ts`.

EVIDENCE: cartões internos de tarefas/anotações com borda institucional e
sombra neutra; ações sem formato de pílula; avatares e estados fail-closed
preservados. Asserções estáticas, `git diff --check` e Impeccable detect `[]`
passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Nenhum contrato FastAPI foi declarado
operacional nesta fatia.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-45 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-46 — resumo financeiro sem inferência de saldo

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/finance/components/FinancialSummaryCards.tsx`
e `apps/web/tests/fe20-46-financial-summary-integrity.test.ts`.

EVIDENCE: ausência de resposta não renderiza mais valores financeiros zerados;
há indisponibilidade explícita e os cartões usam borda institucional/sombra
neutra. Asserções estáticas, `git diff --check` e Impeccable detect `[]`
passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto e homologação visual
independente. O componente não é consumido pela rota financeira atual, que já
está fail-closed.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-46 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-47 — integração Google com estado fiel ao backend

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/integrations/components/GoogleWorkspaceCentral.tsx`
e `apps/web/tests/fe20-47-google-integration-state.test.ts`.

EVIDENCE: cards de integração não fixam mais `Desconectado`; o estado deriva do
backend, conexão ativa impede reconexão duplicada e status/escopos/auditoria
continuam tenant-scoped. Asserções estáticas, `git diff --check` e Impeccable
detect `[]` passaram.

NÃO VERIFICADO: OAuth real, Vitest, typecheck, build, CI remoto, E2E OAuth e
homologação visual/assistiva independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-47 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-48 — contratos com composição editorial fail-closed

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/contracts/pages/ContractsListPage.tsx`,
`apps/web/src/modules/contracts/pages/ContractEditorPage.tsx`,
`apps/web/src/modules/contracts/pages/ContractDetailsPage.tsx` e
`apps/web/tests/fe20-48-contracts-editorial-integrity.test.ts`.

EVIDENCE: contexto editorial, h1 moderado, cartões institucionais e
`PermissionGate`/bloqueios fail-closed preservados. Asserções estáticas,
`git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Operações contratuais permanecem não
homologadas.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-48 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-49 — superfícies operacionais com composição editorial fail-closed

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/agenda/pages/AgendaPage.tsx`,
`apps/web/src/modules/signatures/pages/SignaturesListPage.tsx`,
`apps/web/src/modules/workflow/pages/WorkflowPage.tsx` e
`apps/web/tests/fe20-49-operational-surfaces-editorial-integrity.test.ts`.

EVIDENCE: contexto editorial, h1 moderado, cards institucionais e guards/
mensagens fail-closed preservados. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. Agenda, Sign Engine e Workflow não
foram declarados operacionais.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-49 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-50 — processos e debate com acabamento editorial

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/modules/legal-process/pages/ProcessesListPage.tsx`,
`apps/web/src/modules/legal-process/pages/DebateListPage.tsx` e
`apps/web/tests/fe20-50-process-debate-editorial-integrity.test.ts`.

EVIDENCE: contexto editorial, h1 moderado, filtros/exportação/permissões e
abertura do debate preservados. Asserções estáticas, `git diff --check` e
Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente. O motor de debate não foi declarado
operacional.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-50 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-51 — Portal do Cliente com superfícies editoriais consistentes

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: seis rotas em `apps/web/src/routes/portal-cliente/` e
`apps/web/tests/fe20-51-portal-surfaces-editorial-integrity.test.ts`.

EVIDENCE: kicker contextual, h1 moderado, cabeçalhos/estados vazios
institucionais e `PortalRouteGuard`/hooks/`PortalContractState` preservados.
Asserções estáticas, `git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, CI remoto, E2E visual, leitor de tela
manual e homologação visual independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-51 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-52 — Mobile com nomenclatura oficial da marca

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/mobile/App.tsx`,
`apps/mobile/src/screens/LoginScreen.tsx` e
`apps/mobile/tests/mobile-brand-integrity.test.mjs`.

EVIDENCE: cabeçalhos visíveis usam `DZ23 Jurídico.IA`; `BrandMark`, sessão
segura e estados offline foram preservados. Teste Node `1/1 PASS` e
`git diff --check PASS`.

NÃO VERIFICADO: execução nativa em dispositivo/emulador, CI remoto, E2E nativo
e homologação assistiva independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-52 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-53 — Desktop com marca e tema institucional

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/desktop/web/index.html`, `apps/desktop/README.md` e
`apps/desktop/tests/desktop-brand-integrity.mjs`.

EVIDENCE: `application-name`, título e `theme-color` oficiais; CSP, permissões
nativas e carregamento Web preservados. Teste Node `1/1 PASS`, validação do
scaffold Tauri/CSP/permissões `PASS` e `git diff --check PASS`.

NÃO VERIFICADO: build nativo Tauri, empacotamento, execução WebView, CI remoto
e homologação visual Windows.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-53 para `CI_VERIFIED` se todos os gates concluírem `success`.

## FE-20-54 — páginas públicas legais com confiança institucional

STATUS: `STATIC_VERIFIED` parcial; missão global continua `PARTIAL`.

BRANCH/SHA: `fatia/f1-01-api-foundation` / próximo commit da fatia.

ARQUIVOS: `apps/web/src/routes/termos.tsx`,
`apps/web/src/routes/privacidade.tsx`,
`apps/web/src/routes/auth/google-callback.tsx` e
`apps/web/tests/fe20-54-public-legal-editorial-integrity.test.ts`.

EVIDENCE: contexto institucional, h1 moderado, divisores e card OAuth neutro;
conteúdo, SEO, robots, canonical e retorno OAuth preservados. Asserções
estáticas, `git diff --check` e Impeccable detect `[]` passaram.

NÃO VERIFICADO: Vitest, typecheck, build, E2E OAuth, leitor de tela manual, CI
remoto e homologação visual independente.

PRÓXIMO PASSO: consolidar a fatia e executar o pipeline remoto; só então
promover FE-20-54 para `CI_VERIFIED` se todos os gates concluírem `success`.

## Continuação Mobile — MFA e acessibilidade

- Estado atual da árvore: branch `fatia/f1-01-api-foundation`, base `5ead67d2ee6549948aad4e924db31951650e8d9b`, três arquivos Mobile modificados, ainda sem commit.
- MFA: prazo revalidado ao retornar o app ao estado `active`; a submissão compara o vencimento com `Date.now()` e limpa evento expirado antes de enviar. Mensagem de expiração é anunciada e marcada como alerta assertivo.
- Evidência local: Mobile `17/17` testes, typecheck, lint e diff check passaram. Falta CI para este diff.
- Dispositivo local: `adb devices -l` sem dispositivo. Revisão assistiva real e fluxo MFA/API continuam não verificados.
- CI anterior no SHA base `5ead67d`: Frontend push `50755031027` e PR `50755038382` concluíram todos os jobs com `success`; API push `50755030977` e PR `50755038267` também verdes. Isso não cobre a alteração MFA ainda não commitada.
- Próximo passo: revisar/stage somente `apps/mobile/App.tsx`, `apps/mobile/src/screens/ApprovalQueueScreen.tsx` e `apps/mobile/tests/mobile-runtime.test.mjs`, registrar docs nesta atualização, commit e push da branch; então validar CI push/PR antes de promover qualquer aceite. Desktop ainda não começou como bloco funcional.

## Mobile — correção de corrida de conectividade

- Branch `fatia/f1-01-api-foundation`; base remota `7c58888484fc8e9bfa39d57164d2978312b6f493`.
- `useNetworkStatus` agora assina eventos antes do snapshot NetInfo e descarta snapshot obsoleto se já chegou transição; snapshot rejeitado mantém estado desconhecido.
- EVIDENCE local: testes 17/17, typecheck PASS, lint exit 0, diff check exit 0. Android Maestro no PR base reproduziu a falha; correção aguarda CI.
- Arquivos pendentes do trabalho Mobile: `apps/mobile/src/hooks/useNetworkStatus.ts`, `apps/mobile/src/screens/ApprovalQueueScreen.tsx`, `apps/mobile/tests/mobile-runtime.test.mjs`, `docs/frontend/PROGRESSO.md`, este checkpoint.
- Manter intactas alterações preexistentes de `.gitignore` e arquivos não rastreados. Não stagear conteúdo externo à lista.
- Mobile continua ativo (FE-15 1/4 MUST CI_VERIFIED, 25%); Desktop não iniciado. API/MFA real e leitores de tela físicos continuam bloqueios de homologação.

## CI Mobile aprovado — próximo E2E iOS

- Commit `b2bebb042b6464df99cf67eb2bd3d15a6990c28b`; Frontend gates push `50763612585` e PR `50763621343`, ambos `success`. PR Android teve uma primeira tentativa falha e retry job `156655761284` aprovado. iOS Simulator build aprovado em ambos.
- FE-15-02 continua `CI_VERIFIED`; evidência atualizada em `docs/frontend/ACEITE.csv`. 17 testes Mobile, typecheck, lint e diff check local PASS.
- Desktop funcional continua em espera. Mobile ainda tem E2E iOS e autenticação/MFA backend reais não verificados, além de revisão manual VoiceOver/TalkBack.
- Trabalho local agora pode prosseguir com E2E iOS no workflow macOS. O diff adicional de hook/teste foi descartado após CI de `b2bebb0` passar; README e matriz corrigem descrições antigas e registram os runs atuais.
- Adicionado `apps/mobile/e2e/maestro/login-unavailable-ios.yaml` e execução Maestro no job macOS: inicia iPhone Simulator, instala `.app`, comprova login fail-closed com usuário sintético `.invalid` e guarda JUnit/screenshots. O YAML local parseia; 17 testes/typecheck/lint PASS. E2E novo aguarda CI.
- Arquivos da fatia Mobile agora incluem `.github/workflows/frontend.yml`, o flow iOS, `apps/mobile/README.md`, `docs/frontend/ACEITE.csv`, `docs/frontend/PROGRESSO.md` e este checkpoint. Não stagear demais arquivos locais.
- Primeiro job iOS smoke falhou antes do app: `xcodebuild -list` escolheu scheme `boost` (Pods) por ordem, sem produzir `.app`. Workflow passou a derivar `DZ23JuridicoIA` do `.xcodeproj`, validar que o scheme existe e só então construir. Correção pendente de reteste CI.
- Após a correção do scheme, PR job `156670229945` confirmou scheme `DZ23JuridicoIA`, porém SwiftPM falhou por Swift tools 6.2 vs Swift 6.1 em macos-15. Workflow atualizado para macos-26 (imagem atual documenta Xcode 26); precisa reteste CI.
- No `490f709`, Xcode 26.6 compilou o app; Maestro expirou iniciando XCUITest após 180 s, antes do flow. Timeout ampliado para 360 s e pendente de CI novo.

## Checkpoint Mobile — Android aprovado / iOS driver pendente (2026-12-21)

- Projeto: `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `1ea5b2c4078a4134546937353b924e16fe2cfb22`.
- Escopo: FE-15, robustez de conectividade e smoke nativo. Commits nesta fatia: `b2bebb0`, `e653af7`, `3f6e139`, `490f709`, `283cf02`, `ff0b187`, `1ea5b2c`.
- Verificado localmente: Mobile typecheck PASS; testes `17/17 PASS`; lint exit 0; `git diff --check` exit 0. Android Maestro push `50778070026` PASS e PR `50778077361` PASS.
- CI iOS: build Simulator passou, smoke Maestro falhou em push e PR com `IOSDriverTimeoutException` apesar de timeout configurado em 360000 ms. O flow não chegou às asserções. Resultado real: FE-15-02 `PARTIAL`; CI Frontend completo não verde.
- Limitações: driver XCUITest não inicializado; causa raiz não comprovada. Não há dispositivo macOS/iOS local; Keychain/Keystore, API login/MFA real e revisão VoiceOver/TalkBack física não homologados.
- Percentuais: global `25/112 MUST = 22,3%`; Mobile FE-15 `1/4 MUST CI_VERIFIED = 25%`. Percentual não sobe com smoke falho.
- Alterações alheias preservadas: `.gitignore` modificado e artefatos/arquivos untracked preexistentes permanecem fora do stage.
- Próximo passo: investigar alternativa/compatibilidade para inicialização XCUITest em Maestro 2.14.0 + macOS 26/Xcode 26.6; reproduzir e obter evidência iOS real. Não começar Desktop funcional até fechar Mobile frontend possível e documentar dependências externas restantes.

## Checkpoint Desktop — shell nativo verificado, login bloqueado por configuração

- Branch `fatia/f1-01-api-foundation`; HEAD `b9cbf85` no início desta verificação.
- WebView Tauri Windows abriu a landing e título de janela. Build desktop, typecheck, lint, smoke e `cargo check --locked` passaram localmente; `cargo run` compilou e abriu o app. Aviso linker MinGW sobre manifests múltiplos.
- Login `/auth/login` respondeu com erro de runtime `supabaseUrl is required`; ambiente não tinha `SUPABASE_URL` nem chave pública. Autenticação real não verificada. Não alterado auth/backend/CSP.
- A segunda tentativa de servidor com valores sintéticos não ficou acessível (`ERR_CONNECTION_REFUSED`), então não conta como verificação.
- Mobile: Android Maestro aprovado; iOS XCUITest driver timeout persiste. Frontend CI não está totalmente verde. Percentual formal global permanece `25/112 MUST = 22,3%`.
- Próximo passo: fechar Desktop com configuração de teste reproduzível/isolada e E2E nativo das rotas aplicáveis; desbloquear ambiente autorizado para login; manter iOS como pendência Mobile até E2E passar. Nenhum serviço local ficou ativo ao encerrar.

## Checkpoint Web — E2E público CI_VERIFIED

- No SHA `8937548`, Frontend gates push `50785335077` e PR `50785342965` concluíram o job Web com success: typecheck, suíte de testes do workflow, lint, build, E2E público em quatro projetos e Lighthouse. Execução local `npm --workspace apps/web run test -- --run`: 118 arquivos/330 testes PASS.
- FE-01-06 e FE-13-01 agora `CI_VERIFIED`; matriz recalculada: 26/112 MUST (23,2%) e 42/174 total (24,1%).
- Mobile E2E Android/iOS e E2E autenticado MCP ainda executavam no último snapshot; não se declarou o workflow global verde.
- A matriz de aceite e `PROGRESSO.md` são os estados correntes; as notas históricas anteriores preservam percentuais válidos nas respectivas datas.
- Seis valores `MUST` continham espaço inicial e eram lidos incorretamente por parser CSV estrito; normalizados. CSV estruturalmente contém 174 linhas, 112 MUST e 62 SHOULD.
- O E2E autenticado MCP/tenant A/B completou success nos jobs de push e PR. Fixtures FastAPI/PostgreSQL sintéticas verificaram leitura tenant-scoped, detalhe e upload multipart/retomada; isso não homologa OIDC/Supabase/Storage remoto.

## Checkpoint Mobile — iOS bundle em correção; Android retry ativo

- O artifact iOS do PR run `50785342965` prova erro de execução React Native `No script URL provided` / `unsanitizedScriptURLString = (null)`. A compilação `Debug` não incorporou `main.jsbundle`; a anotação anterior sobre timeout do driver não descrevia esta rodada.
- Correção local: build de Simulator em `Release`, assertion de `main.jsbundle` não vazio antes do Maestro e espera explícita de 30 s pelo título. Testes estruturais mobile `19/19`, typecheck, lint e YAML passaram; integração nativa aguarda novo CI.
- Retry Android no PR run `50785342965`, job `156735092381`, concluiu `success`; o comportamento offline foi aprovado sem alteração de produto.
- Estado formal baseado na matriz: `31/112 MUST = 27,7%`; `49/174 = 28,2%` PASS/CI_VERIFIED. Próxima ordem permanece Web → Mobile → Desktop. Desktop funcional aguardará fechamento do gate Mobile.

## CI 50791046823 — causas nativas e próxima validação

- Web, contratos Mobile, Desktop shell e E2E autenticado terminaram success. Android push falhou no build Gradle antes do E2E porque não resolveu o plugin Foojay `1.0.0` do build incluído `@react-native/gradle-plugin`; Android PR do mesmo SHA `52a63da`, job `156741103361`, passou. Os resultados divergentes indicam falha não reproduzida no runner push, sem reproduzir defeito no fluxo offline.
- iOS Release compilou e `main.jsbundle` foi encontrado. O app abriu; Maestro falhou somente na asserção da mensagem completa como um elemento. Screenshot confirma o título e a mensagem renderizados. O YAML foi ajustado para conferir o título e a frase final separadamente.
- Correção do flow recebeu teste estrutural; suíte Mobile `20/20`, typecheck, lint, YAML e diff check passam localmente. A alteração aguarda envio e validação em novo CI antes de atualizar FE-15-02.
- Nenhum progresso da matriz foi promovido por este run, que falhou nos jobs nativos. O Desktop funcional permanece na fila posterior a Mobile.

## Isolamento iOS Maestro em runner macOS 15

- No run `50795894054`, Android PR passou. O iOS Release e bundle passaram, mas Maestro 2.14.0 expirou aguardando o XCTest driver em `macos-26`; o artifact não contém JUnit, então a asserção corrigida ainda não foi exercitada nesse runner.
- Alteração subsequente para `macos-15` falhou no run push `50800959905`: package `apple` exige Swift tools 6.2.0, mas Xcode 16.4 no runner fornece Swift 6.1. O workflow e teste estrutural foram restaurados a `macos-26`; nova CI ainda pendente.
- A compatibilidade Xcode 26 continua não verificada; issues upstream relevantes: Maestro [#3137](https://github.com/mobile-dev-inc/Maestro/issues/3137), [#3254](https://github.com/mobile-dev-inc/Maestro/issues/3254), [#3633](https://github.com/mobile-dev-inc/Maestro/issues/3633). Nenhuma dessas fontes prova que nosso caso tem idêntica causa.
- Android do push run `50800959905` aprovou Maestro. FE-15-02 segue `PARTIAL` por iOS não homologado.

## Próxima validação iOS: Xcode 26.3

- Run `50804521135`, commit `448944d`: Android success; iOS Release/bundle success, XCTest driver timeout no Xcode 26.4.1.
- macOS 15/Xcode16.4 foi descartado por incompatibilidade verificável (Swift tools package `apple` 6.2.0 vs Swift compiler 6.1). Workflow restaurado a macOS 26.
- Alteração local seguinte seleciona Xcode 26.3, presente no runner atual, antes de prebuild/build/Maestro. O objetivo é variar o Xcode mantendo a toolchain Swift 6.2 exigida pelo app. CI ainda pendente; não promover FE-15-02.
- Resultado PR run `50809310718`, commit `cd4c4ff`: Xcode 26.3 falhou ao compilar `expo-modules-jsi` em `JavaScriptObject.swift:946` (`sending 'slot' risks causing data races`); Maestro iOS foi skipped. O app usa Expo 58.1.4, cuja documentação oficial exige Xcode 26.4+. Próximo teste pinado: Xcode 26.5, instalado em macos-26. Validar antes de alterar status do requisito.
- PR run `50811728661`, commit `fa913c6`: Xcode 26.5 compilou, mas parser Maestro rejeitou `textRegex`. PR run `50815627924`, commit `df8d77b`: Android Maestro passou após airplane antes de launch; iOS novamente compilou, parser rejeitou o mesmo campo antes de executar. Flow agora usa seletor `text` com regex conforme docs. Retestar; FE-15-02 permanece parcial.

## Checkpoint — Web validado; Mobile CI verde, aceite ainda parcial (2026-12-21)

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; base verificada `857fbbad2b633055e3e8735d808268bd7ebfda04`.
- Frontend gates push `50818643368` e PR `50818653720`: todos os jobs concluíram `success`. O primeiro iOS smoke no push falhou por `IOSDriverTimeoutException`; rerun no mesmo SHA concluiu `success`. Android Maestro, iOS smoke, Web, E2E sintético tenant A/B, lint/typecheck/build e shell Desktop passaram.
- Playwright local, servidor isolado `127.0.0.1:5190`: landing/CTAs e axe `2/2` em Chromium desktop e `2/2` em mobile Chromium. Capturas integrais inspecionadas. Servidor encerrado ao terminar.
- Árvore rastreada não recebeu alterações de produto nesta verificação. Permanecem intactas as alterações alheias em `.gitignore` e os arquivos não rastreados já existentes.
- FE-15-02 permanece `PARTIAL`: falta E2E de transição de conectividade ao vivo e E2E offline no iOS. VoiceOver/TalkBack reais, MFA/API e backend de identidade continuam não homologados.
- Progresso formal permanece `31/112 MUST = 27,7%`, cobertura `49/174 = 28,2%`. Web público `SITE_VERIFICADO`; Web piloto continua `NAO_VERIFICADO` para identidade/backend reais. Mobile e Desktop funcional seguem depois do Web conforme ordem do proprietário.
- Próximo passo: verificar se os critérios Web que podem ser fechados sem depender de backend real têm teste/aceite completo; corrigir a causa de intermitência do runner iOS sem ampliar falsos positivos; só então avançar para trabalho Mobile funcional.

## Checkpoint — Web E2E autenticado e gates CI verdes

- Projeto: `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `7974819a9c64d3e46d8c253a2c055f7878e98c7d`.
- EVIDENCE: Frontend gates push [50850894168](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850894168) e PR [50850901775](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50850901775) concluíram `success`; Backend gates correspondentes também concluíram `success`. Typecheck, testes, lint, build, E2E público/axe/teclado, Lighthouse, E2E autenticado Chromium/Firefox/WebKit, Android Maestro, iOS Maestro e shell Desktop passaram.
- A última fatia corrigiu a sequência E2E de estados 403/404/500/offline da ficha: dispensa explícita do onboarding tardio antes de interagir e ausência de espera duplicada antes do retry. E2E focado local Chromium `4/4 PASS`; typecheck e lint `exit 0`.
- FE-05-03 passou para `CI_VERIFIED`, mantendo explícito que o teste usa FastAPI/PostgreSQL sintéticos e não homologa OIDC/MFA ou Supabase remotos. Percentuais pelo CSV: `32/112 MUST = 28,6%`; `48/174 = 27,6%`; Web piloto `19/59 MUST = 32,2%`.
- Limitações Web: os MUST remanescentes incluem contratos/autorização real, estados de completude e demais jornadas do piloto ainda não homologadas. `WEB_PILOTO_VERIFICADO` não foi declarado. A etapa Web permanece ativa; Mobile funcional vem em seguida, Desktop por último.
- Preservados fora do stage: `.gitignore` modificado e arquivos/artefatos não rastreados preexistentes. Nenhum arquivo proibido foi alterado.
- Próximo passo exato: auditar a cobertura MUST das nove telas do plano §18 contra `GOAL_FRONTEND_CODEX.md` §12 e `docs/frontend/ACEITE.csv`; fechar primeiro os gaps Web que o frontend consegue provar sem inventar serviços; registrar backend/OIDC dependente como não homologado. Não iniciar Mobile funcional antes de fechar essa auditoria Web.

## Checkpoint — Web: completude do inventário localmente verificada

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; base `7974819a9c64d3e46d8c253a2c055f7878e98c7d`; alterações desta fatia ainda sem commit.
- Corrigido o alerta da aba Inventário: arquivos aceitos mas não contabilizados e páginas abaixo do total agora mantêm o estado `Autos incompletos`; a mensagem “Sem pendências” depende dos dois totais completos e dos estados de página sem pendência.
- EVIDENCE local: Vitest focado `apps/web/tests/fe-f2-inventory-frontend.test.ts` `6/6 PASS`; Chromium E2E `envia arquivo sintético pelo fluxo multipart tenant-scoped` `1/1 PASS`, com API FastAPI e PostgreSQL isolados em `127.0.0.1:55437` e API em `8012`; typecheck e lint gerais terminaram sem erro; build Web exit 0.
- `npm test` completo foi interrompido após vários minutos sem resumo de execução, com workers ativos; não contar como PASS. O build passou, mas produziu avisos do bundler já presentes sobre módulos com import dinâmico e estático e diretivas `use client` em dependências; pendência registrada, sem supressão.
- O primeiro E2E reproduziu overlay de onboarding tardio cobrindo a aba; a correção foi restringida à sequência de teste, que agora dispensa o tour explicitamente. Depois disso o E2E direcionado passou.
- Fixture sintético e contêiner `dz23-web-inventory-codex-55437` foram limpos. A porta `8011` já tinha listener de terceiro e não foi alterada; o servidor desta execução usou `8012` e foi encerrado.
- FE-06-03 permanece `LOCAL_VERIFIED`; percentuais não mudaram (`32/112 MUST = 28,6%`; `48/174 = 27,6%`). Próximo passo exato: revisar diff, enviar esta fatia para validação CI e, em seguida, auditar o restante dos MUST Web. Mobile e Desktop continuam aguardando encerramento do gate Web.


## Checkpoint — FE-07/FE-20 E2E Web autenticado em CI

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`.
- FE-07-05, FE-20-09 e FE-20-10 registrados como `CI_VERIFIED` após frontend gates push `50869046758` e PR `50869055556`; job Web e E2E Chromium/Firefox/WebKit passaram. O PR está integralmente verde; o job iOS no push ainda estava `in_progress` no último poll (`157026349080`).
- Percentual MUST permanece `33/112 = 29,5%`; cobertura total passa a `51/174 = 29,3%`. Web piloto `20/59 MUST = 33,9%`.
- Limites: harness de CI sintético; sem homologação de OIDC/MFA/Supabase real, leitor de tela manual, Lighthouse autenticado ou revisão visual independente.
- Próximo passo: acompanhar o job iOS já em execução até estado terminal; então auditar os MUST restantes das nove telas Web e fechar gaps frontend comprováveis antes de qualquer fatia Mobile funcional.


## Checkpoint — extensão E2E de completude ainda não verificada

- Branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`; diff local contém alteração em `authenticated-mcp.spec.ts` e documentação de estado.
- E2E ampliado para validar atualização e recarga do inventário incompleto contra API real de teste. Typecheck, lint e teste focado de inventário `6/6` passaram.
- Tentativa E2E local com PostgreSQL dedicado e API real atingiu timeout de 60 s; cenário não aprovado. Run CI verde `50869046758`/`50869055556` é do SHA anterior, sem essa alteração.
- O container PostgreSQL temporário criado para a tentativa foi removido; nenhum dos containers preexistentes foi tocado.
- Progresso formal permanece `33/112 MUST = 29,5%`, cobertura CI `51/174 = 29,3%`; não promover requisito com evidência incompleta.
- Próxima ação: corrigir/diagnosticar o timeout de primeira execução e validar a alteração em Chromium, Firefox e WebKit no runner CI; depois reavaliar a matriz MUST Web. Mobile e Desktop continuam depois do Web.


## Atualização — E2E de incompletude validado parcialmente

- A alteração local em `apps/web/tests/e2e/authenticated-mcp.spec.ts` moveu a dispensa do onboarding para após as permissões carregarem, verifica atualização do inventário, recarga e estado bloqueante; timeout específico de 90 s baseado em execuções locais de 51–72 s.
- EVIDENCE: Chromium `1/1 PASS` (~51,7 s), Firefox `1/1 PASS` (~1,2 min) contra API FastAPI real e PostgreSQL descartável; typecheck, lint e testes focados `6/6 PASS`.
- WebKit: `NOT_VERIFIED`; timeout antes do cenário. Trace local registra requests de módulos de rota sem resposta e nenhuma chamada API. Evidência preservada em `apps/web/test-results/authenticated-mcp-Central--62aa3-uxo-multipart-tenant-scoped-webkit/trace.zip`.
- Os workflows CI push `50869046758` e PR `50869055556` estão verdes para SHA anterior `c96b20e`; não incluem esta mudança. Progresso formal continua MUST `33/112 = 29,5%`, cobertura total CI `51/174 = 29,3%`.
- Banco PostgreSQL descartável removido; nenhum container anterior alterado. Há lixo temporário sintético possível em `%TEMP%\dz23-web-completeness-e2e`; remover após confirmar o caminho resolvido.
- Próxima ação: rodar gates locais após a última alteração e executar a mudança em CI autorizada; investigar o carregamento de módulos WebKit sem modificar o produto para esconder a falha.


## Atualização final — gates locais e estado do E2E

- No diff atual, typecheck, ESLint, teste de inventário `6/6` e build local passaram. Build exit 0 com warnings preexistentes/visíveis de bundler; não foram ignorados.
- O E2E Chromium/Firefox `1/1` passou antes de uma última asserção de sincronização adicionada após reload. A asserção atual não foi repetida nesses navegadores. O WebKit atual parou em `Carregando permissões…`; trace mostra módulos Vite `/src/routes/*` sem resposta, antes das chamadas da API. Não chamar o E2E atual de PASS cross-browser.
- CI push/PR `50869046758`/`50869055556` estão verdes para o SHA anterior `c96b20e`, não para o diff local.
- Progresso permanece MUST `33/112 = 29,5%`; cobertura CI `51/174 = 29,3%`.
- Próxima tarefa exata: rodar a versão atual do E2E em Chromium/Firefox/WebKit numa CI autorizada; diagnosticar hidratação do runner local se necessário. Não iniciar Mobile funcional enquanto os MUST Web executáveis e a auditoria Web não fecharem.

## Checkpoint — E2E de inventário incompleto passou nos três browsers localmente

- Projeto `dz23-juridico-ai`; branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`; alterações locais ainda sem commit.
- A versão atual de `authenticated-mcp.spec.ts` passou no fluxo upload → atualização → recarga em Chromium `1/1` (38,3 s), Firefox `1/1` (39,3 s) e WebKit `1/1` (49,9 s), todos exit 0. API FastAPI real e PostgreSQL local descartável com dados sintéticos.
- Typecheck, lint, build e teste unitário focado passaram antes da última alteração, que só ampliou o timeout observável do E2E para 30 s; `git diff --check` passou após a alteração.
- CI permanece não executada para o diff atual. Os runs verdes anotados acima são do SHA `c96b20e` e não cobrem este diff. Nenhum estado de aceite foi promovido.
- Container criado para este E2E foi removido; os outros containers do Docker não foram tocados.
- Percentuais formais: `33/112 MUST = 29,5%`; `51/174 = 29,3%`; Web piloto `20/59 MUST = 33,9%`.
- Próxima ação: continuar a auditoria dos MUST Web pendentes pela matriz `docs/frontend/ACEITE.csv`; respeitar a regra do projeto que impede executor de fazer push/PR/merge. Mobile e Desktop continuam depois do Web.


## Checkpoint — FE-04-02 filtro de prioridade na lista Web

- Branch `fatia/f1-01-api-foundation`; HEAD `c96b20eebf3a1fd93370b19b38b7d34e62e5eabf`; alterações locais não commitadas.
- `ProcessesListPage` agora expõe seletor de prioridade e encaminha a escolha pelo contrato `GET /api/v1/casos?priority=...`.
- E2E autenticado local com FastAPI/PostgreSQL sintéticos: Chromium, Firefox e WebKit `1/1 PASS` cada. O fluxo escolhe “Baixa”, recebe lista vazia e apresenta o estado vazio filtrado. Container sintético removido após execução.
- Lint, typecheck, dois testes unitários focados (`6/6`) e build passaram. O build mantém warnings de bundler/dependências registrados.
- Evidência local do seletor de prioridade passou; o requisito composto FE-04-02 está `PARTIAL` porque origem e semântica do prazo não foram definidas no contrato/decisão de produto, e segue sem CI no diff atual. Percentuais: global `33/112 MUST = 29,5%`; Web piloto `20/59 MUST = 33,9%`.
- Próxima ação: prosseguir na auditoria dos MUST Web, sem iniciar Mobile/Desktop e sem push/PR/merge pelo executor.
- Achado de contrato no mesmo FE-04-02: `apps/api/src/dz23_api/cases.py` lista q/status/priority/responsible_id/court/subject; `CaseItem` não tem campo de prazo. Frontend não filtrará no navegador dados potencialmente incompletos; estado ajustado para `PARTIAL` até decisão de produto e definição da fonte/semântica de prazo. Isso não altera o numerador formal.

## Checkpoint — FE-05-02 (2026-12-23)
- Teste integrado adicionado: resposta sintética HTTP 200 sem `id` é rejeitada pelo schema real como `invalid_response`; a ficha mostra estado de erro e o título inválido não aparece no DOM.
- Revisão independente local: sem achados restantes. Vitest focal 1/1 PASS; suíte local 123 arquivos/348 testes PASS; lint PASS; typecheck PASS; build PASS. E2E público vigente 92/92 PASS; não houve alteração de produção desde essa execução.
- Publicação: branch `fatia/fe-05-02-response-validation`; CI remoto pendente. Sem merge/deploy.

## Checkpoint — correção do gate iOS (2026-12-23)
- CI do checkpoint anterior: Web, Backend, Desktop, Android e E2E autenticado Chromium/Firefox/WebKit verdes; somente iOS falhou no `assertVisible: Acesso seguro`.
- Artefato iOS (`step-004` screenshot + screen hierarchy) mostra o título visível e elemento acessível. Atualizei o smoke para aguardar/verificar `E-mail profissional`, mantendo as verificações de falha de autenticação e envio desabilitado. Nenhum código mobile de produto foi alterado.
- EVIDENCE: Frontend gates [51361048461](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51361048461) e Backend gates [51361048464](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51361048464), SHA `f4d6e1bc036bca09e4583880e6272ea3b6ee2578`: ambos `completed/success`. No Frontend gates, Web, lint, typecheck, testes, build, E2E público/axe/teclado/Lighthouse, E2E autenticado Chromium/Firefox/WebKit, Mobile estrutural, Android Maestro, iOS Simulator e Desktop concluíram `success`.
- O ajuste resolveu o falso negativo do seletor Maestro e o fluxo iOS passou sem alterar código de produto Mobile. O workflow inteiro deste SHA está verde.
- A evidência de CI não homologa OIDC/MFA/Supabase remoto, serviços jurídicos externos, backend hospedado, VoiceOver/TalkBack manual nem todas as jornadas Mobile/Desktop. Os blocos funcionais continuam Web primeiro, depois Mobile e Desktop.
- O teste integrado FE-05-02 e o smoke iOS já estão versionados e publicados na branch `fatia/fe-05-02-response-validation`; esta atualização fecha o checkpoint de CI, sem promoção adicional na matriz de aceite.
- Próxima tarefa: auditar os MUST Web ainda sem `PASS`/`CI_VERIFIED` na matriz e selecionar a próxima fatia frontend verificável sem declarar integração real inexistente.

## Auditoria de aceite FE-10-08 — fila de aprovação (2026-12-23)
- Causa: a linha declarava `LOCAL_VERIFIED`, mas `LegalDraftsPage` apenas mostra bloqueio estático online/offline; não há leitura da fila nem E2E dos erros enumerados no requisito.
- Evidência de contrato: `legalDraftService.getDrafts()` chama GET `/api/v1/minutas` com `DraftListSchema`, não `ApprovalQueueSchema`; a tela não chama esse serviço. O registry não declara GET para fila, aprovação/exportação são POST (`verifiedAgainstApi: false`) e nenhuma rota de minutas/aprovações foi encontrada no FastAPI.
- Ajuste: FE-10-08 foi classificado como `BLOCKED_BY_BACKEND` no CSV. Isso preserva honestidade do aceite e não conta o estado como funcionalidade concluída. Não alterei código de produto nem inventei endpoint.
- E2E exigido após contrato backend: carregamento/vazio, 401, 403, indisponibilidade e HTTP 200 com schema inválido; a autorização real continuará dependendo da API homologada.
- Percentuais permanecem global `61/112 MUST = 54,5%`, Web completo `60/85 MUST = 70,6%` e Web piloto `47/66 MUST = 71,2%`.

## Auditoria de aceite FE-08-03/04 — controles da sala de debate (2026-12-23)
- Causa: a matriz classificava como `LOCAL_VERIFIED` configuração de papéis/tetos e ações de pausa/retomada/cancelamento/intervenção, mas `DebateRoomTab` contém somente papéis e estados descritivos, sem formulário de configuração, controles ou chamadas idempotentes.
- Critério de produto: Plano Mestre §§5.1 e 9 exige provedores distintos, limite até 3 rodadas, tetos em tokens e reais, intervenção humana, pausa/retomada idempotente e cancelamento. Sem contrato FastAPI tenant-scoped e controles do servidor, não há fluxo verificável ou autorização segura.
- Ajuste: FE-08-03 e FE-08-04 passam a `BLOCKED_BY_BACKEND`; nenhum controle de demonstração foi tratado como operação. A tela já declara motor e provedores não homologados.
- Percentuais formais não mudam: esses itens eram `LOCAL_VERIFIED`, e só `PASS`/`CI_VERIFIED` entram no numerador. Global `61/112 MUST = 54,5%`; Web completo `60/85 MUST = 70,6%`; Web piloto `47/66 MUST = 71,2%`.
- Instalação: `npm ci` concluiu com exit 0 (878 pacotes adicionados), mas npm reportou 26 vulnerabilidades (8 moderadas, 13 altas, 5 críticas); nenhuma correção automática foi aplicada.
- Teste: `npm --workspace apps/web run test -- --run tests/frontend-acceptance-csv.test.ts` — 1 arquivo e 1 teste aprovados; `git diff --check` aprovado.

## CI do checkpoint cacc7dc e FE-01-07 (2026-12-23)
- Frontend gates [51377758780](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51377758780) e Backend gates [51377758649](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/51377758649), ambos no SHA `cacc7dc96e43b4078bdb40da3f960715832e6306`, concluíram `completed/success`.
- Frontend CI passou scripts raiz de typecheck, testes, lint e build, Web E2E público/axe/teclado/Lighthouse, MCP autenticado Chromium/Firefox/WebKit, Mobile estrutural, E2E Android Maestro, E2E iOS Simulator e Desktop. Backend gates passaram no mesmo SHA.
- FE-01-07 foi promovido para `CI_VERIFIED`: o aceite inclui a orquestração raiz dos apps e os jobs E2E nativos foram executados. Percentuais atualizados: global `62/112 = 55,4%`, Web completo `61/85 = 71,8%`, Web piloto `48/66 = 72,7%`.
- Nenhuma homologação remota de identidade, serviços jurídicos ou experiência assistiva manual decorre desses gates.

## Checkpoint — reconciliação W-1 com §32 — 25/12/2026

- Branch local `fatia/w1-01-interface-candidata`. Código candidato em `5cfb3cd`. O PR #6 permaneceu aberto na consulta e a base de fase ainda não recebeu o §32. O merge condicionado ao proprietário não foi executado.
- A reconciliação local incorpora os requisitos RQ-48 a RQ-52 à matriz de produto, preserva preços em definição e prepara a tela administrativa e o contrato RQ-48 sem ativar a integração. Embeddings permanecem na plataforma. A trilha Local não foi iniciada.
- Foram ajustados busca acessível, preferências de notificações, edição do perfil, SEO e geração estática. A interface de notificações e a edição de perfil dependem dos adaptadores autenticados.
- Indicador provisório do candidato frontend, contando somente PASS/CI_VERIFIED válidos no SHA entregue, Web 0/121, celular 0/5, computador sem MUST nesta matriz, total 0/134. Matriz de produto separada, Web 0/46, celular 0/3, computador 0/1, total 0/66. Nenhum portão aprovado.
- Build local em `31ca441` passou com alias temporário de verificação para os contratos da worktree, sem alteração versionada da configuração. Oito páginas estáticas verificadas. Typecheck e lint locais passaram antes das últimas alterações restritas a testes e texto de aviso.
- Testes de integridade 57 arquivos e 136 testes passaram em configuração local com alias dos contratos. Testes Python da matriz 19/19 e guarda local passaram. A suíte isolada em `5cfb3cd` registrou 167 arquivos e 654 testes aprovados, com cinco erros de inicialização de workers. Não equivale a PASS completo. Os quatro testes comportamentais adicionados em `1aa9218` passaram separadamente.
- Revisão independente local encontrou e ajudou a corrigir lacunas de foco, metadados e textos de perfil. Revisões Qwen adversarial e Antigravity permanecem pendentes. Não há aprovação Claude de portão.
- Sem push neste checkpoint. A guarda de CI exige a base com o §32 ratificado e evidência no SHA entregue. Não houve merge na main, publicação ou envio forçado.
- Próximo passo após merge do PR #6 pelo proprietário é integrar a base por merge normal na candidata e na fase autorizada, revalidar a guarda, obter as revisões e acompanhar a CI. Não promover linhas pela execução local.

## Checkpoint — segurança e reconciliação W-1

- Branch `fatia/w1-reconciliacao-verificacao`, HEAD de referência `48a15fbbdaa1059175c1173d89e28f9edee4007f`. Alterações locais ainda sem commit ou CI. Nenhuma linha promovida na matriz.
- Foram corrigidos os caminhos de logging do limite de componentes e da rota raiz, incluindo remoção de mensagem, pilha e URL brutas da interface e da telemetria. Perfil, caixa de avisos e push possuem contratos propostos e precondição de empresa. As conexões continuam desabilitadas até W-2.
- RQ-48 recebeu proposta de reserva e consulta de resultado por ID, validação de escopo nas respostas e recuperação autenticada. As garantias de exclusão, expiração, vínculo MFA e idempotência precisam ser implementadas e verificadas no servidor.
- Revisões locais independentes identificaram problemas de exposição, concorrência e recuperação. As correções locais foram testadas. Na revisão final de push permaneceram três achados médios condicionados à integração, descritos em `docs/frontend/CONTRATOS_W1_AVISOS_PERFIL.md`. A revisão de backend e o E2E real continuam pendentes.
- Evidências locais incluem 55 testes de perfil e avisos, 49 testes de segurança e chaves antes do último ajuste de escopo, 40 testes focados de chaves após o ajuste, 12 testes Node de contratos e logs e 19 testes da guarda da matriz. API local 42 testes aprovados com uma advertência de dependência, sem PostgreSQL de integração. Esses testes não comprovam o SHA entregue.
- O catálogo inclui `qwen3.8-flash`, mas a tentativa de revisão foi recusada com `target_not_allowed / not_in_rotation`. Não houve substituição de modelo. Antigravity e revisão independente do Claude permanecem pendentes.
- Indicador formal da referência atual Web 0/121, celular 0/5, computador sem denominador e total 0/134 MUST. A contagem histórica de 69/85 pertence a outra matriz. Nenhum portão foi homologado nesta referência.
- Estimativa condicional de W-1 de 3 a 6 dias úteis e de homologação Web de 8 a 14 semanas. Risco principal de integração real, revisão e CI ainda pendentes. Sem push, merge ou publicação.
- Typecheck Web passou após corrigir erros nos testes novos. Lint Web passou após formatar os arquivos alterados. Build Web passou com oito páginas públicas estáticas verificadas. `git diff --check` passou. A revisão local final de RQ-48 não identificou achado alto no cliente inspecionado. A segurança do servidor continua sem comprovação.
- A consulta atual `npm audit` foi interrompida após não retornar no prazo operacional. A situação atual das dependências permanece não verificada. O ambiente local usa dependências compartilhadas da outra worktree, sem instalação limpa desta candidata.

## Checkpoint — PWA, site público e proposta Visual Law

- Na candidata `fatia/w1-reconciliacao-verificacao`, foram corrigidos os avisos de atualização do PWA, com observação do worker, recuperação de falha e respeito à dispensa. O formulário de piloto revalida os dados atuais antes de abrir o WhatsApp.
- E2E Chromium de cache e fallback offline passou no build e no servidor de desenvolvimento. O teste usa credencial sintética e verifica a ausência de requisições privadas no Cache Storage. Não comprova isolamento de uma API real.
- E2E público passou em Firefox e WebKit, 10 testes. Axe passou em oito rotas públicas em 390 e 1440 px. A validação automática não substitui auditoria manual de acessibilidade.
- Typecheck e lint Web passaram após correções de tipos e formatação. O build final local verificou oito páginas estáticas. A suíte integral Vitest foi interrompida após execução prolongada no ambiente compartilhado, sem resultado final. A execução focada final passou em 6 arquivos e 42 testes. Não promover linhas com a execução parcial.
- O filtro de prazo de processos continua parcial até definição de semântica e contrato de consulta. A proposta de Visual Law consta em `docs/concorrencia/IRIS_VISUAL_LAW_PROPOSTA.md`, aguardando revisão para incorporação ao plano aprovado.
- Indicador formal inalterado, Web 0/121, celular 0/5, computador sem denominador, total 0/134. Nenhum portão aprovado. Estimativa condicional de W-1 de 3 a 6 dias úteis e de homologação Web de 8 a 14 semanas. Risco principal de integração, revisão externa e CI no SHA entregue.
## Checkpoint — reconciliação explícita e desempenho público

- Branch `fatia/w1-reconciliacao-verificacao`, SHA de referência `48a15fbbdaa1059175c1173d89e28f9edee4007f`. Alterações locais sem novo SHA entregue.
- Filtro de prazo confirmado e recuperação de mutações têm contratos propostos. A consulta é manual, preserva recibos até reconhecimento explícito e bloqueia novas mutações enquanto houver pendências. As flags continuam desligadas até homologação da API.
- Revisão independente local confirmou as correções de reconhecimento. Uma repetição deliberada após reconhecimento ainda exige regras de negócio e idempotência no servidor.
- Typecheck e lint Web passaram. Build Web passou e verificou oito páginas estáticas. Oito arquivos de processos passaram com 58 testes antes do ajuste final de reconhecimento. Após o ajuste, três arquivos passaram com 27 testes. Quatro testes do contrato de datas passaram.
- Quatro testes Playwright de privacidade e acessibilidade pública passaram no build local. Lighthouse móvel local atingiu 98–100 em desempenho, 100 em acessibilidade, boas práticas e SEO nas cinco rotas medidas. O ambiente não reproduz produção.
- A proposta Visual Law está em `docs/concorrencia/IRIS_VISUAL_LAW_PROPOSTA.md`. O Plano Mestre permanece protegido. A revisão Qwen adversarial, Antigravity, Claude e a CI no SHA entregue seguem pendentes.
- Indicador formal Web 0/121, celular 0/5, computador sem denominador, total 0/134 MUST. Nenhum portão aprovado. Estimativa condicional de W-1 de 3 a 6 dias úteis e Web de 8 a 14 semanas. O principal risco é a integração real e a disponibilidade de revisão e CI.
- Sem push, merge, tag ou publicação. Próximo passo integrar a base ratificada pelo proprietário, validar a matriz e obter as revisões e a CI exigidas antes de promover o portão.
- Consulta somente leitura ao [PR #6](https://github.com/LMPrado-DZ23/juridico-ai/pull/6) confirmou estado aberto, sem merge. A branch remota de base aponta para `3609366d96f723622c946dc021a8bf6e6dbab9c8`.


### Verificação local complementar — W-1
- Vitest Web: 208 arquivos, 893 testes aprovados, exit 0, antes do último ajuste visual do catálogo.
- Build, lint e typecheck passaram após o ajuste do catálogo, exit 0. Lint mantém um aviso de dependência de hook em TenantKeyPage.
- E2E do catálogo em Chromium desktop e móvel: 2/2, exit 0.
- Lighthouse local do catálogo: performance mediana 100, LCP mediano 1535 ms, CLS 0. Uma das três execuções teve performance 84 e LCP 2801 ms. A bateria completa no SHA entregue permanece pendente.
- Fontes bibliográficas registradas no exemplo de ambiente sem credenciais. Integração real depende de fatia de backend e testes próprios.
- Indicador formal inalterado, pois não há novo SHA com CI válido. Não houve push.


### Regressão do checkpoint seguinte
- E2E público Chromium desktop e móvel: 71 aprovados, 1 ignorado, exit 0.
- A execução Vitest com forks encontrou uma asserção de classe antiga do catálogo e três timeouts de workers. A asserção foi atualizada para verificar a hierarquia do título. Os três arquivos afetados por timeout e o teste do catálogo passaram na execução focal, 10/10, exit 0.
- Nova execução com threads: 207 arquivos e 891 testes passaram, mas um worker não iniciou para offline-banner; exit 1. O arquivo offline-banner passou isoladamente, exit 0. Não houve execução integral sem erros nesta tentativa.


### Apresentação pública e documentos institucionais
- Integrados o título autorizado da home, metadados correspondentes e verificações de título e Open Graph no SSG e E2E.
- Termos e Privacidade usam o shell público e tipografia legível. Revisão local independente identificou ajuste na âncora de preferências e no nome do link de retorno. Correções aplicadas e verificadas em navegador.
- Build, typecheck e lint locais passaram. Lint mantém um aviso preexistente na fatia de chaves. E2E público: 75 aprovados, 1 ignorado, exit 0.
- Lighthouse da bateria anterior: sete páginas atendiam às medianas, Termos falhou. Após a mudança visual, Termos e Privacidade passaram na medição focal. A nova home passou na medição específica, com performance mediana 95 e LCP mediano 2,23 s.
- A suíte unitária integral continua sujeita a falhas de inicialização de workers nesta máquina. Uma execução com threads aprovou 207 arquivos e 891 testes, com um worker expirado. Os dois testes desse arquivo passaram isoladamente. A nova tentativa focal encontrou timeouts de workers, sem erro de asserção observado.
- PR #6 permanece aberto na última consulta. A revisão adicional da fatia de chaves segue aguardando decisão. Nenhum push ou merge foi efetuado.


### Resultado final da medição focal
- Lighthouse da home atualizada, três execuções, exit 0. Performance 95, 81 e 98, mediana 95. LCP 2230, 3363 e 2019 ms, mediana 2230 ms. Acessibilidade, boas práticas e SEO 100 nas três execuções, CLS zero.
- Lighthouse de Termos e Privacidade após o ajuste visual, três execuções por página, exit 0. Medianas de performance 99 e 98, LCP 1691 e 1870 ms.
- Testes focais de integridade editorial e SEO com ambiente Node, 9/9 aprovados, exit 0. As tentativas com jsdom falharam por timeout de inicialização de workers.
- As demais páginas passaram na bateria anterior ao ajuste da home. A bateria completa no SHA de entrega ainda não foi executada em CI.

### Verificação de regressão RQ48
- A primeira execução focal revelou duas expectativas antigas sobre reserva e posição do sinal de cancelamento. Os testes foram ajustados ao contrato de reserva vinculado e à recuperação sem recriação.
- Segunda execução Vitest: 4 arquivos, 49 testes aprovados, exit 0. Build Web com pré-renderização: PASS, exit 0.

### Regressão Web integral — verificação local
- Execução isolada com threads: 164 arquivos e 749 testes aprovados, 44 erros de inicialização de workers; exit 1.
- Reteste isolado dos 44 arquivos: 41 arquivos e 139 testes aprovados, 3 timeouts; exit 1. Os três arquivos restantes passaram em execução focal.
- A execução sem isolamento apresentou interferência entre testes e foi descartada como evidência de aprovação. A suíte integral ainda exige execução limpa no CI.

### Contrato de reserva — teste de transporte
- Adicionado teste do serviço para comprovar o envio do vínculo de desafio e alvo sem chave ou código MFA, e rejeição de provedor legado no cadastro. Execução focal aprovada.
- PR #6 permanece aberto na consulta mais recente. Integração e CI do SHA candidato continuam pendentes.

### Integração do plano e candidato W-1
- PR #6 integrado em `fatia/f1-01-api-foundation` no SHA 273c3a16a107e6cbacac444fed347c6c2ff80baa.
- PR #10 integrado em `fase/web` no SHA 832c1121dd8d50223b930f78ba2193a64f8dd0b0 após checks aprovados.
- Candidato W-1 reconciliado com a base. Critérios de RQ-12, RQ-32 e ADV-14 alinhados ao plano aprovado. Inclusões RQ-43a a RQ-47 copiadas da §31.4, sem alteração de prioridade ou portão das linhas existentes.
- Guard local aprovado e 19 testes Python aprovados. Revalidação no CI e revisão independente do candidato pendentes. Nenhuma linha recebe PASS por este registro.
- Próximo passo: concluir revisão, verificar CI no SHA entregue e atualizar indicadores oficiais.

### Minutas e recuperação de operações — candidato W-1
- A área de minutas recebeu listagem paginada, criação, histórico e edição com versão-base, vínculo de empresa e chave idempotente. O contrato é uma proposta W-2 e permanece desabilitado até homologação do backend.
- Revisão independente por leitura encontrou e confirmou correções de preservação de texto, troca de minuta, versão confirmada e respostas atrasadas. A recuperação de operação incerta após recarga ainda depende de reconciliação no servidor.
- ESLint focal e typecheck passaram. Vitest focal aprovou 68 testes em 3 arquivos, exit 0. A bateria completa e a CI deste candidato ainda precisam ser executadas no SHA entregue. Revisões de modelos e homologação com serviço real continuam pendentes.
- Indicador formal permanece Web 0/121, celular 0/5, computador sem denominador e total 0/134 MUST. Os portões G-WEB-1, G-WEB-2 e G-WEB-3 seguem abertos. A contagem depende de PASS e CI_VERIFIED no SHA exigido.
- Estimativa condicional de W-1 de 3 a 6 dias úteis e do bloco Web de 8 a 14 semanas. Principal risco é a confirmação dos contratos reais e das revisões exigidas. Sem publicação em produção.

### Debate e sessão da matriz visual — correção de CI
- No SHA 1621c8c, os gates de backend e matriz passaram. O build e os testes Web passaram. Os três navegadores falharam na matriz visual autenticada porque a página recém-aberta não tinha a sessão em memória do SDK.
- A matriz agora usa o mesmo fluxo de autenticação sintética dos demais E2E. A sala de debate preserva a instrução de intervenção até o reconhecimento da operação e limpa o campo após a confirmação correspondente.
- Revisão funcional independente por leitura concluída. Lint e typecheck focais passaram. O teste isolado de debate passou com 8 testes. A execução conjunta anterior teve timeouts de inicialização de workers, exit 1.
- A nova CI precisa confirmar os E2E no SHA entregue. Indicador formal Web 0/121, celular 0/5, computador sem denominador, total 0/134 MUST. Nenhum portão foi aprovado por este ajuste. Estimativas condicionais mantidas em 3 a 6 dias úteis para W-1 e 8 a 14 semanas para Web.
