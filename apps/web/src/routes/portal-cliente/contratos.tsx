import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import { usePortalContracts } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/contratos")({
  component: PortalContracts,
});

function PortalContracts() {
  return (
    <PortalRouteGuard>
      <PortalContractsContent />
    </PortalRouteGuard>
  );
}

function PortalContractsContent() {
  usePortalContracts();
  return (
    <section className="space-y-6" aria-labelledby="portal-contracts-title">
      <div>
        <h1 id="portal-contracts-title" className="text-3xl font-bold tracking-tight">
          Meus Contratos
        </h1>
        <p className="text-muted-foreground">
          Documentos e minutas contratuais para sua revisão ou assinatura.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
