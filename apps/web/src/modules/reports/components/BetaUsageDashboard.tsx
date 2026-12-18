import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

export function BetaUsageDashboard() {
  const { data: usageData, isLoading } = useQuery({
    queryKey: ['beta-usage-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('beta_usage_dashboard')
        .select('*');
      if (error) throw error;
      return data;
    }
  });

  if (isLoading) return <div className="p-8 text-center">Carregando telemetria...</div>;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard de Telemetria Beta</h1>
        <p className="text-muted-foreground">Monitoramento em tempo real de uso e performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {usageData?.map((stat: any) => (
          <Card key={stat.module}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium uppercase text-muted-foreground">{stat.module}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.total_actions}</div>
              <p className="text-xs text-muted-foreground">Ações executadas</p>
              <div className="mt-4 h-1 w-full bg-muted overflow-hidden rounded-full">
                <div 
                  className="h-full bg-primary" 
                  style={{ width: `${Math.min(100, (stat.total_actions / 100) * 100)}%` }} 
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Ações por Módulo</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="module" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total_actions" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Erros e Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={usageData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="module" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="error_count" stroke="#ef4444" strokeWidth={2} name="Erros" />
                <Line type="monotone" dataKey="avg_response_time" stroke="#3b82f6" strokeWidth={2} name="Latência (ms)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
