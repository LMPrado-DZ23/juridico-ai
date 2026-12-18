import { createFileRoute } from '@tanstack/react-router';
import { usePortalProcesses } from '@/modules/crm/hooks/use-portal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export const Route = createFileRoute('/portal-cliente/processos')({
  component: PortalProcesses,
});

function PortalProcesses() {
  const { data: processes, isLoading } = usePortalProcesses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Meus Processos</h1>
        <p className="text-muted-foreground">Lista de processos vinculados ao seu CPF/CNPJ.</p>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título / Número</TableHead>
              <TableHead>Tribunal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Última Atualização</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24 italic">Carregando...</TableCell></TableRow>
            ) : processes?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24 italic">Nenhum processo encontrado.</TableCell></TableRow>
            ) : processes?.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-bold">{p.title}</span>
                    <span className="text-xs font-mono text-muted-foreground">{p.process_number || 'Sem número'}</span>
                  </div>
                </TableCell>
                <TableCell>{p.court || '-'}</TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{p.status}</Badge></TableCell>
                <TableCell className="text-sm text-muted-foreground">
                   {format(new Date(p.updated_at), 'dd/MM/yyyy')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
