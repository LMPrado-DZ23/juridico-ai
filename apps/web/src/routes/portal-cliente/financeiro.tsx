import { createFileRoute } from '@tanstack/react-router';
import { usePortalData } from '@/modules/crm/hooks/use-portal';
import { useTransactions } from '@/modules/finance/hooks/use-finance';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export const Route = createFileRoute('/portal-cliente/financeiro')({
  component: PortalFinance,
});

function PortalFinance() {
  const { data: portal } = usePortalData();
  const { data: transactions, isLoading } = useTransactions({ client_id: portal?.client?.id });

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
        <p className="text-muted-foreground">Histórico de honorários, pagamentos realizados e pendentes.</p>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24 italic">Carregando...</TableCell></TableRow>
            ) : !transactions || transactions.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24 italic">Nenhuma transação financeira encontrada.</TableCell></TableRow>
            ) : transactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="font-bold">{tx.description}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {format(new Date(tx.transaction_date), 'dd/MM/yyyy')}
                </TableCell>
                <TableCell className="font-semibold">{formatCurrency(Number(tx.amount))}</TableCell>
                <TableCell>
                  <Badge variant={tx.status === 'paid' ? 'secondary' : 'default'} className="capitalize">
                    {tx.status === 'paid' ? 'Pago' : tx.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
