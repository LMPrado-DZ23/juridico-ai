import { FileText } from "lucide-react";
import type { AutosReferencia } from "@/modules/legal-process/components/AutosViewer";

type Access =
  | { kind: "authorized"; open: (reference: AutosReferencia) => void }
  | { kind: "unavailable" | "forbidden" };

export function isValidFolioReference(value: unknown): value is AutosReferencia {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const reference = value as Record<string, unknown>;
  return (
    typeof reference.id === "string" &&
    reference.id.trim().length > 0 &&
    typeof reference.versao === "string" &&
    reference.versao.trim().length > 0 &&
    typeof reference.trecho === "string" &&
    reference.trecho.trim().length > 0 &&
    typeof reference.pagina === "number" &&
    Number.isSafeInteger(reference.pagina) &&
    reference.pagina > 0 &&
    typeof reference.inicio === "number" &&
    Number.isSafeInteger(reference.inicio) &&
    reference.inicio >= 0 &&
    typeof reference.fim === "number" &&
    Number.isSafeInteger(reference.fim) &&
    reference.fim > reference.inicio
  );
}

/**
 * A validação local verifica apenas a forma. Ao integrar, o servidor precisa revalidar a
 * autorização e o vínculo entre fonte, versão, página e trecho na abertura. Esta composição
 * não implementa nem pressupõe um endpoint de abertura.
 */
export function FolioReference({ reference, access }: { reference: unknown; access: Access }) {
  if (!isValidFolioReference(reference)) return <span>Referência de folha inválida</span>;
  const label = `fls. ${reference.pagina}`;
  if (access.kind !== "authorized") {
    return (
      <span>
        {label} · {access.kind === "forbidden" ? "Sem acesso à folha" : "Folha indisponível"}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => access.open(reference)}
      aria-label={`Abrir folha ${reference.pagina} dos autos`}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded border border-current px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <FileText size={16} aria-hidden="true" />
      {label}
    </button>
  );
}
