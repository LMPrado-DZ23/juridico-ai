import { GoogleWorkspaceCentral } from "../components/GoogleWorkspaceCentral";
import { GoogleCalendarSettings } from "../components/GoogleCalendarSettings";
import { GoogleContactsSettings } from "../components/GoogleContactsSettings";
import { GoogleDriveSettings } from "../components/GoogleDriveSettings";
import { GmailIntegrationsSettings } from "../components/GmailIntegrationsSettings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle } from "lucide-react";
import { IntegrationUnavailableNotice } from "../components/IntegrationUnavailableNotice";

export function GoogleIntegrationsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-7 p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Integrações / custódia de acesso
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Google Workspace</h1>
          <p className="text-muted-foreground">
            Conexões de e-mail, agenda e documentos sob autorização do servidor.
          </p>
        </div>
        <div className="flex items-center gap-2 border border-amber-200 bg-amber-50 px-3 py-2 text-amber-700">
          <AlertCircle size={18} aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wide">OAuth indisponível</span>
        </div>
      </div>

      <IntegrationUnavailableNotice>
        O conector Google OAuth ainda não está disponível neste ambiente. As abas de Calendar,
        Contacts, Drive e Gmail permanecem bloqueadas até que o backend autorizado forneça o
        contrato de conexão, escopos e estado de revogação. Nenhum token ou sincronização é
        simulado.
      </IntegrationUnavailableNotice>

      <Tabs defaultValue="central" className="w-full">
        <TabsList className="mb-8 flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent p-0 lg:w-[950px]">
          <TabsTrigger
            value="central"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Conexões OAuth
          </TabsTrigger>
          <TabsTrigger value="calendar" disabled>
            Google Calendar
          </TabsTrigger>
          <TabsTrigger value="contacts" disabled>
            Google Contacts
          </TabsTrigger>
          <TabsTrigger value="drive" disabled>
            Google Drive
          </TabsTrigger>
          <TabsTrigger value="gmail" disabled>
            Gmail
          </TabsTrigger>
        </TabsList>

        <TabsContent value="central">
          <GoogleWorkspaceCentral />
        </TabsContent>

        <TabsContent value="calendar" className="rounded-md border bg-card p-8">
          <GoogleCalendarSettings />
        </TabsContent>

        <TabsContent value="contacts" className="rounded-md border bg-card p-8">
          <GoogleContactsSettings />
        </TabsContent>

        <TabsContent value="drive" className="rounded-md border bg-card p-8">
          <GoogleDriveSettings />
        </TabsContent>

        <TabsContent value="gmail" className="rounded-md border bg-card p-8">
          <GmailIntegrationsSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
