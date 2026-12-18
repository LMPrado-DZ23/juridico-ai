import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, 
  FileSearch, 
  PenTool, 
  Database, 
  Home as HomeIcon,
  DollarSign,
  Building2,
  ChevronRight,
  Bot,
  Zap,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Progress } from "@/components/ui/progress";

import { useExecutiveDashboard } from "@/hooks/use-dashboard";
import { useNavigate } from "@tanstack/react-router";

export function SofiaCommandCenter() {
  const navigate = useNavigate();
  const { profile, loading, user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useExecutiveDashboard();
  
  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold">Acesso não identificado</h2>
        <p className="text-muted-foreground mt-2">Não foi possível carregar seu perfil. Tente recarregar a página.</p>
        <Button className="mt-6" onClick={() => window.location.reload()}>Recarregar</Button>
      </div>
    );
  }

  const quickActions = [
    { title: "Criar Contrato", icon: Plus, description: "Sofia gera a minuta para você", path: "/ia" },
    { title: "Revisar Documento", icon: FileSearch, description: "Análise de riscos via IA", path: "/ia" },
    { title: "Enviar Assinatura", icon: PenTool, description: "Sign Engine Enterprise", path: "/assinaturas" },
    { title: "Consultar Vault", icon: Database, description: "Seu arquivo imutável", path: "/documentos" },
    { title: "Gerenciar Locação", icon: HomeIcon, description: "Módulo imobiliário", path: "/imobiliaria" },
    { title: "Cobrança", icon: DollarSign, description: "Recuperação de ativos", path: "/imobiliaria" },
    { title: "Compra e Venda", icon: Building2, description: "Fluxo de transações", path: "/imobiliaria" },
  ];

  const kpis = [
    { label: "Clientes", value: statsLoading ? "..." : stats?.activeClients?.toString() || "0", icon: Zap, color: "text-blue-500" },
    { label: "Processos", value: statsLoading ? "..." : stats?.activeProcesses?.toString() || "0", icon: CheckCircle2, color: "text-green-500" },
    { label: "Prazos", value: statsLoading ? "..." : stats?.weekDeadlines?.toString() || "0", icon: AlertCircle, color: "text-amber-500" },
    { label: "Receita", value: statsLoading ? "..." : "R$ " + (stats?.monthlyRevenue || 0).toLocaleString(), icon: TrendingUp, color: "text-indigo-500" },
    { label: "Pendências", value: statsLoading ? "..." : stats?.pendingContracts?.toString() || "0", icon: ShieldCheck, color: "text-primary" },
  ];

  const firstName = profile?.full_name ? profile.full_name.split(' ')[0] : 'Doutor(a)';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Premium */}
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
          Bom dia, <span className="text-primary">{firstName}</span>.
        </h1>
        <p className="text-lg text-muted-foreground font-medium">
          O que você deseja realizar hoje com a <span className="text-primary font-bold">Sofia IA</span>?
        </p>
      </div>

      {/* Ações Rápidas - Grid Enterprise */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link
            key={action.title}
            to={action.path as any}
            className="group block"
          >
            <Card 
              className="h-full cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                  <action.icon className="h-5 w-5 text-primary group-hover:text-white" />
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
              </CardHeader>
              <CardContent>
                <CardTitle className="text-base font-bold">{action.title}</CardTitle>
                <CardDescription className="text-xs mt-1 line-clamp-1">{action.description}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* KPIs Consolidados */}
        <Card className="lg:col-span-2 border-none shadow-xl bg-slate-900 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Bot className="h-32 w-32" />
          </div>
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Performance da Banca
            </CardTitle>
            <CardDescription className="text-slate-400">Visão executiva de resultados em tempo real.</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
              {kpis.map((kpi) => (
                <div key={kpi.label} className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{kpi.label}</p>
                  <div className="flex items-center gap-2">
                    <kpi.icon className={cn("h-4 w-4", kpi.color)} />
                    <span className="text-xl font-black">{kpi.value}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold">Insight da Sofia</p>
                  <p className="text-xs text-slate-400 italic">"Detectei 5 contratos de locação com risco de rescisão imediata. Deseja revisar agora?"</p>
                </div>
              </div>
              <Button size="sm" className="bg-primary hover:bg-primary/90 font-bold px-6">Ver Alertas</Button>
            </div>
          </CardContent>
        </Card>

        {/* Uso do Plano Premium */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Status de Operação
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase">
                <span>API Sofia IA (Gateway)</span>
                <span className="text-green-500 flex items-center gap-1"><CheckCircle2 size={12} /> OPERACIONAL</span>
              </div>
              <Progress value={100} className="h-1.5" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase">
                <span>Sign Engine (Zapsign)</span>
                <span className="text-green-500 flex items-center gap-1"><CheckCircle2 size={12} /> OPERACIONAL</span>
              </div>
              <Progress value={100} className="h-1.5" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase">
                <span>Vault Storage (AES-256)</span>
                <span className="text-green-500 flex items-center gap-1"><CheckCircle2 size={12} /> PROTEGIDO</span>
              </div>
              <Progress value={100} className="h-1.5" />
            </div>
            <Button variant="outline" className="w-full border-primary/20 text-primary hover:bg-primary/5 font-bold" onClick={() => navigate({ to: '/configuracoes/planos' })}>
              Gerenciar Assinatura
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

