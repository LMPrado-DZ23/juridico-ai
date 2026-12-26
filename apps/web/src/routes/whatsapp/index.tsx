import { createFileRoute } from "@tanstack/react-router";
import { WhatsAppCentral } from "@/modules/whatsapp/components/WhatsAppCentral";
import { IntegrationDisabledBanner } from "@/components/feedback/IntegrationDisabledBanner";

export const Route = createFileRoute("/whatsapp/")({
  component: WhatsAppPage,
});

function WhatsAppPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Comunicação / integrações
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight flex items-center gap-2">
          WhatsApp Jurídico
        </h1>
        <p className="text-muted-foreground">
          Central de comunicação via WhatsApp com clientes e partes.
        </p>
      </header>
      <IntegrationDisabledBanner integration="WhatsApp" />
      <WhatsAppCentral />
    </div>
  );
}
