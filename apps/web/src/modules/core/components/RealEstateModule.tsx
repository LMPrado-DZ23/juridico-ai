import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Home,
  Key,
  FileSignature,
  ArrowRightLeft,
  History,
  AlertCircle,
  Plus,
  Search,
  Building2,
  BadgeAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate } from "@tanstack/react-router";

export function RealEstateModule() {
  const navigate = useNavigate();

  const modules = [
    {
      title: "Locação",
      icon: Key,
      description: "Gestão completa de contratos de aluguel e garantias.",
      count: 124,
    },
    {
      title: "Compra e Venda",
      icon: Building2,
      description: "Promessas e escrituras com verificação de certidões.",
      count: 42,
    },
    {
      title: "Distrato",
      icon: BadgeAlert,
      description: "Cálculo de retenção e termos de rescisão imobiliária.",
      count: 8,
    },
    {
      title: "Renovação",
      icon: History,
      description: "Aditivos de reajuste (IGPM/IPCA) automatizados.",
      count: 15,
    },
    {
      title: "Cobrança",
      icon: ArrowRightLeft,
      description: "Notificações extrajudiciais e acordos de débitos.",
      count: 31,
    },
    {
      title: "Confissão de Dívida",
      icon: FileSignature,
      description: "Títulos executivos com assinatura digital.",
      count: 12,
    },
  ];

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
            <Home className="text-indigo-600 h-8 w-8" />
            DZ23 Imobiliária
          </h1>
          <p className="text-muted-foreground">
            Módulos especializados para o mercado de Real Estate.
          </p>
        </div>
        <Button
          className="bg-indigo-600 hover:bg-indigo-700 gap-2"
          onClick={() => navigate({ to: "/contratos/novo" })}
        >
          <Plus className="h-4 w-4" /> Novo Contrato Imobiliário
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((m) => (
          <Card
            key={m.title}
            className="group hover:shadow-xl transition-all border-slate-200 cursor-pointer overflow-hidden"
            onClick={() => navigate({ to: "/contratos/novo" })}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                <m.icon className="h-5 w-5 text-indigo-600 group-hover:text-white" />
              </div>
              <Badge variant="secondary" className="font-bold">
                {m.count}
              </Badge>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-xl mb-2">{m.title}</CardTitle>
              <CardDescription className="text-sm leading-relaxed mb-4">
                {m.description}
              </CardDescription>
              <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-600 uppercase">
                <span className="px-2 py-0.5 rounded bg-indigo-50">Sofia IA</span>
                <span className="px-2 py-0.5 rounded bg-indigo-50">Sign Engine</span>
                <span className="px-2 py-0.5 rounded bg-indigo-50">Vault</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Contratos Recentes</CardTitle>
                <CardDescription>Acompanhamento de fluxos em tempo real.</CardDescription>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por locatário..." className="pl-8 h-9" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <div className="space-y-4">
                {[
                  {
                    name: "Contrato de Locação - Unidade 402",
                    user: "André Silva",
                    status: "Aguardando Assinatura",
                    date: "Há 2h",
                  },
                  {
                    name: "Termo de Quitação e Distrato",
                    user: "Mariana Costa",
                    status: "Assinado",
                    date: "Há 5h",
                  },
                  {
                    name: "Compra e Venda - Casa Condomínio",
                    user: "Roberto Nunes",
                    status: "Em Revisão Sofia",
                    date: "Ontem",
                  },
                  {
                    name: "Aditivo de Renovação Anual",
                    user: "Lúcia Almeida",
                    status: "Pendente",
                    date: "Ontem",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded bg-slate-100 flex items-center justify-center">
                        <FileSignature className="h-4 w-4 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{item.name}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {item.user} • {item.date}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={item.status === "Assinado" ? "default" : "outline"}
                      className="text-[10px]"
                    >
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 text-white border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-indigo-400" />
              Insights Imobiliários IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <p className="text-xs italic text-slate-300">
                "Detectei que 15% dos seus contratos de locação vencem nos próximos 45 dias. Deseja
                que eu gere as minutas de renovação com o reajuste do IGPM de 4.2%?"
              </p>
              <Button
                size="sm"
                className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700"
                onClick={() => navigate({ to: "/contratos/novo" })}
              >
                Gerar Renovações
              </Button>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <p className="text-xs italic text-slate-300">
                "Análise de Risco: 3 fiadores apresentam pendências recentes no Serasa. Recomendo
                revisão de garantia."
              </p>
              <Button
                size="sm"
                variant="ghost"
                className="mt-2 w-full text-indigo-400"
                onClick={() => navigate({ to: "/crm" })}
              >
                Ver Detalhes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Input(props: any) {
  return (
    <input
      {...props}
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        props.className,
      )}
    />
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
