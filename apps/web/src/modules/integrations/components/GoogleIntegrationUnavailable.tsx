import { AlertTriangle, LockKeyhole } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function GoogleIntegrationUnavailable({ integration }: { integration: string }) {
  return (
    <Card role="status" aria-live="polite">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LockKeyhole className="size-5" aria-hidden="true" />
          {integration} indisponível
        </CardTitle>
        <CardDescription>
          Esta integração não possui conexão OAuth tenant-scoped autorizada neste ambiente.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-3 rounded-lg border border-amber-300/60 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-sm">
            Nenhum token, contato, e-mail, evento, arquivo ou configuração é carregado ou alterado.
            Conectar, sincronizar e configurar serão liberados somente após autorização do backend,
            escopos aprovados e validação de isolamento por tenant.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
