import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import { usePortalNotifications } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/notificacoes")({
  component: PortalNotifications,
});

function PortalNotifications() {
  return (
    <PortalRouteGuard>
      <PortalNotificationsContent />
    </PortalRouteGuard>
  );
}

function PortalNotificationsContent() {
  usePortalNotifications();
  return (
    <section className="space-y-6" aria-labelledby="portal-notifications-title">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Portal do cliente / notificações
        </p>
        <h1 id="portal-notifications-title" className="text-3xl font-semibold tracking-tight">
          Notificações
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Alertas de andamento, prazos e avisos importantes.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
