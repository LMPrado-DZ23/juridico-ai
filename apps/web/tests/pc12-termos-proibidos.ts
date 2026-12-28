// Termos reservados à implementação. Não devem aparecer na interface.
export const TERMOS_PROIBIDOS = [
  "tenant",
  "backend",
  "endpoint",
  "payload",
  "BLOQUEADO_POR_BACKEND",
  "fail-closed",
  "mock",
  "token",
  "contrato de escrita da API",
] as const;

export function termosProibidosNoTexto(texto: string) {
  const normalizado = texto.normalize("NFC").toLocaleLowerCase("pt-BR");
  const palavra = /[\p{L}\p{N}_]/u;
  return TERMOS_PROIBIDOS.filter((termo) => {
    const busca = termo.toLocaleLowerCase("pt-BR");
    let inicio = normalizado.indexOf(busca);
    while (inicio !== -1) {
      const antes = normalizado.slice(0, inicio).at(-1) ?? "";
      const depois = normalizado.slice(inicio + busca.length)[0] ?? "";
      if (!palavra.test(antes) && !palavra.test(depois)) return true;
      inicio = normalizado.indexOf(busca, inicio + busca.length);
    }
    return false;
  });
}
