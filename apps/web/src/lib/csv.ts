export type CsvRow = readonly unknown[];

export function escapeCsvValue(value: unknown): string {
  const text = value == null ? "" : String(value);
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Inicia um download local somente quando há cabeçalho e ao menos uma linha. */
export function downloadCsv(filename: string, rows: readonly CsvRow[]): boolean {
  if (rows.length < 2) return false;

  const csv = rows.map((row) => row.map(escapeCsvValue).join(";")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  try {
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    return true;
  } catch {
    anchor.remove();
    URL.revokeObjectURL(url);
    return false;
  }
}
