import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useCreateTransaction, useUpdateTransaction, useAccounts, useFinancialCategories } from "../hooks/use-finance";

import { useClients } from "@/modules/crm/hooks/use-crm";
import { useProcesses } from "@/modules/legal-process/hooks/use-process";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FinancialTransaction, TransactionCreateData } from "../types";

interface TransactionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: FinancialTransaction;
}

export function TransactionFormDialog({ open, onOpenChange, transaction }: TransactionFormDialogProps) {
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const { data: accounts } = useAccounts();
  const { data: clients } = useClients();
  const { data: processes } = useProcesses();
  const [type, setType] = useState<'income' | 'expense'>('income');
  const { data: categories } = useFinancialCategories(type);

  const [formData, setFormData] = useState<Partial<TransactionCreateData>>({
    type: 'income',
    status: 'pending',
    transaction_date: new Date().toISOString().split('T')[0],
    payment_method: 'pix',
  });

  useEffect(() => {
    if (open) {
      if (transaction) {
        setType(transaction.type as 'income' | 'expense');
        setFormData({
          description: transaction.description || undefined,
          amount: transaction.amount ? Number(transaction.amount) : 0,
          type: transaction.type as any,
          status: transaction.status as any,
          transaction_date: transaction.transaction_date ? new Date(transaction.transaction_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          account_id: transaction.account_id ?? undefined,
          category_id: transaction.category_id ?? undefined,
          client_id: transaction.client_id ?? undefined,
          process_id: transaction.process_id ?? undefined,
          payment_method: (transaction as any).payment_method || 'pix',
        });
      } else {
        setType('income');
        setFormData({
          type: 'income',
          status: 'pending',
          transaction_date: new Date().toISOString().split('T')[0],
          payment_method: 'pix',
        });
      }
    }
  }, [open, transaction]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.description?.trim()) {
      toast.error("Campo obrigatório", { description: "Informe uma descrição para a transação" });
      return;
    }

    if (!formData.amount || formData.amount <= 0) {
      toast.error("Valor inválido", { description: "O valor da transação deve ser maior que zero" });
      return;
    }

    if (!formData.account_id) {
      toast.error("Campo obrigatório", { description: "Selecione uma conta bancária" });
      return;
    }

    if (!formData.category_id) {
      toast.error("Campo obrigatório", { description: "Selecione uma categoria financeira" });
      return;
    }


    if (transaction) {
      await updateTransaction.mutateAsync({ id: transaction.id, data: formData });
    } else {
      await createTransaction.mutateAsync(formData as TransactionCreateData);
    }
    onOpenChange(false);
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value === 'null_placeholder' ? undefined : value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{transaction ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
          <DialogDescription>
            Lance receitas ou despesas para controle do fluxo de caixa.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select 
                value={type} 
                onValueChange={(val: 'income' | 'expense') => {
                  setType(val);
                  updateField('type', val);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Receita</SelectItem>
                  <SelectItem value="expense">Despesa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select 
                value={formData.status || 'pending'} 
                onValueChange={(val) => updateField('status', val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="paid">Pago / Recebido</SelectItem>
                  <SelectItem value="overdue">Vencido</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input 
              required 
              placeholder="Ex: Honorários Processo X"
              value={formData.description || ''} 
              onChange={e => updateField('description', e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <Input 
                type="text"
                required 
                placeholder="0,00"
                value={formData.amount !== undefined ? new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(formData.amount) : ''} 
                onChange={e => {
                  const rawValue = e.target.value.replace(/\D/g, '');
                  const numericValue = rawValue ? parseInt(rawValue, 10) / 100 : 0;
                  updateField('amount', numericValue);
                }} 
              />
            </div>
            <div className="space-y-2">
              <Label>Data</Label>
              <Input 
                type="date"
                required 
                value={formData.transaction_date || ''} 
                onChange={e => updateField('transaction_date', e.target.value)} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Conta</Label>
              <Select value={formData.account_id || ''} onValueChange={(val) => updateField('account_id', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {accounts?.map(acc => (
                    <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={formData.category_id || ''} onValueChange={(val) => updateField('category_id', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Meio de Pagamento</Label>
              <Select value={formData.payment_method || 'pix'} onValueChange={(val) => updateField('payment_method', val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="boleto">Boleto</SelectItem>
                  <SelectItem value="transfer">Transferência</SelectItem>
                  <SelectItem value="card">Cartão</SelectItem>
                  <SelectItem value="cash">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Cliente (Opcional)</Label>
              <Select value={formData.client_id || ''} onValueChange={(val) => updateField('client_id', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Vincular" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null_placeholder">Nenhum</SelectItem>
                  {clients?.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Processo (Opcional)</Label>
              <Select value={formData.process_id || ''} onValueChange={(val) => updateField('process_id', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Vincular" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null_placeholder">Nenhum</SelectItem>
                  {processes?.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={createTransaction.isPending || updateTransaction.isPending}>
              {transaction ? 'Atualizar' : 'Salvar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
