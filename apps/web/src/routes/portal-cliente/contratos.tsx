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
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Portal do cliente / contratos
        </p>
        <h1 id="portal-contracts-title" className="text-3xl font-semibold tracking-tight">
          Meus Contratos
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Documentos e minutas contratuais para sua revisão ou assinatura.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
