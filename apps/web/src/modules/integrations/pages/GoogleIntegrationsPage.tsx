import { GoogleWorkspaceCentral } from "../components/GoogleWorkspaceCentral";
import { GoogleCalendarSettings } from "../components/GoogleCalendarSettings";
import { GoogleContactsSettings } from "../components/GoogleContactsSettings";
import { GoogleDriveSettings } from "../components/GoogleDriveSettings";
import { GmailIntegrationsSettings } from "../components/GmailIntegrationsSettings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck } from "lucide-react";

export function GoogleIntegrationsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configurações Google Workspace</h1>
          <p className="text-muted-foreground">Central de controle para e-mail, agenda e documentos.</p>
        </div>
        <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full border border-green-100">
          <ShieldCheck size={18} />
          <span className="text-xs font-black uppercase tracking-tighter">Conexão Segura Ativa</span>
        </div>
      </div>

      <Tabs defaultValue="central" className="w-full">
        <TabsList className="grid w-full grid-cols-5 lg:w-[950px] mb-8">
          <TabsTrigger value="central">Conexões OAuth</TabsTrigger>
          <TabsTrigger value="calendar">Google Calendar</TabsTrigger>
          <TabsTrigger value="contacts">Google Contacts</TabsTrigger>
          <TabsTrigger value="drive">Google Drive</TabsTrigger>
          <TabsTrigger value="gmail">Gmail</TabsTrigger>
        </TabsList>
        
        <TabsContent value="central">
          <GoogleWorkspaceCentral />
        </TabsContent>
        
        <TabsContent value="calendar" className="border rounded-2xl bg-card p-8">
          <GoogleCalendarSettings />
        </TabsContent>

        <TabsContent value="contacts" className="border rounded-2xl bg-card p-8">
          <GoogleContactsSettings />
        </TabsContent>

        <TabsContent value="drive" className="border rounded-2xl bg-card p-8">
          <GoogleDriveSettings />
        </TabsContent>

        <TabsContent value="gmail" className="border rounded-2xl bg-card p-8">
          <GmailIntegrationsSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
