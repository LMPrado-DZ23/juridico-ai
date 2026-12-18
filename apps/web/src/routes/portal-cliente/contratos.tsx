import { createFileRoute } from '@tanstack/react-router';
import { usePortalContracts } from '@/modules/crm/hooks/use-portal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export const Route = createFileRoute('/portal-cliente/contratos')({
  component: PortalContracts,
});

function PortalContracts() {
  const { data: contracts, isLoading } = usePortalContracts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Meus Contratos</h1>
        <p className="text-muted-foreground">Documentos e minutas contratuais para sua revisão ou assinatura.</p>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contrato</TableHead>
              <TableHead>Versão</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data de Emissão</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24 italic">Carregando...</TableCell></TableRow>
            ) : contracts?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24 italic">Nenhum contrato encontrado.</TableCell></TableRow>
            ) : contracts?.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-bold">{c.title}</TableCell>
                <TableCell className="text-sm font-mono text-muted-foreground">v{c.version}</TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{c.status}</Badge></TableCell>
                <TableCell className="text-sm text-muted-foreground">
                   {format(new Date(c.created_at), 'dd/MM/yyyy')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
