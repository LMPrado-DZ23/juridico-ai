import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Home,
  Key,
  FileSignature,
  ArrowRightLeft,
  History,
  AlertCircle,
  Plus,
  Building2,
  BadgeAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate } from "@tanstack/react-router";
import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function RealEstateModule() {
  const navigate = useNavigate();

  const modules = [
    {
      title: "Locação",
      icon: Key,
      description: "Gestão completa de contratos de aluguel e garantias.",
      count: "—",
    },
    {
      title: "Compra e Venda",
      icon: Building2,
      description: "Promessas e escrituras com verificação de certidões.",
      count: "—",
    },
    {
      title: "Distrato",
      icon: BadgeAlert,
      description: "Cálculo de retenção e termos de rescisão imobiliária.",
      count: "—",
    },
    {
      title: "Renovação",
      icon: History,
      description: "Aditivos de reajuste (IGPM/IPCA) planejados para validação.",
      count: "—",
    },
    {
      title: "Cobrança",
      icon: ArrowRightLeft,
      description: "Notificações extrajudiciais e acordos de débitos.",
      count: "—",
    },
    {
      title: "Confissão de Dívida",
      icon: FileSignature,
      description: "Títulos executivos com assinatura digital.",
      count: "—",
    },
  ];

  return (
    <div className="space-y-8 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Módulo especializado / disponibilidade a validar
          </p>
          <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
            <Home className="h-8 w-8 text-primary" aria-hidden="true" />
            DZ23 Imobiliária
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Organização de fluxos imobiliários dentro do ambiente jurídico autorizado.
          </p>
        </div>
        <Button className="gap-2" onClick={() => navigate({ to: "/contratos/novo" })}>
          <Plus className="h-4 w-4" /> Iniciar contrato
        </Button>
      </div>

      <IntegrationUnavailableNotice>
        Este módulo está em implantação. Contagens, contratos recentes, cálculos, integrações e
        sugestões da Sofia só serão exibidos após conexão autorizada ao tenant; esta tela não
        apresenta dados fictícios como se fossem operacionais.
      </IntegrationUnavailableNotice>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <Card
            key={m.title}
            className="group cursor-pointer overflow-hidden border-slate-200 transition-colors hover:border-primary/40"
            onClick={() => navigate({ to: "/contratos/novo" })}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex h-10 w-10 items-center justify-center border border-primary/20 bg-primary/5 transition-colors group-hover:bg-primary">
                <m.icon className="h-5 w-5 text-primary group-hover:text-primary-foreground" />
              </div>
              <Badge variant="outline" className="font-medium text-muted-foreground">
                {m.count}
              </Badge>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-xl mb-2">{m.title}</CardTitle>
              <CardDescription className="text-sm leading-relaxed mb-4">
                {m.description}
              </CardDescription>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Escopo e disponibilidade a validar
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
                <CardDescription>
                  Os registros aparecerão após conexão com o serviço autorizado.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[180px]">
              <div className="flex h-full items-center justify-center border border-dashed border-border p-6 text-center">
                <div>
                  <FileSignature
                    className="mx-auto mb-3 h-5 w-5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium">Nenhum contrato disponível</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    A API autorizada ainda não retornou registros para este tenant.
                  </p>
                </div>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-slate-900 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-indigo-400" />
              Insights Imobiliários IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border border-white/10 bg-white/5 p-4">
              <p className="text-xs leading-5 text-slate-300">
                A Sofia poderá apoiar a revisão de prazos, garantias e minutas quando os dados do
                tenant estiverem disponíveis e cada ação tiver autorização explícita.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-4 w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                onClick={() => navigate({ to: "/ia" })}
              >
                Conhecer a Sofia IA
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
