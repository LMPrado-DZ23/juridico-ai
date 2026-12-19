import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { usePortalProcesses } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/processos")({
  component: PortalProcesses,
});

function PortalProcesses() {
  usePortalProcesses();
  return (
    <section className="space-y-6" aria-labelledby="portal-processes-title">
      <div>
        <h1 id="portal-processes-title" className="text-3xl font-bold tracking-tight">
          Meus Processos
        </h1>
        <p className="text-muted-foreground">
          Lista de processos vinculados à sua identidade autenticada.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
