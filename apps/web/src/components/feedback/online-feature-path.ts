type OrigemServico = "loopback" | "remota" | "indeterminada";

export function origemDoServico(
  baseConfigurada: string | undefined,
  origemPagina: string | undefined,
): OrigemServico {
  const base = baseConfigurada?.trim();
  const pagina = origemPagina?.trim();
  if (!base && !pagina) return "indeterminada";
  try {
    // O cliente HTTP aceita uma base configurada somente como URL absoluta.
    const url = new URL(base || pagina!);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      return "indeterminada";
    }
    const host = url.hostname.toLowerCase();
    if (base && url.protocol !== "https:") {
      const desenvolvimento = import.meta.env?.DEV === true;
      const hostLocalPermitido = host === "localhost" || host === "127.0.0.1";
      if (!desenvolvimento || !hostLocalPermitido) return "indeterminada";
    }
    if (host === "localhost" || host === "[::1]" || /^127\.\d+\.\d+\.\d+$/.test(host)) {
      return "loopback";
    }
    return "remota";
  } catch {
    return "indeterminada";
  }
}

// Serviços externos podem exigir internet mesmo quando a API principal usa loopback.
const caminhosExternos = [
  "/jurisprudencia",
  "/integracoes",
  "/configuracoes/integracoes",
  "/whatsapp",
];

export function usaInternet(caminho: string, baseConfigurada?: string, origemPagina?: string) {
  if (caminhosExternos.some((base) => caminho === base || caminho.startsWith(base + "/"))) {
    return true;
  }
  // A origem desconhecida recebe apenas um aviso informativo.
  return origemDoServico(baseConfigurada, origemPagina) !== "loopback";
}
