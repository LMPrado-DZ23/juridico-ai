// Subconjunto explícito de identificadores SPDX. Valores fora dele ficam desconhecidos.
const ids = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause',
  'ISC', 'MPL-2.0', 'GPL-2.0-only', 'GPL-2.0-or-later', 'GPL-3.0-only',
  'GPL-3.0-or-later', 'LGPL-2.1-only', 'LGPL-2.1-or-later',
  'LGPL-3.0-only', 'LGPL-3.0-or-later', 'AGPL-3.0-only',
  'AGPL-3.0-or-later', 'Unlicense', 'CC0-1.0', 'Zlib', 'Python-2.0']);

// Aceita um ID ou uma sequência simples de IDs com um único operador.
// Não aceita exceções, parênteses ou operadores misturados.
export function validarLicenca(valor) {
  if (typeof valor !== 'string' || valor.length > 120) return null;
  const texto = valor.trim();
  if (ids.has(texto)) return texto;
  const partes = texto.split(/ (OR|AND) /);
  if (partes.length < 3 || partes.length % 2 === 0) return null;
  const operador = partes[1];
  return partes.every((parte, i) => i % 2 ? parte === operador : ids.has(parte))
    ? texto : null;
}
