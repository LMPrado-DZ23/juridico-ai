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
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Portal do cliente / solicitações
        </p>
        <h1 id="portal-requests-title" className="text-3xl font-semibold tracking-tight">
          Solicitações
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Abra chamados para solicitar atualizações ou documentos.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
