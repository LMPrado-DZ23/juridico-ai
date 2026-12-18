import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuth } from "../../hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../integrations/supabase/client";
import { format } from "date-fns";

export const Route = createFileRoute("/configuracoes/diagnostico")({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw redirect({ to: '/auth/login' as any });
    }
    
    const { data: profile } = await supabase
      .from('users')
      .select('*, role:roles(name)')
      .eq('id', user.id)
      .maybeSingle();
      
    if (profile?.role?.name !== 'Super Admin' && profile?.role?.name !== 'Administrador') {
      console.log("REDIRECT_IA (not master in /configuracoes/diagnostico)");
      throw redirect({ to: "/ia" as any });
    }
  },
  component: DiagnosticPage,
});

function DiagnosticPage() {
  const { user, profile } = useAuth();
  
  const { data: logs, isLoading: loadingLogs } = useQuery({
    queryKey: ['auth-diagnostic-logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('auth_event_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
    refetchInterval: 5000,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Painel de Diagnóstico de Autenticação</h1>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Estado da Sessão Atual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Auth User ID:</span>
              <span className="font-mono text-xs">{user?.id || 'null'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Profile Sync:</span>
              <Badge variant={profile ? "default" : "destructive"}>
                {profile ? "Sincronizado" : "Pendente"}
              </Badge>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Role:</span>
              <span className="font-bold">{profile?.role?.name || 'N/A'}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logs de Eventos de Autenticação</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Metadados</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingLogs ? (
                <TableRow><TableCell colSpan={4} className="text-center italic">Carregando logs...</TableCell></TableRow>
              ) : logs?.map((log: any) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs">{format(new Date(log.created_at), 'dd/MM/yyyy HH:mm:ss')}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">{log.event_type}</Badge>
                  </TableCell>
                  <TableCell className="text-xs font-mono">{log.metadata?.url || '-'}</TableCell>
                  <TableCell className="text-[10px] max-w-[200px] truncate">
                    {JSON.stringify(log.metadata)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}