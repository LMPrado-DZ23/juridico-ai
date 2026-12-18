import { useState } from "react";
import { useTransactions } from "../hooks/use-finance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Filter, MoreHorizontal, ArrowUpCircle, ArrowDownCircle, Download, Wallet } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { FinancialSummaryCards } from "../components/FinancialSummaryCards";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionFormDialog } from "../components/TransactionFormDialog";
import { useUpdateTransaction, useDeleteTransaction, useAccounts } from "../hooks/use-finance";
import { FinancialTransaction } from "../types";
import { useNavigate } from "@tanstack/react-router";
import { downloadCsv } from "@/lib/csv";

export function FinanceDashboardPage() {

  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<FinancialTransaction | undefined>();
  const { data: transactions, isLoading, isError } = useTransactions();
  const { data: accounts, isLoading: isLoadingAccounts } = useAccounts();
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();
  const navigate = useNavigate();

  const handleExport = () => {
    if (isLoading) {
      toast.warning("Aguarde o carregamento das transações antes de exportar.");
      return;
    }
    if (isError) {
      toast.error("Não foi possível carregar as transações para exportação.");
      return;
    }
    if (!transactions || transactions.length === 0) {
      toast.warning("Nenhuma transação para exportar.");
      return;
    }
    const headers = ["Data", "Descrição", "Tipo", "Valor", "Status", "Categoria"];
    const rows = transactions.map(tx => [
      format(new Date(tx.transaction_date), 'dd/MM/yyyy'),
      tx.description,
      tx.type === 'income' ? 'Receita' : 'Despesa',
      tx.amount,
      tx.status,
      tx.category?.name || "Sem categoria"
    ]);
    const started = downloadCsv(
      `financeiro_${new Date().toISOString().split("T")[0]}.csv`,
      [headers, ...rows],
    );
    if (started) toast.success("Download do relatório iniciado.");
    else toast.error("Não foi possível iniciar o download do relatório.");
  };

  const handleEdit = (tx: FinancialTransaction) => {
    setSelectedTransaction(tx);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente excluir esta transação?")) {
      await deleteTransaction.mutateAsync(id);
    }
  };

  const handleMarkPaid = async (tx: FinancialTransaction) => {
    await updateTransaction.mutateAsync({ id: tx.id, data: { status: 'paid' } });
  };

  const handleNew = () => {
    setSelectedTransaction(undefined);
    setIsDialogOpen(true);
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return <Badge className="bg-green-500/10 text-green-600 border-green-200">Pago</Badge>;
      case 'pending': return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">Pendente</Badge>;
      case 'overdue': return <Badge className="bg-red-500/10 text-red-600 border-red-200">Vencido</Badge>;
      case 'cancelled': return <Badge variant="secondary">Cancelado</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão Financeira</h1>
          <p className="text-muted-foreground">Controle de honorários, fluxo de caixa e transações do escritório.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full border-primary/20 hover:bg-primary/5 text-primary" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Relatórios
          </Button>
          <PermissionGate permission="finance.create">
            <Button className="rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105" onClick={handleNew}>
              <Plus className="mr-2 h-4 w-4" />
              Lançar Transação
            </Button>
          </PermissionGate>
        </div>
      </div>

      <FinancialSummaryCards />

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por descrição ou cliente..." 
            className="pl-10 rounded-full bg-card shadow-sm border-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="rounded-full bg-card">
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      <div className="rounded-2xl border border-primary/10 bg-card overflow-hidden shadow-xl backdrop-blur-sm">
        <Table>
          <TableHeader className="bg-primary/5">
            <TableRow>
              <TableHead>Descrição / Cliente</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                  Carregando transações...
                </TableCell>
              </TableRow>
            ) : transactions?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                  Nenhuma transação encontrada.
                </TableCell>
              </TableRow>
            ) : (
              transactions?.map((tx) => (
                <TableRow key={tx.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      {tx.type === 'income' ? 
                        <ArrowUpCircle className="h-5 w-5 text-green-500 shrink-0" /> : 
                        <ArrowDownCircle className="h-5 w-5 text-red-500 shrink-0" />
                      }
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-foreground truncate max-w-[250px]">{tx.description}</span>
                        <span className="text-[10px] text-muted-foreground uppercase">{tx.client?.name || 'Geral'}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground font-medium">
                    {format(new Date(tx.transaction_date), 'dd/MM/yyyy', { locale: ptBR })}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal border-muted-foreground/20">
                      {tx.category?.name || 'Sem categoria'}
                    </Badge>
                  </TableCell>
                  <TableCell className={`font-bold ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'} {formatCurrency(Number(tx.amount))}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(tx.status)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(tx)}>Ver / Editar</DropdownMenuItem>
                        {tx.status !== 'paid' && (
                          <DropdownMenuItem onClick={() => handleMarkPaid(tx)}>Marcar como Pago</DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(tx.id)}>Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mini-dashboard de contas bancárias reais */}
      <div className="grid gap-4 md:grid-cols-3 mt-8">
         <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                Saldos por Conta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingAccounts ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-8 bg-muted rounded" />
                  <div className="h-8 bg-muted rounded" />
                </div>
              ) : accounts?.length === 0 ? (
                <p className="text-xs text-muted-foreground italic text-center py-2">Nenhuma conta cadastrada.</p>
              ) : (
                accounts?.map((acc: any) => (
                  <div key={acc.id} className="flex items-center justify-between border-b pb-2">
                    <span className="text-xs text-muted-foreground">{acc.name}</span>
                    <span className="text-sm font-bold">{formatCurrency(Number(acc.balance || 0))}</span>
                  </div>
                ))
              )}
              <Button variant="ghost" size="sm" className="w-full text-[10px] uppercase tracking-tighter" onClick={() => navigate({ to: '/configuracoes' as any })}>Configurações Financeiras</Button>
            </CardContent>
         </Card>
      </div>
      <TransactionFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        transaction={selectedTransaction}
      />
    </div>
  );
}
