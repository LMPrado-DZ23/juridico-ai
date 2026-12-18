import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { googleContactsService } from "../services/googleContactsService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, RefreshCw, Copy, ShieldAlert, Settings2, Clock, ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export function GoogleContactsSettings() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const companyId = profile?.company_id || '';

  const { data: settings, isLoading } = useQuery({
    queryKey: ['google-contacts-settings', companyId],
    queryFn: () => googleContactsService.getSyncSettings(companyId),
    enabled: !!companyId
  });

  const { data: duplicates } = useQuery({
    queryKey: ['google-contacts-duplicates', companyId],
    queryFn: () => googleContactsService.listDuplicates(companyId),
    enabled: !!companyId
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: any) => googleContactsService.updateSyncSettings(companyId, newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-contacts-settings', companyId] });
      toast.success("Configurações de contatos atualizadas");
    },
  });

  const triggerSyncMutation = useMutation({
    mutationFn: () => googleContactsService.triggerSync(companyId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['google-contacts-settings', companyId] });
      queryClient.invalidateQueries({ queryKey: ['google-contacts-duplicates', companyId] });
      toast.success(`Sincronização de contatos: ${data?.synced_count || 0} registros processados`);
      if (data?.duplicates_found) {
        toast.warning(`${data.duplicates_found} possíveis duplicidades encontradas`);
      }
    },
  });

  if (isLoading) return <div className="p-8 text-center">Carregando configurações de contatos...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3"><Users className="h-6 w-6 text-yellow-600" /><div><h2 className="text-xl font-bold">Sincronização de Contatos</h2><p className="text-xs text-muted-foreground italic">Mantenha seu CRM Jurídico e contatos Google sempre atualizados.</p></div></div>
        <Button variant="outline" size="sm" className="rounded-full gap-2" onClick={() => triggerSyncMutation.mutate()} disabled={triggerSyncMutation.isPending}><RefreshCw className={triggerSyncMutation.isPending ? "animate-spin h-4 w-4" : "h-4 w-4"} />Sincronizar Contatos</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl overflow-hidden border-yellow-100 bg-yellow-50/10"><CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><Settings2 className="h-4 w-4 text-yellow-600" />Regras de Negócio</CardTitle></CardHeader><CardContent className="space-y-4"><div className="flex items-center justify-between p-3 bg-card border rounded-xl"><div className="space-y-0.5"><Label className="text-sm font-bold">Auto-Sync de Clientes</Label><p className="text-[10px] text-muted-foreground">Sincroniza novos clientes automaticamente.</p></div><Switch checked={(settings as any)?.is_auto_sync_enabled || false} onCheckedChange={(val) => updateSettingsMutation.mutate({ is_auto_sync_enabled: val })} /></div><div className="space-y-2"><Label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Direção do Fluxo</Label><Select value={(settings as any)?.sync_direction || 'bidirectional'} onValueChange={(val) => updateSettingsMutation.mutate({ sync_direction: val })}><SelectTrigger className="rounded-xl h-10"><SelectValue placeholder="Selecione a direção" /></SelectTrigger><SelectContent><SelectItem value="bidirectional">Bidirecional (Espelhamento)</SelectItem><SelectItem value="crm_to_google">Apenas CRM → Google</SelectItem><SelectItem value="google_to_crm">Apenas Google → CRM</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Tratamento de Duplicidade</Label><Select value={(settings as any)?.duplicate_handling || 'manual'} onValueChange={(val) => updateSettingsMutation.mutate({ duplicate_handling: val })}><SelectTrigger className="rounded-xl h-10"><SelectValue placeholder="Tratamento" /></SelectTrigger><SelectContent><SelectItem value="manual">Resolver Manualmente (Recomendado)</SelectItem><SelectItem value="merge">Mesclar Automaticamente</SelectItem><SelectItem value="skip">Ignorar Conflitos</SelectItem></SelectContent></Select></div></CardContent></Card>
        <Card className="rounded-2xl overflow-hidden"><CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-red-500" />Gestão de Duplicidades</CardTitle></CardHeader><CardContent className="space-y-4">{(duplicates as any[])?.length === 0 ? <div className="text-center py-10 opacity-50"><Copy className="h-10 w-10 mx-auto mb-2 text-muted-foreground" /><p className="text-xs font-medium">Nenhum conflito de contato encontrado.</p></div> : <div className="space-y-3">{(duplicates as any[])?.map((dup: any) => <div key={dup.id} className="p-3 border rounded-xl bg-muted/20 flex flex-col gap-2"><div className="flex items-center justify-between"><span className="text-xs font-bold">{dup.google_contact_data?.name || 'Contato Google'}</span><span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-black">{Math.round(dup.similarity_score * 100)}% Match</span></div><div className="flex items-center gap-2 text-[10px] text-muted-foreground"><ArrowLeftRight size={12} /><span>Conflita com: <strong>{dup.client?.name}</strong></span></div><div className="flex gap-2 mt-1"><Button size="sm" variant="outline" className="flex-1 h-7 text-[10px] rounded-lg">Mesclar</Button><Button size="sm" variant="ghost" className="flex-1 h-7 text-[10px] rounded-lg">Ignorar</Button></div></div>)}</div>}<div className="mt-4 p-3 bg-muted/30 rounded-xl border border-dashed flex items-center gap-3"><Clock className="h-5 w-5 text-muted-foreground" /><div><p className="text-[10px] font-bold text-muted-foreground uppercase">Última Varredura</p><p className="text-xs font-black">{(settings as any)?.last_sync_at ? format(new Date((settings as any).last_sync_at), 'dd/MM/yyyy HH:mm') : 'Nunca sincronizado'}</p></div></div></CardContent></Card>
      </div>
    </div>
  );
}