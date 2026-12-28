# Telas do programa e do site: desenhos de referência

Este arquivo complementa o `GOAL.md` §2: mostra, tela a tela, o que se aproveita do código. As telas a desenhar estão no plano §26. Em divergência, vale o Plano Mestre.

Cada arquivo `.html` desta pasta abre sozinho no navegador, e os menus levam de uma tela a outra. Comece por [Main.html](Main.html) (programa) e [Inicio.html](Inicio.html) (site).

## Como usar estes desenhos

- São **referência de estrutura, textos, hierarquia e estados**. Não são código de produção: reescreva com os componentes e tokens de `apps/web`; não copie os estilos embutidos.
- Pessoas, empresas, processos, valores e precedentes são inventados. Nada daqui entra no produto como dado, salvo na rota `/demo`.
- Texto entre colchetes, como `[razão social]` e `R$ [mensal]`, depende do dono. Não preencha.
- As fontes vêm do Google só nestes desenhos. No produto, são auto-hospedadas (GOAL do frontend §14.2).
- Toda afirmação de fato mostra a etiqueta da folha dos autos, que abre a página. É a marca visual do produto e vale em todas as telas.
- A cor azul viva marca o que é IA. Botão principal é sempre azul-marinho. Estado tem sempre ícone e texto.
- Os estados que não aparecem no desenho de cada tela seguem [Estados.html](Estados.html) e a RQ-14.
- Em [Pedidos.html](Pedidos.html), o nível (forte, média, fraca ou não avaliável) só aparece ao usuário depois da RQ-72b. Até lá, a tela mostra os fatores e o que falta.
- Tela fora da vez continua fora da vez: a ordem é a dos portões do plano.

## O que se aproveita

Levantamento de 27/12/2026 por leitura de código em `fatia/passkeys-webauthn` (`3cace46`), sem executar testes. O que mudou depois está no CHECKPOINT. De 61 telas, sem contar a versão de celular da página inicial: 5 se aproveitam quase prontas, 27 precisam de ajuste, 5 têm de ser refeitas e 24 são novas.

### Primeiro uso

**Portão:** G-LOCAL-1; a entrada no próprio computador fecha com a LOC-1.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Entrar com o cadastro](Cadastro.html) | Ajusta | Tela de cadastro pronta | Trocar a entrada na nuvem pela ativação no próprio computador |
| [Conferir o computador](Computador.html) | Nova | Nada | Conferência de memória, disco e proteção do Windows |
| [Criar o administrador](Administrador.html) | Ajusta | Segundo fator e chave de acesso prontos | Guardar as contas no computador |
| [Guardar as chaves](Chaves.html) | Nova | Nada | Criar as duas chaves de recuperação |
| [Ligar a sua IA](LigarIA.html) | Ajusta | Tela de chave de IA pronta, desligada | Entrada com ChatGPT e Claude; cofre do Windows |
| [Entrada do dia a dia](Entrar.html) | Ajusta | Entrada completa, com chave de acesso | Hoje só funciona com o serviço da nuvem |

### Casos e autos

**Portão:** interface no G-WEB-1, ponta a ponta no G-WEB-2.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Casos](Main.html) | Aproveita | Lista com filtros, criação e edição | Ligar no programa; hoje só abre em teste |
| [Novo caso e envio dos autos](NovoCaso.html) | Aproveita | Envio em partes, com pausa e retomada | Aceitar Word e mostrar a leitura das páginas |
| [Inventário dos autos](Inventario.html) | Aproveita | Contadores por arquivo e por página | Apontar documentos citados que não vieram |
| [Caso: autos, ficha e Sofia](Autos.html) | Refaz | Abas do caso montadas; o visualizador não abre páginas | Abrir e folhear as páginas. É a peça mais urgente |
| [Busca em todos os casos](Busca.html) | Nova | Nada | Busca em todos os casos |

### Análise

**Portão:** G-WEB-2.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Matriz de provas](Provas.html) | Ajusta | Matriz pronta, sem servidor | Criar a parte de trás e ligar às páginas |
| [Análise por todos os ângulos](Angulos.html) | Nova | Nada | Tudo |
| [Sala de debate](Debate.html) | Ajusta | Sala pronta, sem IA ligada | Motor do debate e ligação com a sua IA |
| [Simulação do processo](Simulacao.html) | Nova | Nada | Tudo |

### Pedidos e peças

**Portão:** G-WEB-2; o nível da força do pedido fica oculto até a RQ-72b; Word e PDF (RQ-88a) no G-WEB-3.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Construtor de pedidos](Pedidos.html) | Nova | Nada | Construtor e cálculo da força do pedido |
| [Editor da peça](Minuta.html) | Ajusta | Editor com versões, sem servidor | Guardar versões e ligar às citações |
| [Conferência das citações](Citacoes.html) | Ajusta | Estados desenhados na matriz de provas | Conferência na fonte oficial |
| [Fila de aprovação](Aprovacoes.html) | Ajusta | Fila pronta, sem servidor | Guardar decisões |
| [Aprovar a peça](Aprovar.html) | Ajusta | Segundo fator pronto | Prender a aprovação à versão |
| [Peça pronta para protocolo](Exportar.html) | Nova | Nada | Gerar Word e PDF com timbre |

### Administração

**Portão:** IA e pessoas no G-WEB-2; licença, cópia e atualização no G-LOCAL-1; programas conectados no G-LOCAL-2; exportar tudo (RQ-88b) no FECHAMENTO_PILOTO.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [IA e gastos](IA.html) | Ajusta | Tela de chaves pronta, desligada | Escolha automática, limite e gasto |
| [Pessoas e papéis](Pessoas.html) | Refaz | Lista sempre vazia | Convites, papéis e troca de senha entre colegas |
| [Licença](Licenca.html) | Nova | Nada | Tudo |
| [Programas conectados](Conectar.html) | Nova | Nada | Tudo. Chega logo depois do lançamento |
| [Cópia e restauração](Copia.html) | Nova | Só um teste interno | Cópia automática e restauração |
| [Atualização](Atualizacao.html) | Nova | Nada | Tudo |
| [Auditoria](Auditoria.html) | Ajusta | Tela completa; o registro já grava no banco | Ligar a tela ao registro |
| [Exportar e eliminar dados](Dados.html) | Nova | Nada | Exportar tudo e eliminar caso |

### Avisos e ajuda

**Portão:** interface no G-WEB-1, ponta a ponta no G-WEB-2.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Avisos](Avisos.html) | Ajusta | Caixa de avisos pronta, sem servidor | Avisos do próprio computador |
| [Meu perfil](Perfil.html) | Ajusta | Segundo fator e chave de acesso prontos | Salvar nome, OAB e aparência |
| [Ajuda](Ajuda.html) | Ajusta | Existe no site | Versão que abre sem internet |
| [Quando algo não está normal](Estados.html) | Ajusta | Componentes prontos, pouco usados | Trocar textos de programador por português claro |

### Escritório, por atualização

**Portão:** G-ESC-1 e G-ESC-2; nada antes do G-WEB-2.

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Prazos e publicações](Prazos.html) | Ajusta | Confirmação de prazo pronta | Publicações e memória de cálculo |
| [Agenda](Agenda.html) | Refaz | Só o aviso de indisponível | Tudo |
| [Clientes](Clientes.html) | Ajusta | Cadastro pronto no servidor | Tela e conflito de interesses |
| [Consulta inicial](Consulta.html) | Nova | Nada | Tudo |
| [Precedentes e teses](Precedentes.html) | Ajusta | Consulta ao DataJud e a outras fontes, ainda não guardada no Git | Guardar, revisar e ligar |
| [Cálculos](Calculos.html) | Nova | Nada | Tudo |
| [Modelos do escritório](Modelos.html) | Nova | Nada | Tudo |
| [Financeiro](Financeiro.html) | Refaz | Só o aviso de indisponível | Tudo |
| [Dossiê para protocolo](Dossie.html) | Nova | Nada | Tudo |
| [Modo audiência](Audiencia.html) | Nova | Nada | Tudo |
| [Recursos](Recursos.html) | Nova | Nada | Tudo |
| [Gestão do escritório](Gestao.html) | Refaz | Só avisos de indisponível | Tudo |

### Site

**Portão:** SITE-1, só depois do G-WEB-3 (OR5).

| Tela | Decisão | Já temos | O que falta |
|---|---|---|---|
| [Página inicial](Inicio.html) | Ajusta | Identidade e estrutura boas | Trocar o piloto pelo programa para PC |
| [Demonstração](Demonstracao.html) | Ajusta | Versão simples | Passo a passo com o caso inventado |
| [Segurança e LGPD](Seguranca.html) | Nova | Um trecho na página inicial | Página própria |
| [Áreas do Direito](Areas.html) | Ajusta | Página pronta | Uma área em destaque e as outras em lista |
| [Preços](Precos.html) | Ajusta | Página com preços em definição | Mensal e anual por advogado |
| [Central de ajuda](AjudaSite.html) | Aproveita | Central com perguntas | Assuntos do programa para PC |
| [Comprar](Comprar.html) | Nova | Nada | Tudo |
| [Compra concluída](CompraFeita.html) | Nova | Nada | Tudo |
| [Baixar o programa](Baixar.html) | Nova | Nada | Tudo |
| [Entrar na conta](EntrarSite.html) | Ajusta | Tela de entrada pronta | Conta só de compra |
| [Minha conta](MinhaConta.html) | Nova | Nada | Tudo |
| [Cancelar e reembolso](Cancelar.html) | Nova | Nada | Tudo |
| [Privacidade](Privacidade.html) | Ajusta | Texto existe | Rever para o programa para PC |
| [Termos de uso](Termos.html) | Ajusta | Texto existe | Rever para a licença por advogado |
| [Canal do titular](Titular.html) | Ajusta | Só uma ligação no rodapé | Formulário |
| [Página não encontrada](NaoEncontrada.html) | Aproveita | Já existe | Só o visual |

A página inicial no celular está em [InicioCelular.html](InicioCelular.html).

## Por trás das telas

| Peça | Decisão | Já temos | O que falta |
|---|---|---|---|
| Base de casos, prazos e registros | Aproveita | 12 operações, com registro de quem fez | Nada urgente |
| Separação entre escritórios | Aproveita | Regra no banco de dados | Nada urgente |
| Recebimento de arquivos | Aproveita | Partes, retomada e limites | Tirar da pasta temporária do Windows, que pode ser limpa |
| Leitura de página escaneada | Ajusta | Biblioteca pronta, nada a executa | Executor, português e teste no Windows |
| Janela do programa | Ajusta | Abre o site numa janela | Ligar e vigiar os serviços; hoje não alcança o servidor local |
| Entrada e contas | Refaz | Depende da nuvem | Entrada no próprio computador |
| Ligação com a IA | Nova | Nada | ChatGPT, Claude, chave e modelo local |
| Debate, ângulos e força do pedido | Nova | Nada | Os três motores |
| Conferência de citação | Nova | Nada | Fonte oficial e estados |
| Word e PDF | Nova | Nada | Gerador com timbre |
| Instalador, licença, cópia e atualização | Nova | Nada | Os quatro |
| Aplicativo de celular e portal do cliente | Guarda | Telas prontas | Guardar para a Nuvem |
| Imobiliária, marketplace, WhatsApp e afins | Guarda | Só avisos | Tirar do menu, sem apagar |

## Achados que mudam a ordem do trabalho

1. **Risco de perda de autos.** Sem configuração, os arquivos vão para a pasta temporária do sistema (`apps/api/src/dz23_api/config.py`, `upload_root`), que o Windows pode limpar. Trocar pela pasta de dados do programa antes de qualquer uso, e recusar a inicialização se ela não estiver definida.
2. **A janela não alcança o servidor local.** O CSP só permite `'self'` (`apps/desktop/src-tauri/tauri.conf.json`), o cliente de API recusa HTTP fora de desenvolvimento (`apps/web/src/services/api-client.ts`) e nada inicia a API. Liberar só o endereço local exato, com teste negativo para qualquer outro.
3. **Os testes do desktop proíbem instalador, plugin e mudança de CSP** (`apps/desktop/tests/`). A fatia que mudar isso atualiza a lista permitida de propósito, sem enfraquecer o resto.
4. **Casos só abre em teste** (`process-service.ts`, `PROCESS_CONTRACT_HOMOLOGADO`). Trocar pela homologação real da operação, não por uma constante verdadeira.
5. **Nada executa as filas de ZIP, página e leitura.** As funções existem e são testadas, mas falta o executor.
6. **O visualizador existe só como estrutura, e não há rota que sirva a página.** Provas, citações e peça dependem dela: vem antes do debate.
7. **A entrada depende da nuvem** (Supabase) e não funciona sem internet.
8. **A consulta ao DataJud e a outras fontes não está em commit** na cópia de trabalho `dz23-datajud-consulta`. Guardar numa branch de fatia antes de qualquer limpeza.
9. **Textos de programador na tela** ("tenant-scoped", "BLOQUEADO_POR_BACKEND"). Trocar pelo tom de [Estados.html](Estados.html).
10. **"Sem internet" não é "programa parado".** No PC, a tela só avisa falta de internet nas funções que precisam dela.

## Ordem de construção

A sequência das fatias está em [GOAL do programa para PC](../../goals/GOAL_PROGRAMA_PC.md).
