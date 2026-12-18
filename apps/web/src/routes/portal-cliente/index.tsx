import { createFileRoute, Link } from '@tanstack/react-router';
import { usePortalData } from '@/modules/crm/hooks/use-portal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gavel, FileText, Bell, MessageSquare, ArrowRight } from 'lucide-react';

export const Route = createFileRoute('/portal-cliente/')({
  component: PortalDashboard,
});

function PortalDashboard() {
  const { data: portal, isLoading } = usePortalData();

  if (isLoading) return <div className="p-8 text-center animate-pulse">Carregando portal...</div>;
  if (!portal) return <div className="p-8 text-center">Acesso não vinculado a um cliente. Contate o escritório.</div>;

  const stats = [
    { title: "Meus Processos", value: portal.counts.processes, icon: Gavel, color: "text-blue-600", link: "/portal-cliente/processos" },
    { title: "Meus Contratos", value: portal.counts.contracts, icon: FileText, color: "text-purple-600", link: "/portal-cliente/contratos" },
    { title: "Solicitações Ativas", value: portal.counts.requests, icon: MessageSquare, color: "text-amber-600", link: "/portal-cliente/solicitacoes" },
    { title: "Notificações", value: portal.counts.notifications, icon: Bell, color: "text-red-600", link: "/portal-cliente/notificacoes" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Bem-vindo, {portal.client.name}</h1>
        <p className="text-muted-foreground">Acompanhe seus casos e interaja com o escritório de forma segura.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <Link to={stat.link as any} className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 mt-2">
                Ver detalhes <ArrowRight size={12} />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Button variant="outline" className="justify-start h-12 rounded-xl" asChild>
              <Link to="/portal-cliente/solicitacoes">
                <MessageSquare className="mr-2 h-4 w-4" />
                Nova Solicitação
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-12 rounded-xl" asChild>
              <Link to="/portal-cliente/documentos">
                <FileText className="mr-2 h-4 w-4" />
                Enviar Documento
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimas Movimentações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground italic text-center py-4">
              Nenhuma movimentação recente nos seus processos.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { Button } from '@/components/ui/button';
