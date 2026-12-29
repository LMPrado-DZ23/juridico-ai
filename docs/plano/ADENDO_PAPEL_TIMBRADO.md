# Adendo ao plano: papel timbrado do escritório (RQ-139)

Decisão do dono em 28/12/2026. Vale como instrução dele para mudar o plano, o mapa e o GOAL.

**Não pare a fatia em andamento.** Termine a fatia atual e registre este adendo num PR próprio, só de documentação, antes da próxima. Não antecipe a construção: ela acontece na AP-80b, na Etapa 4.

## O que registrar

1. **Plano §28**, depois da RQ-88a, linha nova:

| ID | Requisito | Prioridade | Portão |
|---|---|---|---|
| RQ-139 | Papel timbrado do escritório: escolher modelo, cor, logotipo e dados, e usar em qualquer documento | MUST | G-APP-3 |

   Siga as colunas da tabela do plano. Personas: P1, P5 e P13. Confira antes que RQ-139 está livre; se não estiver, use o próximo número.
2. **GOAL §5, Etapa 4**, logo depois da AP-80: fatia **AP-80b S**, "Papel timbrado do escritório", pronta com "RQ-139 verde". Depende da AP-80.
3. **Mapa do produto**, em "Pedidos e peças": "Papel timbrado: modelos, cor e logotipo do escritório [Lançamento] · RQ-139".
4. **Matriz de aceite** e contagens de requisitos do plano, atualizadas no mesmo PR.
5. **Tela nova** "Papel timbrado" em `docs/plano/telas/`, com a linha no README da pasta.
6. Rode `npm run check:plano`. O PR só fecha com ele verde.

## O que a função faz

- **Modelos prontos:** faixa lateral, clássico, cabeçalho cheio, discreto e moldura. Os desenhos são nossos. Não copie arte de banco de imagens nem inclua fonte sem licença conferida.
- **Personalização:** cor, logotipo (PNG, JPG ou WebP), nome do escritório, linha de apoio, quem assina, OAB, telefone, e-mail e endereço. O resultado aparece na hora.
- **Timbre próprio:** o escritório pode importar o timbre que já usa, em DOCX.
- **Mais de um timbre:** um é o padrão do escritório, e cada pessoa pode escolher outro ao gerar o documento. Só o administrador cria, altera ou apaga timbres.
- **Documentos no lançamento:** peças do processo, carta, procuração, contrato e proposta de honorários, notificação extrajudicial, recibo e declaração. O timbre vem com a estrutura e os campos em branco. Texto jurídico pronto só entra depois de revisado por advogado, pela regra da ADV-17.
- **Saída:** Word editável e PDF. Peça para protocolo continua saindo em PDF/A, pela RQ-88a.

## Critério de aceite da RQ-139

- Os 5 modelos geram os 8 tipos de documento em Word e PDF, em A4, com texto de 1 e de 10 páginas, sem cortar nem sobrepor conteúdo. O Word gerado abre e continua editável.
- **Repetição:** o cabeçalho completo sai na primeira página; nas seguintes, sai o nome do escritório em uma linha. A faixa e a moldura saem em todas. O rodapé sai em todas, com "página X de Y". Documento de uma página não mostra numeração.
- Trocar o timbre não muda nenhuma palavra do texto. Em peça aprovada, a troca gera versão nova e derruba a aprovação.
- Peça não aprovada sai com a marca de rascunho em qualquer timbre (teste negativo).
- **Contraste:** todo texto do timbre tem contraste mínimo de 4,5 para 1 com o fundo. Se a cor escolhida não alcança isso, o programa escurece a cor do texto e avisa.
- **Logotipo:** até 3 MB e até 4000 por 4000 pixels. Recusa com mensagem clara: imagem corrompida, acima do limite, com extensão falsa (confere os primeiros bytes) e SVG.
- **DOCX importado:** até 10 MB. Recusa macro, vínculo externo e objeto embutido. Nada executa nem acessa a internet.
- **Permissão:** quem não é administrador não cria, não altera, não apaga e não define o padrão (quatro testes negativos), mas consegue escolher outro timbre ao gerar o documento (teste positivo).
- Timbre de uma empresa nunca aparece em outra (teste de isolamento).
- O timbre entra na cópia de segurança e volta na restauração.
- Funciona sem internet e sem IA. A tela passa no teste de teclado e leitor de tela.
- O programa não desenha nem inventa assinatura: deixa o espaço para assinar.
- A tela lembra que a identidade visual deve seguir as regras de publicidade da OAB. Quem responde é o advogado.

## Reaproveite

Use o editor e a geração de Word da base Mike e a saída da AP-80. Não crie outro editor nem outra biblioteca de documentos sem ADR.

## Como usar o arquivo `DZ23-Juridico-IA-previa.html`

O dono enviou esse arquivo junto. Ele mostra como o programa deve ficar depois de pronto, já na estrutura do Mike.

- **É desenho de referência, não é código do produto.** Não copie o código dele, não o publique e não o transforme em site. O programa continua sendo o Mike adaptado, em `programa/`, instalado no Windows.
- **O que aproveitar:** a organização do menu, as partes do caso, os nomes em português, as cores e o caminho de cada tarefa.
- **Se algo divergir:** vale o Plano Mestre, depois o GOAL. A prévia vem por último.
- **Etapas:** a prévia mostra também funções que chegam depois. Construa só o que a fatia atual pede.
- **Contas ChatGPT e Claude:** ficam ocultas até existir a autorização por escrito (G3), mesmo aparecendo na prévia.
- Guarde o arquivo em `docs/plano/telas/`, com uma linha no README da pasta, no mesmo PR deste adendo.
- Se ele não estiver na sua pasta, siga este texto e não pare por isso.
