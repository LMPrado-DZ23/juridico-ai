type OrigemServico = "loopback" | "remota" | "indeterminada";

export function origemDoServico(
  baseConfigurada: string | undefined,
  origemPagina: string | undefined,
): OrigemServico {
  const base = baseConfigurada?.trim() || origemPagina;
  if (!base) return "indeterminada";
  try {
    const url = new URL(base);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      return "indeterminada";
    }
    const host = url.hostname.toLowerCase();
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
