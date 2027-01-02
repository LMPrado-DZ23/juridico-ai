(() => {
  "use strict";

  // Dados fictícios da prévia oficial. As ações alteram apenas o estado em memória.
  const folhas = {
    1: ["Petição inicial", "A autora comprou um refrigerador da ré e nunca conseguiu usá-lo de forma regular."],
    12: ["Documentos da autora", "Declaração escolar de criança residente no mesmo endereço."],
    23: ["Nota fiscal", "Refrigerador, uma unidade. Valor pago: R$ 3.489,00. Data da compra: 10/11/2025."],
    29: ["Protocolo de atendimento", "A cliente comunicou o defeito dentro de trinta dias."],
    38: ["Relatório de atendimento técnico", "Em 02/12/2025, o aparelho não manteve a temperatura. Feito reparo."],
    41: ["Relatório de atendimento técnico", "O aparelho apresenta o mesmo defeito do primeiro atendimento. Recomenda-se a troca do produto. Assinatura do técnico: ilegível."],
    57: ["Fotografias", "Imagens de alimentos descartados, sem data visível. Não há nota de compra junto das imagens."],
    103: ["Fatura do cartão", "Parcela lançada após o pedido de cancelamento. Página com leitura duvidosa. Confira a imagem original."],
    124: ["Contestação", "O defeito decorre de mau uso pela consumidora, que instalou o aparelho sem técnico. A ré pede perícia."],
    391: ["Ata da audiência", "As partes não chegaram a acordo. Aberto prazo para réplica."]
  };
  const pedidos = [
    ["Devolver o valor pago pelo refrigerador", 3489, "Dois consertos sem solução", [38, 41], "CDC, art. 18, § 1º", "Nada. O prazo de 30 dias está comprovado", [29]],
    ["Devolver em dobro a parcela cobrada", 639, "Cobrança após o cancelamento", [103], "CDC, art. 42, parágrafo único", "Comprovante de que a parcela foi paga", []],
    ["Indenização por dano moral", 7000, "Dois meses sem refrigerador, com criança em casa", [12], "CDC, art. 6º, VI", "Prova do que passou do incômodo comum", []],
    ["Indenização pelos alimentos perdidos", 0, "Só fotos sem data", [57], "CDC, art. 6º, VI", "Notas de compra ou fotos originais", []]
  ];
  const mudancas = [
    ["apresentou problemas", "apresentou o mesmo defeito em duas visitas técnicas"],
    ["Isso não é verdade.", "O técnico da própria ré, porém, recomendou a troca do produto e não registrou mau uso."],
    ["Pede a procedência.", "Pede a procedência dos pedidos selecionados."]
  ];
  const falas = [
    ["Defesa da cliente", "ChatGPT", "Não precisa de perícia. O técnico da própria loja constatou o defeito e recomendou a troca.", [41]],
    ["Crítico", "Claude", "O relatório não explica a causa. A loja vai dizer que só a perícia afasta o mau uso, e isso pode tirar o caso do juizado.", [124]],
    ["Defesa da cliente", "ChatGPT", "A loja examinou o aparelho duas vezes e nunca registrou mau uso.", [38, 41]],
    ["Visão do juiz (simulada)", "Claude", "O ponto a esclarecer é quem instalou o aparelho e se há registro disso nos autos.", []],
    ["Auditor técnico", "Regras do programa", "Todas as páginas citadas existem. Falta documento sobre a instalação.", []]
  ];
  const inicial = () => ({
    escolhidos: [true, true, true, false], mudancas: [null, null, null],
    citacaoA: false, motivoB: "", aprovado: false, debate: 2, pausado: false,
    falasUsuario: [], decisoes: {}, pergunta: "", resposta: "", fontes: [],
    colunas: [], memoria: ["A cliente aceita acordo que devolva o valor inteiro", "Preferir frases curtas nas peças", "Não citar o nome da criança"],
    fase: "Réplica", auxiliaresParados: [], aviso: "", visual: [23, 38, 41, 391], textoVisual: "Você comprou uma geladeira que não funcionou. A loja tentou consertar duas vezes e não resolveu. Agora pedimos o seu dinheiro de volta."
  });
  const justificativaValida = value => typeof value === "string" &&
    (value.trim().match(/\p{L}{2,}/gu) || []).length >= 4 &&
    (value.match(/\p{L}/gu) || []).length >= 24;
  const perguntaConhecida = value => /^(a loja provou o mau uso|a loja comprovou o mau uso|ha prova de mau uso)\??$/.test(
    value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ")
  );
  function reduzir(state, action, value) {
    const s = state.caseViews || (state.caseViews = inicial());
    const [tipo, id] = String(action).split(":");
    const indice = Number(id);
    const invalidar = () => { s.aprovado = false; };
    s.aviso = "";
    switch (tipo) {
      case "caso-pedido":
        if (Number.isInteger(indice) && indice >= 0 && indice < 4) { s.escolhidos[indice] = !s.escolhidos[indice]; invalidar(); } break;
      case "caso-mudanca":
        if (/^[0-2]$/.test(id) && ["aceitar", "recusar"].includes(value)) { s.mudancas[indice] = value; invalidar(); } break;
      case "caso-aceitar":
      case "caso-recusar":
        if (/^[0-2]$/.test(id)) { s.mudancas[indice] = tipo === "caso-aceitar" ? "aceitar" : "recusar"; invalidar(); } break;
      case "caso-remover-citacao": s.citacaoA = true; invalidar(); break;
      case "caso-apagar-memoria":
        if (/^\d+$/.test(id) && indice < s.memoria.length) s.memoria.splice(indice, 1); break;
      case "caso-fase":
        s.fase = "Instrução"; break;
      case "caso-parar-auxiliar":
        if (/^[1-3]$/.test(id) && !s.auxiliaresParados.includes(indice)) s.auxiliaresParados.push(indice); break;
      case "caso-fonte-b":
        // A liberação humana não transforma a fonte em confirmada.
        if (justificativaValida(value)) { s.motivoB = value.trim(); invalidar(); }
        else s.aviso = "Explique o motivo da liberação com pelo menos quatro palavras e 24 letras. A citação continua não confirmada.";
        break;
      case "caso-aprovar":
      case "caso-confirmar-aprovacao":
        if (value === "confirmado" && pronto(s) && s.escolhidos.some(Boolean)) s.aprovado = true;
        else s.aviso = "A aprovação exige confirmação humana e resolução das pendências.";
        break;
      case "caso-pausar": s.pausado = !s.pausado; break;
      case "caso-proxima-fala": if (!s.pausado) s.debate = Math.min(falas.length, s.debate + 1); break;
      case "caso-falar":
        if (typeof value === "string" && value.trim()) { s.falasUsuario.push({apos: s.debate, texto: value.trim()}); s.pausado = true; } break;
      case "caso-decidir":
        if (id && typeof value === "string" && value.trim()) s.decisoes[id] = value.trim(); break;
      case "caso-perguntar":
        if (typeof value === "string" && value.trim()) {
          s.pergunta = value.trim();
          const conhecida = perguntaConhecida(value);
          s.resposta = conhecida
            ? "Não. A loja afirma mau uso, mas não juntou laudo. O próprio técnico da loja registrou o mesmo defeito duas vezes e recomendou a troca."
            : "Esta demonstração só responde à pergunta de exemplo sobre mau uso. Confira os autos com o advogado para outras perguntas.";
          s.fontes = conhecida ? [124, 38, 41] : [];
        } break;
      case "caso-coluna":
        if (typeof value === "string" && value.trim()) s.colunas.push(value.trim()); break;
      case "caso-visual-texto":
        if (typeof value === "string" && value.trim()) { s.textoVisual = value.trim(); invalidar(); } break;
      case "caso-visual-mover":
        if (Number.isInteger(indice) && indice > 0 && indice < s.visual.length) {
          [s.visual[indice - 1], s.visual[indice]] = [s.visual[indice], s.visual[indice - 1]]; invalidar();
        } break;
      case "caso-word":
      case "caso-pdf":
      case "caso-dossie":
        s.aviso = s.aprovado ? "Exportação simulada. Nenhum arquivo foi criado." : "Aprove a peça antes de exportar."; break;
      case "caso-pacote":
      case "caso-exportar-visual":
        s.aviso = s.aprovado ? "Exportação simulada. Nenhum arquivo foi criado." : "Aprove a peça antes de exportar. Nenhum arquivo foi criado."; break;
    }
    return s;
  }
  const pronto = s => s.mudancas.every(Boolean) && s.citacaoA && Boolean(s.motivoB);

  function views(route, state, helpers) {
    const s = state.caseViews || inicial();
    const { title, box, table, go, act, page, esc } = helpers;
    const refs = ns => ns.map(n => page(n)).join(" ");
    const item = (t, sub, end = "") => `<div class="case-item"><strong>${esc(t)}</strong><div>${esc(sub)}</div>${end}</div>`;
    const grid = (n, body) => `<div class="${n === 3 ? "case-grid-three" : "case-grid-two"}">${body}</div>`;
    const button = (a, label) => act(a, label, "btn-secondary");
    const bloqueado = label => `<button type="button" class="btn-secondary" disabled>${esc(label)}</button>`;
    const exportar = (action, label) => s.aprovado ? button(action, label) : bloqueado(label);
    const link = (r, label) => go(r, label, "btn-secondary");
    const aviso = text => `<p role="status" class="lead">${esc(text)}</p>`;
    const titulo = (t, sub = "", action = "") => title(t, sub, action);
    const linhas = (heads, rows) => table(heads, rows);
    const status = (t, n) => s.decisoes[n]
      ? `<span>${esc(s.decisoes[n])}</span>`
      : "<span>Aguardando conferência</span>";
    const campo = (id, label, action, val = "") => `<label for="${id}">${esc(label)}</label><textarea id="${id}" data-case-field="${action}" rows="2">${esc(val)}</textarea>${button(action, "Confirmar")}`;
    const documento = "Helena Duarte contra Loja Norte Eletro";
    const routes = {
      "caso/documentos": () => titulo(documento, "Consumidor, juizado especial. 412 páginas lidas.", link("caso/sofia", "Perguntar à Sofia")) + grid(2,
        box("Peças dos autos", linhas(["Peça", "Começa em", "Páginas"], [["Petição inicial", page(1), "11"], ["Documentos da autora", page(12), "107"], ["Contestação", page(124), "53"], ["Ata da audiência", page(391), "6"]])) +
        box("Ficha do caso", item("Compra do refrigerador", "R$ 3.489,00, em 10/11/2025", page(23)) + item("Primeiro conserto", "02/12/2025, sem solução", page(38)) + item("Segundo conserto", "14/01/2026, troca recomendada", page(41)) + item("Resposta da loja", "Diz que foi mau uso", page(124)))),
      "caso/memoria": () => titulo("Memória do caso", "O que a Sofia lembra. Você vê tudo e apaga quando quiser.") +
        box("Memórias guardadas", s.memoria.length ? s.memoria.map((m,i) => item(m, "Guardado por Marina Reis", button("caso-apagar-memoria:"+i, "Apagar"))).join("") : "Nenhuma memória guardada."),
      "caso/capa": () => titulo("Capa do processo") + grid(2,
        box("Processo", item("Número", "0000000-00.0000.0.00.0000, exemplo sem valor") + item("Juízo", "Juizado Especial Cível de Cidade de Exemplo") +
          item("Fase", s.fase, s.fase === "Réplica" ? button("caso-fase", "Mudar para instrução") : "") +
          item("Valor da causa", "R$ 8.489,00") + item("Segredo de justiça", "Não · Respondido na abertura")) +
        box("Partes", item("Helena Duarte", "Autora, com Marina Reis") + item("Loja Norte Eletro", "Ré, com advogado próprio"))) +
        box("Instâncias e apensos", linhas(["O quê","Número","Situação"], [["1º grau","Principal","Em andamento"],["Turma recursal","Ainda não existe","Sem recurso"],["Apenso","Produção de prova, exemplo","Ligado ao principal"]])) +
        box("Andamentos", item("10/03/2027", "Intimação para réplica") + item("01/03/2027", "Contestação juntada") + item("12/02/2027", "Audiência sem acordo")),
      "caso/midia": () => titulo("Áudio, vídeo e conversas", "Cada trecho mostra quem falou e em que minuto.") + grid(2,
        box("Ligação para a central, 4 min 12 s", item("Helena · 00:18", "O refrigerador parou de gelar de novo.") +
          item("Atendente · 00:41", "Vou registrar o segundo chamado.") + item("Trecho difícil · 02:05", "Não deu para entender. Ouça antes de usar.")) +
        box("Arquivos", item("ligacao-central.mp3", "Original guardado · Transcrito") + item("visita-tecnico.mp4", "2 min 30 s · Transcrito") +
          item("conversa-loja.zip", "86 mensagens · Conferir origem", link("caso/custodia", "Ver a cadeia de custódia")))),
      "caso/custodia": () => titulo("Cadeia de custódia", "Origem, recebimento e conferência de cada prova.") +
        linhas(["Quando","Prova","O que aconteceu","Quem","Arquivo intacto?"], [
          ["02/02, 09:10","Ligação para a central","Recebida da cliente","Marina Reis","Sim"],
          ["02/02, 09:12","Ligação para a central","Cópia guardada, original travado","Programa","Sim"],
          ["03/02, 14:00","Fotos dos alimentos","Recebidas sem a data original","Marina Reis","Sem origem completa"],
          ["03/02, 14:20","Conversa com a loja","Exportada do aplicativo","Helena Duarte","Sim"]]),
      "caso/auxiliares": () => titulo("Auxiliares da Sofia", "Vários trabalhos ao mesmo tempo. Você pode parar qualquer um.") +
        box("Trabalhos", [["Linha do tempo","Lendo os autos",100],["Busca de precedentes","Conferindo na fonte",70],
          ["Comparação das peças","Página 124 de 177",60],["Conferência das datas","Na fila",0]].map(([nome,desc,percent],i) =>
          item(nome, s.auxiliaresParados.includes(i) ? "Parado por você" : desc,
            s.auxiliaresParados.includes(i) ? "Parado" : `<progress max="100" value="${percent}" aria-label="${esc(nome)}"></progress> ${percent}% ` +
              (percent === 100 ? "Pronto" : button("caso-parar-auxiliar:"+i, "Parar")))).join("")) + aviso("Gasto somado simulado: R$ 1,12 de R$ 5,00."),
      "caso/sofia": () => titulo("Sofia", documento) + box("A loja provou o mau uso?",
        `<p>Não. A loja afirma mau uso ${page(124)}, mas não juntou laudo. O próprio técnico da loja registrou o mesmo defeito duas vezes e recomendou a troca ${refs([38, 41])}.</p><p>O ponto fraco: o segundo relatório não explica a causa, e a loja pode pedir perícia.</p>` +
        link("caso/debate", "Levar ao debate") + link("caso/pedidos", "Montar os pedidos")) +
        (s.pergunta ? box("Você", esc(s.pergunta)) + box("Sofia · resposta de exemplo", esc(s.resposta) + refs(s.fontes)) : "") +
        box("Pergunte sobre este caso", campo("case-sofia", "Sua pergunta", "caso-perguntar")),
      "caso/inventario": () => titulo("Inventário", "O que chegou, o que falta e o que está repetido.") + grid(3, box("6 de 6", "arquivos lidos") + box("412 de 412", "páginas lidas") + box("3", "páginas para conferir")) +
        linhas(["Situação", "O que encontramos", "Origem"], [["Conferir", "Fatura com leitura duvidosa", page(103)], ["Conferir", "Assinatura ilegível no segundo relatório", page(41)], ["Falta", "A contestação cita um laudo que não foi juntado", page(124)], ["Repetido", "A nota fiscal aparece duas vezes", page(23)]]),
      "caso/provas": () => titulo("Matriz de provas") + linhas(["O que se afirma", "Quem afirma", "Páginas", "Situação", "Por quê"], [
        ["O refrigerador nunca funcionou bem", "Autora", refs([38, 41]), "Com documento", "Dois relatórios técnicos"],
        ["A loja foi avisada em 30 dias", "Autora", page(29), "Com documento", "Protocolo da central"],
        ["Houve perda de alimentos", "Autora", page(57), "Só alegado", "Fotos sem data nem nota"],
        ["O defeito veio de mau uso", "Loja", refs([124, 41]), "Contraditório", "O técnico da loja diz o contrário"],
        ["A parcela foi cobrada após cancelar", "Autora", page(103), "Conferir", "Página difícil de ler"]]),
      "caso/angulos": () => titulo("Ângulos do caso", "", link("caso/debate", "Levar ao debate")) + aviso("As visões são simuladas para preparar você. O programa não prevê o que o juiz vai decidir.") +
        linhas(["Ponto", "Advogado da cliente", "Advogado da loja", "Visão do juiz (simulada)", "Auditor técnico"], [
          ["Defeito", "Dois relatórios iguais " + refs([38, 41]), "Insiste em mau uso " + page(124), "Quer saber se cabe perícia", "A loja não juntou laudo"],
          ["Prazo de 30 dias", "Passou sem solução " + page(29), "Dirá que o conserto foi recusado", "Confere o primeiro aviso", "As datas batem"],
          ["Dano moral", "Criança em casa " + page(12), "Mero aborrecimento", "Procura o que passou do comum", "Falta comprovar"]]) +
        box("O que a cliente quer", "Receber o dinheiro de volta e encerrar o caso logo. Aceita acordo que devolva o valor inteiro."),
      "caso/quadro": () => titulo("Quadro estratégico", "Treze blocos. Cada linha diz se é fato, inferência ou opinião simulada, e de onde veio.") + grid(3, [
        ["Teses e argumentos", item("Devolução do valor", "Direito · Principal") + item("Dano moral", "Direito · Subsidiária")],
        ["Contradições", item("Loja contra o próprio técnico", "Fato", refs([41, 124]))],
        ["Fragilidades dos documentos", item("Fatura difícil de ler", "Fato", page(103)) + item("Fotos sem data", "Fato", page(57))],
        ["Questões processuais", item("Cabe no juizado se não houver perícia complexa", "Inferência")],
        ["Nulidades a investigar", item("Intimação em nome de outro advogado", "Fato", page(391)) + link("caso/nulidades", "Abrir radar")],
        ["Objeções", item("A loja deve pedir perícia", "Opinião simulada")],
        ["Requisitos não atendidos", item("Prova do prejuízo com alimentos", "Fato", page(57))],
        ["Provas a favor", item("Dois relatórios do técnico", "Fato", refs([38, 41]))],
        ["Provas contra", item("Não há registro da instalação", "Atenção")],
        ["Perguntas para a audiência", item("O que o técnico encontrou na segunda visita?", "Rascunho") + link("caso/tribunal", "Testar")],
        ["Alternativas de argumentação", item("Só a devolução", "Mais simples") + item("Devolução e dano moral", "Mais prova")],
        ["Lacunas da pesquisa", item("Decisões da turma recursal local", "Procuramos e não encontramos")],
        ["Decisões do advogado", item("Pedir perícia simples?", "Muda o rito possível") + campo("case-decisao", "Decisão", "caso-decidir:pericia", s.decisoes.pericia || "")]
      ].map(([t,b]) => box(t,b)).join("")),
      "caso/contestado": () => titulo("O que foi e o que não foi contestado", "Comparação entre a petição inicial e a contestação.") + linhas(["Afirmação da autora", "Resposta da loja", "Resultado"], [
        ["Comprou o refrigerador " + page(23), "Não respondeu", "Não contestado"], ["Dois consertos sem solução " + page(38), "Admite as visitas " + page(124), "Admitido em parte"],
        ["Defeito de fábrica", "Diz que foi mau uso " + page(124), "Contestado"], ["Perda de alimentos " + page(57), "Diz que não há prova", "Contestado"]]) + aviso("Falta de resposta nem sempre faz o fato valer como verdadeiro. O advogado confere as exceções."),
      "caso/nulidades": () => titulo("Radar de nulidades", "Pontos a investigar. O programa nunca afirma que algo é nulo.") + linhas(["Ponto", "Por que olhar", "Página", "Decisão"], [
        ["Intimação em nome de outro advogado", "Havia pedido de intimação exclusiva", page(391), status("", "nu1")],
        ["Prova pedida e não examinada", "A perícia simples não foi comentada", page(391), status("", "nu2")],
        ["Documento novo sem prazo para resposta", "Verificar se houve intimação", page(103), status("", "nu3")]]) + box("Registrar decisão", ["nu1", "nu2", "nu3"].map((n,i) => campo("case-nu"+i, ["Intimação exclusiva","Prova não examinada","Documento novo"][i], "caso-decidir:"+n, s.decisoes[n] || "")).join("")),
      "caso/prescricao": () => titulo("Prescrição e decadência", "A conta usa regra fixa. O advogado confirma.") + linhas(["Pedido", "Começa em", "Prazo", "O que interfere", "Situação"], [
        ["Reclamar do defeito", "Entrega ou descoberta do defeito", "Regra do CDC, art. 26", "Reclamação à loja " + page(29), status("", "p1")],
        ["Indenização pelo dano", "Conhecimento do dano e de quem causou", "5 anos, CDC, art. 27", "Nada registrado", status("", "p2")]]) + aviso("Se faltar a data de início, o programa não calcula e avisa.") + box("Confirmar a análise", campo("case-p1", "Fundamento e data conferidos", "caso-decidir:p1") + campo("case-p2", "Fundamento e data conferidos", "caso-decidir:p2")),
      "caso/documental": () => titulo("Análise e impugnação de laudo", "Este caso não tem laudo. Veja o exemplo com laudo no caso de saúde.") +
        box("O que o programa procura", ["Quesito sem resposta", "Data, unidade ou amostra que não bate", "Método não informado", "Conclusão que vai além do exame"].map(t => item(t, "")).join("") + link("sessao/tv17", "Abrir a análise de laudo")),
      "caso/tabela": () => titulo("Revisão em tabela", "Quatro documentos, quatro perguntas.") + linhas(["Documento", "Data", "O que prova", "Assinado?", "Risco"], [
        ["Nota fiscal", "10/11/2025 " + page(23), "Compra e valor pago", "Sim", "Baixo"],
        ["Primeiro relatório", "02/12/2025 " + page(38), "Primeiro conserto sem solução", "Sim", "Baixo"],
        ["Segundo relatório", "14/01/2026 " + page(41), "Mesmo defeito, troca recomendada", "Ilegível", "A loja pode contestar a assinatura"],
        ["Fatura do cartão", "Leitura duvidosa " + page(103), "Cobrança após cancelar", "Não se aplica", "Falta provar o pagamento"]
      ]) + box("Nova pergunta", campo("case-coluna", "Pergunta para os quatro documentos", "caso-coluna") + s.colunas.map(c => item(c, "Aguardando conferência humana")).join("")),
      "caso/debate": () => titulo("O caso precisa de perícia?", "IAs de empresas diferentes defendem e atacam a tese.") + grid(2,
        box("Debate simulado", falas.slice(0, s.debate).map(([nome, origem, texto, ns], i) => item(nome + " · " + origem, texto, refs(ns)) + s.falasUsuario.filter(f => f.apos === i + 1).map(f => item("Você", f.texto)).join("")).join("") +
          campo("case-debate", "Entrar no debate", "caso-falar") + button("caso-proxima-fala", "Próxima fala")) +
        box("Controle", item("Gasto ilustrativo", "Limite de R$ 5,00", "R$ " + (0.38 * s.debate).toFixed(2).replace(".", ",")) + item("Falas", s.debate + " de 5") + button("caso-pausar", s.pausado ? "Retomar" : "Pausar") + link("caso/tribunal", "Ver a sessão simulada"))),
      "caso/simulacao": () => titulo("Simulação do processo", "Autor e réu usam IAs de empresas diferentes. O avaliador só aponta o que falta.") + aviso("Não é previsão de resultado.") +
        linhas(["Etapa", "O que cada lado faria", "O que falta para a cliente"], [["Pedido inicial", "A autora pede a devolução. A loja ataca o defeito.", "Nada"], ["Defesa", "A loja alega mau uso " + page(124), "Prova da instalação"], ["Instrução", "A autora ouve o técnico. A loja pede perícia.", "Lista de perguntas"], ["Fechamento", "Cada lado resume as provas", "Comprovante da fatura"]]) + link("sessao/tv01", "Abrir a sessão completa"),
      "caso/tribunal": () => titulo("Tribunal Virtual", "Audiência no juizado especial.") + aviso("Simulação para treino. Não é decisão nem previsão de resultado.") + grid(2,
        box("Sessão", item("Advogado da loja (simulado)", "A senhora instalou o aparelho sozinha ou chamou um técnico?", page(124)) + item("Visão do juiz (simulada)", "Há registro de quem fez a instalação?") + link("sessao/tv01", "Abrir a sessão completa")) +
        box("Para preparar", item("Comprovante da instalação", "Falta") + item("Testemunha da entrega", "A confirmar") + item("Fotos originais", "Pedir à cliente"))),
      "caso/pedidos": () => titulo("Pedidos possíveis neste caso") + grid(2,
        `<div>${pedidos.map(([nome, valor, fato, ns, fundamento, falta, mais], i) => box(nome,
          item("Fato", fato, refs(ns)) + item("Fundamento", fundamento) + item("O que falta", falta, refs(mais)) +
          button("caso-pedido:" + i, s.escolhidos[i] ? "Escolhido · retirar" : "Escolher"))).join("")}</div>` +
        box("Resumo", item("Pedidos escolhidos", String(s.escolhidos.filter(Boolean).length)) + item("Soma dos pedidos com valor", pedidos.reduce((v,p,i) => v + (s.escolhidos[i] ? p[1] : 0), 0).toLocaleString("pt-BR", {style:"currency",currency:"BRL"})) +
          aviso("A força considera prova, requisito, fundamento e ataque sem resposta. Não é chance de ganhar.") + (s.escolhidos.some(Boolean) ? link("caso/peca", "Escrever a peça") : "Escolha ao menos um pedido."))),
      "caso/peca": () => titulo("Réplica", "Versão 3. As mudanças da IA aparecem marcadas, e você decide uma a uma.", s.aprovado ? link("pronta", "Ver a peça pronta") : "") +
        aviso(s.aprovado ? "Peça aprovada." : pronto(s) && s.escolhidos.some(Boolean) ? "Tudo conferido. A peça já pode ser aprovada." : "Ainda não pode ser aprovada: resolva as mudanças da IA, as citações e os pedidos.") +
        grid(2, box("RÉPLICA", `<p>A autora comprou o refrigerador em 10 de novembro de 2025 ${page(23)}. O aparelho ${mudanca(0, s)} ${refs([38, 41])}.</p><p>A ré alega mau uso ${page(124)}. ${mudanca(1, s)}</p>${s.escolhidos[0] ? `<p>Passados os 30 dias sem solução, cabe à consumidora escolher a devolução do valor pago, nos termos do art. 18, § 1º, do Código de Defesa do Consumidor.${s.citacaoA ? "" : " No mesmo sentido, o Precedente de exemplo A."} Veja-se ainda o Precedente de exemplo B. <small>Simulado · Fonte não confirmada</small></p>` : `<p>Precedente de exemplo B. <small>Simulado · Fonte não confirmada</small></p>`}
          <p>${mudanca(2, s)}</p>${s.escolhidos.some(Boolean) ? `<ol aria-label="Pedidos selecionados">${pedidos.filter((_,i)=>s.escolhidos[i]).map(p=>`<li>${esc(p[0])}</li>`).join("")}</ol>` : "<p>Nenhum pedido selecionado.</p>"}`) +
          `<div>${box("Mudanças da IA", mudancas.map((_,i) => item("Mudança " + (i+1), s.mudancas[i] === "aceitar" ? "Aceita" : s.mudancas[i] === "recusar" ? "Recusada" : "Esperando você",
            s.mudancas[i] ? "" : button("caso-aceitar:" + i, "Aceitar") + button("caso-recusar:" + i, "Recusar"))).join(""))}
          ${box("Citações", item("CDC, art. 18, § 1º", "Texto igual ao da fonte · Confirmada") +
            item("Precedente de exemplo A", s.citacaoA ? "Saiu da peça" : "O número não existe no tribunal", s.citacaoA ? "" : button("caso-remover-citacao", "Remover")) +
            item("Precedente de exemplo B", s.motivoB ? "Liberada com motivo registrado. Fonte não confirmada. Motivo: " + s.motivoB : "A fonte não confirmou o trecho · Simulação") +
            (s.motivoB ? "" : `<label for="case-cit">Motivo da liberação pelo advogado</label><textarea id="case-cit" data-case-field="caso-fonte-b" rows="2"></textarea>` +
              button("caso-fonte-b", "Liberar como não confirmada")))}
          ${s.aprovado ? "" : pronto(s) && s.escolhidos.some(Boolean) ? `<div data-case-value="confirmado">${button("caso-confirmar-aprovacao", "Confirmar aprovação humana")}</div>` : bloqueado("Aprovar a peça")}</div>`),
      "caso/visual": () => titulo("Documento visual", "Resumo para a cliente e para o juiz, com a página de cada fato.") +
        box("Linha do tempo", `<ol>${s.visual.map((n,i) => `<li><strong>${esc(({23:"10/11/2025 · Compra do refrigerador",38:"02/12/2025 · Primeiro conserto, sem solução",41:"14/01/2026 · Segundo conserto, troca recomendada",391:"12/02/2027 · Audiência sem acordo"})[n])}</strong> ${page(n)} ${i ? button("caso-visual-mover:" + i, "Mover para cima") : ""}</li>`).join("")}</ol>`) +
        box("Em linguagem simples", campo("case-visual", "Resumo editável", "caso-visual-texto", s.textoVisual)) +
        link("timbrado", "Usar o timbre do escritório") + exportar("caso-exportar-visual", "Gerar PDF acessível") + aviso("Exportação simulada após aprovação humana da peça."),
      "caso/evidencia": () => titulo("Pacote de evidência", "Mostra de onde veio cada frase da peça.") +
        linhas(["Frase da peça", "Página", "Conferida por"], [["O mesmo defeito apareceu em duas visitas", page(41), "Marina Reis"], ["A loja alega mau uso", page(124), "Marina Reis"], ["A compra foi em 10/11/2025", page(23), "Marina Reis"]]) +
        box("Versões da réplica", item("Versão 2 para versão 3", "Entrou o segundo relatório. Nenhum pedido mudou.", "Aprovação caiu")) + exportar("caso-pacote", "Gerar o pacote") + aviso("O pacote é simulado e exige aprovação da peça."),
      "aprovacoes": () => titulo("Aprovações", "Nada sai do programa sem um advogado aprovar.") + linhas(["Peça", "Preparada por", "Prazo", "Citações"], [
        [link("caso/peca", "Réplica de " + documento), "Marina Reis", "2 dias", s.aprovado ? "Aprovada" : pronto(s) ? "Prontas" : "Presas"],
        ["Recurso inominado de Pedro Alves", "Rafael Lima", "2 dias", "Confirmadas"]]),
      "pronta": () => s.aprovado ? titulo("Peça aprovada", "Aprovada por Marina Reis, com segundo fator simulado.") +
        aviso("Citações conferidas e versão travada. Se alguém mudar o texto, a aprovação cai.") + grid(3,
          box("Word", "Com o timbre do escritório. " + link("timbrado", "Escolher timbre") + exportar("caso-word", "Gerar Word")) +
          box("PDF para protocolo", "PDF/A, dividido no tamanho do tribunal. " + exportar("caso-pdf", "Gerar PDF")) +
          box("Dossiê", "Peça, documentos e índice em ordem. " + exportar("caso-dossie", "Montar dossiê"))) + aviso("Exportações simuladas. O protocolo no tribunal é feito pelo advogado.") :
        titulo("Peça ainda não aprovada") + aviso("Primeiro resolva as citações e aprove a peça.") + link("caso/peca", "Abrir a peça")
    };
    function mudanca(i, st) {
      const [antes, depois] = mudancas[i];
      if (st.mudancas[i] === "aceitar") return esc(depois);
      if (st.mudancas[i] === "recusar") return esc(antes);
      return `<del>${esc(antes)}</del> <ins>${esc(depois)}</ins>`;
    }
    if (!Object.prototype.hasOwnProperty.call(routes, route)) return null;
    return routes[route]() + (s.aviso ? aviso(s.aviso) : "");
  }
  views.reduce = reduzir;
  views.initial = inicial;
  views.folhas = folhas;
  if (typeof window !== "undefined") window.DZCaseViews = views;
  if (typeof module !== "undefined" && module.exports) module.exports = views;
})();
