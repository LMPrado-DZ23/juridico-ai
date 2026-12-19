import { createFileRoute } from "@tanstack/react-router";
import { WhatsAppCentral } from "@/modules/whatsapp/components/WhatsAppCentral";
import { IntegrationDisabledBanner } from "@/components/feedback/IntegrationDisabledBanner";

export const Route = createFileRoute("/whatsapp/")({
  component: WhatsAppPage,
});

function WhatsAppPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          WhatsApp Jurídico
        </h1>
        <p className="text-muted-foreground">
          Central de comunicação via WhatsApp com clientes e partes.
        </p>
      </div>
      <IntegrationDisabledBanner integration="WhatsApp" />
      <WhatsAppCentral />
    </div>
  );
}
