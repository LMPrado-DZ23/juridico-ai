import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { googleCalendarService } from "../services/googleCalendarService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar, RefreshCw, Bell, Mail, Settings2, Clock } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export function GoogleCalendarSettings() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const companyId = profile?.company_id || '';

  const { data: settings, isLoading } = useQuery({
    queryKey: ['google-calendar-settings', companyId],
    queryFn: () => googleCalendarService.getSyncSettings(companyId),
    enabled: !!companyId
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: any) => googleCalendarService.updateSyncSettings(companyId, newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-calendar-settings', companyId] });
      toast.success("Configurações atualizadas");
    },
  });

  const triggerSyncMutation = useMutation({
    mutationFn: () => googleCalendarService.triggerSync(companyId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['google-calendar-settings', companyId] });
      toast.success(`Sincronização concluída: ${data?.synced_count || 0} eventos processados`);
    },
  });

  if (isLoading) return <div className="p-8 text-center">Carregando configurações...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3"><Calendar className="h-6 w-6 text-blue-500" /><div><h2 className="text-xl font-bold">Configurações de Sincronização</h2><p className="text-xs text-muted-foreground italic">Gerencie como sua agenda jurídica conversa com o Google.</p></div></div>
        <Button variant="outline" size="sm" className="rounded-full gap-2" onClick={() => triggerSyncMutation.mutate()} disabled={triggerSyncMutation.isPending}><RefreshCw className={triggerSyncMutation.isPending ? "animate-spin h-4 w-4" : "h-4 w-4"} />Sincronizar Agora</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl overflow-hidden border-blue-100 bg-blue-50/10"><CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><Settings2 className="h-4 w-4 text-blue-600" />Preferências de Sincronização</CardTitle></CardHeader><CardContent className="space-y-4"><div className="flex items-center justify-between p-3 bg-card border rounded-xl"><div className="space-y-0.5"><Label className="text-sm font-bold">Sincronização Automática</Label><p className="text-[10px] text-muted-foreground">Atualiza em tempo real a cada mudança.</p></div><Switch checked={(settings as any)?.is_auto_sync_enabled || false} onCheckedChange={(val) => updateSettingsMutation.mutate({ is_auto_sync_enabled: val })} /></div><div className="space-y-3 pt-2"><Label className="text-xs font-black uppercase text-muted-foreground tracking-widest">O que sincronizar?</Label><div className="grid grid-cols-2 gap-3">{[{ id: 'sync_audiences', label: 'Audiências', checked: (settings as any)?.sync_audiences }, { id: 'sync_deadlines', label: 'Prazos', checked: (settings as any)?.sync_deadlines }, { id: 'sync_meetings', label: 'Reuniões', checked: (settings as any)?.sync_meetings }, { id: 'sync_tasks', label: 'Tarefas', checked: (settings as any)?.sync_tasks }].map((item) => (<div key={item.id} className="flex items-center space-x-2"><Checkbox id={item.id} checked={item.checked !== false} onCheckedChange={(val) => updateSettingsMutation.mutate({ [item.id]: !!val })} /><label htmlFor={item.id} className="text-xs font-medium leading-none cursor-pointer">{item.label}</label></div>))}</div></div></CardContent></Card>
        <Card className="rounded-2xl overflow-hidden"><CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><Bell className="h-4 w-4 text-amber-500" />Lembretes Multicanal</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-[10px] text-muted-foreground italic mb-2">Configure como deseja ser alertado sobre eventos sincronizados.</p><div className="space-y-3"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-red-50 text-red-600"><Mail size={16} /></div><span className="text-xs font-bold">Email do Google</span></div><Switch defaultChecked /></div><div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-blue-50 text-blue-600"><RefreshCw size={16} /></div><span className="text-xs font-bold">Notificação Push</span></div><Switch defaultChecked /></div></div><div className="mt-6 p-3 bg-muted/30 rounded-xl border border-dashed flex items-center gap-3"><Clock className="h-5 w-5 text-muted-foreground" /><div><p className="text-[10px] font-bold text-muted-foreground uppercase">Última Sincronização</p><p className="text-xs font-black">{(settings as any)?.last_sync_at ? format(new Date((settings as any).last_sync_at), 'dd/MM/yyyy HH:mm') : 'Nunca sincronizado'}</p></div></div></CardContent></Card>
      </div>
    </div>
  );
}