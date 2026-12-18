import { createFileRoute } from '@tanstack/react-router';
import { usePortalData } from '@/modules/crm/hooks/use-portal';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';

import { Bell } from 'lucide-react';
import { format } from 'date-fns';

export const Route = createFileRoute('/portal-cliente/notificacoes')({
  component: PortalNotifications,
});

function PortalNotifications() {
  const { data: portal } = usePortalData();
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['portal-notifications', portal?.client?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('client_notifications')
        .select('*')
        .eq('client_id', portal?.client?.id || '')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!portal?.client?.id
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Notificações</h1>
        <p className="text-muted-foreground">Alertas de andamento, prazos e avisos importantes.</p>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-center py-12 italic">Carregando...</div>
        ) : !notifications || notifications.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-12 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>Você não possui notificações.</p>
            </CardContent>
          </Card>
        ) : notifications.map((n) => (
          <Card key={n.id} className={!n.is_read ? 'border-l-4 border-l-primary' : ''}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="font-bold">{n.title}</h3>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                </div>
                <span className="text-[10px] text-muted-foreground">
                   {format(new Date(n.created_at), 'dd/MM/yyyy HH:mm')}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
