// Política determinística de licenças para a AP-10b.
// A política não presume licenças a partir do nome do pacote, URL ou ecossistema.

const PERMITIDAS = new Set([
  'MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'MPL-2.0',
  'GPL-2.0-only', 'GPL-2.0-or-later', 'GPL-3.0-only', 'GPL-3.0-or-later',
  'LGPL-2.1-only', 'LGPL-2.1-or-later', 'LGPL-3.0-only', 'LGPL-3.0-or-later',
  'AGPL-3.0-only', 'AGPL-3.0-or-later', 'Unlicense', 'CC0-1.0', 'Zlib',
  'Python-2.0',
]);

// Valores que a política reconhece explicitamente como não licenciados ou
// incompatíveis. Outros valores fora da lista não são classificados por
// suposição: ficam NOT_VERIFIED para revisão manual.
const PROIBIDAS = new Set([
  'UNLICENSED', 'Proprietary', 'Commercial', 'BUSL-1.1', 'SSPL-1.0',
  'PolyForm-Noncommercial-1.0.0', 'CC-BY-NC-4.0', 'CC-BY-NC-SA-4.0',
]);

const TOKEN = /^[A-Za-z0-9][A-Za-z0-9.\-.+]*$/;

function expressao(valor) {
  if (typeof valor !== 'string' || valor.length > 120) return null;
  const texto = valor.trim();
  if (!texto) return null;
  const partes = texto.split(/ (OR|AND) /);
  if (partes.length % 2 === 0 || partes.some((parte, i) => i % 2 === 0 && !TOKEN.test(parte))) return null;
  const operadores = partes.filter((_, i) => i % 2 === 1);
  if (operadores.length && !operadores.every((operador) => operador === operadores[0])) return null;
  return { texto, ids: partes.filter((_, i) => i % 2 === 0) };
}

export function classificarLicenca(valor) {
  if (valor === null || valor === undefined || (typeof valor === 'string' && !valor.trim())) {
    return { estado: 'NOT_VERIFIED', motivo: 'AUSENTE', valor: null };
  }
  const parsed = expressao(valor);
  if (!parsed) return { estado: 'NOT_VERIFIED', motivo: 'FORMATO_DESCONHECIDO', valor: null };
  if (parsed.ids.some((id) => PROIBIDAS.has(id))) {
    return { estado: 'FAIL', motivo: 'LICENCA_PROIBIDA', valor: parsed.texto };
  }
  if (!parsed.ids.every((id) => PERMITIDAS.has(id))) {
    return { estado: 'NOT_VERIFIED', motivo: 'IDENTIFICADOR_NAO_RECONHECIDO', valor: null };
  }
  return { estado: 'PASS', motivo: 'LICENCA_DECLARADA_E_PERMITIDA', valor: parsed.texto };
}

// Compatibilidade com o consumidor anterior: só retorna a expressão quando
// todos os identificadores são permitidos; nunca transforma desconhecido em OK.
export function validarLicenca(valor) {
  const resultado = classificarLicenca(valor);
  return resultado.estado === 'PASS' ? resultado.valor : null;
}

export function auditarComponentes(componentes) {
  if (!Array.isArray(componentes)) throw new TypeError('componentes deve ser uma lista.');
  return componentes.map((componente) => {
    if (!componente || typeof componente !== 'object' || typeof componente.nome !== 'string'
      || typeof componente.versao !== 'string') {
      throw new TypeError('Componente inválido.');
    }
    return {
      nome: componente.nome,
      versao: componente.versao,
      licenca: classificarLicenca(componente.licenca),
    };
  });
}

export function resumoLicencas(componentes) {
  const itens = auditarComponentes(componentes);
  return Object.fromEntries(['PASS', 'FAIL', 'NOT_VERIFIED'].map((estado) => [
    estado, itens.filter((item) => item.licenca.estado === estado).length,
  ]));
}
