import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  BarChart3,
  DollarSign,
  ArrowUpRight,
  Target
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export function ExecutiveDashboard() {
  // Dados simulados baseados na auditoria anterior
  const metrics = [
    { label: "Documentos Gerados", value: "1.284", change: "+12%", icon: FileText, color: "text-blue-600" },
    { label: "Assinados", value: "856", change: "+8%", icon: CheckCircle2, color: "text-green-600" },
    { label: "Pendentes", value: "342", change: "-5%", icon: Clock, color: "text-amber-600" },
    { label: "Expirados", value: "86", change: "+2%", icon: AlertTriangle, color: "text-red-600" },
  ];

  const businessMetrics = [
    { label: "MRR", value: "R$ 42.500", change: "+15%", icon: DollarSign },
    { label: "LTV", value: "R$ 8.400", change: "+4%", icon: Target },
    { label: "CAC", value: "R$ 1.200", change: "-2%", icon: Users },
    { label: "Churn Rate", value: "1.8%", change: "-0.5%", icon: ArrowUpRight },
  ];

  return (
    <div className="space-y-8 p-6 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
          <BarChart3 className="text-primary h-8 w-8" />
          Dashboard Executivo DZ23
        </h1>
        <p className="text-muted-foreground">Visão holística de performance, conformidade e receita.</p>
      </div>

      {/* Operacional Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label} className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{m.label}</CardTitle>
              <m.icon className={cn("h-4 w-4", m.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black">{m.value}</div>
              <div className={cn("text-[10px] font-medium mt-1", m.change.startsWith('+') ? "text-green-600" : "text-red-600")}>
                {m.change} em relação ao mês anterior
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sofia Intelligence & Usage */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Sofia Intelligence & Plano
            </CardTitle>
            <CardDescription>Consumo de recursos e score de risco médio da carteira.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase">
                    <span>Uso da Sofia (IA)</span>
                    <span className="text-primary">84%</span>
                  </div>
                  <Progress value={84} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase">
                    <span>Armazenamento Vault</span>
                    <span className="text-primary">42%</span>
                  </div>
                  <Progress value={42} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase">
                    <span>Consumo do Plano</span>
                    <span className="text-primary">68%</span>
                  </div>
                  <Progress value={68} className="h-2" />
                </div>
              </div>
              
              <div className="flex flex-col items-center justify-center border-l pl-8">
                <div className="text-center">
                  <span className="text-4xl font-black text-primary">24.5</span>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Score Médio de Risco</p>
                  <Badge className="mt-2 bg-green-100 text-green-700 hover:bg-green-100">SAUDÁVEL</Badge>
                </div>
                <div className="mt-6 text-center">
                  <span className="text-2xl font-bold text-green-600">R$ 124.800</span>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Economia Estimada (Sofia RAG)</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Métricas de Negócio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {businessMetrics.map((bm) => (
              <div key={bm.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <bm.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">{bm.label}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">{bm.value}</div>
                  <div className="text-[10px] text-green-600">{bm.change}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
