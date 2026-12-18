import { useSofiaAgents, useSofiaAnalyses, useGenerateAnalysis } from "../../../hooks/use-sofia";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import { Progress } from "../../../components/ui/progress";
import {
  Bot,
  Search,
  FileText,
  Scale,
  DraftingCompass,
  TrendingUp,
  PieChart,
  Plus,
  Clock,
  CheckCircle2,
  Library,
  ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { memo } from "react";

export const SofiaEnterpriseCentral = memo(() => {
  const { data: agents } = useSofiaAgents();
  const { data: analyses, isLoading: loadingAnalyses } = useSofiaAnalyses();
  const generateAnalysis = useGenerateAnalysis();

  const getAgentIcon = (codeName: string) => {
    switch (codeName) {
      case "processual":
        return <Scale className="h-5 w-5" />;
      case "contratual":
        return <FileText className="h-5 w-5" />;
      case "jurisprudence":
        return <Library className="h-5 w-5" />;
      case "drafting":
        return <DraftingCompass className="h-5 w-5" />;
      case "financial":
        return <PieChart className="h-5 w-5" />;
      case "strategic":
        return <TrendingUp className="h-5 w-5" />;
      default:
        return <Bot className="h-5 w-5" />;
    }
  };

  const handleQuickAnalysis = async (agentCode: string, title: string) => {
    await generateAnalysis.mutateAsync({
      agentCodeName: agentCode,
      title,
      type: "summary",
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Bot className="h-8 w-8 text-primary" />
            Sofia Jurídica Enterprise
          </h1>
          <p className="text-muted-foreground italic">
            Inteligência especializada para alta performance jurídica.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full">
            Histórico Global
          </Button>
          <Button className="rounded-full bg-primary/90">Configurar Agentes</Button>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents?.map((agent) => (
          <Card
            key={agent.id}
            className="group hover:border-primary/50 transition-all hover:shadow-xl hover:-translate-y-1 cursor-pointer overflow-hidden border-primary/10"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {getAgentIcon(agent.code_name)}
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] uppercase font-bold tracking-tighter"
                >
                  Enterprise
                </Badge>
              </div>
              <h3 className="font-bold text-lg mb-1">{agent.name}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px]">
                {agent.description}
              </p>
            </div>
            <div className="px-6 py-3 bg-muted/20 border-t flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-muted-foreground">
                Especialista Ativo
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Analyses Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Últimas Análises de Inteligência
            </h2>
            <Button variant="ghost" size="sm" className="text-xs text-primary">
              Ver Tudo
            </Button>
          </div>

          <div className="space-y-4">
            {loadingAnalyses ? (
              Array(3)
                .fill(0)
                .map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)
            ) : analyses?.length === 0 ? (
              <div className="text-center py-20 bg-muted/10 rounded-2xl border-2 border-dashed">
                <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                <p className="text-muted-foreground font-medium">
                  Nenhuma análise estratégica gerada.
                </p>
                <Button
                  variant="link"
                  onClick={() => handleQuickAnalysis("strategic", "Relatório Geral de Banca")}
                >
                  Gerar Relatório Estratégico
                </Button>
              </div>
            ) : (
              analyses?.map((analysis) => (
                <Card
                  key={analysis.id}
                  className="hover:shadow-lg transition-all border-l-4 border-l-primary/50 bg-card/50 backdrop-blur-sm"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase text-primary/70">
                            {analysis.agent?.name}
                          </span>
                          <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                          <span className="text-[10px] text-muted-foreground">
                            {format(new Date(analysis.created_at), "dd/MM/yyyy HH:mm")}
                          </span>
                        </div>
                        <h4 className="font-bold text-lg">{analysis.title}</h4>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 mb-1 justify-end">
                          {analysis.trust_score == null ? null : (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          )}
                          <span className="text-sm font-black text-green-600">
                            {analysis.trust_score == null ? "—" : `${analysis.trust_score}%`}
                          </span>
                        </div>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase">
                          Confiança Sofia
                        </p>
                      </div>
                    </div>

                    <div className="bg-muted/30 p-3 rounded-lg text-sm text-muted-foreground italic line-clamp-2 mb-4">
                      {analysis.content}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex gap-2">
                        {analysis.sources?.slice(0, 2).map((s: { id: string; title: string }) => (
                          <Badge
                            key={s.id}
                            variant="secondary"
                            className="text-[9px] py-0 px-2 font-medium"
                          >
                            {s.title}
                          </Badge>
                        ))}
                      </div>
                      <Button variant="outline" size="sm" className="h-8 rounded-full text-xs">
                        Visualizar Completo
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Knowledge & Context Sidebar */}
        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20 shadow-xl overflow-hidden backdrop-blur-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                <Search className="h-4 w-4" />
                Contexto em Tempo Real
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {[
                  { label: "Jurisprudência Atualizada", value: "TJRJ, STJ, STF" },
                  { label: "Súmulas Vinculantes", value: "Carregado" },
                  { label: "Documentos Internos", value: "245 mapeados" },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground/70">
                      {item.label}
                    </span>
                    <span className="text-xs font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
              <Progress value={100} className="h-1" />
              <p className="text-[10px] text-primary/60 italic">
                Sofia monitora mudanças legislativas e processuais 24/7.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold">Ações Sugeridas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start text-xs h-10 rounded-xl"
                onClick={() => handleQuickAnalysis("drafting", "Nova Petição Inicial")}
              >
                <Plus className="h-3 w-3 mr-2" /> Gerar Petição (Sofia)
              </Button>
              <Button variant="outline" className="w-full justify-start text-xs h-10 rounded-xl">
                <Search className="h-3 w-3 mr-2" /> Pesquisa de Precedentes
              </Button>
              <Button variant="outline" className="w-full justify-start text-xs h-10 rounded-xl">
                <PieChart className="h-3 w-3 mr-2" /> Auditoria de Honorários
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
});

SofiaEnterpriseCentral.displayName = "SofiaEnterpriseCentral";
