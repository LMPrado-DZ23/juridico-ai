// AP10: extração pura; não gera matriz, expande portões ou atribui conclusão.
// O Markdown das células é preservado (inclusive escapes); só o espaço de
// preenchimento externo é removido. Linha é 1-based, em LF ou CRLF.
const ESQUEMAS = {
  RQ: ["ID", "Requisito", "Persona", "Prioridade", "Portão", "Teste de aceite"],
  ADV: ["ID", "Capacidade", "Meta", "Prova", "Portão", "Prioridade"],
  NF: ["ID", "Requisito", "Meta", "Como se prova", "Portão"],
};
const ID = /^(RQ|ADV|NF)-(?:0[1-9]|[1-9]\d+)[a-z]?$/;
const familia = (secao) => /^28\.2(?:\.|$)/.test(secao) ? "RQ"
  : /^28\.3(?:\.|$)/.test(secao) ? "ADV" : /^29(?:\.|$)/.test(secao) ? "NF" : null;
const semEnfase = (texto) => texto.replaceAll("**", "").replaceAll("`", "");
const fonte = (l) => ({ secao_origem: l.secao, linha: l.linha, texto: l.texto });

// Diferente de tabelas() do conferidor, mantém localização e trata a paridade
// das barras antes de um pipe. Não altera o helper/validador já existente.
function celulas(texto) {
  const partes = [];
  let inicio = 0;
  let barras = 0;
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] === "|" && barras % 2 === 0) {
      partes.push(texto.slice(inicio, i).trim());
      inicio = i + 1;
    }
    barras = texto[i] === "\\" ? barras + 1 : 0;
  }
  partes.push(texto.slice(inicio).trim());
  if (partes[0] === "") partes.shift();
  if (partes.at(-1) === "") partes.pop();
  return partes;
}

// Os pipes externos são opcionais em Markdown. Os delimitadores internos
// (não escapados) identificam a tabela também quando não há nenhuma borda.
const linhaDeTabela = texto => texto.startsWith("|") || celulas(texto).length > 1;

function localizar(texto) {
  const saida = [];
  const titulos = [];
  let cerca = null;
  texto.split(/\r?\n/).forEach((original, indice) => {
    const t = original.trim();
    const delimitador = t.match(/^(`{3,}|~{3,})(.*)$/);
    if (cerca) {
      if (delimitador && delimitador[1][0] === cerca.marca[0]
          && delimitador[1].length >= cerca.marca.length && !delimitador[2].trim()) cerca = null;
      return;
    }
    if (delimitador) {
      cerca = { marca: delimitador[1], linha: indice + 1 };
      // Uma cerca encerra a tabela anterior, mesmo que seu conteúdo seja ignorado.
      saida.push({ texto: "", linha: indice + 1, secao: "" });
      return;
    }
    const titulo = t.match(/^(#{1,6})\s+(.+?)(?:\s+#+)?$/);
    let secaoDeclarada = null;
    if (titulo) {
      while (titulos.length && titulos.at(-1).nivel >= titulo[1].length) titulos.pop();
      const numero = titulo[2].match(/^(\d+(?:\.\d+)*)\.?\s/);
      secaoDeclarada = numero?.[1] ?? null;
      titulos.push({ nivel: titulo[1].length, secao: numero?.[1] ?? "", texto: original, linha: indice + 1 });
    }
    // Subtítulo sem número herda o contexto; título irmão remove o anterior
    // da pilha, evitando que o motor vaze para outra seção.
    const atual = titulos.findLast(t => t.secao);
    const tituloMotor = titulos.findLast(t => familia(t.secao) === "RQ" && /\bM\d{2}\b/.test(t.texto));
    saida.push({ texto: original, linha: indice + 1, secao: atual?.secao ?? "",
      tituloMotor, ehTitulo: !!titulo, secaoDeclarada });
  });
  if (cerca) throw new Error(`Linha ${cerca.linha}: cerca Markdown aberta, não fechada`);
  return saida;
}

function idsDaLista(lista, tipo) {
  const ids = lista.split(/\s*(?:,|\be\b)\s*/).filter(Boolean);
  return ids.length && ids.every(id => ID.test(id) && id.startsWith(tipo + "-")) ? ids : null;
}

function metadados(linhas, ambiguidades) {
  const motores = [];
  const personas = [];
  const prioridades = [];
  const adicionar = (destino, ids, valor, l) => {
    for (const id of ids) destino.push({ id, valor, fonte: fonte(l) });
  };
  const desconhecido = (campo, l) => {
    ambiguidades.push({ id: null, campo, motivo: "mapeamento_nao_interpretado", valor_original: l.texto, ...fonte(l) });
  };
  for (const l of linhas) {
    if (!familia(l.secao) || linhaDeTabela(l.texto.trim())) continue;
    const t = semEnfase(l.texto.trim());
    if (familia(l.secao) === "RQ" && t.startsWith("Também deste motor,")) {
      const ids = idsDaLista(t.split(":").slice(1).join(":").trim().replace(/\.$/, ""), "ADV");
      const motor = l.tituloMotor?.texto.match(/\bM\d{2}\b/g) ?? [];
      if (ids && motor.length === 1) adicionar(motores, ids, motor[0], l);
      else desconhecido("motor", l);
    }
    if (familia(l.secao) === "ADV") {
      const declaracao = t.match(/^Motor de cada linha na matriz:\s*(.*?)(?:\.\s*Persona:|$)/);
      if (declaracao) {
        for (const grupo of declaracao[1].replace(/\.$/, "").split(";")) {
          const par = grupo.trim().match(/^(.+):\s*(M\d{2}|transversal)$/);
          const ids = par && idsDaLista(par[1], "ADV");
          if (ids) adicionar(motores, ids, par[2], l);
          else desconhecido("motor", l);
        }
      }
      const persona = t.match(/(?:^|\.\s*)Persona:\s*(.+?)\.?$/);
      if (persona) {
        const [padrao, excecoes] = persona[1].split(", salvo ");
        adicionar(personas, ["ADV-*"], padrao, l);
        if (excecoes) lerExcecoes(excecoes, "ADV", personas, l, adicionar, desconhecido, "persona");
      }
    }
    if (familia(l.secao) === "NF") {
      if (/Todas as linhas são/.test(t)) {
        // Lê a cláusula inteira, incluindo exceções, antes da de personas.
        // Prioridade é obrigatória: gramática desconhecida recusa a extração.
        const recusar = () => { throw new Error(`Linha ${l.linha}: mapeamento de prioridade não interpretado`); };
        const prioridade = t.match(/Todas as linhas são (MUST|SHOULD|COULD)\b(.*?)(?=,\s*valem para|$)/);
        if (!prioridade) recusar();
        const restante = prioridade[2].replace(/\.$/, "");
        const excecao = restante.match(/^, salvo (.+)$/);
        if (restante && !excecao) recusar();
        adicionar(prioridades, ["NF-*"], prioridade[1], l);
        if (excecao) lerExcecoes(excecao[1], "NF", prioridades, l, adicionar, recusar, "prioridade");
      }
      if (/valem para todas as personas/.test(t)) {
        // Consome a cláusula inteira até o mapeamento de motor: reconhecer só
        // o prefixo esconderia exceções novas e atribuiria o padrão indevidamente.
        const persona = t.match(/valem para todas as personas(.*?)\s+e entram na matriz/);
        if (persona && (!persona[1] || /^, salvo .+,$/.test(persona[1]))) {
          adicionar(personas, ["NF-*"], "todas as personas", l);
          if (persona[1]) lerExcecoes(persona[1].slice(8, -1), "NF", personas, l, adicionar, desconhecido, "persona");
        } else desconhecido("persona", l);
      }
      const motor = t.match(/entram na matriz com o motor (transversal|M\d{2})(?:, salvo (.+?))?\.$/);
      if (motor) {
        adicionar(motores, ["NF-*"], motor[1], l);
        if (motor[2]) lerExcecoes(motor[2], "NF", motores, l, adicionar, desconhecido, "motor");
      } else if (/entram na matriz com o motor/.test(t)) desconhecido("motor", l);
    }
  }
  return { motores, personas, prioridades };
}

function lerExcecoes(texto, tipo, destino, l, adicionar, desconhecido, campo) {
  // Gramática explícita do plano: lista de IDs (valor), separada por vírgula/e.
  const grupos = [...texto.matchAll(/([^()]+)\(([^()]+)\)/g)];
  const resto = texto.replace(/([^()]+)\(([^()]+)\)/g, "").trim();
  let invalido = !!resto || !grupos.length;
  const entradas = [];
  for (const [, lista, valor] of grupos) {
    const ids = idsDaLista(lista.trim().replace(/^(?:,\s*|e\s+)/, ""), tipo);
    if (!ids || (campo === "motor" && !/^(M\d{2}|transversal)$/.test(valor))
        || (campo === "prioridade" && !/^(MUST|SHOULD|COULD)$/.test(valor))) invalido = true;
    else entradas.push({ ids, valor });
  }
  if (invalido) {
    // Não aplica o padrão a exceções que não conseguiu entender.
    for (let i = destino.length - 1; i >= 0; i--) {
      if (destino[i].fonte.linha === l.linha) destino.splice(i, 1);
    }
    desconhecido(campo, l);
  } else for (const { ids, valor } of entradas) adicionar(destino, ids, valor, l);
}

function resolver(entradas, id, adicionais = []) {
  const exatas = entradas.filter(e => e.id === id);
  const base = id.replace(/[a-z]$/, "");
  const herdadas = entradas.filter(e => e.id === base);
  const aplicaveis = [...(exatas.length ? exatas : herdadas.length ? herdadas
    : entradas.filter(e => e.id === id.split("-")[0] + "-*")), ...adicionais];
  const candidatos = [...new Set(aplicaveis.map(e => e.valor))];
  return { valor: candidatos.length === 1 ? candidatos[0] : null, candidatos, fontes: aplicaveis.map(e => e.fonte) };
}

/**
 * Extrai definições de §28.2 (RQ), §28.3 (ADV) e §29 (NF), na ordem do texto.
 * Retorna { registros, ambiguidades }; ausências sem declaração são null.
 * requisito = texto da capacidade/requisito; criterio = Teste de aceite (RQ);
 * meta = Meta (ADV/NF); prova = Teste de aceite/Prova/Como se prova, integral.
 * fontes guarda a declaração original usada em cada metadado.
 * Mapeamento exato prevalece sobre família (ADV-17b sobre ADV-17); duas
 * declarações exatas discordantes ficam indefinidas, nunca resolvidas por ordem.
 * Portão não atômico é encaminhado para análise posterior, sem validá-lo.
 * Por padrão, modo "plano": exige §28, §28.2, §28.3 e §29 e registros nas
 * três famílias. Fixtures parciais precisam de { modo: "fragmento" }.
 * Ambos os modos recusam tabelas vazias e cercas abertas. A completude aqui
 * é estrutural, não uma contagem fixa nem homologação do conteúdo do plano.
 * Tabelas aceitam pipes iniciais/finais opcionais, preservando pipes escapados.
 * Exceções NF de prioridade são lidas da declaração; gramática desconhecida
 * é erro, nunca aplicação silenciosa da prioridade padrão.
 * Lança Error com linha para estrutura inválida; nunca entrega extração parcial.
 */
export function extrairRequisitos(texto, { modo = "plano" } = {}) {
  if (typeof texto !== "string") throw new TypeError("O plano deve ser texto.");
  if (!["plano", "fragmento"].includes(modo)) throw new TypeError(`Modo de extração inválido: ${modo}`);
  if (modo === "plano" && !texto.trim()) throw new Error("Plano vazio ou incompleto");
  const linhas = localizar(texto);
  if (modo === "plano") {
    const secoes = new Set(linhas.map(l => l.secaoDeclarada).filter(Boolean));
    for (const secao of ["28", "28.2", "28.3", "29"]) {
      if (!secoes.has(secao)) throw new Error(`Plano incompleto: seção obrigatória §${secao} ausente`);
    }
  }
  const ambiguidades = [];
  const meta = metadados(linhas, ambiguidades);
  const registros = [];
  const vistos = new Set();
  let tabela = null;
  const falhar = (l, motivo) => { throw new Error(`Linha ${l.linha}: ${motivo}`); };
  const fecharTabela = () => {
    if (tabela && !tabela.separador) falhar(tabela.origem, "separador de colunas ausente");
    if (tabela && !tabela.registros) falhar(tabela.origem, "tabela de requisitos vazia");
    tabela = null;
  };
  for (const l of linhas) {
    const tipo = familia(l.secao);
    const t = l.texto.trim();
    if (!tipo || l.ehTitulo || !linhaDeTabela(t)) { fecharTabela(); continue; }
    const c = celulas(t);
    if (!tabela) {
      if (!c.includes("ID")) falhar(l, "cabeçalho ID ausente ou identificador fora de tabela");
      const obrigatorias = ESQUEMAS[tipo];
      const opcionais = ["Motor", "Persona", "Prioridade"];
      if (new Set(c).size !== c.length || obrigatorias.some(nome => !c.includes(nome))
          || c.some(nome => !obrigatorias.includes(nome) && !opcionais.includes(nome))) {
        falhar(l, `colunas faltantes, repetidas ou desconhecidas para ${tipo}`);
      }
      tabela = { cabecalho: c, separador: false, origem: l, registros: 0 };
      continue;
    }
    if (!tabela.separador) {
      if (c.length !== tabela.cabecalho.length || !c.every(x => /^:?-+:?$/.test(x))) falhar(l, "separador de colunas ausente ou inválido");
      tabela.separador = true;
      continue;
    }
    if (c.length !== tabela.cabecalho.length) falhar(l, "quantidade de colunas incorreta");
    if (c.some(x => !x)) falhar(l, "coluna vazia");
    const campos = Object.fromEntries(tabela.cabecalho.map((nome, i) => [nome, c[i]]));
    const id = campos.ID;
    if (!ID.test(id) || !id.startsWith(tipo + "-")) falhar(l, `identificador malformado ou família incorreta: ${id}`);
    if (vistos.has(id)) falhar(l, `identificador duplicado: ${id}`);
    vistos.add(id);
    tabela.registros++;
    const coluna = (nome) => campos[nome] ? [{ valor: campos[nome], fonte: fonte(l) }] : [];
    const motoresTitulo = tipo === "RQ" ? l.tituloMotor?.texto.match(/\bM\d{2}\b/g) ?? [] : [];
    const motor = resolver(meta.motores, id, [
      ...motoresTitulo.map(valor => ({ valor, fonte: fonte(l.tituloMotor) })), ...coluna("Motor"),
    ]);
    const persona = resolver(meta.personas, id, coluna("Persona"));
    const prioridade = resolver(meta.prioridades, id, coluna("Prioridade"));
    if (!["MUST", "SHOULD", "COULD"].includes(prioridade.valor)) falhar(l, `prioridade ausente, conflitante ou inválida: ${id}`);
    for (const [campo, resolvido] of [["motor", motor], ["persona", persona]]) {
      if (resolvido.valor === null && (campo === "motor" || resolvido.candidatos.length > 1)) {
        ambiguidades.push({ id, campo, motivo: resolvido.candidatos.length ? "declaracoes_conflitantes" : "nao_declarado",
          candidatos: resolvido.candidatos, fontes: resolvido.fontes, secao_origem: l.secao, linha: l.linha });
      }
    }
    const portao = campos["Portão"];
    // Apenas forma lexical: nenhum catálogo nem regra de fechamento é replicado.
    if (!/^[A-Z][A-Z0-9]*(?:[-_][A-Z0-9]+)*$/.test(portao)) {
      ambiguidades.push({ id, campo: "portao", motivo: "expressao_preservada_sem_expansao", valor_original: portao,
        secao_origem: l.secao, linha: l.linha });
    }
    registros.push({
      id, tipo, requisito: campos.Requisito ?? campos.Capacidade,
      prioridade: prioridade.valor, persona: persona.valor, motor: motor.valor,
      secao_origem: l.secao, linha: l.linha, linha_original: l.texto,
      criterio: campos["Teste de aceite"] ?? null, meta: campos.Meta ?? null,
      prova: campos["Teste de aceite"] ?? campos.Prova ?? campos["Como se prova"],
      portao_original: portao, campos_originais: campos,
      fontes: { motor: motor.fontes, persona: persona.fontes, prioridade: prioridade.fontes },
    });
  }
  fecharTabela();
  if (modo === "plano") {
    for (const tipo of Object.keys(ESQUEMAS)) {
      if (!registros.some(r => r.tipo === tipo)) throw new Error(`Plano incompleto: família ${tipo} sem registros`);
    }
  }
  return { registros, ambiguidades };
}
