# Telas do programa: desenhos de referência

Mostra, tela a tela, o desenho e o que falta. As telas a desenhar estão no plano §26. Em divergência, vale o Plano Mestre.

Cada arquivo `.html` desta pasta abre sozinho no navegador, e os menus levam de uma tela a outra. Comece por [Main.html](Main.html).

## Como usar estes desenhos

- São **referência de estrutura, textos, hierarquia e estados**. Não são código de produção: reescreva com os componentes da base em `programa/`, adaptados à cara do DZ23; não copie os estilos embutidos.
- Pessoas, empresas, processos, valores e precedentes são inventados. Nada daqui entra no produto como dado.
- Texto entre colchetes depende do dono. Não preencha.
- As fontes vêm do Google só nestes desenhos. No produto, vêm dentro do programa.
- Toda afirmação de fato mostra a etiqueta da folha dos autos, que abre a página. É a marca visual do produto e vale em todas as telas.
- A cor azul viva marca o que é IA. Botão principal é sempre azul-marinho. Estado tem sempre ícone e texto.
- Os estados que não aparecem no desenho de cada tela seguem [Estados.html](Estados.html) e a RQ-14.
- Em [Pedidos.html](Pedidos.html), o nível (forte, média, fraca ou não avaliável) só aparece ao usuário depois da RQ-72b. Até lá, a tela mostra os fatores e o que falta.
- Tela fora da vez continua fora da vez: a ordem é a dos portões do plano.

## Telas

**Da base** quer dizer: a base já tem uma tela parecida; adapte. **Nova** quer dizer: a base não tem.

### Primeiro uso

**Portão:** G-LOCAL-1; entrada e IA no G-APP-2.

| Tela | Origem | O que fazer |
|---|---|---|
| [Ativar o programa](Ativar.html) | Nova | Chave de ativação conferida na própria máquina (RQ-137) |
| [Conferir o computador](Computador.html) | Nova | Conferência de memória, disco e proteção do Windows |
| [Criar o administrador](Administrador.html) | Da base | Contas no computador, com segundo fator |
| [Guardar as chaves](Chaves.html) | Nova | Criar as duas chaves de recuperação |
| [Ligar a sua IA](LigarIA.html) | Da base | Conta autorizada, chave de API ou modelo local; cofre do Windows |
| [Entrada do dia a dia](Entrar.html) | Da base | Entrada na própria máquina, com chave de acesso |

### Casos e autos

**Portão:** interface no G-APP-1, ponta a ponta no G-APP-2.

| Tela | Origem | O que fazer |
|---|---|---|
| [Casos](Main.html) | Da base | Lista com filtros, criação e edição, ligada ao motor |
| [Novo caso e envio dos autos](NovoCaso.html) | Da base | Envio com pausa e retomada, pelo motor; aceitar Word e mostrar a leitura das páginas |
| [Inventário dos autos](Inventario.html) | Nova | Apontar documentos citados que não vieram |
| [Caso: autos, ficha e Sofia](Autos.html) | Da base | Três colunas; abrir e folhear páginas de autos grandes |
| [Busca em todos os casos](Busca.html) | Nova | Busca em todos os casos |

### Análise

**Portão:** G-APP-2.

| Tela | Origem | O que fazer |
|---|---|---|
| [Matriz de provas](Provas.html) | Nova | Criar a parte de trás e ligar às páginas |
| [Análise por todos os ângulos](Angulos.html) | Nova | Conforme o desenho e o plano §26 |
| [Sala de debate](Debate.html) | Nova | Motor do debate e ligação com a sua IA |
| [Simulação do processo](Simulacao.html) | Nova | Conforme o desenho e o plano §26 |

### Pedidos e peças

**Portão:** G-APP-2; o nível da força do pedido fica oculto até a RQ-72b; Word e PDF (RQ-88a) no G-APP-3.

| Tela | Origem | O que fazer |
|---|---|---|
| [Construtor de pedidos](Pedidos.html) | Nova | Construtor e cálculo da força do pedido |
| [Editor da peça](Minuta.html) | Da base | Guardar versões e ligar às citações |
| [Conferência das citações](Citacoes.html) | Nova | Conferência na fonte oficial |
| [Fila de aprovação](Aprovacoes.html) | Nova | Guardar decisões |
| [Aprovar a peça](Aprovar.html) | Nova | Prender a aprovação à versão |
| [Peça pronta para protocolo](Exportar.html) | Nova | Gerar Word e PDF com timbre |
| [Papel timbrado](PapelTimbrado.html) | Nova, reutiliza editor da base | Modelos, cor, logotipo, DOCX próprio e permissões; RQ-139, G-APP-3, AP-80b após AP-80 |

### Administração

**Portão:** IA e pessoas no G-APP-2; cópia e atualização no G-LOCAL-1; "Sobre" no FECHAMENTO_PILOTO; programas conectados no G-LOCAL-2; exportar tudo (RQ-88b) no FECHAMENTO_PILOTO.

| Tela | Origem | O que fazer |
|---|---|---|
| [IA e gastos](IA.html) | Da base | Escolha automática, limite e gasto |
| [Pessoas e papéis](Pessoas.html) | Da base | Convites, papéis e troca de senha entre colegas |
| [Sobre o programa](Sobre.html) | Nova | Versão, conferência do instalador, licenças e créditos (RQ-87) |
| [Programas conectados](Conectar.html) | Nova | Tudo. Chega logo depois do lançamento |
| [Cópia e restauração](Copia.html) | Nova | Cópia automática e restauração |
| [Atualização](Atualizacao.html) | Nova | Conforme o desenho e o plano §26 |
| [Auditoria](Auditoria.html) | Nova | Ligar a tela ao registro |
| [Exportar e eliminar dados](Dados.html) | Nova | Exportar tudo e eliminar caso |

### Avisos e ajuda

**Portão:** interface no G-APP-1, ponta a ponta no G-APP-2.

| Tela | Origem | O que fazer |
|---|---|---|
| [Avisos](Avisos.html) | Nova | Avisos do próprio computador |
| [Meu perfil](Perfil.html) | Da base | Salvar nome, OAB e aparência |
| [Ajuda](Ajuda.html) | Nova | Abre sem internet |
| [Quando algo não está normal](Estados.html) | Nova | Trocar textos de programador por português claro |

### Escritório, por atualização

**Portão:** G-ESC-1 e G-ESC-2; nada antes do G-APP-2.

| Tela | Origem | O que fazer |
|---|---|---|
| [Prazos e publicações](Prazos.html) | Nova | Publicações e memória de cálculo |
| [Agenda](Agenda.html) | Nova | Conforme o desenho e o plano §26 |
| [Clientes](Clientes.html) | Nova | Tela e conflito de interesses |
| [Consulta inicial](Consulta.html) | Nova | Conforme o desenho e o plano §26 |
| [Precedentes e teses](Precedentes.html) | Nova | Guardar, revisar e ligar |
| [Cálculos](Calculos.html) | Nova | Conforme o desenho e o plano §26 |
| [Modelos do escritório](Modelos.html) | Nova | Conforme o desenho e o plano §26 |
| [Financeiro](Financeiro.html) | Nova | Conforme o desenho e o plano §26 |
| [Dossiê para protocolo](Dossie.html) | Nova | Conforme o desenho e o plano §26 |
| [Modo audiência](Audiencia.html) | Nova | Conforme o desenho e o plano §26 |
| [Recursos](Recursos.html) | Nova | Conforme o desenho e o plano §26 |
| [Gestão do escritório](Gestao.html) | Nova | Conforme o desenho e o plano §26 |

### Ganhos da base e integrações

**Portão:** G-APP-3. Sem desenho próprio: parta da tela da base, com a cara do DZ23.

| Tela | Origem | O que fazer |
|---|---|---|
| Revisão em tabela | Da base | Página e estado em cada célula (RQ-131) |
| Memória do caso e da pessoa | Da base | Desligada até a pessoa ligar; tudo visível e apagável (RQ-128) |
| Auxiliares da Sofia | Da base | Teto único e botão de parar tudo (RQ-129) |
| Word, planilha e apresentação | Da base | Sem internet e sem macro (RQ-133) |
| Central de integrações | Da base | Catálogo do plano §11.15, tudo desligado no começo (RQ-138) |

## Cuidados

1. **Autos nunca ficam em pasta temporária.** Sem pasta de dados definida, o motor não inicia (AP-20 e AP-23).
2. **O visualizador vem antes do debate:** provas, citações e peça dependem de abrir a folha.
3. **As filas de ZIP, página e leitura já existem no motor, mas nada as executa** (AP-30).
4. **Sem texto de programador na tela.** Use o tom de [Estados.html](Estados.html).
5. **"Sem internet" não é "programa parado".** A tela só avisa nas funções que precisam dela.

A ordem de construção está no [`GOAL.md`](../../../GOAL.md) §5.

## Referência geral enviada pelo dono

[DZ23-Juridico-IA-previa.html](DZ23-Juridico-IA-previa.html) é desenho de referência, preservado como recebido. Aproveitar apenas organização do menu, partes do caso, nomes em português, cores e caminhos de tarefa. Não copiar seu código para `programa/`, não publicar como site nem antecipar funcionalidades. Plano Mestre prevalece, depois GOAL, por último a prévia. Contas ChatGPT/Claude permanecem ocultas no produto até autorização escrita G3. O arquivo de referência pode mostrar funções futuras; sua presença aqui não as libera.

[PapelTimbrado.html](PapelTimbrado.html) é um esquema estático da futura tela, com controles indisponíveis por ser documentação. Implementar apenas na AP-80b S, Etapa 4. Critérios completos no [adendo](../ADENDO_PAPEL_TIMBRADO.md).
