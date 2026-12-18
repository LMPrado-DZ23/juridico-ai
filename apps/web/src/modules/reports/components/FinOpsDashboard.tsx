import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { DollarSign, Users, AlertTriangle, FileText, Scale, Info } from "lucide-react";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#a855f7"];

function money(value: unknown): string {
  const n = Number(value);
  if (value === null || value === undefined || Number.isNaN(n)) return "—";
  return `USD ${n.toFixed(2)}`;
}

export function FinOpsDashboard() {
  const metricsQuery = useQuery({
    queryKey: ["finops-metrics"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("finops_dashboard")
        .select("*")
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as Record<string, unknown> | null;
    },
  });

  const logsQuery = useQuery({
    queryKey: ["finops-usage-logs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("finops_usage_logs")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as Record<string, unknown>[];
    },
  });

  if (metricsQuery.isLoading || logsQuery.isLoading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Carregando custos…</div>;
  }

  const metrics = metricsQuery.data ?? null;
  const measuredAvailable = !metricsQuery.isError && metrics !== null;
  const logs = logsQuery.data ?? [];

  const measuredBreakdown = [
    { name: "IA", value: Number(metrics?.ai_cost ?? 0) },
    { name: "Mensagens", value: Number(metrics?.messaging_cost ?? 0) },
    { name: "OCR", value: Number(metrics?.ocr_cost ?? 0) },
    { name: "Assinaturas", value: Number(metrics?.signature_cost ?? 0) },
  ];

  const estimatedSeries = logs
    .filter((l) => l.cost_estimated !== null && l.cost_estimated !== undefined)
    .map((l) => ({
      created_at: String(l.created_at ?? ""),
      cost_estimated: Number(l.cost_estimated),
    }));

  return (
    <div className="space-y-8 p-8">
      <div className="flex items-center gap-3">
        <DollarSign className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel de custos</h1>
          <p className="text-muted-foreground">
            Custos medidos e estimados são exibidos separadamente. Nenhum valor é gerado por modelo de linguagem.
          </p>
        </div>
      </div>

      {!measuredAvailable && (
        <Card className="border-amber-300 bg-amber-50/40">
          <CardContent className="flex items-start gap-3 p-4 text-xs text-muted-foreground">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-foreground">Custos medidos indisponíveis</p>
              <p>
                O backend não devolveu medições de custo para esta empresa. Os blocos abaixo ficam vazios em vez
                de mostrar estimativas como se fossem medidas.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <DollarSign size={14} /> Custo medido (mês)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {measuredAvailable ? money(metrics?.total_cost) : "—"}
            </div>
            <p className="text-[10px] text-muted-foreground">Origem: medição do backend</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <Users size={14} /> Custo por usuário
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {measuredAvailable ? money(metrics?.cost_per_user) : "—"}
            </div>
            <p className="text-[10px] text-muted-foreground">Medido, quando o backend informar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <Info size={14} /> Custo por caso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">—</div>
            <p className="text-[10px] text-muted-foreground">Não medido pelo backend</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-muted-foreground flex items-center gap-2">
              <AlertTriangle size={14} /> Alertas de orçamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">—</div>
            <p className="text-[10px] text-muted-foreground">Sem tetos configurados no servidor</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              Distribuição medida
              <Badge variant="outline" className="text-[10px]">Medido</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {measuredAvailable ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={measuredBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {measuredBreakdown.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-muted-foreground">Sem medições para distribuir.</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              Evolução do consumo
              <Badge variant="secondary" className="text-[10px]">Estimado</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {estimatedSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={estimatedSeries}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="created_at"
                    tickFormatter={(str) =>
                      new Date(str).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    }
                    fontSize={10}
                  />
                  <YAxis fontSize={10} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="cost_estimated"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-muted-foreground">
                Sem registros de custo estimado no período. Estimativa não substitui medição.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <FileText size={14} /> Recortes e faixas de páginas
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          <div className="space-y-1">
            <p className="font-black uppercase text-muted-foreground">Por caso</p>
            <p className="text-sm font-bold">Não medido</p>
          </div>
          <div className="space-y-1">
            <p className="font-black uppercase text-muted-foreground">Por usuário</p>
            <p className="text-sm font-bold">Não medido</p>
          </div>
          <div className="space-y-1">
            <p className="font-black uppercase text-muted-foreground">Por empresa</p>
            <p className="text-sm font-bold">Não medido</p>
          </div>
          <div className="space-y-1">
            <p className="font-black uppercase text-muted-foreground">Faixas de páginas</p>
            <p className="text-sm font-bold">Não medido</p>
          </div>
          <p className="sm:col-span-2 lg:col-span-4 text-muted-foreground">
            Estes recortes dependem de agregação no backend. Enquanto ela não existir, nenhum valor é estimado
            nem preenchido por modelo de linguagem.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Scale size={14} /> Conciliação mensal (RQ-12)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Não conciliada</p>
          <p>
            A conciliação mensal compara o custo medido com a fatura, com tolerância de mais ou menos 10%. Sem
            medição e sem fatura no backend, não há resultado para exibir e nenhum item do RQ-12 pode ser
            considerado atendido.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
