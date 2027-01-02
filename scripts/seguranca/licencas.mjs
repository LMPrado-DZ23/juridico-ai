// Parser SPDX pequeno e fail-closed. Não interpreta WITH, LicenseRef, URLs ou
// texto livre; esses casos permanecem desconhecidos até haver suporte explícito.
const ids = new Set([
  'MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'BSD', 'ISC',
  'MPL-2.0', 'GPL-2.0', 'GPL-2.0-only', 'GPL-2.0-or-later', 'GPL-3.0-only',
  'GPL-3.0-or-later', 'LGPL-2.1-only', 'LGPL-2.1-or-later',
  'LGPL-3.0-only', 'LGPL-3.0-or-later', 'AGPL-3.0-only',
  'AGPL-3.0-or-later', 'Unlicense', 'CC0-1.0', 'Zlib', 'Python-2.0',
  '0BSD', 'MIT-0', 'MIT-CMU', 'PSF-2.0', 'BlueOak-1.0.0', 'CC-BY-4.0', 'FSL-1.1-Apache-2.0',
  'AFL-2.1', 'OFL-1.1', 'WTFPL',
]);
const MAX_LENGTH = 120;
const MAX_DEPTH = 8;
const MAX_TOKENS = 64;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9.+-]*$/;

function tokenize(texto) {
  const tokens = [];
  let i = 0;
  while (i < texto.length) {
    if (/\s/.test(texto[i])) { i += 1; continue; }
    if (texto[i] === '(' || texto[i] === ')') { tokens.push(texto[i]); i += 1; continue; }
    const match = /^[A-Za-z0-9][A-Za-z0-9.+-]*/.exec(texto.slice(i));
    if (!match) return null;
    tokens.push(match[0]);
    i += match[0].length;
    if (tokens.length > MAX_TOKENS) return null;
  }
  return tokens;
}

export function parseLicenca(valor) {
  if (typeof valor !== 'string' || valor.length === 0 || valor.length > MAX_LENGTH) return null;
  const tokens = tokenize(valor.trim());
  if (!tokens?.length) return null;
  let cursor = 0;
  let depth = 0;
  const factor = () => {
    if (tokens[cursor] === '(') {
      depth += 1;
      if (depth > MAX_DEPTH) return null;
      cursor += 1;
      const result = orExpression();
      if (!result || tokens[cursor] !== ')') return null;
      cursor += 1;
      depth -= 1;
      return result;
    }
    const id = tokens[cursor];
    if (!id || id === ')' || id === 'AND' || id === 'OR' || !IDENTIFIER.test(id) || !ids.has(id)) return null;
    cursor += 1;
    return { type: 'license', id };
  };
  const andExpression = () => {
    const children = [];
    const first = factor();
    if (!first) return null;
    children.push(first);
    while (tokens[cursor] === 'AND') {
      cursor += 1;
      const next = factor();
      if (!next) return null;
      children.push(next);
    }
    return children.length === 1 ? children[0] : { type: 'and', children };
  };
  function orExpression() {
    const children = [];
    const first = andExpression();
    if (!first) return null;
    children.push(first);
    while (tokens[cursor] === 'OR') {
      cursor += 1;
      const next = andExpression();
      if (!next) return null;
      children.push(next);
    }
    return children.length === 1 ? children[0] : { type: 'or', children };
  }
  const ast = orExpression();
  return ast && cursor === tokens.length ? ast : null;
}

export function licencasDaExpressao(ast) {
  if (!ast || typeof ast !== 'object') return [];
  if (ast.type === 'license') return [ast.id];
  return (ast.children ?? []).flatMap(licencasDaExpressao);
}

// Política estrita: todos os termos da expressão devem estar na allowlist.
export function expressaoPermitida(valor, permitidas) {
  const ast = parseLicenca(valor);
  if (!ast) return { status: 'DESCONHECIDA', licencas: [] };
  const licencas = licencasDaExpressao(ast);
  return { status: licencas.every((licenca) => permitidas.has(licenca)) ? 'PERMITIDA' : 'BLOQUEADA', licencas };
}

export function validarLicenca(valor) {
  return parseLicenca(valor) ? valor.trim() : null;
}
