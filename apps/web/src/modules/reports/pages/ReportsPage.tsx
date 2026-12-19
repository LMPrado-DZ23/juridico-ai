import { SofiaMetricsDashboard } from "../components/SofiaMetricsDashboard";
import { BetaUsageDashboard } from "../components/BetaUsageDashboard";
import { FinOpsDashboard } from "../components/FinOpsDashboard";
import { ExecutiveDashboard } from "../../core/components/ExecutiveDashboard";
import { BusinessTelemetryDashboard } from "../../core/components/BusinessTelemetryDashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ReportsPage() {
  return (
    <div className="space-y-7 p-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Governança / leitura operacional
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          Relatórios e telemetria
        </h1>
        <p className="text-muted-foreground">
          Leituras executivas condicionadas a dados autorizados do tenant.
        </p>
      </div>

      <Tabs defaultValue="sofia" className="with-full">
        <TabsList className="mb-8 flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent p-0 lg:w-[750px]">
          <TabsTrigger
            value="executivo"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Executivo
          </TabsTrigger>
          <TabsTrigger
            value="telemetria"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Negócio
          </TabsTrigger>
          <TabsTrigger
            value="sofia"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Sofia
          </TabsTrigger>
          <TabsTrigger
            value="beta"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Piloto
          </TabsTrigger>
          <TabsTrigger
            value="finops"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Custos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="executivo" className="rounded-md border bg-card">
          <ExecutiveDashboard />
        </TabsContent>

        <TabsContent value="telemetria" className="rounded-md border bg-card">
          <BusinessTelemetryDashboard />
        </TabsContent>

        <TabsContent value="sofia" className="rounded-md border bg-card">
          <SofiaMetricsDashboard />
        </TabsContent>

        <TabsContent value="beta" className="rounded-md border bg-card">
          <BetaUsageDashboard />
        </TabsContent>

        <TabsContent value="finops" className="rounded-md border bg-card">
          <FinOpsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
