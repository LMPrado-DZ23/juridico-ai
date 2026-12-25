import { AlertTriangle, LockKeyhole } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";

export default function ProjurisIntegrationPage() {
  return (
    <div className="container mx-auto space-y-6 py-6">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Integrações / sistemas jurídicos
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Projuris ADV</h1>
      </div>
      <Card className="rounded-md shadow-none" role="status" aria-live="polite">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LockKeyhole className="size-5" aria-hidden="true" />
            Projuris ADV indisponível
          </CardTitle>
          <CardDescription>
            A integração ainda não possui um contrato operacional tenant-scoped autorizado para este
            ambiente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-3 rounded-lg border border-amber-300/60 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p className="text-sm">
              Nenhuma credencial é solicitada, armazenada ou exibida nesta versão. Sincronização,
              histórico e escopos serão liberados somente após a autorização do backend e a
              validação de isolamento por tenant.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
