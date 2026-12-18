import * as React from 'react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Switch } from '../../../components/ui/switch';
import { Badge } from '../../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { toast } from 'sonner';
import { supabase } from '../../../integrations/supabase/client';
import { ProjurisSyncService } from '../services/projuris-sync';
import { Loader2, RefreshCw, CheckCircle2, AlertCircle, Settings2, History } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function ProjurisIntegrationPage() {
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchSettings();
    fetchLogs();
  }, []);

  const fetchSettings = async () => {
    const { data } = await supabase
      .from('projuris_settings')
      .select('*')
      .single();
    if (data) setSettings(data);
  };

  const fetchLogs = async () => {
    const { data } = await supabase
      .from('projuris_sync_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setLogs(data);
  };

  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const updates = {
      api_key: (formData.get('apiKey') as string) || null,
      api_secret: (formData.get('apiSecret') as string) || null,
      is_active: true,
      company_id: (await supabase.auth.getUser()).data.user?.user_metadata?.company_id as string
    };

    const { error } = await supabase
      .from('projuris_settings')
      .upsert(updates);

    setLoading(false);
    if (error) {
      toast.error('Erro ao salvar configurações');
    } else {
      toast.success('Configurações salvas com sucesso');
      fetchSettings();
    }
  };

  const handleSyncNow = async () => {
    if (!settings?.company_id) return;
    setSyncing(true);
    try {
      const syncService = new ProjurisSyncService(settings.company_id);
      await syncService.syncFull();
      toast.success('Sincronização concluída');
      fetchLogs();
    } catch (error: any) {
      toast.error(`Erro na sincronização: ${error.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projuris ADV</h1>
          <p className="text-muted-foreground">Gerencie a integração com o Projuris ADV</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchLogs}>
            <History className="mr-2 h-4 w-4" /> Atualizar Logs
          </Button>
          <Button onClick={handleSyncNow} disabled={syncing || !settings?.is_active}>
            {syncing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Sincronizar Agora
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" /> Configurações da API
            </CardTitle>
            <CardDescription>Insira suas credenciais do Projuris ADV para iniciar a sincronização.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="apiKey">Chave da API (Client ID)</Label>
                  <Input id="apiKey" name="apiKey" defaultValue={settings?.api_key} type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apiSecret">Segredo da API (Client Secret)</Label>
                  <Input id="apiSecret" name="apiSecret" defaultValue={settings?.api_secret} type="password" />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                <div className="space-y-0.5">
                  <Label>Status da Integração</Label>
                  <p className="text-sm text-muted-foreground">Habilitar ou desabilitar comunicação</p>
                </div>
                <div className="flex items-center gap-2">
                  {settings?.is_active ? (
                    <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-500">Ativo</Badge>
                  ) : (
                    <Badge variant="secondary">Inativo</Badge>
                  )}
                  <Switch checked={settings?.is_active} disabled />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Configurações
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Escopo de Sincronização</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {['Processos', 'Clientes', 'Agenda', 'Documentos'].map((item) => (
              <div key={item} className="flex items-center justify-between">
                <Label>{item}</Label>
                <Switch checked={true} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Histórico de Sincronização</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Entidade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Processados</TableHead>
                  <TableHead>Novos</TableHead>
                  <TableHead>Atualizados</TableHead>
                  <TableHead>Duração</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{format(new Date(log.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}</TableCell>
                    <TableCell className="capitalize">{log.entity_type}</TableCell>
                    <TableCell>
                      {log.status === 'success' ? (
                        <div className="flex items-center text-emerald-500"><CheckCircle2 className="mr-1 h-4 w-4" /> Sucesso</div>
                      ) : (
                        <div className="flex items-center text-red-500"><AlertCircle className="mr-1 h-4 w-4" /> Falha</div>
                      )}
                    </TableCell>
                    <TableCell>{log.records_processed}</TableCell>
                    <TableCell>{log.records_created}</TableCell>
                    <TableCell>{log.records_updated}</TableCell>
                    <TableCell>{log.execution_time_ms}ms</TableCell>
                  </TableRow>
                ))}
                {logs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Nenhum registro encontrado</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
