import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extrairRequisitos } from "./extrair-requisitos.mjs";

// Fixtures isoladas optam explicitamente por extração parcial.
const extrairFragmento = texto => extrairRequisitos(texto, { modo: "fragmento" });

const cabRQ = "| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |\n|---|---|---|---|---|---|";
const cabADV = "| ID | Capacidade | Meta | Prova | Portão | Prioridade |\n|---|---|---|---|---|---|";
const cabNF = "| ID | Requisito | Meta | Como se prova | Portão |\n|---|---|---|---|---|";
const linhaRQ = '| RQ-88b | Texto "integral", com \\| e **ênfase** | P1, P13 | SHOULD | G-APP-3 | Prova "A,B"; x \\| y |';
const minimo = `## 28. Requisitos\n### 28.2 Requisitos por motor\n#### 28.2.11 M11 Documentos\n${cabRQ}\n${linhaRQ}\n`;
const plano = readFileSync(new URL("../../docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md", import.meta.url), "utf8");

test("API pura preserva conteúdo, sufixo, origem e linha em LF/CRLF", () => {
  const resultado = extrairFragmento(minimo);
  assert.deepEqual(extrairFragmento(minimo.replaceAll("\n", "\r\n")), resultado);
  assert.deepEqual(extrairFragmento(minimo), resultado);
  const r = resultado.registros[0];
  assert.equal(r.id, "RQ-88b");
  assert.equal(r.tipo, "RQ");
  assert.equal(r.requisito, 'Texto "integral", com \\| e **ênfase**');
  assert.equal(r.criterio, 'Prova "A,B"; x \\| y');
  assert.equal(r.prova, r.criterio);
  assert.equal(r.meta, null);
  assert.equal(r.persona, "P1, P13");
  assert.equal(r.prioridade, "SHOULD");
  assert.equal(r.motor, "M11");
  assert.equal(r.secao_origem, "28.2.11");
  assert.equal(r.linha, 6);
  assert.equal(r.linha_original, linhaRQ);
  assert.equal(r.portao_original, "G-APP-3");
  assert.deepEqual(resultado.ambiguidades, []);
  for (const campo of ["estado", "percentual", "portoes", "nivel_ci"]) assert.ok(!(campo in r));
});

test("extrai metadados declarados, famílias e exceções específicas sem inferir pela prova", () => {
  const texto = `### 28.3 Paridade
**Motor de cada linha na matriz:** ADV-17: M11; ADV-17b: M04; ADV-21: \`transversal\`. Persona: P1 e P2, salvo ADV-17b (P7) e ADV-21 (P5 e P13).
${cabADV}
| ADV-17a | Capacidade | Meta, completa | RQ-01, prova integral | G-APP-2 | MUST |
| ADV-17b | Outra | Meta B | Prova B | G-APP-2 | COULD |
| ADV-21 | Ajuda | Meta C | Prova C | PILOTO | SHOULD |
## 29. Não funcionais
Todas as linhas são **MUST**, valem para todas as personas e entram na matriz com o motor \`transversal\`, salvo NF-01 e NF-02 (M05).
${cabNF}
| NF-01 | Capacidade | 20.000, "páginas" | RQ-17; prova inteira | G-APP-2 |
| NF-99 | Novo | Meta nova | Prova nova | G-APP-2 |`;
  const { registros } = extrairFragmento(texto);
  assert.deepEqual(registros.map(r => r.motor), ["M11", "M04", "transversal", "M05", "transversal"]);
  assert.deepEqual(registros.map(r => r.persona), ["P1 e P2", "P7", "P5 e P13", "todas as personas", "todas as personas"]);
  assert.deepEqual(registros.map(r => r.prioridade), ["MUST", "COULD", "SHOULD", "MUST", "MUST"]);
  assert.equal(registros[0].meta, "Meta, completa");
  assert.equal(registros[0].prova, "RQ-01, prova integral");
  assert.equal(registros[0].criterio, null);
  assert.equal(registros[3].meta, '20.000, "páginas"');
  assert.equal(registros[3].prova, "RQ-17; prova inteira");
});

test("motor ausente ou conflitante fica indefinido, com fontes para decisão posterior", () => {
  const semMotor = extrairFragmento(minimo.replace("M11 Documentos", "Interface"));
  assert.equal(semMotor.registros[0].motor, null);
  assert.ok(semMotor.ambiguidades.some(a => a.id === "RQ-88b" && a.campo === "motor" && a.motivo === "nao_declarado"));
  const texto = `#### 28.2.13 M13 Prazos
Também deste motor, com texto em §28.3: ADV-15b.
### 28.3 Paridade
**Motor de cada linha na matriz:** ADV-15b: M16.
${cabADV}
| ADV-15b | Monitoramento | Meta | Prova | POS_PILOTO | COULD |`;
  const r = extrairFragmento(texto);
  assert.equal(r.registros[0].motor, null);
  assert.equal(r.registros[0].persona, null);
  assert.deepEqual(r.ambiguidades.find(a => a.campo === "motor").candidatos, ["M13", "M16"]);
  assert.deepEqual(r.registros[0].fontes.motor.map(f => f.linha), [2, 4]);
});

for (const portao of ["Todos (uma linha para cada portão de §32.1)", "G-APP-2 e G-NUVEM", "G-AREA penal", "Cada portão com dado novo: PILOTO", "G-APP-2 (parte)"]) {
  test(`preserva portão sem expandir: ${portao}`, () => {
    const r = extrairFragmento(minimo.replace("| G-APP-3 |", `| ${portao} |`));
    assert.equal(r.registros.length, 1);
    assert.equal(r.registros[0].portao_original, portao);
    assert.ok(r.ambiguidades.some(a => a.campo === "portao" && a.valor_original === portao));
  });
}

test("não valida catálogo de portões nesta etapa", () => {
  assert.equal(extrairFragmento(minimo.replace("G-APP-3", "G-NOVO-999")).registros[0].portao_original, "G-NOVO-999");
});

test("não perde coluna por barras invertidas pares, preserva escape literal", () => {
  const texto = minimo.replace('**ênfase**', 'pasta\\\\');
  assert.ok(extrairFragmento(texto).registros[0].requisito.endsWith('pasta\\\\'));
});

for (const id of ["RQ-88B", "RQ-88bb", "RQ-", "RQ88", "RQ-88b-extra", "RQ-8", "RQ-000", "ADV-88b", "RQ-88b, RQ-89"]) {
  test(`recusa identificador malformado ou de família errada: ${id}`, () => {
    assert.throws(() => extrairFragmento(minimo.replace("RQ-88b", id)), /identificador/i);
  });
}

test("recusa duplicatas, cabeçalho ausente/duplicado, célula vazia e quantidade errada", () => {
  assert.throws(() => extrairFragmento(minimo + linhaRQ), /duplicado.*RQ-88b/);
  assert.throws(() => extrairFragmento(minimo.replace("Persona |", "Outra |")), /colunas/i);
  assert.throws(() => extrairFragmento(minimo.replace("Persona |", "ID |")), /colunas/i);
  assert.throws(() => extrairFragmento(minimo.replace(cabRQ + "\n", "")), /cabeçalho/i);
  assert.throws(() => extrairFragmento(minimo.replace("| P1, P13 |", "| |")), /vazia/i);
  assert.throws(() => extrairFragmento(minimo.replace("| P1, P13 |", "|")), /colunas/i);
  assert.throws(() => extrairFragmento(minimo.replace("SHOULD", "MAYBE")), /prioridade/i);
  assert.throws(() => extrairFragmento(minimo.replace("| P1, P13 |", "| P1 | extra |")), /colunas/i);
});

test("NF exige prioridade declarada, não supõe MUST em Markdown sem regra", () => {
  assert.throws(() => extrairFragmento(`## 29. Não funcionais\n${cabNF}\n| NF-01 | R | M | P | G-APP-2 |`), /prioridade/i);
});

test("aceita colunas reordenadas e separador Markdown mínimo, mas recusa cabeçalho truncado", () => {
  const texto = `#### 28.2.1 M01 Jurídico
| Requisito | ID | Prioridade | Persona | Teste de aceite | Portão |
|-|:-|:-:|-:|-|-|
| Texto | RQ-01 | MUST | P1 | Prova | G-APP-2 |`;
  assert.equal(extrairFragmento(texto).registros[0].id, "RQ-01");
  assert.throws(() => extrairFragmento(`#### 28.2.1 M01 Jurídico\n${cabRQ.split("\n")[0]}`), /separador/i);
});

test("mapeamento não interpretável é explícito e não aplica padrão indevido a exceções", () => {
  const texto = `## 29. Não funcionais
Todas as linhas são **MUST**, valem para todas as personas e entram na matriz com o motor \`transversal\`, salvo NF-01 a NF-02 (M05).
${cabNF}
| NF-01 | R | M | P | G-APP-2 |`;
  const r = extrairFragmento(texto);
  assert.equal(r.registros[0].motor, null);
  assert.ok(r.ambiguidades.some(a => a.campo === "motor" && a.motivo === "mapeamento_nao_interpretado"));
});

test("não tem metadados fixos por ID nem compartilha resultados mutáveis entre chamadas", () => {
  const alterado = plano.replace("NF-15 (M15)", "NF-15 (M12)");
  const r = extrairRequisitos(alterado);
  assert.equal(r.registros.find(r => r.id === "NF-15").motor, "M12");
  r.registros[0].id = "alterado pelo consumidor";
  assert.equal(extrairRequisitos(alterado).registros[0].id, "RQ-101a");
  assert.throws(() => extrairFragmento(null), TypeError);
});

test("ignora exemplos cercados e referências fora das seções de definição", () => {
  const exemplo = `\n\`\`\`md\n${minimo}\`\`\`\n\n~~~md\n${minimo}~~~\n`;
  assert.equal(extrairFragmento(minimo + exemplo + `\n## 38. Rastro\n${cabRQ}\n${linhaRQ}`).registros.length, 1);
  assert.deepEqual(extrairFragmento("Só uma referência RQ-88b."), { registros: [], ambiguidades: [] });
});

test("aceita requisito novo sem contagem fixa, inclusive sufixo além de c", () => {
  const r = extrairFragmento(minimo + linhaRQ.replace("RQ-88b", "RQ-139d"));
  assert.deepEqual(r.registros.map(r => r.id), ["RQ-88b", "RQ-139d"]);
});

test("plano real: cobertura integral, 157 RQ/125 MUST, 31 ADV, 20 NF e fidelidade de cada célula", () => {
  const r = extrairRequisitos(plano);
  assert.equal(r.registros.filter(r => r.tipo === "RQ").length, 157);
  assert.equal(r.registros.filter(r => r.tipo === "RQ" && r.prioridade === "MUST").length, 125);
  assert.equal(r.registros.filter(r => r.tipo === "ADV").length, 31);
  assert.equal(r.registros.filter(r => r.tipo === "NF").length, 20);
  assert.equal(new Set(r.registros.map(r => r.id)).size, 208);
  const linhas = plano.split(/\r?\n/);
  const definicoes = linhas.filter(l => /^\| (RQ|ADV|NF)-\d+[a-z]? \|/.test(l));
  assert.deepEqual(r.registros.map(r => r.linha_original), definicoes);
  for (const registro of r.registros) {
    assert.equal(linhas[registro.linha - 1], registro.linha_original);
    // Oráculo independente: o plano vigente não contém pipes escapados nessas tabelas.
    const c = registro.linha_original.split("|").slice(1, -1).map(x => x.trim());
    assert.equal(registro.id, c[0]);
    assert.equal(registro.requisito, c[1]);
    assert.equal(registro.portao_original, c[4]);
    if (registro.tipo === "RQ") {
      assert.equal(registro.persona, c[2]);
      assert.equal(registro.prioridade, c[3]);
      assert.equal(registro.criterio, c[5]);
      assert.equal(registro.prova, c[5]);
    } else {
      assert.equal(registro.meta, c[2]);
      assert.equal(registro.prova, c[3]);
      assert.equal(registro.prioridade, registro.tipo === "ADV" ? c[5] : "MUST");
    }
  }
  const porId = Object.fromEntries(r.registros.map(r => [r.id, r]));
  assert.equal(porId["RQ-88a"].motor, "M11");
  assert.equal(porId["RQ-88b"].motor, "M11");
  assert.equal(porId["ADV-17b"].motor, "M04");
  assert.equal(porId["ADV-15b"].motor, null);
  assert.equal(porId["ADV-08b"].persona, "P7");
  assert.equal(porId["NF-15"].motor, "M15");
  assert.equal(porId["RQ-135"].motor, null);
  assert.ok(r.ambiguidades.some(a => a.id === "NF-13" && a.campo === "portao"));
  assert.deepEqual(extrairRequisitos(plano.replaceAll("\r\n", "\n")), r);
});

const completoMinimo = `${minimo}
### 28.3 Paridade
${cabADV}
| ADV-01 | Capacidade | Meta | Prova | PILOTO | MUST |
## 29. Não funcionais
Todas as linhas são **MUST**, valem para todas as personas e entram na matriz com o motor \`transversal\`.
${cabNF}
| NF-01 | Requisito | Meta | Prova | G-APP-2 |`;

test("Gibbs ALTO: modo padrão recusa plano truncado antes de §29", () => {
  const corte = plano.indexOf("## 29.");
  assert.ok(corte > 0);
  assert.throws(() => extrairRequisitos(plano.slice(0, corte)), /seção.*29/i);
});

for (const modo of [undefined, "fragmento"]) {
  for (const cerca of ["```", "~~~"]) {
    test(`Gibbs ALTO: cerca ${cerca} aberta é erro no modo ${modo ?? "padrão"}`, () => {
      // Corta após os NF para uma cerca posterior do plano não fechar a inserida.
      const texto = plano.slice(0, plano.indexOf("## 30.")).replace("## 29.", `${cerca}md\n## 29.`);
      assert.throws(() => extrairRequisitos(texto, modo ? { modo } : undefined), /cerca.*(?:aberta|fechada)/i);
      assert.throws(() => extrairRequisitos(completoMinimo + `\n${cerca}md\nexemplo`, modo ? { modo } : undefined), /cerca/i);
    });
  }
}

test("Gibbs ALTO: vazio e família vazia não passam como plano completo", () => {
  for (const texto of ["", " \r\n ", "Texto sem requisitos.", minimo]) {
    assert.throws(() => extrairRequisitos(texto), /(?:vazio|seção|incompleto)/i);
  }
  const semNF = completoMinimo.replace(/\| NF-01[^\n]+$/, "");
  assert.throws(() => extrairRequisitos(semNF), /tabela.*vazia/i);
  const semTabela = completoMinimo.slice(0, completoMinimo.lastIndexOf(cabNF));
  assert.throws(() => extrairRequisitos(semTabela), /família.*NF/i);
});

test("Gibbs ALTO: cada tabela de requisitos precisa ter registros, mesmo com outras válidas", () => {
  for (const tipo of ["RQ", "ADV", "NF"]) {
    const secao = { RQ: "#### 28.2.99 M01 Jurídico", ADV: "### 28.3 Paridade", NF: "## 29. Não funcionais" }[tipo];
    const cabecalho = { RQ: cabRQ, ADV: cabADV, NF: cabNF }[tipo];
    assert.throws(() => extrairFragmento(`${secao}\n${cabecalho}`), /tabela.*vazia/i);
    assert.throws(() => extrairRequisitos(`${completoMinimo}\n${secao}\n${cabecalho}\n`), /tabela.*vazia/i);
  }
});

test("modo completo verifica seções sem quantidade fixa; fragmento exige opção explícita válida", () => {
  assert.equal(extrairRequisitos(completoMinimo).registros.length, 3);
  assert.equal(extrairRequisitos(completoMinimo, { modo: "plano" }).registros.length, 3);
  for (const titulo of ["## 28. Requisitos", "### 28.2 Requisitos por motor", "### 28.3 Paridade", "## 29. Não funcionais"]) {
    assert.throws(() => extrairRequisitos(completoMinimo.replace(titulo, "")), /(?:seção|família|identificador)/i);
  }
  assert.equal(extrairFragmento(minimo).registros.length, 1);
  assert.throws(() => extrairRequisitos(minimo, { modo: "fragmeto" }), /modo/i);
});

test("Gibbs MEDIO: subtítulo não numerado preserva RQ-101a/b e motor ancestral", () => {
  const alterado = plano.replace("#### 28.2.1 M01 Jurídico", "#### 28.2.1 M01 Jurídico\n\n##### Cobertura por área");
  const esperado = extrairRequisitos(plano);
  const resultado = extrairRequisitos(alterado);
  assert.deepEqual(resultado.registros.map(r => r.id), esperado.registros.map(r => r.id));
  for (const id of ["RQ-101a", "RQ-101b"]) {
    const r = resultado.registros.find(r => r.id === id);
    assert.equal(r.motor, "M01");
    assert.equal(r.secao_origem, "28.2.1");
    assert.match(r.fontes.motor[0].texto, /28\.2\.1 M01/);
    assert.equal(alterado.split(/\r?\n/)[r.linha - 1], r.linha_original);
  }
});

test("contexto ancestral não vaza para seção irmã, nem perde mapeamento sob subtítulo", () => {
  const texto = `#### 28.2.13 M13 Prazos
##### Referências
Também deste motor, com texto em §28.3: ADV-15b.
#### 28.2.19 Interface
##### Estados
${cabRQ}
${linhaRQ}
### 28.3 Paridade
${cabADV}
| ADV-15b | Monitoramento | Meta | Prova | POS_PILOTO | COULD |`;
  const r = extrairFragmento(texto);
  assert.equal(r.registros[0].motor, null);
  assert.equal(r.registros[0].secao_origem, "28.2.19");
  assert.equal(r.registros[1].motor, "M13");
});

test("Gibbs MEDIO: exceção explícita de persona NF prevalece sobre todas as personas", () => {
  const alterado = plano.replace("valem para todas as personas e entram", "valem para todas as personas, salvo NF-01 (P3), e entram");
  const r = extrairRequisitos(alterado);
  const nf1 = r.registros.find(r => r.id === "NF-01");
  assert.equal(nf1.persona, "P3");
  assert.match(nf1.fontes.persona[0].texto, /NF-01 \(P3\)/);
  assert.equal(r.registros.find(r => r.id === "NF-02").persona, "todas as personas");
  assert.equal(nf1.motor, "M05");
});

test("persona NF com exceção não interpretável não recebe padrão silencioso", () => {
  const alterado = plano.replace("valem para todas as personas e entram", "valem para todas as personas, salvo NF-01 a NF-02 (P3), e entram");
  const r = extrairRequisitos(alterado);
  assert.equal(r.registros.find(r => r.id === "NF-01").persona, null);
  assert.ok(r.ambiguidades.some(a => a.campo === "persona" && a.motivo === "mapeamento_nao_interpretado"));
});

test("Gibbs F4: exceção de prioridade NF é extraída com a fonte, sem mudar o padrão das demais", () => {
  const alterado = plano.replace("Todas as linhas são **MUST**,", "Todas as linhas são **MUST**, salvo NF-01 (SHOULD),");
  assert.notEqual(alterado, plano);
  const r = extrairRequisitos(alterado);
  const nf1 = r.registros.find(r => r.id === "NF-01");
  assert.equal(nf1.prioridade, "SHOULD");
  assert.match(nf1.fontes.prioridade[0].texto, /NF-01 \(SHOULD\)/);
  assert.equal(r.registros.find(r => r.id === "NF-02").prioridade, "MUST");
  assert.equal(nf1.persona, "todas as personas");
  assert.equal(nf1.motor, "M05");
});

test("prioridade NF: múltiplas exceções explícitas e exceções de persona/motor coexistem", () => {
  const alterado = plano.replace("Todas as linhas são **MUST**,", "Todas as linhas são **MUST**, salvo NF-01 e NF-02 (SHOULD), NF-03 (COULD),")
    .replace("valem para todas as personas e entram", "valem para todas as personas, salvo NF-01 (P3), e entram");
  const r = extrairRequisitos(alterado);
  assert.deepEqual(r.registros.filter(r => /^NF-0[1-4]$/.test(r.id)).map(r => r.prioridade), ["SHOULD", "SHOULD", "COULD", "MUST"]);
  assert.equal(r.registros.find(r => r.id === "NF-01").persona, "P3");
  assert.equal(r.registros.find(r => r.id === "NF-03").motor, "M06");
});

for (const excecao of ["salvo NF-01 a NF-02 (SHOULD)", "salvo NF-01 (MAYBE)", "exceto NF-01 (SHOULD)", "salvo NF-01 (SHOULD) e NF-01 (COULD)"]) {
  test(`prioridade NF não interpretável ou conflitante é recusada: ${excecao}`, () => {
    const alterado = plano.replace("Todas as linhas são **MUST**,", `Todas as linhas são **MUST**, ${excecao},`);
    assert.throws(() => extrairRequisitos(alterado), /prioridade/i);
  });
}

// Oráculo transforma só os delimitadores externos, sem reutilizar o parser.
function retirarBordas(texto, inicio, fim) {
  return texto.split(/\r?\n/).map(linha => {
    if (!linha.startsWith("|")) return linha;
    return (inicio ? linha.slice(1) : linha).replace(fim ? /\|\s*$/ : /$^/, "");
  }).join("\n");
}

for (const [inicio, fim] of [[true, false], [false, true], [true, true]]) {
  test(`Gibbs F5: §28.2.1 preservada sem bordas início=${inicio}, fim=${fim}`, () => {
    const comeco = plano.indexOf("#### 28.2.1 M01");
    const final = plano.indexOf("#### 28.2.2 M02");
    assert.ok(comeco >= 0 && final > comeco);
    const alterado = plano.slice(0, comeco) + retirarBordas(plano.slice(comeco, final), inicio, fim) + plano.slice(final);
    const esperado = extrairRequisitos(plano);
    const r = extrairRequisitos(alterado);
    assert.deepEqual(r.registros.map(r => r.id), esperado.registros.map(r => r.id));
    for (const id of ["RQ-101a", "RQ-101b"]) {
      const registro = r.registros.find(r => r.id === id);
      assert.equal(registro.motor, "M01");
      assert.equal(registro.secao_origem, "28.2.1");
      assert.deepEqual(registro.campos_originais, esperado.registros.find(r => r.id === id).campos_originais);
      assert.equal(alterado.split(/\r?\n/)[registro.linha - 1], registro.linha_original);
    }
  });

  test(`todas as famílias aceitam bordas opcionais início=${inicio}, fim=${fim}, LF/CRLF e escapes`, () => {
    const transformado = retirarBordas(completoMinimo, inicio, fim);
    const esperado = extrairRequisitos(completoMinimo);
    for (const texto of [transformado, transformado.replaceAll("\n", "\r\n")]) {
      const r = extrairRequisitos(texto);
      assert.deepEqual(r.registros.map(r => r.campos_originais), esperado.registros.map(r => r.campos_originais));
      assert.deepEqual(r.registros.map(r => r.prioridade), ["SHOULD", "MUST", "MUST"]);
      assert.throws(() => extrairRequisitos(texto.replace("| P1, P13 |", "| |")), /vazia/i);
    }
  });
}

test("tabela sem bordas preserva pipe escapado na extremidade da última célula", () => {
  const texto = retirarBordas(minimo.replace('x \\| y', 'x \\|'), true, true);
  assert.equal(extrairFragmento(texto).registros[0].prova, 'Prova "A,B"; x \\|');
});
