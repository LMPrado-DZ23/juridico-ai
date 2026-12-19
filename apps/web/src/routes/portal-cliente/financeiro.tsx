import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";

export const Route = createFileRoute("/portal-cliente/financeiro")({
  component: PortalFinance,
});

function PortalFinance() {
  return (
    <PortalRouteGuard>
      <section className="space-y-6" aria-labelledby="portal-finance-title">
        <div>
          <h1 id="portal-finance-title" className="text-3xl font-bold tracking-tight">
            Financeiro
          </h1>
          <p className="text-muted-foreground">
            Histórico de honorários, pagamentos realizados e pendentes.
          </p>
        </div>
        <PortalContractState />
      </section>
    </PortalRouteGuard>
  );
}
