import {
  Gavel,
  FileText,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  Clock,
  ClipboardList,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useProcessAnalysis } from "../hooks/useProcessAgent";

interface ProcessAgentWidgetProps {
  processId: string;
}

export function ProcessAgentWidget({ processId }: ProcessAgentWidgetProps) {
  const { data: analysis, isLoading, refetch } = useProcessAnalysis(processId);

  if (isLoading) {
    return (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-12 flex flex-col items-center justify-center text-center">
          <RefreshCw className="h-8 w-8 text-primary animate-spin mb-4" />
          <p className="text-sm font-medium">Sofia está analisando o processo...</p>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) return null;

  return (
    <Card className="border-primary/20 shadow-lg overflow-hidden">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gavel className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Análise da Sofia</CardTitle>
          </div>
          <Badge variant="outline" className="bg-background">
            Sofia Processual v1.0
          </Badge>
        </div>
        <CardDescription>Resumo executivo e insights gerados automaticamente</CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-b">
          <div className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
              <AlertTriangle className="h-3 w-3 text-amber-500" />
              Risco Estratégico
            </div>
            <p className="text-sm font-black text-primary uppercase">{analysis.risk_analysis}</p>
          </div>
          <div className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
              <CheckCircle2 className="h-3 w-3 text-green-500" />
              Confiabilidade Sofia
            </div>
            <p className="text-sm font-medium">98.5% (Base Legal)</p>
          </div>
          <div className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
              <Clock className="h-3 w-3 text-primary" />
              Última Atualização RAG
            </div>
            <p className="text-sm font-medium">Hoje às 08:30</p>
          </div>
        </div>

        <div className="p-6 space-y-8">
          <section className="space-y-4">
            <h4 className="text-sm font-black flex items-center gap-2 uppercase tracking-tighter text-primary">
              <FileText className="h-4 w-4" />
              Análise Executiva (IA)
            </h4>
            <div className="bg-muted/30 p-4 rounded-xl border border-primary/10 text-sm leading-relaxed whitespace-pre-wrap font-serif italic text-muted-foreground">
              {analysis.full_analysis}
            </div>
          </section>
          <section className="space-y-3">
            <h4 className="text-sm font-bold flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-primary" />
              Recomendações Sofia
            </h4>
            <div className="space-y-2">
              {analysis.recommendations.map((rec: string, i: number) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-transparent hover:border-primary/20 transition-colors"
                >
                  <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-sm">{rec}</p>
                </div>
              ))}
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Documentos Sugeridos
              </h4>
              <Button variant="ghost" size="sm" className="h-7 text-[10px]">
                Ver Todos
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3 rounded-md border text-sm hover:bg-accent cursor-pointer group">
                <span className="truncate">Parecer Processual.pdf</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="flex items-center justify-between p-3 rounded-md border text-sm hover:bg-accent cursor-pointer group">
                <span className="truncate">Linha do Tempo.pdf</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </section>
        </div>
      </CardContent>

      <div className="p-4 bg-muted/30 flex justify-between items-center border-t">
        <span className="text-[10px] text-muted-foreground italic">
          Sofia acessou 14 movimentações e 5 documentos para esta análise.
        </span>
        <Button size="sm" variant="ghost" className="h-8 gap-2" onClick={() => refetch()}>
          <RefreshCw className="h-3 w-3" />
          Atualizar
        </Button>
      </div>
    </Card>
  );
}
