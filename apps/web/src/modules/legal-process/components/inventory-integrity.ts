export type InventarioEvidence = {
  arquivos: unknown[];
  paginas: Record<string, number>;
  completude?: Record<string, number>;
};

/** `0/0` sem itens não prova que um inventário foi processado. */
export function inventarioTemEvidencia(inventario: InventarioEvidence): boolean {
  const { arquivos, paginas, completude } = inventario;
  return (
    arquivos.length > 0 ||
    Object.values(paginas).some((valor) => valor > 0) ||
    (completude !== undefined && Object.values(completude).some((valor) => valor > 0))
  );
}
