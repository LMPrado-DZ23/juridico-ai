// Funções puras do revisor-extra (testadas em revisor-extra.test.mjs).

export const SEVERIDADES = ['critica', 'alta', 'media', 'baixa'];

// Arquivos que nunca podem ser enviados a provedores externos, mesmo se não estiverem no .gitignore.
const SENSIVEIS = [/(^|\/)\.env(\.|$)/i, /\.(pem|key|p12|pfx|jks)$/i, /(^|\/)dados-reais\//i, /(^|\/)id_(rsa|ed25519|ecdsa|dsa)/i];

export function arquivoSensivel(caminho) {
  const p = caminho.replace(/\\/g, '/');
  if (/\.env\.example$/i.test(p)) return false;
  return SENSIVEIS.some((r) => r.test(p));
}

function cpfValido(d) {
  if (/^(\d)\1{10}$/.test(d)) return false;
  const calc = (n) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
}

function cnpjValido(d) {
  if (/^(\d)\1{13}$/.test(d)) return false;
  const calc = (n) => {
    const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const s = pesos.reduce((acc, p, i) => acc + Number(d[i]) * p, 0);
    const r = s % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13]);
}

// Detectores de segredo e de dado pessoal. Qualquer ocorrência BLOQUEIA o envio (fail-closed):
// o objetivo não é limpar o diff, é impedir que ele saia com algo sensível.
const DETECTORES = [
  ['chave_privada', /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/g],
  ['token_conhecido', /\b(sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[abpr]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})\b/g],
  ['jwt', /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g],
  ['credencial_em_url', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/@]+@/gi],
  ['atribuicao_de_segredo', /\b(?:api[_-]?key|secret|client[_-]?secret|token|password|passwd|senha)\s*[:=]\s*["']?(?!<|\$\{|process\.env|os\.environ|\[)[^\s"'<>]{8,}/gi],
];

export function detectarSensiveis(texto) {
  const achados = [];
  const linhas = texto.split('\n');
  linhas.forEach((linha, i) => {
    for (const [tipo, re] of DETECTORES) {
      re.lastIndex = 0;
      if (re.test(linha)) achados.push({ tipo, linha: i + 1 });
    }
    for (const m of linha.matchAll(/\b[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}\b/g)) {
      if (!/@(example\.(com|org|net)|exemplo\.(com|com\.br)|users\.noreply\.github\.com|anthropic\.com)$/i.test(m[0])) achados.push({ tipo: 'email', linha: i + 1 });
    }
    if (/(?:\(\d{2}\)\s?|\b\d{2}\s)9?\d{4}[-\s.]?\d{4}\b/.test(linha)) achados.push({ tipo: 'telefone', linha: i + 1 });
    if (/\bOAB\s*[\/-]?\s*(?:[A-Z]{2}\b)?\s*(?:n[º°o.]?\s*)?\d{1,3}(?:\.?\d{3})?\b/i.test(linha)) achados.push({ tipo: 'oab', linha: i + 1 });
    for (const m of linha.matchAll(/\b(\d{7})-(\d{2})\.(\d{4})\.(\d)\.(\d{2})\.(\d{4})\b/g)) {
      if (!/^0+$/.test(m[1])) achados.push({ tipo: 'numero_processo', linha: i + 1 });
    }
    for (const m of linha.matchAll(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g)) {
      const d = m[0].replace(/\D/g, '');
      if (d.length === 11 && cpfValido(d)) achados.push({ tipo: 'cpf', linha: i + 1 });
    }
    for (const m of linha.matchAll(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g)) {
      const d = m[0].replace(/\D/g, '');
      if (d.length === 14 && cnpjValido(d)) achados.push({ tipo: 'cnpj', linha: i + 1 });
    }
  });
  return achados;
}

export function normalizarSeveridade(valor) {
  const s = String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();
  const mapa = { critica: 'critica', critical: 'critica', alta: 'alta', high: 'alta', media: 'media', medium: 'media', moderada: 'media', baixa: 'baixa', low: 'baixa' };
  return mapa[s] ?? 'alta'; // valor desconhecido conta como alta (fail-closed)
}

// Aceita só um único objeto JSON, opcionalmente dentro de uma cerca ```json ... ```. Nada antes ou depois.
export function extrairJsonEstrito(texto) {
  let t = String(texto ?? '').trim();
  const cerca = t.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/);
  if (cerca) t = cerca[1].trim();
  if (!t.startsWith('{') || !t.endsWith('}')) return null;
  try {
    const j = JSON.parse(t);
    return j && typeof j === 'object' && !Array.isArray(j) ? j : null;
  } catch {
    return null;
  }
}

export function validarParecer(texto, nome) {
  if (String(texto ?? '').length > 200_000) return { erro: `${nome}: resposta grande demais` };
  const j = extrairJsonEstrito(texto);
  if (!j) return { erro: `${nome}: resposta não é um único objeto JSON` };
  if (!['aprova', 'reprova'].includes(j.veredito)) return { erro: `${nome}: veredito inválido` };
  if (!Array.isArray(j.achados)) return { erro: `${nome}: achados ausentes` };
  if (typeof j.resumo !== 'string') return { erro: `${nome}: resumo ausente` };
  for (const a of j.achados) {
    if (!a || typeof a !== 'object' || Array.isArray(a)) return { erro: `${nome}: achado fora do formato` };
    if (typeof a.problema !== 'string' || !a.problema.trim()) return { erro: `${nome}: achado sem problema descrito` };
    if (typeof a.arquivo !== 'string') return { erro: `${nome}: achado sem arquivo` };
    if (typeof a.correcao !== 'string') return { erro: `${nome}: achado sem correção` };
    if (!(a.linha === null || Number.isInteger(a.linha))) return { erro: `${nome}: linha inválida` };
    a.severidade = normalizarSeveridade(a.severidade);
  }
  const graves = j.achados.filter((a) => a.severidade === 'critica' || a.severidade === 'alta').length;
  if (graves > 0) j.veredito = 'reprova'; // fail-closed: aprovação com achado grave vira reprovação
  return { parecer: j, graves };
}

// Sem modeloPedido valida só o formato (configuração); com modeloPedido exige igualdade exata (resposta).
export function confirmarModeloDeepSeek(modelo, modeloPedido) {
  if (typeof modelo !== 'string' || !/^deepseek[-\w.]*$/i.test(modelo)) return false;
  return modeloPedido === undefined || modelo === modeloPedido;
}

// Códigos de saída: 0 aprovado · 1 bloqueante · 2 configuração/diff · 3 provedor · 4 não executado (simulação)
export function codigoFinal(resultados) {
  if (resultados.length === 0) return 3;
  if (resultados.some((r) => r.codigo === 1)) return 1;
  if (resultados.some((r) => r.codigo === 3)) return 3;
  if (resultados.some((r) => r.codigo === 2)) return 2;
  if (resultados.some((r) => r.codigo !== 0)) return 3; // qualquer código desconhecido nunca vira aprovação
  return 0;
}

// Nome de lote seguro: não pode começar por ponto (evita "." e ".." e pastas ocultas).
export function loteValido(nome) {
  return typeof nome === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(nome);
}

// Envolve conteúdo não confiável numa etiqueta com nonce aleatório e neutraliza qualquer tentativa de fechá-la.
export function envolverNaoConfiavel(conteudo, nonce) {
  // O nome é montado invertido para que o próprio código não seja neutralizado ao ser revisado.
  const base = 'levaifnocoanodad'.split('').reverse().join('');
  const tag = `${base.slice(0, 4)}_${base.slice(4, 7)}_${base.slice(7)}_${nonce}`;
  // Defesa em profundidade (a barreira principal é o nonce aleatório na etiqueta): neutraliza o nome da etiqueta
  // escrito com qualquer separador entre as letras (sublinhado, hífen, ponto, barra, espaço, quebra de linha).
  const nome = new RegExp(base.split('').join('[^a-z]*'), 'gi');
  const limpo = String(conteudo).replace(nome, '[etiqueta removida]');
  return { tag, texto: `<${tag}>\n${limpo}\n</${tag}>` };
}

// Exige igualdade exata entre o modelo pedido e o que respondeu (sem prefixo nem sufixo tolerado).
export function confirmarModeloGemini(modeloPedido, modeloRespondido) {
  return typeof modeloRespondido === 'string' && /^gemini-[\w.-]+$/i.test(modeloRespondido) && modeloRespondido === modeloPedido;
}
