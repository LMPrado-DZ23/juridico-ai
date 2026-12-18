import { createFileRoute } from '@tanstack/react-router';
import { usePortalRequests, useCreatePortalRequest } from '@/modules/crm/hooks/use-portal';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Plus } from 'lucide-react';
import { useState } from 'react';

export const Route = createFileRoute('/portal-cliente/solicitacoes')({
  component: PortalRequests,
});

function PortalRequests() {
  const { data: requests, isLoading } = usePortalRequests();
  const createRequest = useCreatePortalRequest();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'update_request' });

  const handleCreate = async () => {
    await createRequest.mutateAsync(form);
    setOpen(false);
    setForm({ title: '', description: '', category: 'update_request' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Solicitações</h1>
          <p className="text-muted-foreground">Abra chamados para solicitar atualizações ou documentos.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full gap-2">
              <Plus size={16} /> Nova Solicitação
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Abrir Nova Solicitação</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Assunto da solicitação" />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Explique o que você precisa..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreate} disabled={!form.title || createRequest.isPending}>Enviar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-center py-12 italic">Carregando...</div>
        ) : requests?.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-12 text-center text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>Nenhuma solicitação aberta ainda.</p>
            </CardContent>
          </Card>
        ) : requests?.map((req) => (
          <Card key={req.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold">{req.title}</h3>
                    <Badge variant="secondary">{req.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{req.description}</p>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(req.created_at).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
