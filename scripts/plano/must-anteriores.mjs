import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

// Referência imutável anterior à PC-10. O CI usa checkout com histórico completo.
export const BASE_MUST = "784f9cc99aaecd085cdb075fd94d747942f5499c";
export const SEPARADOR_PLANO = "\n\nPlano vigente — ";
const cache = new Map();

function lerRegistros(texto) {
  const linhas = []; let linha = [], campo = "", aspas = false;
  texto = texto.replace(/^\uFEFF/, "");
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"' && !campo) aspas = true;
    else if (c === "," || c === "\n" || c === "\r") {
      linha.push(campo); campo = "";
      if (c !== ",") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        if (linha.some(Boolean)) linhas.push(linha);
        linha = [];
      }
    } else campo += c;
  }
  if (aspas) throw Error("CSV anterior inválido");
  if (campo || linha.length) linhas.push([...linha, campo]);
  const cabecalho = linhas.shift();
  return linhas.map(campos => Object.fromEntries(cabecalho.map((nome, i) => [nome, campos[i] ?? ""])));
}

export function mustAnteriores(tipo) {
  if (!['produto', 'interface'].includes(tipo)) throw Error("Matriz desconhecida");
  if (!cache.has(tipo)) {
    const caminho = tipo === "produto" ? "docs/MATRIZ_ACEITE.csv" : "docs/frontend/ACEITE.csv";
    const texto = execFileSync("git", ["show", BASE_MUST + ":" + caminho], { encoding: "utf8", maxBuffer: 20_000_000 });
    const linhas = lerRegistros(texto).filter(r => r.prioridade === "MUST");
    if (tipo === "interface") {
      const fase = execFileSync("git", ["show", "0411a6a89bd098031dcfdf72522dd87c35d1767a:docs/frontend/ACEITE.csv"], { encoding: "utf8", maxBuffer: 20_000_000 });
      const registrosFase = new Map(lerRegistros(fase).map(r => [r.id, r]));
      for (const r of linhas) {
        const correspondente = registrosFase.get(r.id);
        if (correspondente && ["requisito", "teste"].some(c => correspondente[c] !== r[c])) {
          throw Error("Referências históricas divergentes para " + r.id);
        }
        r.motor = correspondente ? "frontend" : "legado";
      }
    }
    cache.set(tipo, linhas);
  }
  return cache.get(tipo);
}

// Conserva os compromissos anteriores até uma revisão expressa do proprietário.
export function preservarProduto(atuais, anteriores = mustAnteriores("produto"), aprovacoes = new Set()) {
  const resultado = atuais.map(r => ({ ...r }));
  for (const antiga of anteriores) {
    if (aprovacoes.has(antiga.id + ":" + resumoMudanca(anteriores, atuais, antiga.id))) continue;
    const portao = antiga.portao === "G-LOCAL" ? "G-LOCAL-1" : antiga.portao;
    const indice = resultado.findIndex(r => r.id === antiga.id && r.portao === portao);
    const nova = indice < 0 ? undefined : resultado[indice];
    const criterio = antiga.criterio_aceite ?? "";
    const complemento = nova && (nova.requisito !== antiga.requisito || nova.criterio_aceite !== criterio)
      ? SEPARADOR_PLANO + nova.requisito + "\n" + nova.criterio_aceite : "";
    const preservada = {
      ...nova, ...antiga, portao, prioridade: "MUST", estado: "NAO_VERIFICADO",
      nivel_ci: "", sha: "", evidencia: "", data: "",
      motor: antiga.motor || nova?.motor || "legado",
      persona: antiga.persona || nova?.persona || "não informada na base anterior",
      origem_plano: [
        nova?.origem_plano || antiga.origem_plano || "Plano anterior",
        "Obrigação preservada de " + BASE_MUST + " no portão " + antiga.portao,
        ...atuais.filter(r => r.id === antiga.id && r.portao !== portao).map(r => "Plano atual também em " + r.portao)
      ].join(" · "),
      criterio_aceite: criterio + complemento,
    };
    if (indice < 0) resultado.push(preservada); else resultado[indice] = preservada;
  }
  return resultado;
}

// A interface mantém um ID por linha. O plano atual continua coberto pela matriz do produto.
export function preservarInterface(atuais, anteriores = mustAnteriores("interface")) {
  const resultado = atuais.map(r => ({ ...r }));
  for (const antiga of anteriores) {
    const indice = resultado.findIndex(r => r.id === antiga.id);
    const nova = indice < 0 ? undefined : resultado[indice];
    const preservada = {
      ...nova, ...antiga, prioridade: "MUST", estado: "NAO_VERIFICADO",
      nivel_ci: "", sha: "", evidencia: "", data: "",
      motor: antiga.motor || nova?.motor || "legado",
      bloqueio: "Revisão e verificação pendentes",
    };
    if (indice < 0) resultado.push(preservada); else resultado[indice] = preservada;
  }
  return resultado;
}

// Verifica a matriz entregue, inclusive IDs que já não constavam na base da fase.
export function conferirInterfaceAnterior(linhas, anteriores = mustAnteriores("interface"), aprovacoes = new Set()) {
  const campos = ["prioridade", "portao", "requisito", "motor", "teste", "persona", "ambiente", "resultado_esperado"];
  return anteriores.filter(a => !linhas.some(r => r.id === a.id &&
    campos.every(c => !a[c] || r[c] === a[c])))
    .filter(a => !aprovacoes.has(a.id + ":" + resumoMudanca(anteriores, linhas, a.id))).map(a => a.id);
}

// O mesmo resumo vincula a aprovação do dono ao contrato anterior e ao novo.
export function resumoMudanca(antes, depois, id) {
  const assinatura = r => JSON.stringify([r.id, r.prioridade, r.requisito, r.portao ?? "",
    r.criterio_aceite ?? "", r.resultado_esperado ?? "", r.teste ?? "", r.motor ?? "", r.persona ?? "", r.ambiente ?? "", r.origem_plano ?? ""]);
  const grupo = linhas => linhas.filter(r => r.id === id).map(assinatura).sort();
  return createHash("sha256").update(JSON.stringify([grupo(antes), grupo(depois)])).digest("hex");
}

// Os contratos de interface vêm das revisões históricas fixadas.
export function referenciaInterface() {
  if (cache.has("referenciaInterface")) return cache.get("referenciaInterface");
  const ler = sha => lerRegistros(execFileSync("git", ["show", sha + ":docs/frontend/ACEITE.csv"], { encoding:"utf8", maxBuffer:20_000_000 }));
  const fase = new Map(ler("0411a6a89bd098031dcfdf72522dd87c35d1767a").map(r => [r.id, r]));
  const antigos = ler(BASE_MUST).filter(r => fase.has(r.id) || r.prioridade === "MUST").map(r => {
    const f = fase.get(r.id);
    if (f && ["requisito","teste"].some(c => f[c] !== r[c])) throw Error("Referências históricas divergentes para " + r.id);
    return { ...r, motor: f ? "frontend" : "legado" };
  });
  cache.set("referenciaInterface", antigos);
  return antigos;
}

export function conferirContratosInterface(linhas, aprovacoes = new Set(), referencia = referenciaInterface()) {
  const campos = ["prioridade", "requisito", "motor", "teste"];
  const ids = new Set([...linhas.map(r => r.id), ...referencia.map(r => r.id)]);
  return [...ids].filter(id => {
    const antes = referencia.filter(r => r.id === id);
    const depois = linhas.filter(r => r.id === id);
    const protegidos = antes[0]?.prioridade === "MUST" ? [...campos, "portao", "persona", "ambiente", "resultado_esperado"] : campos;
    const igual = antes.length === 1 && depois.length === 1 &&
      protegidos.every(c => !antes[0][c] || antes[0][c] === depois[0][c]);
    return !igual && !aprovacoes.has(id + ":" + resumoMudanca(referencia, linhas, id));
  });
}
