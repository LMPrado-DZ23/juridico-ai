import { 
  AlertCircle, 
  ShieldAlert, 

  Scale, 
  Gavel, 
  ShieldCheck, 
  Banknote, 
  FileWarning,
  RefreshCw,
  TrendingUp,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useContractAnalysis } from "../hooks/useContractAgent";
import { cn } from "@/lib/utils";

interface ContractAgentTabProps {
  contractId: string;
}

export function ContractAgentTab({ contractId }: ContractAgentTabProps) {
  const { data: analysis, isLoading, refetch } = useContractAnalysis(contractId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <RefreshCw className="h-10 w-10 text-primary animate-spin" />
        <div className="space-y-2">
          <h3 className="text-lg font-bold">Sofia está revisando as cláusulas...</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Analisando riscos, multas, foro e conformidade com LGPD.
          </p>
        </div>
      </div>
    );
  }

  if (!analysis) return null;


  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'baixo': return 'secondary';
      case 'médio': return 'outline';
      case 'alto': return 'destructive';
      case 'crítico': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Risk Score Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Score de Risco
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center py-4">
              <span className={cn("text-5xl font-black mb-1", analysis.risk_score > 70 ? "text-red-500" : analysis.risk_score > 40 ? "text-yellow-500" : "text-green-500")}>
                {analysis.risk_score}
              </span>
              <Badge variant={getRiskBadge(analysis.risk_level) as any} className="capitalize">
                Risco {analysis.risk_level}
              </Badge>
            </div>
            <Progress value={analysis.risk_score} className="h-2" />
            <p className="text-[10px] text-muted-foreground text-center">
              Baseado em 12 indicadores de conformidade e riscos jurídicos.
            </p>
          </CardContent>
        </Card>

        {/* Executive Summary */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Info className="h-4 w-4" />
              Resumo da Especialista
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed italic text-muted-foreground border-l-4 border-primary/20 pl-4 py-1">
              {analysis.summary}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              {[
                { label: 'Multas', icon: Banknote, value: 'Analisado' },
                { label: 'Rescisão', icon: FileWarning, value: 'Crítico' },
                { label: 'Foro', icon: Gavel, value: 'Identificado' },
                { label: 'LGPD', icon: ShieldCheck, value: 'Atenção' },
              ].map((item) => (
                <div key={item.label} className="bg-muted/30 p-3 rounded-lg flex flex-col items-center gap-1 border border-transparent hover:border-primary/10 transition-colors">
                  <item.icon className="h-4 w-4 text-primary" />
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">{item.label}</span>
                  <span className="text-[11px] font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Critical Clauses */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              Cláusulas Críticas
            </CardTitle>
            <CardDescription>Pontos que exigem revisão ou negociação</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis.critical_clauses.map((item, i) => (
              <div key={i} className="p-4 rounded-lg bg-red-50/50 border border-red-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{item.clause}</span>
                  <Badge variant="destructive" className="text-[10px] uppercase h-4">Risco {item.risk}</Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-tight">{item.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Legal & Financial Analysis */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Scale className="h-5 w-5 text-primary" />
                Análise Legal e LGPD
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Foro e Jurisdição</span>
                  <p className="text-sm">{analysis.legal_analysis.jurisdiction}</p>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Privacidade (LGPD)</span>
                  <p className="text-sm">{analysis.legal_analysis.lgpd}</p>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Responsabilidade Civil</span>
                  <p className="text-sm">{analysis.legal_analysis.liability}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Banknote className="h-5 w-5 text-green-500" />
                Impacto Financeiro
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-green-50/30 p-3 rounded border border-green-100">
                <span className="text-[10px] font-black text-green-700 uppercase">Multas e Penalidades</span>
                <p className="text-xs mt-1">{analysis.financial_analysis.penalties}</p>
              </div>
              <div className="bg-amber-50/30 p-3 rounded border border-amber-100">
                <span className="text-[10px] font-black text-amber-700 uppercase">Rescisão e Distrato</span>
                <p className="text-xs mt-1">{analysis.financial_analysis.rescission}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-dashed">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <AlertCircle className="h-4 w-4" />
          <span>Análise gerada em {new Date(analysis.created_at).toLocaleDateString()} pela Sofia Contratual.</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="h-3 w-3" /> Reanalisar
        </Button>
      </div>
    </div>
  );
}
