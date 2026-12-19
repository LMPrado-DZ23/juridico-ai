import { createFileRoute } from "@tanstack/react-router";
import { PortalContractState } from "@/modules/crm/components/PortalContractState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import { usePortalDocuments } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/documentos")({
  component: PortalDocuments,
});

function PortalDocuments() {
  return (
    <PortalRouteGuard>
      <PortalDocumentsContent />
    </PortalRouteGuard>
  );
}

function PortalDocumentsContent() {
  usePortalDocuments();
  return (
    <section className="space-y-6" aria-labelledby="portal-documents-title">
      <div>
        <h1 id="portal-documents-title" className="text-3xl font-bold tracking-tight">
          Meus Documentos
        </h1>
        <p className="text-muted-foreground">
          Documentos compartilhados pelo escritório e arquivos enviados por você.
        </p>
      </div>
      <PortalContractState />
    </section>
  );
}
