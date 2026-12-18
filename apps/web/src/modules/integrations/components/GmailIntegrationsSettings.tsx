import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gmailService } from "../services/gmailService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Mail, RefreshCw, Link as LinkIcon, Reply, Paperclip, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export function GmailIntegrationsSettings() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const companyId = profile?.company_id || '';

  const { data: settings, isLoading: loadingSettings } = useQuery({
    queryKey: ['gmail-settings', companyId],
    queryFn: () => gmailService.getSyncSettings(companyId),
    enabled: !!companyId
  });

  const { data: messages, isLoading: loadingMessages } = useQuery({
    queryKey: ['gmail-messages', companyId],
    queryFn: () => gmailService.listMessages(companyId),
    enabled: !!companyId
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: any) => gmailService.updateSyncSettings(companyId, newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gmail-settings', companyId] });
      toast.success("Configurações do Gmail atualizadas");
    },
  });

  const triggerSyncMutation = useMutation({
    mutationFn: () => gmailService.triggerSync(companyId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['gmail-messages', companyId] });
      toast.success(`Sincronização: ${data?.synced_count || 0} e-mails importados`);
    },
  });

  if (loadingSettings) return <div className="p-8 text-center">Carregando e-mails...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Mail className="h-6 w-6 text-red-500" />
          <div>
            <h2 className="text-xl font-bold">Central de Mensagens Gmail</h2>
            <p className="text-xs text-muted-foreground italic">Vincule e-mails a processos e responda sem sair da plataforma.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="rounded-full gap-2 border-red-200 text-red-700 hover:bg-red-50" onClick={() => triggerSyncMutation.mutate()} disabled={triggerSyncMutation.isPending}>
          <RefreshCw className={triggerSyncMutation.isPending ? "animate-spin h-4 w-4" : "h-4 w-4"} />
          Sincronizar Agora
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <Card className="rounded-2xl overflow-hidden border-red-100">
            <CardHeader className="p-4 bg-red-50/30 border-b">
              <CardTitle className="text-sm font-bold">Caixa de Entrada Sincronizada</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loadingMessages ? <div className="p-8 text-center animate-pulse">Lendo mensagens...</div> : (messages as any[])?.length === 0 ? <div className="p-12 text-center text-muted-foreground opacity-50"><Mail className="h-12 w-12 mx-auto mb-4" /><p className="text-sm font-medium">Nenhum e-mail sincronizado.</p></div> : <div className="divide-y">{(messages as any[])?.map((msg: any) => <div key={msg.id} className="p-4 hover:bg-muted/30 transition-colors flex items-start gap-4"><div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shrink-0"><span className="text-xs font-black uppercase">{msg.from_address?.charAt(0)}</span></div><div className="flex-1 min-w-0 space-y-1"><div className="flex items-center justify-between"><span className="text-xs font-bold truncate">{msg.from_address}</span><span className="text-[10px] text-muted-foreground">{format(new Date(msg.received_at), 'dd/MM HH:mm')}</span></div><p className="text-sm font-black truncate">{msg.subject}</p><p className="text-xs text-muted-foreground line-clamp-1">{msg.snippet}</p><div className="flex items-center gap-2 pt-2"><Button variant="ghost" size="sm" className="h-6 text-[10px] gap-1 rounded-lg"><Reply size={12} /> Responder</Button><Button variant="ghost" size="sm" className="h-6 text-[10px] gap-1 rounded-lg"><LinkIcon size={12} /> Vincular</Button>{msg.has_attachments && <Paperclip size={12} className="text-muted-foreground" />}{msg.process && <div className="bg-primary/10 text-primary text-[9px] px-2 py-0.5 rounded-full font-black">PROC: {msg.process.process_number}</div>}</div></div></div>)}</div>}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="rounded-2xl overflow-hidden bg-muted/20 border-dashed">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><Settings2 className="h-4 w-4" /> Configurações</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between"><Label className="text-xs font-bold">Auto-Sync</Label><Switch checked={(settings as any)?.is_auto_sync_enabled || false} onCheckedChange={(val) => updateSettingsMutation.mutate({ is_auto_sync_enabled: val })} /></div>
              <div className="flex items-center justify-between"><Label className="text-xs font-bold">Sinc. Recebidos</Label><Switch checked={(settings as any)?.sync_received || false} onCheckedChange={(val) => updateSettingsMutation.mutate({ sync_received: val })} /></div>
              <div className="flex items-center justify-between"><Label className="text-xs font-bold">Sinc. Enviados</Label><Switch checked={(settings as any)?.sync_sent || false} onCheckedChange={(val) => updateSettingsMutation.mutate({ sync_sent: val })} /></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}