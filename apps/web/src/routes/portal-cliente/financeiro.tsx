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
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Portal do cliente / financeiro
          </p>
          <h1 id="portal-finance-title" className="text-3xl font-semibold tracking-tight">
            Financeiro
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Histórico de honorários, pagamentos realizados e pendentes.
          </p>
        </div>
        <PortalContractState />
      </section>
    </PortalRouteGuard>
  );
}
