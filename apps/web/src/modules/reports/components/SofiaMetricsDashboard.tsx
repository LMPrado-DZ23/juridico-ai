import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Brain, Zap, ShieldCheck, Activity, Database } from "lucide-react";


export function SofiaMetricsDashboard() {
  const { data: logs } = useQuery({
    queryKey: ['sofia-gateway-logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sofia_performance_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    }
  });

  // Agregações básicas para o Gateway
  const stats = logs?.reduce((acc: any, log: any) => {
    acc.total++;
    if (log.status === 'success') acc.success++;
    else acc.errors++;
    acc.latency += log.latency_ms;
    acc.providers[log.provider_name] = (acc.providers[log.provider_name] || 0) + 1;
    return acc;
  }, { total: 0, success: 0, errors: 0, latency: 0, providers: {} });

  const avgLatency = stats?.total > 0 ? Math.round(stats.latency / stats.total) : 0;
  const reliability = stats?.total > 0 ? Math.round((stats.success / stats.total) * 100) : 0;

  const providerData = Object.entries(stats?.providers || {}).map(([name, count]) => ({
    name,
    count
  }));

  return (
    <div className="space-y-8 p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Brain className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter">DZ23 AI Gateway</h1>
            <p className="text-muted-foreground font-medium">Orquestração Multi-Modelo e Alta Disponibilidade Sofia IA.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
            <Activity className="h-3 w-3 mr-1" /> GATEWAY ONLINE
          </Badge>
          <Badge variant="outline" className="border-primary/20">v1.0 Enterprise</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <ShieldCheck size={14} className="text-primary" /> Provedores Ativos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">4 Ativos</div>
            <p className="text-[10px] text-muted-foreground mt-1">Gemini, OpenAI, Groq, DeepSeek</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <Zap size={14} className="text-amber-500" /> Latência Média
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{avgLatency}ms</div>
            <p className="text-[10px] text-muted-foreground mt-1">Roteamento inteligente otimizado</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <Activity size={14} className="text-green-500" /> Disponibilidade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{reliability}%</div>
            <p className="text-[10px] text-muted-foreground mt-1">SLA Sofia Enterprise</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <Database size={14} className="text-blue-500" /> Fallbacks Executados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{stats?.errors || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Auto-recuperação de infraestrutura</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 shadow-xl border-none">
          <CardHeader>
            <CardTitle className="text-base font-bold">Distribuição de Tráfego por Provedor</CardTitle>
            <CardDescription>Carga de trabalho distribuída entre clusters de IA.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 shadow-xl border-none">
          <CardHeader>
            <CardTitle className="text-base font-bold">Logs de Orquestração (Tempo Real)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {logs?.map((log: any) => (
                <div key={log.id} className="flex flex-col p-3 rounded-xl bg-muted/30 border border-border/50">
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant={log.status === 'success' ? 'secondary' : 'destructive'} className="text-[9px] px-1.5 h-4">
                      {log.provider_name}
                    </Badge>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {log.latency_ms}ms
                    </span>
                  </div>
                  <p className="text-[11px] font-medium truncate">
                    {log.status === 'success' ? 'Requisição processada com sucesso' : log.error_message}
                  </p>
                  <span className="text-[9px] text-muted-foreground mt-1">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}
              {(!logs || logs.length === 0) && (
                <div className="text-center py-20 opacity-20">
                  <Database className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-xs">Aguardando telemetria...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
