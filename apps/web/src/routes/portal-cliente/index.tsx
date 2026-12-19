import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { usePortalData } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/")({
  component: PortalDashboard,
});

function PortalDashboard() {
  usePortalData();
  return (
    <section className="space-y-6" aria-labelledby="portal-dashboard-title">
      <div>
        <h1 id="portal-dashboard-title" className="text-3xl font-bold tracking-tight">
          Portal do Cliente
        </h1>
        <p className="text-muted-foreground">
          Acompanhe processos, contratos, documentos e solicitações com segurança.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
