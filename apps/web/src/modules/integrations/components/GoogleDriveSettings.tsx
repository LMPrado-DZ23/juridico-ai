import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { googleDriveService } from "../services/googleDriveService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { HardDrive, FolderTree, ShieldCheck, Settings2, Clock } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export function GoogleDriveSettings() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const companyId = profile?.company_id || '';

  const { data: settings, isLoading } = useQuery({
    queryKey: ['google-drive-settings', companyId],
    queryFn: () => googleDriveService.getSyncSettings(companyId),
    enabled: !!companyId
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: any) => googleDriveService.updateSyncSettings(companyId, newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-drive-settings', companyId] });
      toast.success("Configurações do Drive atualizadas");
    },
  });

  const setupStructureMutation = useMutation({
    mutationFn: () => googleDriveService.createFolderStructure(companyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-drive-settings', companyId] });
      toast.success("Estrutura de pastas criada com sucesso no seu Drive");
    },
  });

  if (isLoading) return <div className="p-8 text-center">Carregando configurações do Drive...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3"><HardDrive className="h-6 w-6 text-green-600" /><div><h2 className="text-xl font-bold">Gerenciamento Google Drive</h2><p className="text-xs text-muted-foreground italic">Integre seus documentos e processos ao armazenamento na nuvem.</p></div></div>
        <Button variant="outline" size="sm" className="rounded-full gap-2 border-green-200 text-green-700 hover:bg-green-50" onClick={() => setupStructureMutation.mutate()} disabled={setupStructureMutation.isPending || (settings as any)?.folder_structure_created}><FolderTree className="h-4 w-4" />{(settings as any)?.folder_structure_created ? "Estrutura Pronta" : "Provisionar Pastas"}</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl overflow-hidden border-green-100 bg-green-50/10"><CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><Settings2 className="h-4 w-4 text-green-600" />Sincronização e Nuvem</CardTitle></CardHeader><CardContent className="space-y-4"><div className="flex items-center justify-between p-3 bg-card border rounded-xl"><div className="space-y-0.5"><Label className="text-sm font-bold">Auto-Sync de Documentos</Label><p className="text-[10px] text-muted-foreground">Upload automático ao salvar no sistema.</p></div><Switch checked={(settings as any)?.is_auto_sync_enabled || false} onCheckedChange={(val) => updateSettingsMutation.mutate({ is_auto_sync_enabled: val })} /></div><div className="space-y-2 pt-2"><Label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Pasta Principal no Drive</Label><div className="flex items-center gap-2 p-3 bg-card border rounded-xl"><HardDrive size={16} className="text-muted-foreground" /><span className="text-sm font-medium">{(settings as any)?.root_folder_name || 'Sofia Juridica Enterprise'}</span><Badge variant="outline" className="ml-auto text-[9px] uppercase">Alterar</Badge></div></div></CardContent></Card>
        <Card className="rounded-2xl overflow-hidden"><CardHeader className="pb-3"><CardTitle className="text-sm font-bold flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />Segurança e Auditoria</CardTitle></CardHeader><CardContent className="space-y-4"><div className="mt-4 p-3 bg-muted/30 rounded-xl border border-dashed flex items-center gap-3"><Clock className="h-5 w-5 text-muted-foreground" /><div><p className="text-[10px] font-bold text-muted-foreground uppercase">Última Ciclo de Sync</p><p className="text-xs font-black">{(settings as any)?.last_sync_at ? format(new Date((settings as any).last_sync_at), 'dd/MM/yyyy HH:mm') : 'Nunca sincronizado'}</p></div></div></CardContent></Card>
      </div>
    </div>
  );
}