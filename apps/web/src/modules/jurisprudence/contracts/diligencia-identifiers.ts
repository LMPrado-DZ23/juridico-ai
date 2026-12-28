/** Identificadores normalizados, sem pontuação. Não verifica existência cadastral. */
export function validCnj(value: string): boolean {
  if (!/^\d{20}$/.test(value)) return false;

  // Resolução CNJ 65, Anexo VIII. Reordena DD para o final e calcula com 00.
  const base = value.slice(0, 7) + value.slice(9);
  let remainder = 0;
  for (const digit of base + "00") {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  const expected = String(98 - remainder).padStart(2, "0");
  return value.slice(7, 9) === expected;
}

/** CNPJ numérico ou alfanumérico em maiúsculas, com dois DVs numéricos. */
export function validCnpj(value: string): boolean {
  if (!/^[A-Z0-9]{12}\d{2}$/.test(value) || /^(\d)\1{13}$/.test(value)) return false;

  // Receita Federal usa o valor ASCII menos 48, inclusive para as letras.
  function digit(base: string, weights: readonly number[]): number {
    let sum = 0;
    for (let i = 0; i < base.length; i++) {
      sum += (base.charCodeAt(i) - 48) * weights[i]!;
    }
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  }

  const base = value.slice(0, 12);
  const first = digit(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = digit(base + first, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return value.slice(12) === String(first) + String(second);
}
