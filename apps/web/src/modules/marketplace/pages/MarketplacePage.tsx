import { BadgeCheck, Lock, ShoppingBag } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function MarketplacePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-7 p-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">
            Biblioteca / modelos de trabalho
          </p>
          <Badge variant="outline" className="gap-1.5">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Contrato condicionado ao backend
          </Badge>
        </div>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Modelos jurídicos</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Materiais para adaptação ao fluxo do escritório. Revise antes de usar.
          </p>
        </div>
      </header>

      <Alert role="status">
        <BadgeCheck className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Marketplace indisponível neste ambiente</AlertTitle>
        <AlertDescription>
          O catálogo só será habilitado após a disponibilidade do contrato FastAPI tenant-scoped,
          autorização de instalação, idempotência, trilha de auditoria e contratos de template
          validados.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Catálogo de modelos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Nenhum item, favorito, instalação ou publicação foi carregado pela interface.</p>
          <p>
            Quando o contrato estiver homologado, esta área receberá estados explícitos de
            carregamento, vazio, erro, permissão e sucesso sem expor dados entre tenants.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
