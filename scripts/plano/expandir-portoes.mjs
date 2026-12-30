// AP-10b: expande somente portões explicitamente identificáveis no texto.
// Expressões contextuais não recebem classificação silenciosa.

export const PORTOES = Object.freeze([
  "G-BASE",
  "G-APP-1",
  "G-APP-2",
  "G-APP-3",
  "G-DESK",
  "G-LOCAL-1",
  "G-LOCAL-2",
  "PILOTO",
  "FECHAMENTO_PILOTO",
  "G-NUVEM",
  "G-MOB",
  "G-ESC-1",
  "G-ESC-2",
  "G-TV",
  "G-AREA",
  "G-CONS",
  "G-TREINO",
  "G-EMP",
  "POS_PILOTO",
]);

const PORTAO = new RegExp(`(?<![A-Z0-9_-])(${PORTOES.join("|")})(?![A-Z0-9_-])`, "g");

/**
 * @param {string} valorOriginal
 * @returns {{ portoes: string[], ambiguo: boolean, motivo: string|null }}
 */
export function expandirPortoes(valorOriginal) {
  if (typeof valorOriginal !== "string" || !valorOriginal.trim()) {
    return { portoes: [], ambiguo: true, motivo: "portão vazio" };
  }

  const valor = valorOriginal.trim();
  if (/^Todos\s*\(/i.test(valor)) {
    return { portoes: [...PORTOES], ambiguo: false, motivo: null };
  }

  const encontrados = [...valor.matchAll(PORTAO)].map((match) => match[1]);
  const portoes = [...new Set(encontrados)];
  if (portoes.length === 0) {
    return { portoes, ambiguo: true, motivo: "nenhum portão reconhecido" };
  }

  // G-AREA, quando acompanhado de "penal" ou "da área", continua sendo o
  // portão de área; o detalhamento da área pertence à abertura do portão.
  return { portoes, ambiguo: false, motivo: null };
}
