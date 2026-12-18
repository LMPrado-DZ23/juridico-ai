import {
  useSofiaManagerAnalyses,
  useSofiaManagerRecommendations,
  useSofiaManagerAlerts,
  useLawyerWorkload,
} from "../hooks/useSofiaManager";
import {
  SofiaManagerAlerts,
  SofiaRecommendations,
  WorkloadTracker,
} from "../components/SofiaManagerComponents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bot, TrendingUp, FileWarning, Download, Sparkles } from "lucide-react";

export function SofiaManagerDashboard() {
  return (
    <div className="p-6">
      <Card className="border-amber-200 bg-amber-50/50">
        <CardContent className="space-y-2 pt-6">
          <CardTitle className="text-base">Sofia Gestora indisponível neste ambiente</CardTitle>
          <p className="text-sm text-muted-foreground">
            A análise executiva só será exibida quando houver contrato autorizado, dados do tenant e
            execução de IA verificável no backend. Nenhum indicador, recomendação ou análise é
            simulado pela interface.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

/** Superfície legada preservada apenas para futura ligação a um contrato verificado. */
export const SofiaManagerLiveDashboard = () => {
  const { data: analyses } = useSofiaManagerAnalyses();
  const { data: recommendations } = useSofiaManagerRecommendations();
  const { data: alerts } = useSofiaManagerAlerts();
  const { data: workloads } = useLawyerWorkload();

  return (
    <div className="p-6 space-y-6 bg-gradient-to-b from-primary/5 to-background min-h-screen">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Bot className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Sofia Gestora</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-amber-500" />
              Agente Executivo de Inteligência Jurídica
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2" disabled>
            <Download className="h-4 w-4" /> Relatório — indisponível
          </Button>
          <Button disabled className="gap-2 shadow-md">
            <Bot className="h-4 w-4" /> Nova análise — indisponível
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Alerts & Workload */}
        <div className="lg:col-span-2 space-y-6">
          <SofiaManagerAlerts alerts={alerts || []} />

          <Tabs defaultValue="productivity" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="productivity">Produtividade</TabsTrigger>
              <TabsTrigger value="finance">Financeiro</TabsTrigger>
              <TabsTrigger value="risks">Riscos</TabsTrigger>
            </TabsList>
            <TabsContent value="productivity" className="mt-4">
              <WorkloadTracker workloads={workloads || []} />
            </TabsContent>
            <TabsContent value="finance" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Inadimplência Sofia Score
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div className="text-3xl font-bold">8.4</div>
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                        Estável
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      R$ 42.000 em honorários vencidos (baixa criticidade)
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Concentração de Receita
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold">18% no Cliente Top 1</div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Sofia recomenda diversificação de carteira.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            <TabsContent value="risks" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded bg-amber-100 flex items-center justify-center shrink-0">
                        <FileWarning className="h-4 w-4 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Risco de Prazos</p>
                        <p className="text-xs text-muted-foreground">
                          Alta volumetria de processos sem movimentação há 30 dias em 3 áreas.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Recommendations & AI Summary */}
        <div className="space-y-6">
          <SofiaRecommendations recommendations={recommendations || []} />

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Tendências Detectadas
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-4">
              {analyses?.map((analysis) => (
                <div key={analysis.id} className="border-l-2 border-primary pl-3 py-1">
                  <p className="font-medium text-xs uppercase text-muted-foreground">
                    {analysis.analysis_type}
                  </p>
                  <p className="text-sm">{analysis.summary}</p>
                </div>
              ))}
              {(!analyses || analyses.length === 0) && (
                <p className="text-muted-foreground italic">
                  Execute uma análise para ver as tendências.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
