import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  TrendingUp, 
  ArrowDownRight, 
  ArrowUpRight, 
  DollarSign, 
  BarChart3,
  RefreshCw,
  Zap,
  Target,
  PieChart as PieChartIcon
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell,
  PieChart,
  Pie
} from 'recharts';

export function BusinessTelemetryDashboard() {
  // Dados simulados para o Funil e Métricas de Crescimento (P0/P1)
  const funnelData = [
    { name: 'Visitantes', value: 5000, fill: '#6366f1' },
    { name: 'Cadastros', value: 1200, fill: '#4f46e5' },
    { name: 'Primeiro Contrato', value: 450, fill: '#4338ca' },
    { name: 'Primeira Assinatura', value: 280, fill: '#3730a3' },
    { name: 'Primeiro Pagamento', value: 120, fill: '#312e81' },
    { name: 'Renovação', value: 95, fill: '#1e1b4b' },
  ];

  const mrrData = [
    { month: 'Jan', mrr: 12000 },
    { month: 'Fev', mrr: 15500 },
    { month: 'Mar', mrr: 22000 },
    { month: 'Abr', mrr: 31000 },
    { month: 'Mai', mrr: 42500 },
  ];

  const retentionData = [
    { week: 'W1', rate: 100 },
    { week: 'W2', rate: 85 },
    { week: 'W3', rate: 72 },
    { week: 'W4', rate: 68 },
    { week: 'W5', rate: 65 },
  ];

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
            <BarChart3 className="text-primary h-8 w-8" />
            Telemetria de Negócio & Growth
          </h1>
          <p className="text-muted-foreground">Monitoramento de funil, MRR e unit economics em tempo real.</p>
        </div>
        <div className="bg-primary/10 px-4 py-2 rounded-full border border-primary/20 flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary animate-pulse" />
          <span className="text-xs font-bold text-primary tracking-tighter uppercase">Live Telemetry Active</span>
        </div>
      </div>

      {/* Top Cards: Unit Economics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              MRR (Monthly Recurring Revenue)
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">R$ 42.500</div>
            <div className="text-[10px] font-medium mt-1 text-green-600 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> +15% vs último mês
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              CAC (Customer Acquisition Cost)
              <Target className="h-4 w-4 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">R$ 342,00</div>
            <div className="text-[10px] font-medium mt-1 text-green-600 flex items-center gap-1">
              <ArrowDownRight className="h-3 w-3" /> -8% otimização de funil
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              LTV (Lifetime Value)
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">R$ 8.420</div>
            <div className="text-[10px] font-medium mt-1 text-green-600 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> LTV/CAC: 24.6x
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              Churn Rate (Mensal)
              <RefreshCw className="h-4 w-4 text-red-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">1.8%</div>
            <div className="text-[10px] font-medium mt-1 text-green-600 flex items-center gap-1">
              <ArrowDownRight className="h-3 w-3" /> Abaixo da meta de 2.5%
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Funil de Conversão (P0) */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Funil de Aquisição & Ativação
            </CardTitle>
            <CardDescription>Conversão por etapa da jornada do usuário.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 100 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.1} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 10, fontWeight: 'bold' }} 
                  width={90} 
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }} 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* MRR Growth (P1) */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Crescimento de Receita (MRR)
            </CardTitle>
            <CardDescription>Evolução mensal da receita recorrente.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mrrData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="mrr" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Retenção de Cohort (P2) */}
        <Card className="lg:col-span-1 border-slate-200 dark:border-slate-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-primary" />
              Retenção (Weekly Retention)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={retentionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip />
                <Line type="stepAfter" dataKey="rate" stroke="#4f46e5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribuição de Planos */}
        <Card className="lg:col-span-2 border-slate-200 dark:border-slate-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <PieChartIcon className="h-4 w-4 text-primary" />
              Account Mix & Upgrade Path
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="h-[250px] w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Starter', value: 45, fill: '#6366f1' },
                      { name: 'Pro', value: 35, fill: '#4f46e5' },
                      { name: 'Business', value: 15, fill: '#4338ca' },
                      { name: 'Enterprise', value: 5, fill: '#1e1b4b' },
                    ]}
                    cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                  >
                    <Cell fill="#6366f1" />
                    <Cell fill="#4f46e5" />
                    <Cell fill="#4338ca" />
                    <Cell fill="#1e1b4b" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4">
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-[10px] font-black uppercase text-primary">Insight de Conversão</p>
                <p className="text-xs mt-1 italic">"12% dos usuários Pro geram o 1º contrato em menos de 48h. Gatilho de upgrade para Business identificado."</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 border rounded-lg">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">Trial-to-Paid</p>
                  <p className="text-sm font-black">18.4%</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">Expansion</p>
                  <p className="text-sm font-black">+R$ 4.2k</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

