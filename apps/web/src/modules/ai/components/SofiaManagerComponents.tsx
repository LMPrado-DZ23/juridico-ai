import { 
  AlertTriangle, 
  Lightbulb, 
  Users, 
  ShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export const SofiaManagerAlerts = ({ alerts }: { alerts: any[] }) => (
  <Card className="border-red-100 bg-red-50/10">
    <CardHeader>
      <div className="flex items-center justify-between">
        <CardTitle className="text-red-700 flex items-center gap-2">
          <ShieldAlert className="h-5 w-5" /> Alertas Críticos
        </CardTitle>
        <Badge variant="destructive">{alerts?.length || 0}</Badge>
      </div>
    </CardHeader>
    <CardContent className="space-y-4">
      {alerts?.map((alert) => (
        <div key={alert.id} className="flex gap-3 p-3 bg-white rounded-lg border border-red-100 shadow-sm">
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-red-900">{alert.message}</p>
            <p className="text-xs text-red-600/80">
              {new Date(alert.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </div>
      ))}
      {(!alerts || alerts.length === 0) && (
        <p className="text-sm text-muted-foreground text-center py-4">Nenhum alerta crítico no momento.</p>
      )}
    </CardContent>
  </Card>
);

export const SofiaRecommendations = ({ recommendations }: { recommendations: any[] }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-amber-500" /> Recomendações Estratégicas
      </CardTitle>
      <CardDescription>Sugestões da Sofia para otimizar sua gestão</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      {recommendations?.map((rec) => (
        <div key={rec.id} className="p-4 rounded-xl border bg-muted/30 hover:bg-muted/50 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-sm">{rec.title}</h4>
            <Badge variant={rec.priority === 'high' ? 'destructive' : 'outline'}>
              {rec.priority === 'high' ? 'Alta' : 'Normal'}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-primary uppercase tracking-wider">{rec.impact_area}</span>
            <Button variant="ghost" size="sm" className="h-7 text-xs">Ver Detalhes</Button>
          </div>
        </div>
      ))}
    </CardContent>
  </Card>
);

export const WorkloadTracker = ({ workloads }: { workloads: any[] }) => (
  <Card className="col-span-full lg:col-span-2">
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Users className="h-5 w-5 text-blue-500" /> Carga de Trabalho por Advogado
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {workloads?.map((lawyer) => {
          const totalTasks = lawyer.pending_tasks + lawyer.overdue_tasks;
          const overflowScore = Math.min((totalTasks / 20) * 100, 100);
          
          return (
            <div key={lawyer.lawyer_id} className="space-y-3 p-4 rounded-lg border border-dashed">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-sm">{lawyer.lawyer_name}</span>
                <span className="text-xs text-muted-foreground">{lawyer.active_processes} processos ativos</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Carga de Tarefas</span>
                  <span className={lawyer.overdue_tasks > 0 ? "text-red-500 font-bold" : ""}>
                    {lawyer.overdue_tasks} atrasadas / {lawyer.pending_tasks} pendentes
                  </span>
                </div>
                <Progress value={overflowScore} className="h-2" />
              </div>
            </div>
          );
        })}
      </div>
    </CardContent>
  </Card>
);
