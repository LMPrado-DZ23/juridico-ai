import { createFileRoute } from "@tanstack/react-router";
import { OCRWidget } from "@/modules/ocr/components/OCRWidget";

export const Route = createFileRoute("/ocr/")({
  component: OCRPage,
});

function OCRPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Documentos / processamento
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">OCR Jurídico</h1>
        <p className="text-muted-foreground">
          Extração inteligente de dados de documentos físicos e digitalizados.
        </p>
      </header>
      <OCRWidget />
    </div>
  );
}
