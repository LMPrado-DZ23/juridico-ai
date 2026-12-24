import type { EstadoCitacao } from "../contracts/evidence-matrix";

export type EfeitoExportacao = "permite" | "alerta" | "bloqueia" | "bloqueia_com_liberacao";
export type EstadoInventario = "completo" | "incompleto" | "desconhecido";

export function resolveInventoryStatus(
  hasInventoryField: boolean,
  incompleteMessage?: string | null,
): EstadoInventario {
  if (!hasInventoryField) return "desconhecido";
  return incompleteMessage?.trim() ? "incompleto" : "completo";
}

export function efeitoExportacao(estado: EstadoCitacao): EfeitoExportacao {
  switch (estado) {
    case "CONFIRMADA":
      return "permite";
    case "SUBSTITUÍVEL":
      return "alerta";
    case "NÃO CONFIRMADA":
    case "INDISPONÍVEL":
      return "bloqueia_com_liberacao";
    default:
      return "bloqueia";
  }
}

export function evaluateEvidenceExportGate(
  estados: EstadoCitacao[],
  estadoInventario: EstadoInventario,
) {
  const efeitos = estados.map(efeitoExportacao);
  const bloqueios = efeitos.filter((efeito) => efeito === "bloqueia").length;
  const liberacoes = efeitos.filter((efeito) => efeito === "bloqueia_com_liberacao").length;
  const alertas = efeitos.filter((efeito) => efeito === "alerta").length;
  const inventoryBlocked = estadoInventario !== "completo";

  return {
    alertas,
    bloqueios,
    canExport: !inventoryBlocked && estados.length > 0 && bloqueios === 0 && liberacoes === 0,
    citationStateMissing: estados.length === 0,
    inventoryBlocked,
    inventoryStatus: estadoInventario,
    liberacoes,
    releaseRequired: liberacoes > 0,
  };
}
