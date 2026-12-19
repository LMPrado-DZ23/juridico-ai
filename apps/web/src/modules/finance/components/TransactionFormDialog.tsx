import { ShieldOff } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface TransactionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionFormDialog({ open, onOpenChange }: TransactionFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="finance-dialog-unavailable">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldOff className="size-5" aria-hidden="true" />
            Lançamento indisponível
          </DialogTitle>
        </DialogHeader>
        <p id="finance-dialog-unavailable" className="text-sm text-muted-foreground">
          O lançamento só será habilitado após a disponibilização e homologação do contrato
          financeiro tenant-scoped.
        </p>
      </DialogContent>
    </Dialog>
  );
}
