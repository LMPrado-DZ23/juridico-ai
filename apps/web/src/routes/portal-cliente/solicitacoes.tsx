import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import { usePortalRequests } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/solicitacoes")({
  component: PortalRequests,
});

function PortalRequests() {
  return (
    <PortalRouteGuard>
      <PortalRequestsContent />
    </PortalRouteGuard>
  );
}

function PortalRequestsContent() {
  usePortalRequests();
  return (
    <section className="space-y-6" aria-labelledby="portal-requests-title">
      <div>
        <h1 id="portal-requests-title" className="text-3xl font-bold tracking-tight">
          Solicitações
        </h1>
        <p className="text-muted-foreground">
          Abra chamados para solicitar atualizações ou documentos.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
