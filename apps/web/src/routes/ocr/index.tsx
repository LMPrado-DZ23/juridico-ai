import { createFileRoute } from "@tanstack/react-router";
import { OCRWidget } from "@/modules/ocr/components/OCRWidget";

export const Route = createFileRoute("/ocr/")({
  component: OCRPage,
});

function OCRPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">OCR Jurídico</h1>
        <p className="text-muted-foreground">
          Extração inteligente de dados de documentos físicos e digitalizados.
        </p>
      </div>
      <OCRWidget />
    </div>
  );
}
