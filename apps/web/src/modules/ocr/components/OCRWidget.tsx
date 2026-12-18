import { 
  Scan, 
  CheckCircle2, 
  AlertCircle, 
  FileSearch,
  UserPlus,
  RefreshCw,
  Eye,
  Check,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDocumentExtractions, useValidateExtraction } from "../hooks/useOCR";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

interface OCRWidgetProps {
  documentId?: string;
}

export function OCRWidget({ documentId }: OCRWidgetProps) {
  const { data: extractions, isLoading } = useDocumentExtractions(documentId);
  const validateExtraction = useValidateExtraction();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!extractions || extractions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-card rounded-xl border border-dashed border-primary/20">
        <Scan className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
        <h3 className="text-lg font-semibold mb-2">Nenhum documento processado</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Acesse um processo ou contrato para visualizar as extrações de OCR realizadas pela Sofia IA.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {extractions.map((extraction) => (
        <Card key={extraction.id} className="overflow-hidden border-primary/20">
          <CardHeader className="bg-primary/5 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scan className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">OCR: {extraction.extraction_type}</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={extraction.is_validated ? "secondary" : "outline"}>
                  {extraction.is_validated ? "Validado" : "Pendente de Validação"}
                </Badge>
                {extraction.confidence_score && (
                  <Badge variant="outline" className="gap-1">
                    Confiança: {(extraction.confidence_score * 100).toFixed(0)}%
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x">
              <div className="p-6 space-y-4">
                <h4 className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider text-muted-foreground">
                  <FileSearch className="h-4 w-4" />
                  Dados Extraídos
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(extraction.extracted_data).map(([key, value]) => (
                    <div key={key} className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-muted-foreground">{key}</span>
                      <p className="text-sm font-medium">{String(value)}</p>
                    </div>
                  ))}
                </div>
                {!extraction.is_validated && (
                  <Button 
                    className="w-full mt-4 gap-2" 
                    onClick={() => validateExtraction.mutate(extraction.id)}
                    disabled={validateExtraction.isPending}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirmar Extração
                  </Button>
                )}
              </div>

              <div className="p-6 space-y-4 bg-muted/20">
                <h4 className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider text-primary">
                  <AlertCircle className="h-4 w-4" />
                  Sugestões da Sofia
                </h4>
                <div className="space-y-3">
                  <div className="p-4 rounded-lg bg-background border border-primary/10 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserPlus className="h-4 w-4 text-primary" />
                        <span className="text-xs font-bold">Novo Cliente Detectado</span>
                      </div>
                      <Badge className="text-[10px]">98% Match</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Os dados extraídos correspondem a um novo cliente. Deseja realizar o cadastro automático?
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" className="h-8 flex-1 gap-1" onClick={() => toast.success("Cadastro realizado!")}>
                        <Check className="h-3 w-3" /> Aceitar
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 flex-1 gap-1">
                        <X className="h-3 w-3" /> Ignorar
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <div className="px-6 py-3 bg-muted/10 border-t flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1 italic">
              <RefreshCw className="h-3 w-3" />
              Processado em {new Date(extraction.created_at).toLocaleString()}
            </span>
            <div className="flex items-center gap-3">
              <span className="cursor-pointer hover:text-primary flex items-center gap-1">
                <Eye className="h-3 w-3" /> Ver Documento Original
              </span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
