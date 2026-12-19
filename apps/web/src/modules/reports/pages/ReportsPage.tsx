import { SofiaMetricsDashboard } from "../components/SofiaMetricsDashboard";
import { BetaUsageDashboard } from "../components/BetaUsageDashboard";
import { FinOpsDashboard } from "../components/FinOpsDashboard";
import { ExecutiveDashboard } from "../../core/components/ExecutiveDashboard";
import { BusinessTelemetryDashboard } from "../../core/components/BusinessTelemetryDashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";




export function ReportsPage() {
  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Centro de Inteligência e Relatórios</h1>
        <p className="text-muted-foreground">Monitoramento executivo e telemetria avançada de todo o ecossistema.</p>
      </div>

      <Tabs defaultValue="sofia" className="with-full">
        <TabsList className="grid w-full grid-cols-5 lg:w-[750px] mb-8">
          <TabsTrigger value="executivo">Dashboard Executivo</TabsTrigger>
          <TabsTrigger value="telemetria">Telemetria de Negócio</TabsTrigger>
          <TabsTrigger value="sofia">Telemetria Sofia</TabsTrigger>
          <TabsTrigger value="beta">Modo Beta</TabsTrigger>
          <TabsTrigger value="finops">FinOps Jurídico</TabsTrigger>
        </TabsList>

        <TabsContent value="executivo" className="border rounded-2xl bg-card">
          <ExecutiveDashboard />
        </TabsContent>

        <TabsContent value="telemetria" className="border rounded-2xl bg-card">
          <BusinessTelemetryDashboard />
        </TabsContent>


        
        <TabsContent value="sofia" className="border rounded-2xl bg-card">
          <SofiaMetricsDashboard />
        </TabsContent>
        
        <TabsContent value="beta" className="border rounded-2xl bg-card">
          <BetaUsageDashboard />
        </TabsContent>

        <TabsContent value="finops" className="border rounded-2xl bg-card">
          <FinOpsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
